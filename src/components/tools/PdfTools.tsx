"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { Field, Input } from "@/components/ui/Input";
import { formatBytes, reductionPercent } from "@/lib/image-compression";
import { formatPageSelection } from "@/lib/pdf-pages";
import { ENGLISH_PDF_LABELS, HINDI_PDF_LABELS, hindiPdfMessage } from "@/lib/pdf-labels";
import { isHeicFile, prepareImageFile } from "@/lib/heic";
import { createZipBlob, dedupeFileNames } from "@/lib/zip";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { PROGRESS_LABELS, type ProgressInfo } from "@/lib/progress-labels";
// Type-only import: pdf-lib (≈170 kB) is loaded on demand when files are added / run.
import type { ImageOrientation, ImagePageSize, PdfFileInfo, PdfMode, PdfResult, PdfToolError } from "@/lib/pdf-tools";

const MODE_ORDER: PdfMode[] = ["merge", "split", "compress", "images", "optimize"];
const TARGET_PRESETS = [100, 200, 500, 1024];

interface Item {
  id: number;
  file: File;
  info?: PdfFileInfo;
  removed: number[];
  rotations: Record<number, number>;
  imageRotation: number;
  thumb?: string;
}

interface ShownResult extends PdfResult {
  mode: PdfMode;
  inputBytes: number;
  fileCount: number;
}

let nextId = 1;

