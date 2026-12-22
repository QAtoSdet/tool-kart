"use client";

/**
 * Batch image compress/convert panel (Batch E, 21 Dec 2026), embedded in
 * the image compressor and format converter pages instead of a separate
 * batch page, so the two existing tools keep their search intent.
 * Sequential processing, per-file status, honest failures, ZIP download.
 * Hindi copy drafted, NOT native-reviewed.
 */
import { useCallback, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { Field, Select } from "@/components/ui/Input";
import {
  compressImage,
  formatBytes,
  OUTPUT_FORMAT_LABELS,
  type OutputFormat,
} from "@/lib/image-compression";
import {
  BATCH_MAX_DIMENSIONS,
  MAX_BATCH_IMAGES,
  batchOutputName,
  planBatch,
  processBatchSequentially,
  summariseBatch,
  type BatchOutcome,
  type BatchPlanItem,
} from "@/lib/batch-images";
import { prepareImageFile } from "@/lib/heic";
import { createZipBlob, dedupeFileNames } from "@/lib/zip";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { PROGRESS_LABELS } from "@/lib/progress-labels";

interface BatchResult {
  blob: Blob;
  width: number;
  height: number;
  name: string;
}

const STR = {
  en: {
    title: "Batch: up to 20 images at once",
    intro: "Choose several images and apply the same settings to all of them, one by one on your device. Nothing is uploaded. Files that fail are listed with the reason — the rest still finish.",
    choose: "Choose multiple images",
    format: "Output format",
    quality: (pct: number) => `Quality: ${pct}%`,
    maxDim: "Max dimension (longest side)",
    keepOriginal: "Keep original size",
    px: (n: number) => `${n} px`,
    run: (n: number) => `Process ${n} image${n === 1 ? "" : "s"}`,
    working: "Working…",
    downloadZip: (n: number) => `Download all ${n} as ZIP`,
    download: "Download",
    summary: (done: number, from: string, to: string, pct: number) =>
      `${done} done — ${from} → ${to} (${pct}% smaller overall).`,
    failedNote: (n: number) => `${n} file(s) could not be processed; see the reason under each name.`,
    skipped: "Skipped",
    overCap: `Only the first ${MAX_BATCH_IMAGES} images are processed in one batch. Run the rest as a second batch.`,
    empty: "That file is empty or damaged.",
    tooLarge: "That file is over 25 MB — too large to process safely on a phone.",
    unsupported: "Not a JPG, PNG, WebP or HEIC image.",
    heic: "This HEIC photo couldn't be opened on this device.",
    decode: "Couldn't open this image. It may be damaged.",
    statusReady: "Ready",
    statusCancelled: "Cancelled",
    statusWorking: "Working…",
    statusDone: "Done",
  },
  hi: {
    title: "बैच: एक साथ 20 फ़ोटो तक",
    intro: "कई फ़ोटो चुनें और सभी पर एक जैसी सेटिंग लगाएँ — आपके डिवाइस पर एक-एक करके। कुछ भी अपलोड नहीं होता। जो फ़ाइल न हो पाए, उसका कारण लिखा आएगा — बाकी फिर भी पूरी होंगी।",
    choose: "कई फ़ोटो चुनें",
    format: "आउटपुट फ़ॉर्मेट",
    quality: (pct: number) => `क्वालिटी: ${pct}%`,
    maxDim: "अधिकतम पिक्सल साइज़ (सबसे लंबी भुजा)",
    keepOriginal: "मूल पिक्सल साइज़ रखें",
    px: (n: number) => `${n} px`,
    run: (n: number) => `${n} फ़ोटो प्रोसेस करें`,
    working: "काम हो रहा है…",
    downloadZip: (n: number) => `सभी ${n} ZIP में डाउनलोड करें`,
    download: "डाउनलोड",
    summary: (done: number, from: string, to: string, pct: number) =>
      `${done} हो गईं — ${from} → ${to} (कुल ${pct}% छोटी)।`,
    failedNote: (n: number) => `${n} फ़ाइल प्रोसेस नहीं हो सकीं; हर नाम के नीचे कारण देखें।`,
    skipped: "छोड़ी गई",
    overCap: `एक बैच में सिर्फ़ पहली ${MAX_BATCH_IMAGES} फ़ोटो प्रोसेस होती हैं। बाकी दूसरे बैच में करें।`,
    empty: "यह फ़ाइल खाली या खराब है।",
    tooLarge: "यह फ़ाइल 25 MB से बड़ी है — फ़ोन पर सुरक्षित प्रोसेस के लिए बहुत बड़ी।",
    unsupported: "यह JPG, PNG, WebP या HEIC फ़ोटो नहीं है।",
    heic: "यह HEIC फ़ोटो इस डिवाइस पर नहीं खुल सकी।",
    decode: "यह फ़ोटो नहीं खुल सकी। शायद खराब है।",
    statusReady: "तैयार",
    statusCancelled: "रद्द किया गया",
    statusWorking: "काम हो रहा है…",
    statusDone: "हो गया",
  },
} as const;

const FORMATS: OutputFormat[] = ["image/jpeg", "image/webp", "image/png"];

export function BatchImages({
  variant,
  lang = "en",
}: {
  variant: "compress" | "convert";
  lang?: "en" | "hi";
}) {
  const t = STR[lang];
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(variant === "compress" ? 0.7 : 0.92);
  const [maxDim, setMaxDim] = useState<number>(variant === "compress" ? 1920 : 0);
  const [outcomes, setOutcomes] = useState<BatchOutcome<BatchResult>[]>([]);
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef({ cancelled: false });
  const inputRef = useRef<HTMLInputElement>(null);

  const problemMessage = useCallback(
    (item: BatchPlanItem): string => {
      switch (item.problem) {
        case "over-cap": return t.overCap;
        case "empty": return t.empty;
        case "too-large": return t.tooLarge;
        default: return t.unsupported;
      }
    },
    [t],
  );

  const run = useCallback(async () => {
    if (files.length === 0 || busy) return;
    cancelRef.current = { cancelled: false };
    setBusy(true);
    const plan = planBatch(files);
    const snapshot = { format, quality, maxDim };
    try {
      await processBatchSequentially<BatchResult>(
        plan,
        async (file) => {
          let prepared: File;
          try {
            prepared = await prepareImageFile(file);
          } catch {
            throw new Error(t.heic);
          }
          try {
            const res = await compressImage(prepared, {
              quality: snapshot.quality,
              format: snapshot.format,
              // Longest-side cap: fitWithin inside compressImage keeps the
              // shape and never upscales.
              maxWidth: snapshot.maxDim > 0 ? snapshot.maxDim : undefined,
              maxHeight: snapshot.maxDim > 0 ? snapshot.maxDim : undefined,
            });
            return {
              blob: res.blob,
              width: res.width,
              height: res.height,
              name: batchOutputName(file.name, snapshot.format),
            };
          } catch (e) {
            throw new Error(e instanceof Error && e.message === t.heic ? t.heic : t.decode);
          }
        },
        setOutcomes,
        problemMessage,
        cancelRef.current,
      );
    } finally {
      setBusy(false);
    }
  }, [files, busy, format, quality, maxDim, problemMessage, t]);

  const summary = summariseBatch(
    outcomes.map((o) => ({
      status: o.status,
      originalBytes: o.file.size,
      outputBytes: o.result?.blob.size,
    })),
  );

  const downloadOne = (outcome: BatchOutcome<BatchResult>) => {
    if (!outcome.result) return;
    const url = URL.createObjectURL(outcome.result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = outcome.result.name;
    document.body.appendChild(a);
    trackToolComplete("download");
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const makeZipBlob = async (): Promise<Blob | null> => {
    const done = outcomes.filter((o) => o.result);
    if (done.length < 2) return null;
    const names = dedupeFileNames(done.map((o) => o.result!.name));
    return createZipBlob(done.map((o, i) => ({ name: names[i], blob: o.result!.blob })));
  };

  const downloadZip = async () => {
    const blob = await makeZipBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = variant === "compress" ? "compressed-images.zip" : "converted-images.zip";
    document.body.appendChild(a);
    trackToolComplete("download");
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  return (
    <section aria-label={t.title} className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t.title}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.intro}</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
          {t.choose}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          aria-label={t.choose}
          onChange={(e) => {
            setFiles(Array.from(e.target.files ?? []));
            setOutcomes([]);
            e.target.value = "";
          }}
        />
        {files.length > 0 ? (
          <span className="pb-2 text-sm text-slate-500 dark:text-slate-400">
            {files.length} · {formatBytes(files.reduce((s, f) => s + f.size, 0))}
          </span>
        ) : null}
      </div>
      {files.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t.format} htmlFor={`batch-format-${variant}`}>
              <Select id={`batch-format-${variant}`} value={format} onChange={(e) => setFormat(e.target.value as OutputFormat)}>
                {FORMATS.map((f) => (
                  <option key={f} value={f}>{OUTPUT_FORMAT_LABELS[f]}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.quality(Math.round(quality * 100))} htmlFor={`batch-quality-${variant}`}>
              <input
                id={`batch-quality-${variant}`}
                type="range" min={0.1} max={1} step={0.05} value={quality}
                disabled={format === "image/png"}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600 disabled:opacity-40"
              />
            </Field>
            <Field label={t.maxDim} htmlFor={`batch-maxdim-${variant}`}>
              <Select id={`batch-maxdim-${variant}`} value={maxDim} onChange={(e) => setMaxDim(Number(e.target.value))}>
                {BATCH_MAX_DIMENSIONS.map((n) => (
                  <option key={n} value={n}>{n === 0 ? t.keepOriginal : t.px(n)}</option>
                ))}
              </Select>
            </Field>
          </div>
          <Button type="button" onClick={run} disabled={busy}>
            {busy ? t.working : t.run(Math.min(files.length, MAX_BATCH_IMAGES))}
          </Button>
          {busy ? (
            <OperationProgress
              label={t.working}
              lang={lang}
              done={outcomes.filter((o) => o.status === "done" || o.status === "error" || o.status === "skipped" || o.status === "cancelled").length}
              total={outcomes.length || Math.min(files.length, MAX_BATCH_IMAGES)}
              onCancel={() => { cancelRef.current.cancelled = true; }}
              cancelLabel={PROGRESS_LABELS[lang].cancelRemaining}
            />
          ) : null}
        </>
      ) : null}

      {outcomes.length > 0 ? (
        <div className="space-y-3">
          <p aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">
            {busy
              ? t.working
              : summary.done > 0
                ? t.summary(summary.done, formatBytes(summary.originalBytes), formatBytes(summary.outputBytes), summary.savedPercent)
                : ""}
            {!busy && summary.failed + summary.skipped > 0
              ? ` ${t.failedNote(summary.failed + summary.skipped)}`
              : ""}
          </p>
          {summary.done > 1 ? (
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={downloadZip}>
                {t.downloadZip(summary.done)}
              </Button>
              <ShareFileButton
                fileName={variant === "compress" ? "compressed-images.zip" : "converted-images.zip"}
                mimeType="application/zip"
                getBlob={makeZipBlob}
              />
            </div>
          ) : null}
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
            {outcomes.map((o, i) => (
              <li key={`${o.file.name}-${i}`} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-800 dark:text-slate-100">{o.file.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatBytes(o.file.size)}
                    {o.result
                      ? ` → ${formatBytes(o.result.blob.size)} · ${o.result.width} × ${o.result.height} px · ${t.statusDone}`
                      : o.status === "working"
                        ? ` · ${t.statusWorking}`
                        : o.status === "ready"
                          ? ` · ${t.statusReady}`
                          : o.status === "cancelled"
                            ? ` · ${t.statusCancelled}`
                            : ""}
                  </p>
                  {o.error ? (
                    <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                      {o.status === "skipped" ? `${t.skipped}: ` : ""}{o.error}
                    </p>
                  ) : null}
                </div>
                {o.result ? (
                  <Button type="button" variant="secondary" onClick={() => downloadOne(o)}>
                    {t.download}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
