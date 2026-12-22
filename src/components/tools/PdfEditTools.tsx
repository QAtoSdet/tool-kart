"use client";

/**
 * Rotate PDF / Add page numbers / Watermark PDF widgets (21 Dec 2026).
 * pdf-lib (pdf-edit-engine) and pdf.js thumbnails (pdf-to-jpg engine) are
 * lazy-loaded only when a file is picked — never in first-load JS.
 * Hindi copy is drafted, NOT native-reviewed — flagged for Vikas.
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
  applyRotation,
  DEFAULT_CROP_MARGINS,
  type CropMargins,
  type ProtectOptions,
  clamp,
  DEFAULT_IMAGE_WATERMARK,
  DEFAULT_PAGE_NUMBER_OPTIONS,
  DEFAULT_TEXT_WATERMARK,
  formatPageNumber,
  NUMBER_FORMATS,
  NUMBER_POSITIONS,
  type ImageWatermarkOptions,
  type NumberFormat,
  type NumberPosition,
  type PageNumberOptions,
  type TextWatermarkOptions,
  type WatermarkAnchor,
  type WatermarkLayout,
} from "@/lib/pdf-edit";
import type { EditFileInfo, EditResult } from "@/lib/pdf-edit-engine";
import { copyText, enumParam, shareUrl } from "@/lib/share-state";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { PROGRESS_LABELS } from "@/lib/progress-labels";

export interface PdfEditEngine {
  inspect(file: File): Promise<EditFileInfo>;
  rotate(file: File, deltas: Record<number, number>): Promise<EditResult>;
  addNumbers(file: File, options: PageNumberOptions): Promise<EditResult>;
  watermarkText(file: File, options: TextWatermarkOptions): Promise<EditResult>;
  watermarkImage(file: File, image: File, options: ImageWatermarkOptions): Promise<EditResult>;
  crop(file: File, margins: CropMargins, pages: number[]): Promise<EditResult>;
  protect(file: File, options: ProtectOptions): Promise<EditResult>;
  unlock(file: File, password: string): Promise<EditResult>;
  /** Best-effort page thumbnails (pdf.js); may return fewer than pageCount. */
  thumbs(file: File, maxPages: number): Promise<{ page: number; url: string }[]>;
}

const defaultEngine: PdfEditEngine = {
  async inspect(file) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.inspectEditablePdf(file);
  },
  async rotate(file, deltas) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.rotatePdfFile(file, deltas);
  },
  async addNumbers(file, options) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.addPageNumbers(file, options);
  },
  async watermarkText(file, options) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.watermarkPdfText(file, options);
  },
  async watermarkImage(file, image, options) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.watermarkPdfImage(file, image, options);
  },
  async crop(file, margins, pages) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.cropPdfFile(file, margins, pages);
  },
  async protect(file, options) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.protectPdfFile(file, options);
  },
  async unlock(file, password) {
    const engine = await import("@/lib/pdf-edit-engine");
    return engine.unlockPdfFile(file, password);
  },
  async thumbs(file, maxPages) {
    const { createPdfEngine } = await import("@/lib/pdf-to-jpg");
    const doc = await createPdfEngine().open(file);
    try {
      const out: { page: number; url: string }[] = [];
      for (let p = 1; p <= Math.min(doc.numPages, maxPages); p++) {
        const thumb = await doc.renderThumb(p);
        if (thumb) out.push({ page: thumb.page, url: thumb.url });
      }
      return out;
    } finally {
      await doc.destroy().catch(() => undefined);
    }
  },
};

type Lang = "en" | "hi";

const STR = {
  en: {
    choose: "Choose PDF", change: "Use a different PDF", dropHint: "or drag a PDF here, or paste it (Ctrl+V)",
    opening: "Opening PDF…", processing: "Processing…",
    fileInfo: (n: string, p: number, s: string) => `${n} · ${p} page${p === 1 ? "" : "s"} · ${s}`,
    privacy: "Your PDF never leaves this device — everything runs in your browser, with no upload.",
    genericError: "Something went wrong while processing this PDF. Please try a different file.",
    download: "Download PDF",
    result: (name: string, size: string) => `Done: ${name} (${size}). Check it, then download.`,
    share: "Copy link with these settings", copied: "Link copied",
    shareHint: "The link carries only settings — never your file, pages or text.",
    pagesRange: "Pages (blank = all)", pagesHint: "For example 1-3, 5, 8-10 — or leave blank for every page.",
    preview: "Preview (first page, approximate)",
    thumbNote: (shown: number, total: number) => `Previews show the first ${shown} of ${total} pages. Later pages can still be selected by number.`,
    noThumbs: "Page previews couldn't be rendered for this file, so pages are shown as numbered boxes. The tool itself still works.",
  },
  hi: {
    choose: "PDF चुनें", change: "दूसरी PDF इस्तेमाल करें", dropHint: "या PDF यहाँ खींचकर छोड़ें, या पेस्ट करें (Ctrl+V)",
    opening: "PDF खुल रही है…", processing: "प्रोसेस हो रहा है…",
    fileInfo: (n: string, p: number, s: string) => `${n} · ${p} पेज · ${s}`,
    privacy: "आपकी PDF इस डिवाइस से बाहर नहीं जाती — सब कुछ आपके ब्राउज़र में होता है, बिना अपलोड।",
    genericError: "इस PDF को प्रोसेस करते समय कुछ गड़बड़ हुई। दूसरी फ़ाइल आज़माएँ।",
    download: "PDF डाउनलोड करें",
    result: (name: string, size: string) => `हो गया: ${name} (${size})। देखकर डाउनलोड करें।`,
    share: "इन सेटिंग के साथ लिंक कॉपी करें", copied: "लिंक कॉपी हुआ",
    shareHint: "लिंक में सिर्फ़ सेटिंग जाती है — आपकी फ़ाइल, पेज या टेक्स्ट कभी नहीं।",
    pagesRange: "पेज (खाली = सभी)", pagesHint: "उदाहरण 1-3, 5, 8-10 — या सभी पेज के लिए खाली छोड़ें।",
    preview: "झलक (पहला पेज — सिर्फ़ अंदाज़ा)",
    thumbNote: (shown: number, total: number) => `झलक में ${total} में से पहले ${shown} पेज दिख रहे हैं। बाद के पेज नंबर से चुनें।`,
    noThumbs: "इस फ़ाइल की पेज झलक नहीं बन सकी, इसलिए पेज नंबर वाले बॉक्स में दिख रहे हैं। टूल फिर भी काम करेगा।",
  },
} as const;

function useLocalise(lang: Lang) {
  return useCallback(
    (e: unknown): string => {
      if (e instanceof PdfToolError) {
        return (lang === "hi" ? hindiPdfMessage(e.code, e.params) : undefined) ?? e.message;
      }
      return STR[lang].genericError;
    },
    [lang],
  );
}

interface Loaded {
  file: File;
  info: EditFileInfo;
  thumbs: { page: number; url: string }[];
  thumbsFailed: boolean;
}