export function PdfTools({ fixedMode, lang = "en" }: { fixedMode?: PdfMode; lang?: "en" | "hi" }) {
  const labels = lang === "hi" ? HINDI_PDF_LABELS : ENGLISH_PDF_LABELS;
  // Lib errors/warnings carry codes; render them in Hindi on Hindi pages.
  const localiseError = useCallback((e: unknown): string => {
    if (e instanceof Error && e.name === "PdfToolError") {
      const coded = e as PdfToolError;
      return (lang === "hi" ? hindiPdfMessage(coded.code, coded.params) : undefined) ?? e.message;
    }
    return labels.genericError;
  }, [lang, labels.genericError]);
  const [mode, setMode] = useState<PdfMode>(fixedMode ?? "merge");
  const [items, setItems] = useState<Item[]>([]);
  const [splitMethod, setSplitMethod] = useState<"select" | "ranges" | "every">("select");
  const [splitRange, setSplitRange] = useState("1-3, 5");
  const [splitGroups, setSplitGroups] = useState("1-3; 4-6");
  const [everyN, setEveryN] = useState("2");
  const [together, setTogether] = useState(false);
  const [targetKb, setTargetKb] = useState(200);
  const [customKb, setCustomKb] = useState("");
  const [pageSize, setPageSize] = useState<ImagePageSize>("a4");
  const [orientation, setOrientation] = useState<ImageOrientation>("auto");
  const [marginMm, setMarginMm] = useState(10);
  const [result, setResult] = useState<ShownResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<ProgressInfo | null>(null);
  const cancelRef = useRef({ cancelled: false });
  const [dragId, setDragId] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const runIdRef = useRef(0);

  const current = labels.modes[mode];
  const multi = mode === "merge" || mode === "images";

  const reset = useCallback(() => {
    runIdRef.current++;
    setResult(null);
    setError(null);
  }, []);

  const addFiles = useCallback(
    async (incoming: File[]) => {
      reset();
      const errors: string[] = [];
      const accepted: Item[] = [];
      for (const file of incoming) {
        if (file.size === 0) { errors.push(labels.emptyFile(file.name)); continue; }
        if (mode === "images") {
          const isJpgPng = /\.(jpe?g|png)$/i.test(file.name) || ["image/jpeg", "image/png"].includes(file.type);
          if (!isJpgPng && !isHeicFile(file)) {
            errors.push(labels.notImage(file.name)); continue;
          }
          // HEIC photos are decoded to JPG on the device (lazy decoder).
          let prepared = file;
          if (isHeicFile(file)) {
            try {
              prepared = await prepareImageFile(file);
            } catch {
              errors.push(labels.heicError(file.name)); continue;
            }
          }
          accepted.push({ id: nextId++, file: prepared, removed: [], rotations: {}, imageRotation: 0, thumb: typeof URL.createObjectURL === "function" ? URL.createObjectURL(prepared) : undefined });
        } else {
          if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
            errors.push(labels.notPdf(file.name)); continue;
          }
          accepted.push({ id: nextId++, file, removed: [], rotations: {}, imageRotation: 0 });
        }
      }
      if (errors.length) setError(errors.join(" "));
      if (!accepted.length) return;
      setItems((prev) => (multi ? [...prev, ...accepted] : accepted.slice(0, 1)));
      if (mode !== "images") {
        // Inspect in the background: page counts/sizes for chips + specific errors
        // (password, damaged, renamed file) before the user presses the button.
        try {
          const pdf = await import("@/lib/pdf-tools");
          for (const item of accepted) {
            try {
              const info = await pdf.inspectPdfFile(item.file);
              setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, info } : p)));
            } catch (e) {
              setItems((prev) => prev.filter((p) => p.id !== item.id));
              setError(localiseError(e));
            }
          }
        } catch { /* inspection is best-effort; run() re-validates */ }
      }
    },
    [labels, mode, multi, reset, localiseError],
  );

  const move = useCallback((id: number, dir: -1 | 1) => {
    reset();
    setItems((prev) => {
      const i = prev.findIndex((p) => p.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }, [reset]);

  const dropOn = useCallback((targetId: number) => {
    if (dragId === null || dragId === targetId) return;
    reset();
    setItems((prev) => {
      const from = prev.findIndex((p) => p.id === dragId);
      const to = prev.findIndex((p) => p.id === targetId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setDragId(null);
  }, [dragId, reset]);

  const selectedPages = useMemo(() => {
    const info = items[0]?.info;
    if (!info) return [];
    if (splitRange.trim().toLowerCase() === "all") return info.pages.map((p) => p.page);
    const set = new Set<number>();
    for (const part of splitRange.split(",")) {
      const m = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
      if (!m) continue;
      const a = Number(m[1]); const b = m[2] ? Number(m[2]) : a;
      for (let p = Math.min(a, b); p <= Math.max(a, b) && p <= info.pageCount; p++) if (p >= 1) set.add(p);
    }
    return [...set].sort((x, y) => x - y);
  }, [items, splitRange]);

  const toggleSplitPage = (page: number) => {
    reset();
    const next = selectedPages.includes(page)
      ? selectedPages.filter((p) => p !== page)
      : [...selectedPages, page];
    setSplitRange(formatPageSelection(next));
  };

  const effectiveTargetKb = customKb.trim() ? Number(customKb) : targetKb;

  const run = useCallback(async () => {
    const runId = ++runIdRef.current;
    cancelRef.current = { cancelled: false };
    setProgress(null);
    setBusy(true); setError(null); setResult(null);
    // Real per-unit progress from the lib (files/outputs/images/steps);
    // optimize is a single re-save, so it stays honestly indeterminate.
    const opts = {
      cancelFlag: cancelRef.current,
      onProgress: (p: ProgressInfo) => { if (runId === runIdRef.current) setProgress(p); },
    };
    try {
      const pdf = await import("@/lib/pdf-tools");
      let r: PdfResult;
      if (mode === "merge") {
        r = await pdf.mergePdfItems(items.map((i) => ({ file: i.file, removedPages: i.removed, rotations: i.rotations })), opts);
      } else if (mode === "split") {
        if (splitMethod === "ranges") r = await pdf.splitPdfRanges(items[0].file, splitGroups, opts);
        else if (splitMethod === "every") r = await pdf.splitPdfEveryN(items[0].file, Number(everyN), opts);
        else r = await pdf.splitPdfFile(items[0].file, splitRange, together, opts);
      } else if (mode === "compress") {
        r = await pdf.compressPdfToKb(items[0].file, effectiveTargetKb, undefined, opts);
      } else if (mode === "images") {
        r = await pdf.imagesToPdf(
          items.map((i) => ({ file: i.file, rotation: i.imageRotation })),
          { pageSize, orientation, marginMm },
          opts,
        );
      } else {
        r = await pdf.optimizePdfFile(items[0].file);
      }
      if (runId !== runIdRef.current) return;
      // Single-call modes (optimize) cannot abort mid-save; cancelling
      // discards the finished result instead of showing it.
      if (cancelRef.current.cancelled) { setError(PROGRESS_LABELS[lang].cancelled); return; }
      setResult({ ...r, mode, inputBytes: items.reduce((s, i) => s + i.file.size, 0), fileCount: items.length });
    } catch (e) {
      if (runId !== runIdRef.current) return;
      setError(localiseError(e));
    } finally {
      if (runId === runIdRef.current) { setBusy(false); setProgress(null); }
    }
  }, [effectiveTargetKb, everyN, items, marginMm, mode, orientation, pageSize, splitGroups, splitMethod, splitRange, together, localiseError, lang]);

  const download = useCallback((blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fileName;
    document.body.appendChild(a); trackToolComplete("download"); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }, []);

  /** All split outputs in one ZIP (store-only; PDFs don't deflate much). */
  const downloadZip = useCallback(async () => {
    if (!result || result.outputs.length < 2) return;
    const blob = await createZipBlob(
      result.outputs.map((o) => ({ name: o.fileName, blob: o.blob })),
    );
    download(blob, "split-pdf-files.zip");
  }, [result, download]);

  // Output names deduped for display/download (split ranges can collide).
  const outputNames = result ? dedupeFileNames(result.outputs.map((o) => o.fileName)) : [];

  const keptPages = items.reduce((s, i) => s + Math.max(0, (i.info?.pageCount ?? 0) - i.removed.length), 0);
  const ready =
    mode === "merge" ? items.length >= 2 && keptPages > 0
    : mode === "images" ? items.length >= 1
    : items.length === 1;
  const outputBytes = result?.outputs.reduce((s, o) => s + o.blob.size, 0) ?? 0;

  const chipClass = (active: boolean, removed = false) =>
    "flex min-h-14 w-12 flex-col items-center justify-center rounded-md border px-1 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
    (removed
      ? "border-red-300 bg-red-50 text-red-700 line-through dark:text-red-400 dark:border-red-800 dark:bg-red-950/40"
      : active
        ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200"
        : "border-slate-300 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300");

  return (
    <div className="space-y-6">
      {fixedMode ? null : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label="PDF action">
          {MODE_ORDER.map((m) => (
            <button key={m} type="button" aria-pressed={mode === m}
              onClick={() => { reset(); setBusy(false); setMode(m); setItems([]); }}
              className={"rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
                (mode === m
                  ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700")}>
              {labels.modes[m].label}
            </button>
          ))}
        </div>
      )}

      <div
        className="rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-600"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); void addFiles(Array.from(e.dataTransfer.files)); }}
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">{current.hint}</p>
        <input ref={inputRef} type="file"
          accept={mode === "images" ? ".jpg,.jpeg,.png,.heic,.heif,image/jpeg,image/png,image/heic,image/heif" : ".pdf,application/pdf"}
          multiple={multi} className="hidden"
          aria-label={mode === "images" ? labels.chooseImages : labels.choosePdf}
          onChange={(e) => { void addFiles(e.target.files ? Array.from(e.target.files) : []); e.target.value = ""; }} />
        <Button type="button" variant="secondary" className="mt-4" onClick={() => inputRef.current?.click()}>
          {items.length && multi ? labels.addMore : mode === "merge" ? labels.choosePdfs : mode === "images" ? labels.chooseImages : labels.choosePdf}
        </Button>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{labels.dropHint}</p>
        {mode === "merge" && items.length === 1 ? (
          <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">{labels.needTwo}</p>
        ) : null}
        {mode === "merge" && items.length > 0 ? (
          <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            {labels.totalReadout(items.length, keptPages, formatBytes(items.reduce((s, i) => s + i.file.size, 0)))}
          </p>
        ) : null}
      </div>

      {items.length > 0 ? (
        <ol className="space-y-3">
          {items.map((item, idx) => (
            <li key={item.id}
              draggable={multi}
              onDragStart={() => setDragId(item.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); dropOn(item.id); }}
              className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                {item.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.thumb} alt="" className="h-14 w-11 shrink-0 rounded object-cover"
                    style={{ transform: `rotate(${item.imageRotation}deg)` }} />
                ) : null}
                <span className="min-w-0 flex-1 break-all text-sm text-slate-700 dark:text-slate-200">
                  {multi ? `${idx + 1}. ` : ""}{item.file.name}{" "}
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({formatBytes(item.file.size)}{item.info ? ` · ${item.info.pageCount} ${item.info.pageCount === 1 ? labels.page : labels.pages}` : ""})
                  </span>
                </span>
                {multi ? (
                  <>
                    <button type="button" aria-label={`${labels.moveUp}: ${item.file.name}`} disabled={idx === 0}
                      onClick={() => move(item.id, -1)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm disabled:opacity-30">↑</button>
                    <button type="button" aria-label={`${labels.moveDown}: ${item.file.name}`} disabled={idx === items.length - 1}
                      onClick={() => move(item.id, 1)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm disabled:opacity-30">↓</button>
                  </>
                ) : null}
                {mode === "images" ? (
                  <button type="button" aria-label={`${labels.rotatePage}: ${item.file.name}`}
                    onClick={() => { reset(); setItems((p) => p.map((x) => x.id === item.id ? { ...x, imageRotation: (x.imageRotation + 90) % 360 } : x)); }}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm">↻</button>
                ) : null}
                <button type="button" aria-label={`${labels.remove}: ${item.file.name}`}
                  onClick={() => { reset(); if (item.thumb && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(item.thumb); setItems((p) => p.filter((x) => x.id !== item.id)); }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm text-red-600 dark:text-red-400">✕</button>
              </div>

              {mode === "merge" && item.info ? (
                <div className="mt-3">
                  <div className="flex max-h-44 flex-wrap gap-2 overflow-auto">
                    {item.info.pages.map((p) => {
                      const removed = item.removed.includes(p.page);
                      const rot = item.rotations[p.page] ?? 0;
                      return (
                        <span key={p.page} className="flex flex-col items-center gap-1">
                          <button type="button" aria-pressed={!removed}
                            aria-label={`${removed ? labels.keepPage : labels.removePage} ${p.page} (${p.widthPt}×${p.heightPt} pt)`}
                            title={`${p.widthPt}×${p.heightPt} pt${rot ? ` · ${rot}°` : ""}`}
                            onClick={() => { reset(); setItems((prev) => prev.map((x) => x.id === item.id
                              ? { ...x, removed: removed ? x.removed.filter((n) => n !== p.page) : [...x.removed, p.page] } : x)); }}
                            className={chipClass(!removed, removed)}
                            style={{ aspectRatio: `${Math.max(p.widthPt, 1)} / ${Math.max(p.heightPt, 1)}` }}>
                            {p.page}{rot ? <span aria-hidden>↻{rot}°</span> : null}
                          </button>
                          <button type="button" aria-label={`${labels.rotatePage} ${p.page}`}
                            onClick={() => { reset(); setItems((prev) => prev.map((x) => x.id === item.id
                              ? { ...x, rotations: { ...x.rotations, [p.page]: ((x.rotations[p.page] ?? 0) + 90) % 360 } } : x)); }}
                            className="rounded px-1 text-xs text-slate-500">↻</button>
                        </span>
                      );
                    })}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{labels.pageChipNote}</p>
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}

      {mode === "split" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2" role="group" aria-label={labels.splitMethod}>
            {([["select", labels.splitSelect], ["ranges", labels.splitRanges], ["every", labels.splitEvery]] as const).map(([v, label]) => (
              <button key={v} type="button" aria-pressed={splitMethod === v}
                onClick={() => { reset(); setSplitMethod(v); }}
                className={"rounded-lg border px-2 py-2 text-xs font-medium sm:text-sm " +
                  (splitMethod === v
                    ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200"
                    : "border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200")}>
                {label}
              </button>
            ))}
          </div>
          {splitMethod === "select" ? (
            <>
              <Field label={labels.pagesToExtract} htmlFor="split-range" hint={labels.pagesHint}>
                <Input id="split-range" value={splitRange}
                  onChange={(e) => { reset(); setSplitRange(e.target.value); }} placeholder="1-3, 5, 8-10" />
              </Field>
              {items[0]?.info ? (
                <div>
                  <p className="mb-2 text-sm text-slate-700 dark:text-slate-200">
                    {labels.tapPages} <span className="text-xs text-slate-500">({labels.selectedCount(selectedPages.length)})</span>
                  </p>
                  <div className="flex max-h-52 flex-wrap gap-2 overflow-auto">
                    {items[0].info.pages.map((p) => (
                      <button key={p.page} type="button" aria-pressed={selectedPages.includes(p.page)}
                        aria-label={`${labels.page} ${p.page} (${p.widthPt}×${p.heightPt} pt)`}
                        title={`${p.widthPt}×${p.heightPt} pt`}
                        onClick={() => toggleSplitPage(p.page)}
                        className={chipClass(selectedPages.includes(p.page))}
                        style={{ aspectRatio: `${Math.max(p.widthPt, 1)} / ${Math.max(p.heightPt, 1)}` }}>
                        {p.page}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Button type="button" size="sm" variant="secondary"
                      onClick={() => { reset(); setSplitRange("all"); }}>{labels.selectAll}</Button>
                    <Button type="button" size="sm" variant="secondary"
                      onClick={() => { reset(); setSplitRange(""); }}>{labels.clearSelection}</Button>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{labels.pageChipNote}</p>
                </div>
              ) : null}
              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={together}
                  onChange={(e) => { reset(); setTogether(e.target.checked); }}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span>{labels.keepTogether}</span>
              </label>
            </>
          ) : splitMethod === "ranges" ? (
            <Field label={labels.rangesLabel} htmlFor="split-groups" hint={labels.rangesHint}>
              <Input id="split-groups" value={splitGroups}
                onChange={(e) => { reset(); setSplitGroups(e.target.value); }} placeholder="1-3; 4-6; 8" />
            </Field>
          ) : (
            <Field label={labels.everyLabel} htmlFor="split-every" hint={labels.everyHint}>
              <Input id="split-every" inputMode="numeric" value={everyN}
                onChange={(e) => { reset(); setEveryN(e.target.value); }} placeholder="2" />
            </Field>
          )}
        </div>
      ) : null}

      {mode === "compress" ? (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{labels.targetLabel}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={labels.targetLabel}>
            {TARGET_PRESETS.map((kb) => (
              <button key={kb} type="button" aria-pressed={!customKb && targetKb === kb}
                onClick={() => { reset(); setTargetKb(kb); setCustomKb(""); }}
                className={"rounded-lg border px-3 py-2 text-sm font-medium " +
                  (!customKb && targetKb === kb
                    ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200"
                    : "border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200")}>
                {kb >= 1024 ? "1 MB" : `${kb} KB`}
              </button>
            ))}
          </div>
          <Field label={labels.customKb} htmlFor="custom-kb" hint={labels.targetHint}>
            <Input id="custom-kb" inputMode="numeric" value={customKb} placeholder="200"
              onChange={(e) => { reset(); setCustomKb(e.target.value); }} />
          </Field>
          {items[0] ? (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {formatBytes(items[0].file.size)}{items[0].info ? ` · ${items[0].info.pageCount} ${labels.pages}` : ""} → ≤ {effectiveTargetKb} KB
            </p>
          ) : null}
        </div>
      ) : null}

      {mode === "images" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={labels.pageSize} htmlFor="img-page-size">
            <select id="img-page-size" value={pageSize} onChange={(e) => { reset(); setPageSize(e.target.value as ImagePageSize); }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
              <option value="a4">{labels.sizeA4}</option>
              <option value="letter">{labels.sizeLetter}</option>
              <option value="fit">{labels.sizeFit}</option>
            </select>
          </Field>
          <Field label={labels.orientation} htmlFor="img-orientation">
            <select id="img-orientation" value={orientation} onChange={(e) => { reset(); setOrientation(e.target.value as ImageOrientation); }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
              <option value="auto">{labels.orientAuto}</option>
              <option value="portrait">{labels.orientPortrait}</option>
              <option value="landscape">{labels.orientLandscape}</option>
            </select>
          </Field>
          <Field label={labels.margin} htmlFor="img-margin">
            <select id="img-margin" value={marginMm} onChange={(e) => { reset(); setMarginMm(Number(e.target.value)); }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
              <option value={0}>{labels.noMargin}</option>
              <option value={10}>10 mm</option>
              <option value={20}>20 mm</option>
            </select>
          </Field>
        </div>
      ) : null}

      {error ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      <Button type="button" onClick={run} disabled={busy || !ready}>
        {busy ? labels.processing : current.action}
      </Button>

      {busy ? (
        <OperationProgress
          label={labels.processing}
          lang={lang}
          done={progress?.done}
          total={progress?.total}
          onCancel={() => { cancelRef.current.cancelled = true; }}
          cancelLabel={mode === "optimize" ? PROGRESS_LABELS[lang].cancel : PROGRESS_LABELS[lang].cancelRemaining}
          note={mode === "optimize" ? PROGRESS_LABELS[lang].discardNote : undefined}
        />
      ) : null}

      {result ? (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <p role="status" className="text-sm text-slate-700 dark:text-slate-200">
            {result.mode === "merge" ? labels.mergedResult(result.fileCount, result.outputs[0].pageCount)
            : result.mode === "split" ? (
                result.outputs.length === 1 && result.outputs[0].pageCount > 1
                  ? labels.extractedTogether(result.outputs[0].pageCount)
                  : result.outputs.some((o) => o.pageCount > 1)
                    ? labels.splitFiles(result.outputs.length)
                    : labels.extractedEach(result.outputs.length))
            : result.mode === "compress" ? (
                result.metTarget
                  ? labels.compressedMet(formatBytes(result.inputBytes), formatBytes(outputBytes), Math.round((result.targetBytes ?? 0) / 1000))
                  : labels.compressedMissed(formatBytes(result.inputBytes), formatBytes(outputBytes), Math.round((result.targetBytes ?? 0) / 1000)))
            : result.mode === "images" ? labels.imagesResult(result.outputs[0].pageCount, formatBytes(outputBytes))
            : outputBytes < result.inputBytes * 0.99
              ? labels.optimizedSmaller(reductionPercent(result.inputBytes, outputBytes), formatBytes(result.inputBytes), formatBytes(outputBytes))
              : labels.optimizedNoGain(formatBytes(result.inputBytes), formatBytes(outputBytes))}
          </p>
          {result.warnings.length > 0 ? (
            <ul className="space-y-1 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              {result.warnings.map((w, i) => {
                const detail = result.warningDetails?.[i];
                const text = lang === "hi" && detail ? (hindiPdfMessage(detail.code, detail.params) ?? w) : w;
                return <li key={w}>⚠ {text}</li>;
              })}
            </ul>
          ) : null}
          {result.outputs.length > 1 ? (
            <Button type="button" onClick={downloadZip}>
              {labels.downloadZip(result.outputs.length)}
            </Button>
          ) : null}
          <ul className="max-h-80 space-y-2 overflow-auto">
            {result.outputs.map((o, i) => (
              <li key={outputNames[i]} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 dark:bg-slate-900">
                <span className="min-w-0 break-all text-sm text-slate-700 dark:text-slate-200">
                  {outputNames[i]}{" "}
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({o.pageCount} {o.pageCount === 1 ? labels.page : labels.pages}, {formatBytes(o.blob.size)})
                  </span>
                </span>
                <span className="flex shrink-0 gap-2">
                  <Button type="button" size="sm" variant="secondary" onClick={() => download(o.blob, outputNames[i])}>
                    {labels.download}
                  </Button>
                  <ShareFileButton fileName={outputNames[i]} mimeType={o.blob.type} getBlob={() => o.blob} size="sm" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
