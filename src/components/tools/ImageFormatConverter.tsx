"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { PROGRESS_LABELS } from "@/lib/progress-labels";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { Field, Select } from "@/components/ui/Input";
import {
  MAX_IMAGE_BYTES,
  compressImage,
  convertedFileName,
  CONVERT_QUALITY,
  defaultConversionTarget,
  detectImageFormat,
  formatBytes,
  validateImageFile,
  OUTPUT_FORMAT_LABELS,
  reductionPercent,
  type OutputFormat,
} from "@/lib/image-compression";
import { useImagePaste } from "./useImagePaste";
import { BatchImages } from "./BatchImages";
import { isHeicFile, prepareImageFile } from "@/lib/heic";
import { HINDI_CONVERTER_LABELS } from "@/lib/image-labels-hi";

interface ConversionResult {
  url: string;
  blob: Blob;
  width: number;
  height: number;
  /** Format the result was encoded in (the selector may have changed since). */
  format: OutputFormat;
  /** Quality the result was encoded at, 0..1 (lossy formats only). */
  quality: number;
}

const FORMATS: OutputFormat[] = ["image/jpeg", "image/png", "image/webp"];

/** Widget labels; Hindi copy lives in src/lib/image-labels-hi.ts (drafted, not native-reviewed). */
export interface ConverterLabels {
  dropPrompt: string; choose: string; pasteHint: string;
  errHeic: string; errTooLarge: (mb: number) => string; errEmpty: string; errNotImage: string; errOpen: string;
  convertTo: string; sameAsOriginal: string; quality: (pct: number) => string;
  pngLossless: string; qualityHint: string; converting: string; convert: string;
  original: string; convertedTo: (format: string) => string;
  convertedNote: (format: string, pct: number | null) => string;
  sameSize: (size: string) => string; smallerBefore: string; smallerWord: string; smallerAfter: (from: string, to: string) => string;
  largerNote: (from: string, to: string) => string; compressorLink: string; largerEnd: string;
  download: string; compressorHref: string;
}

export const ENGLISH_CONVERTER_LABELS: ConverterLabels = {
  dropPrompt: "Drag & drop a JPG, PNG, WebP or HEIC image here, or",
  choose: "Choose image",
  pasteHint: "You can also paste an image with Ctrl+V (Cmd+V on a Mac).",
  errHeic: "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to \u201CMost Compatible\u201D and retake it.",
  errTooLarge: (mb) => `That file is over ${mb} MB, which is too large to process safely on a phone. Shrink or re-export it first, then try again.`,
  errEmpty: "That file is empty or damaged, so it can't be opened. Try a different copy of the image.",
  errNotImage: "Please choose a JPG, PNG, WebP or HEIC image.",
  errOpen: "Couldn't open that image. It may be damaged — try a different copy.",
  convertTo: "Convert to",
  sameAsOriginal: " (same as original)",
  quality: (pct) => `Quality: ${pct}%`,
  pngLossless: "PNG is lossless; quality is ignored.",
  qualityHint: "Lower quality makes a smaller file. 85–92% usually looks identical.",
  converting: "Converting…",
  convert: "Convert image",
  original: "Original",
  convertedTo: (f) => `Converted to ${f}`,
  convertedNote: (f, pct) => `Converted to ${f}${pct !== null ? ` at ${pct}% quality` : ""} without changing the image dimensions.`,
  sameSize: (size) => `The new file is about the same size as the original (${size}).`,
  smallerBefore: "The new file is",
  smallerWord: "smaller",
  smallerAfter: (from, to) => ` (${from} → ${to}).`,
  largerNote: (from, to) => `The new file is larger than the original (${from} → ${to}). That's normal for some conversions, such as a screenshot to JPG or a photo to PNG. To make it smaller, try WebP or the`,
  compressorLink: "image compressor",
  largerEnd: ".",
  download: "Download converted image",
  compressorHref: "/tools/image-compressor",
};