function usePdfFile(engine: PdfEditEngine, lang: Lang, maxThumbs: number) {
  const localise = useLocalise(lang);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EditResult | null>(null);
  const [phase, setPhase] = useState<"opening" | "processing">("opening");
  const runRef = useRef(0);

  const openFile = useCallback(
    async (file: File) => {
      const run = ++runRef.current;
      setPhase("opening");
      setBusy(true);
      setError(null);
      setResult(null);
      setLoaded((prev) => {
        prev?.thumbs.forEach((t) => URL.revokeObjectURL(t.url));
        return null;
      });
      try {
        const info = await engine.inspect(file);
        if (run !== runRef.current) return;
        let thumbs: { page: number; url: string }[] = [];
        let thumbsFailed = false;
        try {
          thumbs = await engine.thumbs(file, maxThumbs);
        } catch {
          thumbsFailed = true; // e.g. >50 MB: pdf.js cap, pdf-lib still works
        }
        if (run !== runRef.current) {
          thumbs.forEach((t) => URL.revokeObjectURL(t.url));
          return;
        }
        setLoaded({ file, info, thumbs, thumbsFailed });
      } catch (e) {
        if (run === runRef.current) setError(localise(e));
      } finally {
        if (run === runRef.current) setBusy(false);
      }
    },
    [engine, localise, maxThumbs],
  );

  useEffect(
    () => () => {
      runRef.current++;
      setLoaded((prev) => {
        prev?.thumbs.forEach((t) => URL.revokeObjectURL(t.url));
        return null;
      });
    },
    [],
  );

  // Paste a PDF from the clipboard (image tools support paste; PDF tools now do too).
  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const file = Array.from(e.clipboardData?.files ?? []).find(
        (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name),
      );
      if (!file) return;
      e.preventDefault();
      void openFile(file);
    };
    window.addEventListener("paste", handler);
    return () => window.removeEventListener("paste", handler);
  }, [openFile]);

  const runAction = useCallback(
    async (action: () => Promise<EditResult>) => {
      const run = ++runRef.current;
      setPhase("processing");
      setBusy(true);
      setError(null);
      setResult(null);
      try {
        const out = await action();
        // Cancelled while the single pdf-lib call ran: discard the result.
        if (run === runRef.current) setResult(out);
      } catch (e) {
        if (run === runRef.current) setError(localise(e));
      } finally {
        if (run === runRef.current) setBusy(false);
      }
    },
    [localise],
  );

  /** Cancel opening/processing: abandon the run and discard its result. */
  const cancelBusy = useCallback(() => {
    runRef.current++;
    setBusy(false);
    setError(PROGRESS_LABELS[lang].cancelled);
  }, [lang]);

  // Single-call pdf-lib operations have no measurable percentage, so this
  // is honestly indeterminate (no fake %); cancel discards the result.
  const progressNode = busy ? (
    <OperationProgress
      label={phase === "opening" ? STR[lang].opening : STR[lang].processing}
      lang={lang}
      onCancel={cancelBusy}
      note={PROGRESS_LABELS[lang].discardNote}
    />
  ) : null;

  return { loaded, busy, error, setError, result, setResult, openFile, runAction, localise, progressNode };
}

function FilePicker({
  lang, loaded, busy, onFile,
}: {
  lang: Lang; loaded: Loaded | null; busy: boolean; onFile: (f: File) => void;
}) {
  const t = STR[lang];
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onFile(f);
      }}
      className={
        "rounded-lg border-2 border-dashed p-6 text-center " +
        (dragOver ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40" : "border-slate-300 dark:border-slate-600")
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
          if (f) onFile(f);
        }}
      />
      <Button type="button" onClick={() => inputRef.current?.click()} disabled={busy}>
        {busy && !loaded ? t.opening : loaded ? t.change : t.choose}
      </Button>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.dropHint}</p>
      {loaded ? (
        <p role="status" className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          {t.fileInfo(loaded.file.name, loaded.info.pageCount, formatBytes(loaded.file.size))}
        </p>
      ) : null}
    </div>
  );
}

