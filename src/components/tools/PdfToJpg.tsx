"use client";

/**
 * PDF → JPG/PNG widget (Overnight Batch 3). pdf.js is lazy-loaded by the
 * engine in lib/pdf-to-jpg.ts only when a PDF is picked. Hindi copy is
 * drafted, NOT native-reviewed — flagged for Vikas.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { Field, Input, Select } from "@/components/ui/Input";
import { formatBytes } from "@/lib/image-compression";
import { formatPageSelection, parsePageRanges, PdfToolError } from "@/lib/pdf-pages";
import { hindiPdfMessage } from "@/lib/pdf-labels";
import {
  assertSelectionSize,
  createPdfEngine,
  DPI_OPTIONS,
  estimateImageBytes,
  MAX_CONVERT_PAGES,
  MAX_THUMB_PAGES,
  outputFileName,
  pagePixels,
  type DpiOption,
  type ImageFormat,
  type OpenPdf,
  type PdfEngine,
  type PdfPageThumb,
} from "@/lib/pdf-to-jpg";
import { copyText, enumParam, shareUrl } from "@/lib/share-state";
import { createZipBlob } from "@/lib/zip";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { PROGRESS_LABELS } from "@/lib/progress-labels";

interface Labels {
  choose: string; dropHint: string; change: string;
  opening: string; converting: (done: number, total: number) => string;
  fileInfo: (name: string, pages: number, size: string) => string;
  tapPages: string; thumbNote: (shown: number, total: number) => string;
  pagesLabel: string; pagesHint: string;
  selectAll: string; clear: string; selected: (n: number) => string;
  dpiLabel: string; dpiHint: string; dpiName: Record<number, string>;
  formatLabel: string; qualityLabel: string; qualityHint: string;
  estimate: (w: number, h: number, low: string, high: string) => string;
  convert: (n: number, format: string) => string;
  result: (n: number, size: string) => string;
  download: string; downloadZip: (n: number) => string;
  shareSettings: string; copied: string; shareHint: string;
  genericError: string; privacy: string;
  nextSteps: string;
}

const EN: Labels = {
  choose: "Choose PDF", dropHint: "or drag a PDF here", change: "Use a different PDF",
  opening: "Opening PDF…",
  converting: (d, t) => `Converting page ${Math.min(d + 1, t)} of ${t}…`,
  fileInfo: (n, p, s) => `${n} · ${p} page${p === 1 ? "" : "s"} · ${s}`,
  tapPages: "Tap pages to select or deselect them:",
  thumbNote: (shown, total) =>
    `Previews show the first ${shown} of ${total} pages (to save phone memory). Type page numbers below to pick later pages.`,
  pagesLabel: "Pages to convert",
  pagesHint: "For example 1-3, 5, 8-10 — or type all. Tapping previews updates this box.",
  selectAll: "Select all", clear: "Clear",
  selected: (n) => `${n} page${n === 1 ? "" : "s"} selected`,
  dpiLabel: "Resolution (DPI)",
  dpiHint: "150 DPI is clear on screens and enough for most form uploads. 300 DPI is for printing and makes much larger files.",
  dpiName: { 72: "72 DPI — small, screen only", 150: "150 DPI — forms & screens (recommended)", 200: "200 DPI — sharper", 300: "300 DPI — print quality" },
  formatLabel: "Image format",
  qualityLabel: "JPG quality",
  qualityHint: "Higher quality = larger file. 85% looks clean for documents; drop to 70% if a form has a tight KB limit.",
  estimate: (w, h, low, high) =>
    `First selected page at this setting: ${w} × ${h} pixels, roughly ${low}–${high} per page. This is an estimate — text pages are smaller, photo pages bigger. The exact size is shown after converting.`,
  convert: (n, f) => `Convert ${n} page${n === 1 ? "" : "s"} to ${f}`,
  result: (n, s) => `Converted ${n} page${n === 1 ? "" : "s"} (${s} total). Download each image, or all of them as one ZIP.`,
  download: "Download",
  downloadZip: (n) => `Download all ${n} as ZIP`,
  shareSettings: "Copy link with these settings", copied: "Link copied",
  shareHint: "The link carries only DPI, format and quality — never your file or page choices.",
  genericError: "Something went wrong while converting this PDF. Please try a different file.",
  privacy: "Your PDF never leaves this device — conversion runs entirely in your browser, with no upload and no watermark.",
  nextSteps: "Need an exact KB size for a form? Run the JPG through Compress Image to KB. Want the pages back in one PDF? Use Image to PDF.",
};

const HI: Labels = {
  choose: "PDF चुनें", dropHint: "या PDF यहाँ खींचकर छोड़ें", change: "दूसरी PDF इस्तेमाल करें",
  opening: "PDF खुल रही है…",
  converting: (d, t) => `पेज ${Math.min(d + 1, t)} / ${t} बदल रहा है…`,
  fileInfo: (n, p, s) => `${n} · ${p} पेज · ${s}`,
  tapPages: "पेज चुनने या हटाने के लिए टैप करें:",
  thumbNote: (shown, total) =>
    `झलक में ${total} में से पहले ${shown} पेज दिख रहे हैं (फ़ोन की मेमोरी बचाने के लिए)। बाद के पेज नीचे नंबर लिखकर चुनें।`,
  pagesLabel: "बदलने वाले पेज",
  pagesHint: "उदाहरण 1-3, 5, 8-10 — या all लिखें। झलक टैप करने से यह बॉक्स बदलता है।",
  selectAll: "सभी चुनें", clear: "सब हटाएँ",
  selected: (n) => (n === 1 ? "1 पेज चुना गया" : `${n} पेज चुने गए`),
  dpiLabel: "रेज़ोल्यूशन (DPI)",
  dpiHint: "150 DPI स्क्रीन पर साफ़ दिखता है और ज़्यादातर फ़ॉर्म अपलोड के लिए काफ़ी है। 300 DPI प्रिंट के लिए है और फ़ाइल बहुत बड़ी बनाता है।",
  dpiName: { 72: "72 DPI — छोटा, सिर्फ़ स्क्रीन", 150: "150 DPI — फ़ॉर्म और स्क्रीन (सुझाया गया)", 200: "200 DPI — ज़्यादा साफ़", 300: "300 DPI — प्रिंट क्वालिटी" },
  formatLabel: "इमेज फ़ॉर्मेट",
  qualityLabel: "JPG क्वालिटी",
  qualityHint: "ज़्यादा क्वालिटी = बड़ी फ़ाइल। दस्तावेज़ के लिए 85% साफ़ रहता है; फ़ॉर्म की KB सीमा कम हो तो 70% करें।",
  estimate: (w, h, low, high) =>
    `इस सेटिंग पर पहला चुना पेज: ${w} × ${h} पिक्सल, लगभग ${low}–${high} प्रति पेज। यह अंदाज़ा है — टेक्स्ट पेज छोटे, फ़ोटो पेज बड़े होते हैं। सही साइज़ बदलने के बाद दिखेगी।`,
  convert: (n, f) => `${n} पेज ${f} में बदलें`,
  result: (n, s) => `${n} पेज बदल गए (कुल ${s})। हर इमेज अलग डाउनलोड करें, या सभी एक ZIP में।`,
  download: "डाउनलोड करें",
  downloadZip: (n) => `सभी ${n} ZIP में डाउनलोड करें`,
  shareSettings: "इन सेटिंग के साथ लिंक कॉपी करें", copied: "लिंक कॉपी हुआ",
  shareHint: "लिंक में सिर्फ़ DPI, फ़ॉर्मेट और क्वालिटी जाती है — आपकी फ़ाइल या पेज चुनाव कभी नहीं।",
  genericError: "इस PDF को बदलते समय कुछ गड़बड़ हुई। दूसरी फ़ाइल आज़माएँ।",
  privacy: "आपकी PDF इस डिवाइस से बाहर नहीं जाती — बदलाव पूरी तरह आपके ब्राउज़र में होता है, बिना अपलोड और बिना वॉटरमार्क।",
  nextSteps: "फ़ॉर्म के लिए सही KB साइज़ चाहिए? JPG को फ़ोटो का साइज़ KB में कम करें टूल से छोटा करें। पेज फिर एक PDF में चाहिए? Image से PDF बनाएँ टूल इस्तेमाल करें।",
};

interface Output {
  page: number;
  name: string;
  blob: Blob;
}

const defaultEngine = createPdfEngine();

export function PdfToJpg({ lang = "en", engine = defaultEngine }: { lang?: "en" | "hi"; engine?: PdfEngine }) {
  const t = lang === "hi" ? HI : EN;
  const [file, setFile] = useState<File | null>(null);
  const [doc, setDoc] = useState<OpenPdf | null>(null);
  const [thumbs, setThumbs] = useState<PdfPageThumb[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState("");
  const [dpi, setDpi] = useState<DpiOption>(150);
  const [format, setFormat] = useState<ImageFormat>("jpg");
  const [quality, setQuality] = useState(85);
  const [busy, setBusy] = useState<"opening" | "converting" | null>(null);
  const [progress, setProgress] = useState(0);
  const [thumbProgress, setThumbProgress] = useState<{ done: number; total: number } | null>(null);
  const [outputs, setOutputs] = useState<Output[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const runIdRef = useRef(0);
  const docRef = useRef<OpenPdf | null>(null);

  // Shareable settings (DPI/format/quality only — never the file or pages).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const d = enumParam(params, "dpi", DPI_OPTIONS.map(String));
    if (d) setDpi(Number(d) as DpiOption);
    const f = enumParam(params, "format", ["jpg", "png"] as const);
    if (f) setFormat(f);
    const q = Number(params.get("quality"));
    if (Number.isFinite(q) && q >= 40 && q <= 100) setQuality(Math.round(q));
  }, []);

  const localise = useCallback(
    (e: unknown): string => {
      if (e instanceof PdfToolError) {
        return (lang === "hi" ? hindiPdfMessage(e.code, e.params) : undefined) ?? e.message;
      }
      return t.genericError;
    },
    [lang, t.genericError],
  );

  const clearDoc = useCallback(() => {
    runIdRef.current++;
    setThumbs((prev) => {
      prev.forEach((th) => URL.revokeObjectURL(th.url));
      return [];
    });
    const old = docRef.current;
    docRef.current = null;
    setDoc(null);
    if (old) void old.destroy().catch(() => undefined);
  }, []);

  useEffect(() => () => clearDoc(), [clearDoc]);

  const openFile = useCallback(
    async (incoming: File) => {
      clearDoc();
      const runId = runIdRef.current;
      setFile(null);
      setOutputs(null);
      setError(null);
      setSelected([]);
      setRangeText("");
      setBusy("opening");
      try {
        const opened = await engine.open(incoming);
        if (runId !== runIdRef.current) {
          await opened.destroy().catch(() => undefined);
          return;
        }
        docRef.current = opened;
        setDoc(opened);
        setFile(incoming);
        const all = Array.from({ length: opened.numPages }, (_, i) => i + 1);
        const initial = all.slice(0, MAX_CONVERT_PAGES);
        setSelected(initial);
        setRangeText(formatPageSelection(initial));
        // Thumbnails sequentially (low-end phones), capped.
        const shown = Math.min(opened.numPages, MAX_THUMB_PAGES);
        setThumbProgress({ done: 0, total: shown });
        for (let p = 1; p <= shown; p++) {
          if (runId !== runIdRef.current) return;
          const thumb = await opened.renderThumb(p);
          if (runId !== runIdRef.current) {
            if (thumb) URL.revokeObjectURL(thumb.url);
            return;
          }
          if (thumb) setThumbs((prev) => [...prev, thumb]);
          if (runId === runIdRef.current) setThumbProgress({ done: p, total: shown });
        }
      } catch (e) {
        if (runId === runIdRef.current) setError(localise(e));
      } finally {
        if (runId === runIdRef.current) { setBusy(null); setThumbProgress(null); }
      }
    },
    [clearDoc, engine, localise],
  );

  const applySelection = useCallback((pages: number[]) => {
    setSelected(pages);
    setRangeText(formatPageSelection(pages));
    setOutputs(null);
  }, []);

  const togglePage = useCallback(
    (page: number) => {
      setSelected((prev) => {
        const next = prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page].sort((a, b) => a - b);
        setRangeText(formatPageSelection(next));
        return next;
      });
      setOutputs(null);
    },
    [],
  );

  const onRangeChange = useCallback(
    (value: string) => {
      setRangeText(value);
      setOutputs(null);
      if (!doc) return;
      try {
        setSelected(parsePageRanges(value, doc.numPages));
        setError(null);
      } catch (e) {
        setError(localise(e));
      }
    },
    [doc, localise],
  );

  const convert = useCallback(async () => {
    if (!doc || !file) return;
    setError(null);
    setOutputs(null);
    try {
      assertSelectionSize(selected.length);
    } catch (e) {
      setError(localise(e));
      return;
    }
    setBusy("converting");
    setProgress(0);
    const runId = runIdRef.current;
    try {
      const results: Output[] = [];
      for (const page of selected) {
        if (runId !== runIdRef.current) return;
        const blob = await doc.renderPage(page, dpi, format, quality / 100);
        results.push({ page, name: outputFileName(file.name, page, doc.numPages, format), blob });
        setProgress(results.length);
      }
      if (runId === runIdRef.current) setOutputs(results);
    } catch (e) {
      if (runId === runIdRef.current) setError(localise(e));
    } finally {
      if (runId === runIdRef.current) setBusy(null);
    }
  }, [doc, file, selected, dpi, format, quality, localise]);

  const cancelConvert = useCallback(() => {
    // Loop checks runId between pages; the page already rendering finishes
    // in the background and its result is discarded.
    runIdRef.current++;
    setBusy(null);
    setOutputs(null);
    setError(PROGRESS_LABELS[lang].cancelled);
  }, [lang]);

  const download = useCallback((blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    trackToolComplete("download");
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }, []);

  const downloadZip = useCallback(async () => {
    if (!outputs || outputs.length < 2 || !file) return;
    const blob = await createZipBlob(outputs.map((o) => ({ name: o.name, blob: o.blob })));
    download(blob, `${file.name.replace(/\.pdf$/i, "") || "document"}-images.zip`);
  }, [outputs, file, download]);

  const shareSettings = useCallback(async () => {
    const ok = await copyText(shareUrl({ dpi: String(dpi), format, quality: String(quality) }));
    setCopied(ok);
  }, [dpi, format, quality]);

  const firstThumb = useMemo(
    () => thumbs.find((th) => th.page === selected[0]) ?? thumbs[0],
    [thumbs, selected],
  );
  const estimate = firstThumb
    ? (() => {
        const px = pagePixels(firstThumb.widthPt, firstThumb.heightPt, dpi);
        const est = estimateImageBytes(px.width, px.height, format, quality / 100);
        return t.estimate(px.width, px.height, formatBytes(est.low), formatBytes(est.high));
      })()
    : null;
  const outputBytes = outputs?.reduce((s, o) => s + o.blob.size, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void openFile(f);
        }}
        className={
          "rounded-lg border-2 border-dashed p-6 text-center " +
          (dragOver
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
            : "border-slate-300 dark:border-slate-600")
        }
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          aria-label={t.choose}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void openFile(f);
          }}
        />
        <Button type="button" onClick={() => inputRef.current?.click()} disabled={busy !== null}>
          {busy === "opening" ? t.opening : file ? t.change : t.choose}
        </Button>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.dropHint}</p>
        {file && doc ? (
          <p role="status" className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            {t.fileInfo(file.name, doc.numPages, formatBytes(file.size))}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}

      {doc && file ? (
        <>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.tapPages}</p>
            <div className="mt-2 grid max-h-96 grid-cols-3 gap-3 overflow-auto sm:grid-cols-4 md:grid-cols-5">
              {thumbs.map((th) => {
                const active = selected.includes(th.page);
                return (
                  <button
                    key={th.page}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${lang === "hi" ? "पेज" : "Page"} ${th.page}`}
                    onClick={() => togglePage(th.page)}
                    className={
                      "rounded-lg border-2 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
                      (active
                        ? "border-blue-600 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/50"
                        : "border-slate-200 bg-white opacity-70 dark:border-slate-700 dark:bg-slate-800")
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob thumbnail */}
                    <img src={th.url} alt="" className="mx-auto max-h-36 w-auto" />
                    <span className="mt-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
                      {active ? "✓ " : ""}{th.page}
                    </span>
                  </button>
                );
              })}
            </div>
            {doc.numPages > MAX_THUMB_PAGES ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {t.thumbNote(MAX_THUMB_PAGES, doc.numPages)}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1">
              <Field label={t.pagesLabel} htmlFor="pdf-jpg-pages" hint={t.pagesHint}>
                <Input
                  id="pdf-jpg-pages"
                  value={rangeText}
                  onChange={(e) => onRangeChange(e.target.value)}
                  placeholder="1-3, 5"
                />
              </Field>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => applySelection(Array.from({ length: Math.min(doc.numPages, MAX_CONVERT_PAGES) }, (_, i) => i + 1))}
            >
              {t.selectAll}
            </Button>
            <Button type="button" variant="secondary" onClick={() => applySelection([])}>
              {t.clear}
            </Button>
            <span role="status" className="text-sm text-slate-600 dark:text-slate-300">
              {t.selected(selected.length)}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t.dpiLabel} htmlFor="pdf-jpg-dpi" hint={t.dpiHint}>
              <Select id="pdf-jpg-dpi" value={dpi} onChange={(e) => { setDpi(Number(e.target.value) as DpiOption); setOutputs(null); }}>
                {DPI_OPTIONS.map((d) => (
                  <option key={d} value={d}>{t.dpiName[d]}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.formatLabel} htmlFor="pdf-jpg-format">
              <Select id="pdf-jpg-format" value={format} onChange={(e) => { setFormat(e.target.value as ImageFormat); setOutputs(null); }}>
                <option value="jpg">JPG</option>
                <option value="png">PNG</option>
              </Select>
            </Field>
            {format === "jpg" ? (
              <Field label={`${t.qualityLabel}: ${quality}%`} htmlFor="pdf-jpg-quality" hint={t.qualityHint}>
                <input
                  id="pdf-jpg-quality"
                  type="range"
                  min={40}
                  max={100}
                  step={5}
                  value={quality}
                  onChange={(e) => { setQuality(Number(e.target.value)); setOutputs(null); }}
                  className="w-full"
                />
              </Field>
            ) : null}
          </div>

          {estimate ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">{estimate}</p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={() => void convert()} disabled={busy !== null || selected.length === 0}>
              {busy === "converting" ? t.converting(progress, selected.length) : t.convert(selected.length, format.toUpperCase())}
            </Button>
            <Button type="button" variant="secondary" onClick={() => void shareSettings()}>
              {copied ? t.copied : t.shareSettings}
            </Button>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.shareHint}</span>
          </div>
          {busy === "converting" ? (
            <OperationProgress
              label={t.converting(progress, selected.length)}
              lang={lang}
              done={progress}
              total={selected.length}
              onCancel={cancelConvert}
              cancelLabel={PROGRESS_LABELS[lang].cancelRemaining}
            />
          ) : null}
          {busy === "opening" && thumbProgress ? (
            <OperationProgress label={t.opening} lang={lang} done={thumbProgress.done} total={thumbProgress.total} />
          ) : null}
        </>
      ) : null}

      {outputs ? (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <p role="status" className="text-sm text-slate-700 dark:text-slate-200">
            {t.result(outputs.length, formatBytes(outputBytes))}
          </p>
          {outputs.length > 1 ? (
            <Button type="button" onClick={() => void downloadZip()}>
              {t.downloadZip(outputs.length)}
            </Button>
          ) : null}
          <ul className="max-h-80 space-y-2 overflow-auto">
            {outputs.map((o) => (
              <li key={o.name} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 dark:bg-slate-900">
                <span className="min-w-0 break-all text-sm text-slate-700 dark:text-slate-200">
                  {o.name}{" "}
                  <span className="text-xs text-slate-500 dark:text-slate-400">({formatBytes(o.blob.size)})</span>
                </span>
                <span className="flex shrink-0 gap-2">
                  <Button type="button" size="sm" variant="secondary" onClick={() => download(o.blob, o.name)}>
                    {t.download}
                  </Button>
                  <ShareFileButton fileName={o.name} mimeType={o.blob.type} getBlob={() => o.blob} size="sm" />
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.nextSteps}</p>
        </div>
      ) : null}

      <p className="text-sm text-slate-500 dark:text-slate-400">🔒 {t.privacy}</p>
    </div>
  );
}