export function ImageFormatConverter({
  labels,
  lang = "en",
}: {
  labels?: ConverterLabels;
  lang?: "en" | "hi";
}) {
  const t = labels ?? (lang === "hi" ? HINDI_CONVERTER_LABELS : ENGLISH_CONVERTER_LABELS);
  const [file, setFile] = useState<File | null>(null);
  const [inputFormat, setInputFormat] = useState<OutputFormat | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(CONVERT_QUALITY);
  const [originalDims, setOriginalDims] = useState<{ width: number; height: number } | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Bumped whenever the file or target format changes, so a conversion that finishes late
  // for an earlier file/format is discarded instead of shown under the new one.
  const runIdRef = useRef(0);
  // Which run currently owns the busy state, so a stale run finishing late
  // doesn't clear a newer run's spinner (or leave its own stuck on).
  const activeRunRef = useRef(0);

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
    };
  }, [originalUrl]);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const onSelectFiles = useCallback(async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const myRun = ++runIdRef.current;
    setError(null);
    setResult(null);
    const problem = validateImageFile(selected);
    const wasHeic = isHeicFile(selected);
    if (problem || (!wasHeic && !detectImageFormat(selected))) {
      setFile(null);
      setInputFormat(null);
      setOriginalUrl(null);
      setOriginalDims(null);
      setError(
        problem === "too-large"
          ? t.errTooLarge(Math.round(MAX_IMAGE_BYTES / (1024 * 1024)))
          : problem === "empty"
            ? t.errEmpty
            : t.errNotImage,
      );
      return;
    }
    // HEIC photos are decoded to JPG on the device (lazy decoder chunk);
    // converting HEIC -> JPG is then a real conversion, not a re-save.
    let prepared: File;
    try {
      prepared = await prepareImageFile(selected);
    } catch {
      if (myRun === runIdRef.current) setError(t.errHeic);
      return;
    }
    if (myRun !== runIdRef.current) return;
    const detected = wasHeic ? null : detectImageFormat(prepared);
    setFile(prepared);
    setInputFormat(detected);
    // Don't default to re-saving in the same format; keep the user's choice otherwise.
    if (detected) {
      setFormat((current) => (current === detected ? defaultConversionTarget(detected) : current));
    }
    const url = URL.createObjectURL(prepared);
    setOriginalUrl(url);
    setOriginalDims(null);
    const img = new Image();
    img.onload = () => setOriginalDims({ width: img.naturalWidth, height: img.naturalHeight });
    img.src = url;
  }, [t]);

  useImagePaste(onSelectFiles);

  const convert = useCallback(async () => {
    if (!file) return;
    const runId = ++runIdRef.current;
    activeRunRef.current = runId;
    setBusy(true);
    setError(null);
    try {
      const converted = await compressImage(file, { format, quality });
      if (runId !== runIdRef.current) return; // file or format changed meanwhile
      setResult({
        url: URL.createObjectURL(converted.blob),
        blob: converted.blob,
        width: converted.width,
        height: converted.height,
        format,
        quality,
      });
    } catch {
      if (runId !== runIdRef.current) return;
      // Browser decode errors are technical and English-only; show our own message instead.
      setError(t.errOpen);
    } finally {
      if (activeRunRef.current === runId) setBusy(false);
    }
  }, [file, format, quality, t]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setDragOver(false);
      onSelectFiles(Array.from(event.dataTransfer.files ?? []));
    },
    [onSelectFiles],
  );

  const download = useCallback(() => {
    if (!result || !file) return;
    const anchor = document.createElement("a");
    anchor.href = result.url;
    anchor.download = convertedFileName(file.name, result.format);
    document.body.appendChild(anchor);
    trackToolComplete("download");
    anchor.click();
    anchor.remove();
  }, [file, result]);

  return (
    <div className="space-y-6">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={
          "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors " +
          (dragOver
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
            : "border-slate-300 dark:border-slate-600")
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {t.dropPrompt}
        </p>
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={() => inputRef.current?.click()}
        >
          {t.choose}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
          className="hidden"
          aria-label={t.choose}
          onChange={(event) => onSelectFiles(Array.from(event.target.files ?? []))}
        />
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {t.pasteHint}
        </p>
        {file ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {file.name} — {formatBytes(file.size)}
            {originalDims ? ` (${originalDims.width}×${originalDims.height} px)` : ""}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}

      {file ? (
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
          <label htmlFor="image-output-format" className="flex w-full max-w-xs flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t.convertTo}
            </span>
            <Select
              id="image-output-format"
              value={format}
              onChange={(event) => {
                const selectedFormat = FORMATS.find((candidate) => candidate === event.target.value);
                if (selectedFormat) {
                  runIdRef.current++;
                  setFormat(selectedFormat);
                  setResult(null);
                }
              }}
            >
              {FORMATS.map((outputFormat) => (
                <option key={outputFormat} value={outputFormat}>
                  {OUTPUT_FORMAT_LABELS[outputFormat]}
                  {outputFormat === inputFormat ? t.sameAsOriginal : ""}
                </option>
              ))}
            </Select>
          </label>
          <Field
            label={t.quality(Math.round(quality * 100))}
            htmlFor="convert-quality"
            hint={
              format === "image/png" ? t.pngLossless : t.qualityHint
            }
          >
            <input
              id="convert-quality"
              type="range"
              min={0.1}
              max={1}
              step={0.01}
              value={quality}
              disabled={format === "image/png"}
              onChange={(event) => setQuality(Number(event.target.value))}
              className="w-48 accent-blue-600 disabled:opacity-40"
            />
          </Field>
          <Button type="button" onClick={convert} disabled={busy}>
            {busy ? t.converting : t.convert}
          </Button>
          {busy ? (
            <OperationProgress
              label={t.converting}
              lang={lang}
              onCancel={() => { runIdRef.current++; activeRunRef.current = runIdRef.current; setBusy(false); setError(PROGRESS_LABELS[lang].cancelled); }}
              note={PROGRESS_LABELS[lang].discardNote}
            />
          ) : null}
        </div>
      ) : null}

      {originalUrl && result ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <figure className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={originalUrl} alt={t.original} className="mx-auto max-h-64 w-auto" />
            <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
              {t.original} — {formatBytes(file?.size ?? 0)}
              {originalDims ? ` (${originalDims.width}×${originalDims.height} px)` : ""}
            </figcaption>
          </figure>
          <figure className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.url} alt={t.convertedTo(OUTPUT_FORMAT_LABELS[result.format])} className="mx-auto max-h-64 w-auto" />
            <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
              {OUTPUT_FORMAT_LABELS[result.format]} — {formatBytes(result.blob.size)} ({result.width}×
              {result.height})
            </figcaption>
          </figure>
        </div>
      ) : null}

      {result && file ? (
        <div className="flex flex-col items-start gap-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
          <p className="text-sm text-slate-700 dark:text-slate-200">
            {t.convertedNote(
              OUTPUT_FORMAT_LABELS[result.format],
              result.format !== "image/png" ? Math.round(result.quality * 100) : null,
            )}
          </p>
          <p role="status" className="text-sm text-slate-700 dark:text-slate-200">
            {Math.abs(result.blob.size - file.size) <= file.size * 0.01 ? (
              <>{t.sameSize(formatBytes(result.blob.size))}</>
            ) : result.blob.size < file.size ? (
              <>
                {t.smallerBefore}{" "}
                <strong className="text-green-700 dark:text-green-400">
                  {reductionPercent(file.size, result.blob.size)}% {t.smallerWord}
                </strong>{" "}
                {t.smallerAfter(formatBytes(file.size), formatBytes(result.blob.size))}
              </>
            ) : (
              <>
                {t.largerNote(formatBytes(file.size), formatBytes(result.blob.size))}{" "}
                <a href={t.compressorHref} className="text-blue-600 underline">
                  {t.compressorLink}
                </a>
                {t.largerEnd}
              </>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={download}>
              {t.download}
            </Button>
            <ShareFileButton
              fileName={convertedFileName(file.name, result.format)}
              mimeType={result.blob.type}
              getBlob={() => result.blob}
            />
          </div>
        </div>
      ) : null}
      <BatchImages variant="convert" lang={lang} />
    </div>
  );
}
