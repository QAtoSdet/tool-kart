"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { PROGRESS_LABELS } from "@/lib/progress-labels";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { Field, Input, Select } from "@/components/ui/Input";
import {
  MAX_IMAGE_BYTES,
  compressImage,
  dimensionsFromPhysical,
  formatBytes,
  linkedDimension,
  outputFileName,
  reductionPercent,
  scaleDimensions,
  validateImageFile,
  OUTPUT_FORMAT_LABELS,
  type Dimensions,
  type OutputFormat,
  type PhysicalUnit,
} from "@/lib/image-compression";
import { useImagePaste } from "./useImagePaste";
import { BatchImages } from "./BatchImages";
import { prepareImageFile } from "@/lib/heic";
import { ImageCropper, ENGLISH_CROP_LABELS, type CropLabels } from "./ImageCropper";
import { HINDI_COMPRESSOR_LABELS } from "@/lib/image-labels-hi";
import type { CropSelection } from "@/lib/image-compression";

interface ResultState {
  url: string;
  blob: Blob;
  width: number;
  height: number;
  format: OutputFormat;
}

const FORMATS: OutputFormat[] = ["image/jpeg", "image/webp", "image/png"];

type ResizeMode = "max-width" | "exact" | "percent" | "physical";

/** Centre-crop shapes for the exact/physical modes ("none" = keep the whole photo). */
const CROP_SHAPES: { value: string; aspect?: number }[] = [
  { value: "none" },
  { value: "passport", aspect: 3.5 / 4.5 },
  { value: "square", aspect: 1 },
  { value: "wide", aspect: 16 / 9 },
  { value: "signature", aspect: 140 / 60 },
];

/** Widget labels; Hindi copy lives in src/lib/image-labels-hi.ts (drafted, not native-reviewed). */
export interface CompressorLabels {
  dropPrompt: string; choose: string; pasteHint: string;
  errHeic: string; errTooLarge: (mb: number) => string; errEmpty: string; errNotImage: string; errOpen: string;
  outputFormat: string; quality: (pct: number) => string; pngLossless: string;
  resizeBy: string; resizeModes: Record<ResizeMode, string>;
  maxWidth: string; maxWidthHint: string; maxWidthPlaceholder: string;
  widthPx: string; heightPx: string; keepAspect: string; exactNote: string;
  percentLabel: string; percentHint: (w: number, h: number) => string;
  width: string; height: string; unit: string; inches: string; dpi: string;
  physicalHint: (w: number, h: number) => string; physicalPrompt: string; dpiNote: string;
  cropShape: string; cropShapeHint: string; cropShapes: Record<string, string>;
  invalidSize: string; compressing: string; compress: string;
  original: string; compressed: string;
  reducedBefore: string; reducedAfter: (from: string, to: string) => string;
  notSmaller: (size: string) => string; download: string; crop: CropLabels;
}

export const ENGLISH_COMPRESSOR_LABELS: CompressorLabels = {
  dropPrompt: "Drag & drop an image here, or",
  choose: "Choose image",
  pasteHint: "You can also paste an image with Ctrl+V (Cmd+V on a Mac).",
  errHeic: "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to \u201CMost Compatible\u201D and retake it.",
  errTooLarge: (mb) => `That file is over ${mb} MB, which is too large to process safely on a phone. Shrink or re-export it first, then try again.`,
  errEmpty: "That file is empty or damaged, so it can't be opened. Try a different copy of the image.",
  errNotImage: "Please choose an image file (JPG, PNG or WebP).",
  errOpen: "Couldn't open that image. It may be damaged — try a different copy.",
  outputFormat: "Output format",
  quality: (pct) => `Quality: ${pct}%`,
  pngLossless: "PNG is lossless; quality is ignored.",
  resizeBy: "Resize by",
  resizeModes: { "max-width": "Max width (keep shape)", exact: "Exact pixels", percent: "Percentage", physical: "Centimetres / millimetres" },
  maxWidth: "Max width (px)", maxWidthHint: "Leave blank to keep original.", maxWidthPlaceholder: "e.g. 1280",
  widthPx: "Width (px)", heightPx: "Height (px)", keepAspect: "Keep aspect ratio",
  exactNote: "If the exact shape differs from your photo, frame it below or the centre is used — never stretched either way.",
  percentLabel: "New size (% of original)",
  percentHint: (w, h) => `That makes it ${w} × ${h} px.`,
  width: "Width", height: "Height", unit: "Unit", inches: "inches", dpi: "Resolution (DPI)",
  physicalHint: (w, h) => `That is ${w} × ${h} pixels. Frame it below or the centre is used, never stretched.`,
  physicalPrompt: "Enter a width, height and DPI to see the pixel size.",
  dpiNote: "Most forms that ask for centimetres accept 200–300 DPI.",
  cropShape: "Crop shape (optional)",
  cropShapeHint: "Locks the framing shape below. Useful when a form wants a passport or square shape.",
  cropShapes: {
    none: "No crop — keep the whole photo",
    passport: "Passport photo (3.5 × 4.5 cm shape)",
    square: "Square (1:1)",
    wide: "Wide (16:9)",
    signature: "Signature strip (wide and short)",
  },
  invalidSize: "Enter a valid size above before compressing.",
  compressing: "Compressing…", compress: "Compress image",
  original: "Original", compressed: "Compressed",
  reducedBefore: "Reduced by",
  reducedAfter: (from, to) => ` — from ${from} to ${to}.`,
  notSmaller: (size) => `The output (${size}) isn't smaller. Try lower quality, a smaller size, or a different format.`,
  download: "Download",
  crop: ENGLISH_CROP_LABELS,
};