function ResultBox({ lang, result }: { lang: Lang; result: EditResult }) {
  const t = STR[lang];
  const download = () => {
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.fileName;
    document.body.appendChild(a);
    trackToolComplete("download");
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
      <p role="status" className="text-sm text-slate-700 dark:text-slate-200">
        {t.result(result.fileName, formatBytes(result.blob.size))}
      </p>
      {result.warningDetails.map((w) => (
        <p key={w.code} className="text-sm text-amber-700 dark:text-amber-400">
          ⚠️ {(lang === "hi" ? hindiPdfMessage(w.code, w.params) : undefined) ?? w.text}
        </p>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={download}>{t.download}</Button>
        <ShareFileButton fileName={result.fileName} mimeType="application/pdf" getBlob={() => result.blob} />
      </div>
    </div>
  );
}

function ShareRow({ lang, params }: { lang: Lang; params: Record<string, string> }) {
  const t = STR[lang];
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant="secondary"
        onClick={() => void copyText(shareUrl(params)).then(setCopied)}
      >
        {copied ? t.copied : t.share}
      </Button>
      <span className="text-xs text-slate-500 dark:text-slate-400">{t.shareHint}</span>
    </div>
  );
}

function parseOptionalRange(text: string, pageCount: number): number[] {
  return text.trim() === "" ? [] : parsePageRanges(text, pageCount);
}

/* ------------------------------------------------------------------ */
/* Rotate PDF                                                          */
/* ------------------------------------------------------------------ */

const ROTATE_STR = {
  en: {
    tap: "Tap pages to select them, or use ↻ on a page to rotate just that page:",
    rotateSelected: (deg: string, n: number) => `Rotate selected ${deg} (${n})`,
    rotateAll: "Rotate all pages 90°", selectAll: "Select all", clear: "Clear selection",
    reset: "Reset all rotations",
    changed: (n: number) => n === 0 ? "No page rotated yet" : `${n} page${n === 1 ? "" : "s"} will be rotated`,
    apply: "Create rotated PDF",
    page: "Page", rotatePage: (n: number) => `Rotate page ${n} 90 degrees clockwise`,
    selectPage: (n: number) => `Select page ${n}`,
    quality: "Rotation only changes each page's direction flag — pages are not re-rendered, so quality and text stay exactly as they were.",
  },
  hi: {
    tap: "पेज चुनने के लिए टैप करें, या किसी एक पेज को घुमाने के लिए उस पर ↻ दबाएँ:",
    rotateSelected: (deg: string, n: number) => `चुने पेज ${deg} घुमाएँ (${n})`,
    rotateAll: "सभी पेज 90° घुमाएँ", selectAll: "सभी चुनें", clear: "चुनाव हटाएँ",
    reset: "सभी घुमाव रीसेट करें",
    changed: (n: number) => n === 0 ? "अभी कोई पेज नहीं घुमाया" : `${n} पेज घुमाए जाएँगे`,
    apply: "घुमाई हुई PDF बनाएँ",
    page: "पेज", rotatePage: (n: number) => `पेज ${n} को 90 डिग्री घुमाएँ`,
    selectPage: (n: number) => `पेज ${n} चुनें`,
    quality: "घुमाने से सिर्फ़ पेज की दिशा बदलती है — पेज फिर से नहीं बनते, इसलिए क्वालिटी और टेक्स्ट बिल्कुल वैसे ही रहते हैं।",
  },
} as const;

export function RotatePdf({ lang = "en", engine = defaultEngine }: { lang?: Lang; engine?: PdfEditEngine }) {
  const t = STR[lang];
  const r = ROTATE_STR[lang];
  const { loaded, busy, error, result, setResult, openFile, runAction, progressNode } = usePdfFile(engine, lang, 60);
  const [selected, setSelected] = useState<number[]>([]);
  const [deltas, setDeltas] = useState<Record<number, number>>({});

  const open = useCallback(
    (file: File) => {
      setSelected([]);
      setDeltas({});
      void openFile(file);
    },
    [openFile],
  );

  const pageCount = loaded?.info.pageCount ?? 0;
  const changedCount = Object.keys(deltas).length;
  const thumbByPage = useMemo(() => new Map(loaded?.thumbs.map((th) => [th.page, th.url]) ?? []), [loaded]);
  const shownPages = useMemo(
    () => Array.from({ length: Math.min(pageCount, 60) }, (_, i) => i + 1),
    [pageCount],
  );

  const rotatePages = (pages: number[], delta: number) => {
    setDeltas((prev) => applyRotation(prev, pages, delta));
    setResult(null);
  };
  const toggle = (page: number) =>
    setSelected((prev) => (prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page].sort((a, b) => a - b)));

  return (
    <div className="space-y-6">
      <FilePicker lang={lang} loaded={loaded} busy={busy} onFile={open} />
      {progressNode}
      {error ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      {loaded ? (
        <>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{r.tap}</p>
            {loaded.thumbsFailed ? (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.noThumbs}</p>
            ) : null}
            <div className="mt-2 grid max-h-[28rem] grid-cols-3 gap-3 overflow-auto sm:grid-cols-4 md:grid-cols-5">
              {shownPages.map((page) => {
                const active = selected.includes(page);
                const delta = deltas[page] ?? 0;
                const url = thumbByPage.get(page);
                return (
                  <div
                    key={page}
                    className={
                      "rounded-lg border-2 p-1 " +
                      (active
                        ? "border-blue-600 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/50"
                        : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800")
                    }
                  >
                    <button
                      type="button"
                      aria-pressed={active}
                      aria-label={r.selectPage(page)}
                      onClick={() => toggle(page)}
                      className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      {url ? (
                        // eslint-disable-next-line @next/next/no-img-element -- local blob thumbnail
                        <img
                          src={url}
                          alt=""
                          className="mx-auto max-h-36 w-auto transition-transform"
                          style={{ transform: `rotate(${delta}deg)` }}
                        />
                      ) : (
                        <span className="flex h-28 items-center justify-center text-2xl text-slate-500 dark:text-slate-400" aria-hidden>
                          <span style={{ transform: `rotate(${delta}deg)`, display: "inline-block" }}>📄</span>
                        </span>
                      )}
                      <span className="mt-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
                        {active ? "✓ " : ""}{r.page} {page}{delta !== 0 ? ` · +${delta}°` : ""}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={r.rotatePage(page)}
                      onClick={() => rotatePages([page], 90)}
                      className="mt-1 flex min-h-11 w-full items-center justify-center rounded-md border border-slate-200 py-1 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      ↻ 90°
                    </button>
                  </div>
                );
              })}
            </div>
            {pageCount > 60 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.thumbNote(60, pageCount)}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" onClick={() => setSelected(shownPages)}>{r.selectAll}</Button>
            <Button type="button" variant="secondary" onClick={() => setSelected([])}>{r.clear}</Button>
            <Button type="button" variant="secondary" disabled={selected.length === 0} onClick={() => rotatePages(selected, 90)}>
              {r.rotateSelected("90° ↻", selected.length)}
            </Button>
            <Button type="button" variant="secondary" disabled={selected.length === 0} onClick={() => rotatePages(selected, -90)}>
              {r.rotateSelected("90° ↺", selected.length)}
            </Button>
            <Button type="button" variant="secondary" disabled={selected.length === 0} onClick={() => rotatePages(selected, 180)}>
              {r.rotateSelected("180°", selected.length)}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => rotatePages(Array.from({ length: pageCount }, (_, i) => i + 1), 90)}
            >
              {r.rotateAll}
            </Button>
            <Button type="button" variant="secondary" disabled={changedCount === 0} onClick={() => { setDeltas({}); setResult(null); }}>
              {r.reset}
            </Button>
            <span role="status" className="text-sm text-slate-600 dark:text-slate-300">{r.changed(changedCount)}</span>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300">{r.quality}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              disabled={busy || changedCount === 0}
              onClick={() => void runAction(() => engine.rotate(loaded.file, deltas))}
            >
              {busy ? t.processing : r.apply}
            </Button>
          </div>
        </>
      ) : null}

      {result ? <ResultBox lang={lang} result={result} /> : null}
      <p className="text-sm text-slate-500 dark:text-slate-400">🔒 {t.privacy}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Add page numbers                                                    */
/* ------------------------------------------------------------------ */

const NUMBER_STR = {
  en: {
    position: "Position", format: "Format", startAt: "Start numbering at",
    skipFirst: "Skip the first page (cover page) — numbering starts on page 2",
    fontSize: "Font size", colour: "Colour", margin: "Margin from edge",
    marginHint: "In points: 36 pt = about 1.27 cm. Larger margin moves numbers away from the edge.",
    apply: "Add page numbers",
    positions: {
      "top-left": "Top left", "top-centre": "Top centre", "top-right": "Top right",
      "bottom-left": "Bottom left", "bottom-centre": "Bottom centre", "bottom-right": "Bottom right",
    } as Record<NumberPosition, string>,
    formats: {
      plain: "1, 2, 3…", page: "Page 1, Page 2…", "of-total": "1 of 10, 2 of 10…",
      roman: "i, ii, iii… (roman)", "roman-upper": "I, II, III… (roman)",
    } as Record<NumberFormat, string>,
  },
  hi: {
    position: "जगह (Position)", format: "फ़ॉर्मेट", startAt: "नंबर कहाँ से शुरू करें",
    skipFirst: "पहला पेज छोड़ें (कवर पेज) — नंबर पेज 2 से शुरू होंगे",
    fontSize: "फ़ॉन्ट साइज़", colour: "रंग", margin: "मार्जिन (किनारे से दूरी)",
    marginHint: "पॉइंट में: 36 pt = लगभग 1.27 cm। ज़्यादा मार्जिन से नंबर किनारे से दूर जाते हैं।",
    apply: "पेज नंबर लगाएँ",
    positions: {
      "top-left": "ऊपर बाएँ", "top-centre": "ऊपर बीच में", "top-right": "ऊपर दाएँ",
      "bottom-left": "नीचे बाएँ", "bottom-centre": "नीचे बीच में", "bottom-right": "नीचे दाएँ",
    } as Record<NumberPosition, string>,
    formats: {
      plain: "1, 2, 3…", page: "Page 1, Page 2…", "of-total": "1 of 10, 2 of 10…",
      roman: "i, ii, iii… (रोमन)", "roman-upper": "I, II, III… (रोमन)",
    } as Record<NumberFormat, string>,
  },
} as const;

export function AddPageNumbers({ lang = "en", engine = defaultEngine }: { lang?: Lang; engine?: PdfEditEngine }) {
  const t = STR[lang];
  const n = NUMBER_STR[lang];
  const { loaded, busy, error, setError, result, setResult, openFile, runAction, localise, progressNode } = usePdfFile(engine, lang, 1);
  const [options, setOptions] = useState<PageNumberOptions>(DEFAULT_PAGE_NUMBER_OPTIONS);
  const [rangeText, setRangeText] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setOptions((prev) => ({
      ...prev,
      position: enumParam(params, "pos", NUMBER_POSITIONS) ?? prev.position,
      format: enumParam(params, "fmt", NUMBER_FORMATS) ?? prev.format,
      startAt: clamp(Number(params.get("start") ?? prev.startAt), 0, 9999, prev.startAt),
      skipFirstPage: params.get("skip") === "1" ? true : prev.skipFirstPage,
      fontSize: clamp(Number(params.get("size") ?? prev.fontSize), 6, 72, prev.fontSize),
      marginPt: clamp(Number(params.get("margin") ?? prev.marginPt), 0, 144, prev.marginPt),
      colour: /^#[0-9a-f]{6}$/i.test(params.get("colour") ?? "") ? (params.get("colour") as string) : prev.colour,
    }));
  }, []);

  const update = (patch: Partial<PageNumberOptions>) => {
    setOptions((prev) => ({ ...prev, ...patch }));
    setResult(null);
  };

  const apply = () => {
    if (!loaded) return;
    let pages: number[];
    try {
      pages = parseOptionalRange(rangeText, loaded.info.pageCount);
    } catch (e) {
      setError(localise(e));
      return;
    }
    void runAction(() => engine.addNumbers(loaded.file, { ...options, pages }));
  };

  const previewText = formatPageNumber(
    options.startAt + (options.skipFirstPage ? 0 : 0),
    options.startAt + Math.max(0, (loaded?.info.pageCount ?? 10) - 1 - (options.skipFirstPage ? 1 : 0)),
    options.format,
  );
  const previewStyle: React.CSSProperties = {
    position: "absolute",
    color: options.colour,
    fontSize: `${Math.max(9, options.fontSize)}px`,
    ...(options.position.startsWith("top") ? { top: `${options.marginPt / 3}px` } : { bottom: `${options.marginPt / 3}px` }),
    ...(options.position.endsWith("left")
      ? { left: `${options.marginPt / 3}px` }
      : options.position.endsWith("right")
        ? { right: `${options.marginPt / 3}px` }
        : { left: "50%", transform: "translateX(-50%)" }),
  };

  return (
    <div className="space-y-6">
      <FilePicker lang={lang} loaded={loaded} busy={busy} onFile={(f) => void openFile(f)} />
      {progressNode}
      {error ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <div className="grid gap-6 md:grid-cols-[1fr_220px]">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={n.position} htmlFor="pn-position">
              <Select id="pn-position" value={options.position} onChange={(e) => update({ position: e.target.value as NumberPosition })}>
                {NUMBER_POSITIONS.map((p) => <option key={p} value={p}>{n.positions[p]}</option>)}
              </Select>
            </Field>
            <Field label={n.format} htmlFor="pn-format">
              <Select id="pn-format" value={options.format} onChange={(e) => update({ format: e.target.value as NumberFormat })}>
                {NUMBER_FORMATS.map((f) => <option key={f} value={f}>{n.formats[f]}</option>)}
              </Select>
            </Field>
            <Field label={n.startAt} htmlFor="pn-start">
              <Input
                id="pn-start" type="number" min={0} max={9999} value={options.startAt}
                onChange={(e) => update({ startAt: clamp(Number(e.target.value), 0, 9999, 1) })}
              />
            </Field>
            <Field label={`${n.fontSize}: ${options.fontSize} pt`} htmlFor="pn-size">
              <input
                id="pn-size" type="range" min={6} max={36} step={1} value={options.fontSize}
                onChange={(e) => update({ fontSize: Number(e.target.value) })} className="w-full"
              />
            </Field>
            <Field label={n.colour} htmlFor="pn-colour">
              <Input
                id="pn-colour" type="color" value={options.colour}
                onChange={(e) => update({ colour: e.target.value })} className="h-10 w-20 p-1"
              />
            </Field>
            <Field label={`${n.margin}: ${options.marginPt} pt`} htmlFor="pn-margin" hint={n.marginHint}>
              <input
                id="pn-margin" type="range" min={0} max={108} step={6} value={options.marginPt}
                onChange={(e) => update({ marginPt: Number(e.target.value) })} className="w-full"
              />
            </Field>
          </div>
          <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox" checked={options.skipFirstPage}
              onChange={(e) => update({ skipFirstPage: e.target.checked })} className="mt-0.5"
            />
            {n.skipFirst}
          </label>
          <Field label={t.pagesRange} htmlFor="pn-pages" hint={t.pagesHint}>
            <Input
              id="pn-pages" value={rangeText} placeholder="1-3, 5"
              onChange={(e) => { setRangeText(e.target.value); setResult(null); }}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" disabled={!loaded || busy} onClick={apply}>
              {busy && loaded ? t.processing : n.apply}
            </Button>
          </div>
          <ShareRow
            lang={lang}
            params={{
              pos: options.position, fmt: options.format, start: String(options.startAt),
              skip: options.skipFirstPage ? "1" : "0", size: String(options.fontSize),
              margin: String(options.marginPt), colour: options.colour,
            }}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{t.preview}</p>
          <div className="relative mx-auto aspect-[1/1.414] w-full max-w-[220px] overflow-hidden rounded-md border border-slate-300 bg-white dark:border-slate-600">
            {loaded?.thumbs[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob thumbnail
              <img src={loaded.thumbs[0].url} alt="" className="absolute inset-0 h-full w-full object-contain" />
            ) : (
              <div className="absolute inset-4 space-y-2" aria-hidden>
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-1.5 rounded bg-slate-200" style={{ width: `${92 - (i % 4) * 12}%` }} />
                ))}
              </div>
            )}
            {!options.skipFirstPage ? <span style={previewStyle}>{previewText}</span> : null}
          </div>
          {options.skipFirstPage ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {lang === "hi" ? "पहले पेज पर नंबर नहीं लगेगा।" : "No number on the first page."}
            </p>
          ) : null}
        </div>
      </div>

      {result ? <ResultBox lang={lang} result={result} /> : null}
      <p className="text-sm text-slate-500 dark:text-slate-400">🔒 {t.privacy}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Watermark PDF                                                       */
/* ------------------------------------------------------------------ */

const WATERMARK_STR = {
  en: {
    mode: "Watermark type", modeText: "Text", modeImage: "Logo image (PNG/JPG)",
    text: "Watermark text", textHint: "English/Latin letters only (the built-in font has no Hindi). For Hindi text, upload it as a logo image.",
    size: "Text size", opacity: "Opacity", angle: "Angle", colour: "Colour",
    layout: "Layout", layoutSingle: "Single, centred", layoutTile: "Tiled across the page",
    chooseLogo: "Choose logo image", logoHint: "PNG with a transparent background works best. JPG also works, but its white box will show.",
    scale: "Logo width (% of page width)", anchor: "Logo position",
    anchors: { centre: "Centre", "top-left": "Top left", "top-right": "Top right", "bottom-left": "Bottom left", "bottom-right": "Bottom right" } as Record<WatermarkAnchor, string>,
    apply: "Add watermark",
    honesty: "A watermark here is visual only: it does not lock, encrypt or protect the PDF, and anyone can cover or remove it with other software. Don't rely on it for security — use it to label drafts and copies.",
    presets: ["DRAFT", "COPY", "CONFIDENTIAL", "SAMPLE", "FOR REVIEW ONLY"],
  },
  hi: {
    mode: "वॉटरमार्क का प्रकार", modeText: "टेक्स्ट", modeImage: "लोगो फ़ोटो (PNG/JPG)",
    text: "वॉटरमार्क टेक्स्ट", textHint: "सिर्फ़ English/Latin अक्षर (बने-बनाए फ़ॉन्ट में हिंदी नहीं है)। हिंदी टेक्स्ट के लिए उसे लोगो फ़ोटो बनाकर अपलोड करें।",
    size: "टेक्स्ट साइज़", opacity: "पारदर्शिता (Opacity)", angle: "कोण (Angle)", colour: "रंग",
    layout: "लेआउट", layoutSingle: "एक, बीच में", layoutTile: "पूरे पेज पर दोहराया हुआ (Tile)",
    chooseLogo: "लोगो फ़ोटो चुनें", logoHint: "पारदर्शी पृष्ठभूमि वाला PNG सबसे अच्छा रहता है। JPG भी चलेगा, पर उसका सफ़ेद बॉक्स दिखेगा।",
    scale: "लोगो की चौड़ाई (पेज चौड़ाई का %)", anchor: "लोगो की जगह",
    anchors: { centre: "बीच में", "top-left": "ऊपर बाएँ", "top-right": "ऊपर दाएँ", "bottom-left": "नीचे बाएँ", "bottom-right": "नीचे दाएँ" } as Record<WatermarkAnchor, string>,
    apply: "वॉटरमार्क लगाएँ",
    honesty: "यहाँ वॉटरमार्क सिर्फ़ दिखने के लिए है: यह PDF को लॉक, encrypt या सुरक्षित नहीं करता, और कोई भी दूसरे सॉफ़्टवेयर से इसे ढक या हटा सकता है। सुरक्षा के लिए इस पर भरोसा न करें — ड्राफ़्ट और कॉपी पर निशान लगाने के लिए इस्तेमाल करें।",
    presets: ["DRAFT", "COPY", "CONFIDENTIAL", "SAMPLE", "FOR REVIEW ONLY"],
  },
} as const;