export function ImageCompressor({
  labels,
  lang = "en",
}: {
  labels?: CompressorLabels;
  lang?: "en" | "hi";
}) {
  const t = labels ?? (lang === "hi" ? HINDI_COMPRESSOR_LABELS : ENGLISH_COMPRESSOR_LABELS);
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [originalDims, setOriginalDims] = useState<Dimensions | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(0.7);
  const [mode, setMode] = useState<ResizeMode>("max-width");
  const [maxWidth, setMaxWidth] = useState<string>("");
  const [exactWidth, setExactWidth] = useState<string>("");
  const [exactHeight, setExactHeight] = useState<string>("");
  const [aspectLock, setAspectLock] = useState(true);
  const [percent, setPercent] = useState<string>("50");
  const [physWidth, setPhysWidth] = useState<string>("3.5");
  const [physHeight, setPhysHeight] = useState<string>("4.5");
  const [physUnit, setPhysUnit] = useState<PhysicalUnit>("cm");
  const [dpi, setDpi] = useState<string>("300");
  const [cropShape, setCropShape] = useState<string>("none");
  const [cropSelection, setCropSelection] = useState<CropSelection | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const runIdRef = useRef(0);
  // Which run currently owns the busy state, so a stale run finishing late
  // doesn't clear a newer run's spinner (or leave its own stuck on).
  const activeRunRef = useRef(0);

  // Revoke object URLs when they change/unmount to avoid memory leaks.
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
    if (problem) {
      setFile(null);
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
    // HEIC photos are decoded to JPG on the device (lazy decoder chunk).
    let f: File;
    try {
      f = await prepareImageFile(selected);
    } catch {
      if (myRun === runIdRef.current) setError(t.errHeic);
      return;
    }
    if (myRun !== runIdRef.current) return;
    setCropSelection(null);
    setFile(f);
    const url = URL.createObjectURL(f);
    setOriginalUrl(url);
    setOriginalDims(null);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      setOriginalDims(dims);
      // Prefill the exact-size boxes with the current size as a starting point.
      setExactWidth(String(dims.width));
      setExactHeight(String(dims.height));
    };
    img.src = url;
  }, [t]);

  useImagePaste(onSelectFiles);

  /** Output pixel size for the current mode, or null when the inputs aren't usable yet. */
  const plannedDims = useCallback((): Dimensions | null => {
    switch (mode) {
      case "exact": {
        const w = Number(exactWidth);
        const h = Number(exactHeight);
        return w > 0 && h > 0 ? { width: Math.round(w), height: Math.round(h) } : null;
      }
      case "percent": {
        const p = Number(percent);
        return p > 0 && originalDims ? scaleDimensions(originalDims, p) : null;
      }
      case "physical": {
        const dims = dimensionsFromPhysical(Number(physWidth), Number(physHeight), physUnit, Number(dpi));
        return dims.width > 0 && dims.height > 0 ? dims : null;
      }
      default:
        return null; // max-width keeps the aspect ratio; handled by fitWithin in the lib.
    }
  }, [originalDims, mode, exactWidth, exactHeight, percent, physWidth, physHeight, physUnit, dpi]);

  const planned = plannedDims();
  const cropAspect = CROP_SHAPES.find((s) => s.value === cropShape)?.aspect;

  const runCompression = useCallback(async () => {
    if (!file) return;
    const runId = ++runIdRef.current;
    activeRunRef.current = runId;
    setBusy(true);
    setError(null);
    try {
      const dims = plannedDims();
      const parsedMax = maxWidth.trim() ? Number(maxWidth) : undefined;
      const res = await compressImage(file, {
        quality,
        format,
        crop: cropSelection ?? undefined,
        ...(mode === "max-width"
          ? { maxWidth: parsedMax && parsedMax > 0 ? parsedMax : undefined, cropToAspect: cropAspect }
          : dims
            ? { exactWidth: dims.width, exactHeight: dims.height, cropToAspect: cropAspect }
            : {}),
      });
      if (runId !== runIdRef.current) return;
      const url = URL.createObjectURL(res.blob);
      setResult({ url, blob: res.blob, width: res.width, height: res.height, format });
    } catch {
      if (runId !== runIdRef.current) return;
      // Browser decode errors are technical and English-only; show our own message instead.
      setError(t.errOpen);
    } finally {
      if (activeRunRef.current === runId) setBusy(false);
    }
  }, [file, quality, format, maxWidth, mode, plannedDims, cropAspect, cropSelection, t]);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      onSelectFiles(Array.from(e.dataTransfer.files ?? []));
    },
    [onSelectFiles],
  );

  const download = useCallback(() => {
    if (!result || !file) return;
    const a = document.createElement("a");
    a.href = result.url;
    a.download = outputFileName(file.name, result.format);
    document.body.appendChild(a);
    trackToolComplete("download");
    a.click();
    a.remove();
  }, [result, file]);

  const isLossy = format !== "image/png";
  const exactInvalid = mode !== "max-width" && !!file && !planned;

  const onExactChange = (side: "width" | "height", value: string) => {
    if (side === "width") setExactWidth(value);
    else setExactHeight(value);
    if (aspectLock && originalDims && Number(value) > 0) {
      const linked = linkedDimension(originalDims, side, Number(value));
      if (side === "width") setExactHeight(String(linked));
      else setExactWidth(String(linked));
    }
  };

  return (
    <div className="space-y-6">
      {/* Drop zone / file picker */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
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
          accept="image/*"
          className="hidden"
          aria-label={t.choose}
          onChange={(e) => onSelectFiles(Array.from(e.target.files ?? []))}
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
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t.outputFormat} htmlFor="format">
              <Select
                id="format"
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputFormat)}
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {OUTPUT_FORMAT_LABELS[f]}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label={t.quality(Math.round(quality * 100))}
              htmlFor="quality"
              hint={isLossy ? undefined : t.pngLossless}
            >
              <input
                id="quality"
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={quality}
                disabled={!isLossy}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600 disabled:opacity-40"
              />
            </Field>

            <Field label={t.resizeBy} htmlFor="resize-mode">
              <Select
                id="resize-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as ResizeMode)}
              >
                <option value="max-width">{t.resizeModes["max-width"]}</option>
                <option value="exact">{t.resizeModes.exact}</option>
                <option value="percent">{t.resizeModes.percent}</option>
                <option value="physical">{t.resizeModes.physical}</option>
              </Select>
            </Field>
          </div>

          {mode === "max-width" ? (
            <Field label={t.maxWidth} htmlFor="maxWidth" hint={t.maxWidthHint}>
              <Input
                id="maxWidth"
                type="number"
                min={1}
                inputMode="numeric"
                placeholder={t.maxWidthPlaceholder}
                className="sm:w-48"
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
              />
            </Field>
          ) : null}

          {mode === "exact" ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-end gap-3">
                <Field label={t.widthPx} htmlFor="exact-width">
                  <Input
                    id="exact-width"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    className="w-32"
                    value={exactWidth}
                    onChange={(e) => onExactChange("width", e.target.value)}
                  />
                </Field>
                <Field label={t.heightPx} htmlFor="exact-height">
                  <Input
                    id="exact-height"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    className="w-32"
                    value={exactHeight}
                    onChange={(e) => onExactChange("height", e.target.value)}
                  />
                </Field>
                <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={aspectLock}
                    onChange={(e) => setAspectLock(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  {t.keepAspect}
                </label>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.exactNote}
              </p>
            </div>
          ) : null}

          {mode === "percent" ? (
            <Field
              label={t.percentLabel}
              htmlFor="resize-percent"
              hint={planned ? t.percentHint(planned.width, planned.height) : undefined}
            >
              <Input
                id="resize-percent"
                type="number"
                min={1}
                max={400}
                inputMode="numeric"
                className="sm:w-48"
                value={percent}
                onChange={(e) => setPercent(e.target.value)}
              />
            </Field>
          ) : null}

          {mode === "physical" ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-end gap-3">
                <Field label={t.width} htmlFor="phys-width">
                  <Input
                    id="phys-width"
                    type="number"
                    min={0}
                    step="0.1"
                    inputMode="decimal"
                    className="w-28"
                    value={physWidth}
                    onChange={(e) => setPhysWidth(e.target.value)}
                  />
                </Field>
                <Field label={t.height} htmlFor="phys-height">
                  <Input
                    id="phys-height"
                    type="number"
                    min={0}
                    step="0.1"
                    inputMode="decimal"
                    className="w-28"
                    value={physHeight}
                    onChange={(e) => setPhysHeight(e.target.value)}
                  />
                </Field>
                <Field label={t.unit} htmlFor="phys-unit">
                  <Select
                    id="phys-unit"
                    value={physUnit}
                    onChange={(e) => setPhysUnit(e.target.value as PhysicalUnit)}
                  >
                    <option value="cm">cm</option>
                    <option value="mm">mm</option>
                    <option value="in">{t.inches}</option>
                  </Select>
                </Field>
                <Field label={t.dpi} htmlFor="phys-dpi">
                  <Input
                    id="phys-dpi"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    className="w-28"
                    value={dpi}
                    onChange={(e) => setDpi(e.target.value)}
                  />
                </Field>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {planned ? t.physicalHint(planned.width, planned.height) : t.physicalPrompt}{" "}
                {t.dpiNote}
              </p>
            </div>
          ) : null}

          <Field
            label={t.cropShape}
            htmlFor="crop-shape"
            hint={t.cropShapeHint}
          >
            <Select
              id="crop-shape"
              value={cropShape}
              onChange={(e) => setCropShape(e.target.value)}
              className="sm:w-80"
            >
              {CROP_SHAPES.map((s) => (
                <option key={s.value} value={s.value}>
                  {t.cropShapes[s.value]}
                </option>
              ))}
            </Select>
          </Field>

          <ImageCropper
            key={`${file.name}-${file.size}`}
            file={file}
            aspect={
              cropAspect ??
              ((mode === "exact" || mode === "physical") && planned
                ? planned.width / planned.height
                : null)
            }
            kind={cropShape === "signature" ? "signature" : cropShape === "passport" ? "photo" : "free"}
            labels={t.crop}
            onChange={setCropSelection}
          />

          {exactInvalid ? (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {t.invalidSize}
            </p>
          ) : null}
        </div>
      ) : null}

      {file ? (
        <Button type="button" onClick={runCompression} disabled={busy || exactInvalid}>
          {busy ? t.compressing : t.compress}
        </Button>
      ) : null}
      {busy ? (
        <OperationProgress
          label={t.compressing}
          lang={lang}
          onCancel={() => { runIdRef.current++; activeRunRef.current = runIdRef.current; setBusy(false); setError(PROGRESS_LABELS[lang].cancelled); }}
          note={PROGRESS_LABELS[lang].discardNote}
        />
      ) : null}

      {/* Before / after preview */}
      {originalUrl && result ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <figure className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={originalUrl} alt={t.original} className="mx-auto max-h-64 w-auto" />
            <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
              {t.original} — {file ? formatBytes(file.size) : ""}
              {originalDims ? ` (${originalDims.width}×${originalDims.height} px)` : ""}
            </figcaption>
          </figure>
          <figure className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.url} alt={t.compressed} className="mx-auto max-h-64 w-auto" />
            <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
              {t.compressed} — {formatBytes(result.blob.size)} ({result.width}×{result.height} px)
            </figcaption>
          </figure>
        </div>
      ) : null}

      {result && file ? (
        <div className="flex flex-col items-start gap-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
          <p role="status" className="text-sm text-slate-700 dark:text-slate-200">
            {result.blob.size < file.size ? (
              <>
                {t.reducedBefore}{" "}
                <span className="font-semibold text-green-700 dark:text-green-400">
                  {reductionPercent(file.size, result.blob.size)}%
                </span>{" "}
                {t.reducedAfter(formatBytes(file.size), formatBytes(result.blob.size))}
              </>
            ) : (
              <>
                {t.notSmaller(formatBytes(result.blob.size))}
              </>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={download}>
              {t.download}
            </Button>
            <ShareFileButton
              fileName={outputFileName(file.name, result.format)}
              mimeType={result.blob.type}
              getBlob={() => result.blob}
            />
          </div>
        </div>
      ) : null}
      <BatchImages variant="compress" lang={lang} />
    </div>
  );
}