export function WatermarkPdf({ lang = "en", engine = defaultEngine }: { lang?: Lang; engine?: PdfEditEngine }) {
  const t = STR[lang];
  const w = WATERMARK_STR[lang];
  const { loaded, busy, error, setError, result, setResult, openFile, runAction, localise, progressNode } = usePdfFile(engine, lang, 1);
  const [mode, setMode] = useState<"text" | "image">("text");
  const [textOptions, setTextOptions] = useState<TextWatermarkOptions>(DEFAULT_TEXT_WATERMARK);
  const [imageOptions, setImageOptions] = useState<ImageWatermarkOptions>(DEFAULT_IMAGE_WATERMARK);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [rangeText, setRangeText] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setMode(enumParam(params, "mode", ["text", "image"] as const) ?? "text");
    setTextOptions((prev) => ({
      ...prev,
      fontSize: clamp(Number(params.get("size") ?? prev.fontSize), 10, 200, prev.fontSize),
      opacity: clamp(Number(params.get("opacity") ?? prev.opacity), 0.02, 1, prev.opacity),
      angleDeg: clamp(Number(params.get("angle") ?? prev.angleDeg), -90, 90, prev.angleDeg),
      layout: enumParam(params, "layout", ["single", "tile"] as const) ?? prev.layout,
      colour: /^#[0-9a-f]{6}$/i.test(params.get("colour") ?? "") ? (params.get("colour") as string) : prev.colour,
    }));
    setImageOptions((prev) => ({
      ...prev,
      opacity: clamp(Number(params.get("opacity") ?? prev.opacity), 0.02, 1, prev.opacity),
      scale: clamp(Number(params.get("scale") ?? prev.scale), 0.05, 1, prev.scale),
      anchor: enumParam(params, "anchor", ["centre", "top-left", "top-right", "bottom-left", "bottom-right"] as const) ?? prev.anchor,
    }));
  }, []);

  useEffect(() => () => { if (logoUrl) URL.revokeObjectURL(logoUrl); }, [logoUrl]);

  const chooseLogo = (file: File) => {
    setLogo(file);
    setLogoUrl(typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : null);
    setResult(null);
  };

  const apply = () => {
    if (!loaded) return;
    let pages: number[];
    try {
      pages = parseOptionalRange(rangeText, loaded.info.pageCount);
    } catch (e) {
      setError(localise(e));
      return;
    }
    if (mode === "text") {
      void runAction(() => engine.watermarkText(loaded.file, { ...textOptions, pages }));
    } else if (logo) {
      void runAction(() => engine.watermarkImage(loaded.file, logo, { ...imageOptions, pages }));
    } else {
      setError(lang === "hi" ? "पहले लोगो फ़ोटो चुनें।" : "Choose a logo image first.");
    }
  };

  const opacityPct = Math.round((mode === "text" ? textOptions.opacity : imageOptions.opacity) * 100);

  return (
    <div className="space-y-6">
      <FilePicker lang={lang} loaded={loaded} busy={busy} onFile={(f) => void openFile(f)} />
      {progressNode}
      {error ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <div className="grid gap-6 md:grid-cols-[1fr_220px]">
        <div className="space-y-4">
          <Field label={w.mode} htmlFor="wm-mode">
            <Select id="wm-mode" value={mode} onChange={(e) => { setMode(e.target.value as "text" | "image"); setResult(null); }}>
              <option value="text">{w.modeText}</option>
              <option value="image">{w.modeImage}</option>
            </Select>
          </Field>

          {mode === "text" ? (
            <>
              <Field label={w.text} htmlFor="wm-text" hint={w.textHint}>
                <Input
                  id="wm-text" value={textOptions.text} maxLength={60}
                  onChange={(e) => { setTextOptions((p) => ({ ...p, text: e.target.value })); setResult(null); }}
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                {w.presets.map((preset) => (
                  <button
                    key={preset} type="button"
                    onClick={() => { setTextOptions((p) => ({ ...p, text: preset })); setResult(null); }}
                    className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={`${w.size}: ${textOptions.fontSize} pt`} htmlFor="wm-size">
                  <input id="wm-size" type="range" min={16} max={140} step={2} value={textOptions.fontSize}
                    onChange={(e) => setTextOptions((p) => ({ ...p, fontSize: Number(e.target.value) }))} className="w-full" />
                </Field>
                <Field label={`${w.angle}: ${textOptions.angleDeg}°`} htmlFor="wm-angle">
                  <input id="wm-angle" type="range" min={-60} max={60} step={5} value={textOptions.angleDeg}
                    onChange={(e) => setTextOptions((p) => ({ ...p, angleDeg: Number(e.target.value) }))} className="w-full" />
                </Field>
                <Field label={w.colour} htmlFor="wm-colour">
                  <Input id="wm-colour" type="color" value={textOptions.colour} className="h-10 w-20 p-1"
                    onChange={(e) => setTextOptions((p) => ({ ...p, colour: e.target.value }))} />
                </Field>
                <Field label={w.layout} htmlFor="wm-layout">
                  <Select id="wm-layout" value={textOptions.layout}
                    onChange={(e) => setTextOptions((p) => ({ ...p, layout: e.target.value as WatermarkLayout }))}>
                    <option value="single">{w.layoutSingle}</option>
                    <option value="tile">{w.layoutTile}</option>
                  </Select>
                </Field>
              </div>
            </>
          ) : (
            <>
              <div>
                <input
                  ref={logoInputRef} type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  className="sr-only" aria-label={w.chooseLogo}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) chooseLogo(f);
                  }}
                />
                <Button type="button" variant="secondary" onClick={() => logoInputRef.current?.click()}>
                  {w.chooseLogo}
                </Button>
                {logo ? (
                  <span role="status" className="ml-3 text-sm text-slate-700 dark:text-slate-200">
                    {logo.name} ({formatBytes(logo.size)})
                  </span>
                ) : null}
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{w.logoHint}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={`${w.scale}: ${Math.round(imageOptions.scale * 100)}%`} htmlFor="wm-scale">
                  <input id="wm-scale" type="range" min={10} max={100} step={5} value={Math.round(imageOptions.scale * 100)}
                    onChange={(e) => setImageOptions((p) => ({ ...p, scale: Number(e.target.value) / 100 }))} className="w-full" />
                </Field>
                <Field label={w.anchor} htmlFor="wm-anchor">
                  <Select id="wm-anchor" value={imageOptions.anchor}
                    onChange={(e) => setImageOptions((p) => ({ ...p, anchor: e.target.value as WatermarkAnchor }))}>
                    {(Object.keys(w.anchors) as WatermarkAnchor[]).map((a) => (
                      <option key={a} value={a}>{w.anchors[a]}</option>
                    ))}
                  </Select>
                </Field>
              </div>
            </>
          )}

          <Field label={`${w.opacity}: ${opacityPct}%`} htmlFor="wm-opacity">
            <input
              id="wm-opacity" type="range" min={5} max={100} step={1} value={opacityPct}
              onChange={(e) => {
                const opacity = Number(e.target.value) / 100;
                if (mode === "text") setTextOptions((p) => ({ ...p, opacity }));
                else setImageOptions((p) => ({ ...p, opacity }));
                setResult(null);
              }}
              className="w-full"
            />
          </Field>

          <Field label={t.pagesRange} htmlFor="wm-pages" hint={t.pagesHint}>
            <Input id="wm-pages" value={rangeText} placeholder="1-3, 5"
              onChange={(e) => { setRangeText(e.target.value); setResult(null); }} />
          </Field>

          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            ⚠️ {w.honesty}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" disabled={!loaded || busy} onClick={apply}>
              {busy && loaded ? t.processing : w.apply}
            </Button>
          </div>
          <ShareRow
            lang={lang}
            params={mode === "text"
              ? { mode, size: String(textOptions.fontSize), opacity: String(textOptions.opacity), angle: String(textOptions.angleDeg), layout: textOptions.layout, colour: textOptions.colour }
              : { mode, opacity: String(imageOptions.opacity), scale: String(imageOptions.scale), anchor: imageOptions.anchor }}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{t.preview}</p>
          <div className="relative mx-auto aspect-[1/1.414] w-full max-w-[220px] overflow-hidden rounded-md border border-slate-300 bg-white dark:border-slate-600">
            {loaded?.thumbs[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob thumbnail
              <img src={loaded.thumbs[0].url} alt="" className="absolute inset-0 h-full w-full object-contain" />
            ) : (
              <div className="absolute inset-4 space-y-2" aria-hidden>
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-1.5 rounded bg-slate-200" style={{ width: `${92 - (i % 4) * 12}%` }} />
                ))}
              </div>
            )}
            {mode === "text" ? (
              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-center font-bold"
                style={{
                  color: textOptions.colour,
                  opacity: textOptions.opacity,
                  fontSize: `${Math.max(12, textOptions.fontSize / 3)}px`,
                  transform: `rotate(${-textOptions.angleDeg}deg)`,
                  textAlign: "center",
                  wordBreak: "break-word",
                }}
              >
                {textOptions.layout === "tile"
                  ? Array.from({ length: 6 }).map((_, i) => <span key={i} className="mx-2">{textOptions.text || "DRAFT"}</span>)
                  : (textOptions.text || "DRAFT")}
              </span>
            ) : logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- local logo preview
              <img
                src={logoUrl} alt="" aria-hidden
                className="absolute object-contain"
                style={{
                  width: `${imageOptions.scale * 100}%`,
                  opacity: imageOptions.opacity,
                  ...(imageOptions.anchor === "centre"
                    ? { left: "50%", top: "50%", transform: "translate(-50%,-50%)" }
                    : {
                        ...(imageOptions.anchor.endsWith("left") ? { left: "6%" } : { right: "6%" }),
                        ...(imageOptions.anchor.startsWith("top") ? { top: "4%" } : { bottom: "4%" }),
                      }),
                }}
              />
            ) : null}
          </div>
        </div>
      </div>

      {result ? <ResultBox lang={lang} result={result} /> : null}
      <p className="text-sm text-slate-500 dark:text-slate-400">🔒 {t.privacy}</p>
    </div>
  );
}

// Re-exported for tests / page copy that formats a selection.
export { formatPageSelection };

/* ------------------------------------------------------------------ */
/* Crop PDF (Batch E)                                                  */
/* ------------------------------------------------------------------ */

const CROP_STR = {
  en: {
    margins: "Trim margins (% of page)",
    left: "Left", right: "Right", top: "Top", bottom: "Bottom",
    preset: "Preset", presetCustom: "Custom",
    presets: { none: "No trim", small: "Trim 5% all sides", scan: "Scan borders (8%)", header: "Hide header/footer (12% top/bottom)" } as Record<string, string>,
    apply: "Create cropped PDF",
    honesty: "Cropping hides the trimmed area; it does not delete it. The hidden content can still be present in the file, so do not use crop to hide secrets — that needs redaction, which this tool does not do.",
    previewNote: "The shaded area will be trimmed. Preview is the first page, approximate.",
  },
  hi: {
    margins: "किनारे काटें (पेज का %)",
    left: "बाएँ", right: "दाएँ", top: "ऊपर", bottom: "नीचे",
    preset: "प्रीसेट", presetCustom: "अपना तय करें",
    presets: { none: "कुछ न काटें", small: "सभी ओर 5% काटें", scan: "स्कैन किनारे (8%)", header: "हेडर/फ़ुटर छिपाएँ (ऊपर-नीचे 12%)" } as Record<string, string>,
    apply: "क्रॉप की गई PDF बनाएँ",
    honesty: "क्रॉप कटा हिस्सा छिपाता है; उसे मिटाता नहीं। छिपा हिस्सा फ़ाइल में फिर भी हो सकता है, इसलिए गुप्त जानकारी छिपाने के लिए क्रॉप न इस्तेमाल करें — उसके लिए redaction (जानकारी स्थायी रूप से मिटाना) चाहिए — क्रॉप वह नहीं है, और यह टूल redaction नहीं करता।",
    previewNote: "छायांकित हिस्सा कटेगा। झलक में पहला पेज दिखता है — सिर्फ़ अंदाज़े के लिए।",
  },
} as const;

const CROP_PRESETS: Record<string, CropMargins> = {
  none: { left: 0, right: 0, top: 0, bottom: 0 },
  small: { left: 5, right: 5, top: 5, bottom: 5 },
  scan: { left: 8, right: 8, top: 8, bottom: 8 },
  header: { left: 0, right: 0, top: 12, bottom: 12 },
};

export function CropPdf({ lang = "en", engine = defaultEngine }: { lang?: Lang; engine?: PdfEditEngine }) {
  const t = STR[lang];
  const c = CROP_STR[lang];
  const { loaded, busy, error, setError, result, setResult, openFile, runAction, localise, progressNode } = usePdfFile(engine, lang, 1);
  const [margins, setMargins] = useState<CropMargins>(DEFAULT_CROP_MARGINS);
  const [rangeText, setRangeText] = useState("");

  const update = (patch: Partial<CropMargins>) => {
    setMargins((prev) => ({ ...prev, ...patch }));
    setResult(null);
  };

  const apply = () => {
    if (!loaded) return;
    let pages: number[];
    try {
      pages = parseOptionalRange(rangeText, loaded.info.pageCount);
    } catch (e) {
      setError(localise(e));
      return;
    }
    void runAction(() => engine.crop(loaded.file, margins, pages));
  };

  const slider = (key: keyof CropMargins, label: string) => (
    <Field label={`${label}: ${margins[key]}%`} htmlFor={`crop-${key}`}>
      <input
        id={`crop-${key}`} type="range" min={0} max={45} step={1} value={margins[key]}
        onChange={(e) => update({ [key]: Number(e.target.value) })} className="w-full accent-blue-600"
      />
    </Field>
  );

  return (
    <div className="space-y-6">
      <FilePicker lang={lang} loaded={loaded} busy={busy} onFile={(f) => void openFile(f)} />
      {progressNode}
      {error ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      <div className="grid gap-6 md:grid-cols-[1fr_220px]">
        <div className="space-y-4">
          <Field label={c.preset} htmlFor="crop-preset">
            <Select
              id="crop-preset" value=""
              onChange={(e) => {
                const preset = CROP_PRESETS[e.target.value];
                if (preset) update(preset);
              }}
            >
              <option value="">{c.presetCustom}</option>
              {Object.keys(CROP_PRESETS).map((k) => (
                <option key={k} value={k}>{c.presets[k]}</option>
              ))}
            </Select>
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{c.margins}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {slider("left", c.left)}
              {slider("right", c.right)}
              {slider("top", c.top)}
              {slider("bottom", c.bottom)}
            </div>
          </fieldset>
          <Field label={t.pagesRange} htmlFor="crop-pages" hint={t.pagesHint}>
            <Input
              id="crop-pages" value={rangeText} placeholder="1-3, 5"
              onChange={(e) => { setRangeText(e.target.value); setResult(null); }}
            />
          </Field>
          <Button type="button" disabled={!loaded || busy} onClick={apply}>
            {busy && loaded ? t.processing : c.apply}
          </Button>
          <ShareRow
            lang={lang}
            params={{ l: String(margins.left), r: String(margins.right), t: String(margins.top), b: String(margins.bottom) }}
          />
          <p className="text-xs text-amber-700 dark:text-amber-300">⚠ {c.honesty}</p>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{t.preview}</p>
          <div className="relative mx-auto aspect-[1/1.414] w-full max-w-[220px] overflow-hidden rounded-md border border-slate-300 bg-white dark:border-slate-600">
            {loaded?.thumbs[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob thumbnail
              <img src={loaded.thumbs[0].url} alt="" className="absolute inset-0 h-full w-full object-contain" />
            ) : (
              <div className="absolute inset-4 space-y-2" aria-hidden>
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-1.5 rounded bg-slate-200" style={{ width: `${92 - (i % 4) * 12}%` }} />
                ))}
              </div>
            )}
            <div
              aria-hidden
              className="absolute border-2 border-blue-600 bg-blue-600/10"
              style={{
                left: `${margins.left}%`, right: `${margins.right}%`,
                top: `${margins.top}%`, bottom: `${margins.bottom}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{c.previewNote}</p>
        </div>
      </div>
      {result ? <ResultBox lang={lang} result={result} /> : null}
      <p className="text-sm text-slate-500 dark:text-slate-400">🔒 {t.privacy}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Protect / unlock PDF (Batch E)                                      */
/* ------------------------------------------------------------------ */

const PROTECT_STR = {
  en: {
    mode: "What do you want to do?",
    modeProtect: "Add a password",
    modeUnlock: "Remove a password I know",
    password: "Password to open the PDF",
    passwordHint: "At least 4 characters; a memorable phrase is stronger. Anyone opening the PDF will need this. If you forget it, the PDF cannot be opened — we cannot recover it.",
    confirm: "Type the password again",
    confirmError: "The two passwords don't match. Type them again carefully.",
    owner: "Owner password (optional)",
    ownerHint: "Controls printing/copying permissions in readers that honour them. Leave blank to use the same password. Permissions are requests to the reader, not a guarantee.",
    allowPrinting: "Allow printing",
    allowCopying: "Allow copying text",
    currentPassword: "Current password",
    currentHint: "Only a password you know can be removed. This tool cannot crack an unknown password.",
    applyProtect: "Protect PDF",
    applyUnlock: "Remove password",
    strength: (label: string) => `Password strength: ${label}`,
    weak: "weak", fair: "fair", strong: "strong",
    show: "Show password",
    aes: "Encryption is AES-256, done entirely in your browser. The password and file never leave this device.",
  },
  hi: {
    mode: "क्या करना है?",
    modeProtect: "पासवर्ड लगाएँ",
    modeUnlock: "पता पासवर्ड हटाएँ",
    password: "PDF खोलने का पासवर्ड",
    passwordHint: "कम से कम 4 अक्षर; याद रहने वाला वाक्यांश मज़बूत होता है। PDF खोलने वाले को यह चाहिए होगा। भूल गए तो PDF नहीं खुलेगी — हम उसे वापस नहीं ला सकते।",
    confirm: "पासवर्ड फिर से लिखें",
    confirmError: "दोनों पासवर्ड मेल नहीं खाते। ध्यान से फिर लिखें।",
    owner: "Owner पासवर्ड (वैकल्पिक)",
    ownerHint: "उन रीडरों में प्रिंट/कॉपी अनुमति तय करता है जो उसे मानते हैं। खाली छोड़ें तो वही पासवर्ड रहेगा। अनुमतियाँ रीडर से अनुरोध हैं, गारंटी नहीं।",
    allowPrinting: "प्रिंट की अनुमति दें",
    allowCopying: "टेक्स्ट कॉपी की अनुमति दें",
    currentPassword: "मौजूदा पासवर्ड",
    currentHint: "सिर्फ़ वही पासवर्ड हट सकता है जो आपको पता हो। यह टूल अनजान पासवर्ड नहीं तोड़ सकता।",
    applyProtect: "PDF सुरक्षित करें",
    applyUnlock: "पासवर्ड हटाएँ",
    strength: (label: string) => `पासवर्ड मज़बूती: ${label}`,
    weak: "कमज़ोर", fair: "ठीक", strong: "मज़बूत",
    show: "पासवर्ड दिखाएँ",
    aes: "एन्क्रिप्शन AES-256 है, पूरी तरह आपके ब्राउज़र में होता है। पासवर्ड और फ़ाइल इस डिवाइस से बाहर नहीं जाते।",
  },
} as const;

function passwordStrength(pw: string): 0 | 1 | 2 {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score >= 4 ? 2 : score >= 2 ? 1 : 0;
}

export function ProtectPdf({ lang = "en", engine = defaultEngine }: { lang?: Lang; engine?: PdfEditEngine }) {
  const t = STR[lang];
  const p = PROTECT_STR[lang];
  const localise = useLocalise(lang);
  const [mode, setMode] = useState<"protect" | "unlock">("protect");
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [owner, setOwner] = useState("");
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EditResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const runRef = useRef(0);

  const pick = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError(null);
  };

  const apply = async () => {
    if (!file || busy) return;
    if (mode === "protect" && password !== confirm) {
      setError(p.confirmError);
      return;
    }
    const run = ++runRef.current;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const out =
        mode === "protect"
          ? await engine.protect(file, {
              userPassword: password,
              ownerPassword: owner || undefined,
              allowPrinting,
              allowCopying,
            })
          : await engine.unlock(file, password);
      if (run === runRef.current) setResult(out);
    } catch (e) {
      if (run === runRef.current) setError(localise(e));
    } finally {
      if (run === runRef.current) setBusy(false);
    }
  };

  const strength = passwordStrength(password);
  const strengthLabel = [p.weak, p.fair, p.strong][strength];

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={
          "rounded-lg border-2 border-dashed p-6 text-center " +
          (dragOver ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40" : "border-slate-300 dark:border-slate-600")
        }
      >
        <input
          ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only"
          aria-label={t.choose}
          onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }}
        />
        <Button type="button" onClick={() => inputRef.current?.click()} disabled={busy}>
          {file ? t.change : t.choose}
        </Button>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.dropHint}</p>
        {file ? (
          <p role="status" className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            {file.name} · {formatBytes(file.size)}
          </p>
        ) : null}
      </div>
      {error ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <Field label={p.mode} htmlFor="protect-mode">
        <Select id="protect-mode" value={mode} onChange={(e) => { setMode(e.target.value as "protect" | "unlock"); setResult(null); setError(null); }}>
          <option value="protect">{p.modeProtect}</option>
          <option value="unlock">{p.modeUnlock}</option>
        </Select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={mode === "protect" ? p.password : p.currentPassword}
          htmlFor="protect-password"
          hint={mode === "protect" ? p.passwordHint : p.currentHint}
        >
          <Input
            id="protect-password" type={show ? "text" : "password"} autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
          {mode === "protect" && password ? (
            <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
              {p.strength(strengthLabel)}
            </span>
          ) : null}
        </Field>
        {mode === "protect" ? (
          <>
            <Field label={p.confirm} htmlFor="protect-confirm">
              <Input
                id="protect-confirm" type={show ? "text" : "password"} autoComplete="new-password"
                value={confirm} onChange={(e) => setConfirm(e.target.value)}
              />
            </Field>
            <Field label={p.owner} htmlFor="protect-owner" hint={p.ownerHint}>
              <Input
                id="protect-owner" type={show ? "text" : "password"} autoComplete="new-password"
                value={owner} onChange={(e) => setOwner(e.target.value)}
              />
            </Field>
            <div className="space-y-2 self-end pb-1">
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={allowPrinting} onChange={(e) => setAllowPrinting(e.target.checked)} className="h-4 w-4 accent-blue-600" />
                {p.allowPrinting}
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={allowCopying} onChange={(e) => setAllowCopying(e.target.checked)} className="h-4 w-4 accent-blue-600" />
                {p.allowCopying}
              </label>
            </div>
          </>
        ) : null}
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-4 w-4 accent-blue-600" />
        {p.show}
      </label>

      <Button type="button" disabled={!file || busy || !password} onClick={() => void apply()}>
        {busy ? t.processing : mode === "protect" ? p.applyProtect : p.applyUnlock}
      </Button>
      {busy ? (
        <OperationProgress
          label={t.processing}
          lang={lang}
          onCancel={() => { runRef.current++; setBusy(false); setError(PROGRESS_LABELS[lang].cancelled); }}
          note={PROGRESS_LABELS[lang].discardNote}
        />
      ) : null}
      <p className="text-xs text-slate-500 dark:text-slate-400">{p.aes}</p>
      {result ? <ResultBox lang={lang} result={result} /> : null}
      <p className="text-sm text-slate-500 dark:text-slate-400">🔒 {t.privacy}</p>
    </div>
  );
}
