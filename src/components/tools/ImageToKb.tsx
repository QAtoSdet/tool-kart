"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { Field, Input, Select } from "@/components/ui/Input";
import {
  BYTES_PER_KB,
  MAX_BATCH_FILES,
  MAX_IMAGE_BYTES,
  MIN_BYTES_PER_KB,
  compressToTargetSize,
  targetFileName,
  validateImageFile,
  type ImageFileProblem,
  type TargetSizeResult,
} from "@/lib/image-compression";
import { FORM_PRESETS, getFormPreset } from "@/lib/image-presets";
import { buildChecklist } from "@/lib/image-checklist";
import { padJpegBlobToMin } from "@/lib/jpeg-padding";
import { fill } from "@/lib/i18n";
import { prepareImageFile, HeicDecodeError } from "@/lib/heic";
import { createZipBlob, dedupeFileNames } from "@/lib/zip";
import { useImagePaste } from "./useImagePaste";
import { ImageCropper, ENGLISH_CROP_LABELS, type CropLabels } from "./ImageCropper";
import { PhotoChecks } from "./PhotoChecks";
import type { CropSelection } from "@/lib/image-compression";

/** Common limits on Indian exam, job and government forms. */
const PRESETS = [20, 50, 100, 200, 500];

/**
 * Size in the same 1000-byte KB as the target. Rounds DOWN (one decimal under 100 KB) so a file
 * just under the limit reads "49.5 KB", never "50 KB" — which would look like it's at the limit.
 */
export function formatKb(bytes: number): string {
  const v = bytes / BYTES_PER_KB;
  return v < 100 ? `${Math.floor(v * 10) / 10} KB` : `${Math.floor(v)} KB`;
}
const kb = formatKb;

/** Every visible string, so the Hindi page can reuse the widget. Templates use {placeholders}. */
export interface ImageToKbLabels {
  errNotImage: string;
  errHeic: string;
  /** {mb} */
  errTooLarge: string;
  errEmpty: string;
  /** {kb} */
  errTooBig: string;
  errGeneric: string;
  dropPrompt: string;
  choose: string;
  pasteHint: string;
  /** {max} — shown when several files can be processed at once. */
  batchHint: string;
  /** {max} */
  errTooMany: string;
  /** {n} */
  filesSelected: string;
  presetLabel: string;
  presetNone: string;
  presetRules: string;
  maxSize: string;
  customSize: string;
  errRange: string;
  maxWidth: string;
  maxWidthHint: string;
  maxWidthPlaceholder: string;
  working: string;
  /** {kb} */
  makeUnder: string;
  /** {n}, {kb} */
  makeUnderAll: string;
  resultAlt: string;
  originalAlt: string;
  /** "⚠ This file is" + <strong>size</strong> + belowMinAfter */
  belowMinBefore: string;
  /** {min} */
  belowMinAfter: string;
  /** {min} — short version for batch rows. */
  belowMinShort: string;
  done: string;
  /** {min}, {max} */
  allowed: string;
  /** {max} */
  limit: string;
  /** {w}, {h}, {q} */
  dims: string;
  /** {size} */
  original: string;
  alreadyUnder: string;
  download: string;
  /** {n} — batch ZIP download button. */
  downloadZip: string;
  footnote: string;
  takePhoto: string;
  checklistTitle: string;
  /** {size}, {min}, {max} — min may be empty when no minimum. */
  checkSize: string;
  /** Checklist size row when there is no minimum (never display "0–max"). */
  checkSizeNoMin: string;
  /** {w}, {h}, {ew}, {eh} */
  checkDimensions: string;
  checkFormat: string;
  pass: string;
  fail: string;
  /** {min} */
  padButton: string;
  padDisclosure: string;
  paddedNote: string;
  /** {w}, {h} */
  exactNote: string;
  /** Manual crop framing strings. */
  crop: CropLabels;
}

export const ENGLISH_IMAGE_TO_KB_LABELS: ImageToKbLabels = {
  errNotImage: "Please choose an image file (JPG, PNG or WebP).",
  errHeic: "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to \u201CMost Compatible\u201D and retake it.",
  errTooLarge:
    "That file is over {mb} MB, which is too large to process safely on a phone. Shrink or re-export it first, then try again.",
  errEmpty: "That file is empty or damaged, so it can't be opened. Try a different copy of the image.",
  errTooBig: "Couldn't get this image under {kb} KB without making it too small. Try a larger size limit.",
  errGeneric: "Something went wrong. Try a different image.",
  dropPrompt: "Drag & drop a photo here, or",
  choose: "Choose image",
  pasteHint: "You can also paste an image with Ctrl+V (Cmd+V on a Mac).",
  batchHint: "You can choose up to {max} images at once — they are processed one by one on your device.",
  errTooMany: "Only the first {max} images were kept. Process the rest in a second batch.",
  filesSelected: "{n} images selected",
  presetLabel: "Form preset (optional)",
  presetNone: "No preset — I'll set the size myself",
  presetRules: "Official rules",
  maxSize: "Maximum file size",
  customSize: "Custom size in KB",
  errRange: "Enter a size between 5 and 5000 KB.",
  maxWidth: "Max width in pixels (optional)",
  maxWidthHint: "Only if your form also limits the pixel size.",
  maxWidthPlaceholder: "e.g. 600",
  working: "Working…",
  makeUnder: "Make it under {kb} KB",
  makeUnderAll: "Make all {n} under {kb} KB",
  resultAlt: "Resized result",
  originalAlt: "Your original image",
  belowMinBefore: "⚠ This file is",
  belowMinAfter:
    ", below the {min} KB minimum, so the portal may reject it. The image is too small to reach it: use a larger photo or scan at a higher resolution (at least 200 dpi), then try again.",
  belowMinShort: "⚠ Below the {min} KB minimum — the portal may reject it. Start from a larger image.",
  done: "Done:",
  allowed: "(allowed {min}–{max} KB)",
  limit: "(limit {max} KB)",
  dims: "{w} × {h} px · JPG quality {q}%",
  original: "Original: {size}",
  alreadyUnder: " — it was already under the limit.",
  download: "Download JPG",
  downloadZip: "Download all {n} as ZIP",
  footnote:
    "The result is always a JPG, the format almost every form accepts. Sizes use 1 KB = 1,000 bytes, so the file fits even portals that count 1 KB as 1,024 bytes. Re-encoding in your browser also removes EXIF and location metadata from the result.",
  takePhoto: "Take photo",
  checklistTitle: "Check against the form rules",
  checkSize: "File size {size} (allowed {min}–{max} KB)",
  checkSizeNoMin: "File size {size} (up to {max} KB)",
  checkDimensions: "Dimensions {w} × {h} px (required {ew} × {eh} px)",
  checkFormat: "Format JPG",
  pass: "Pass",
  fail: "Fail",
  padButton: "Pad file to reach the {min} KB minimum",
  padDisclosure:
    "Padding adds harmless filler data inside the JPG so the portal accepts its size. The image itself — pixels, dimensions and quality — is unchanged. This is optional and only happens if you tap the button.",
  paddedNote: "Padding added at your request; the image is unchanged.",
  exactNote:
    "This form needs exactly {w} × {h} px. Frame it below, or skip framing and the centre is used — never stretched either way.",
  crop: ENGLISH_CROP_LABELS,
};

interface Item {
  id: number;
  file: File;
  status: "ready" | "working" | "done" | "error";
  result?: TargetSizeResult & {
    url: string;
    forKb: number;
    forMinKb: number;
    exactWidth?: number;
    exactHeight?: number;
    presetId?: string;
    padded?: boolean;
  };
  error?: string;
}

let nextItemId = 1;

/**
 * Pass/fail checklist against the spec used for this result. Verdicts are
 * text (Pass/Fail with ✓/✗), never colour-only, so they read on any screen.
 */
function ResultChecklist({
  t,
  result,
  compact = false,
}: {
  t: ImageToKbLabels;
  result: NonNullable<Item["result"]>;
  compact?: boolean;
}) {
  const rows = buildChecklist(
    {
      minKb: result.forMinKb,
      maxKb: result.forKb,
      exactWidth: result.exactWidth,
      exactHeight: result.exactHeight,
    },
    { sizeBytes: result.blob.size, width: result.width, height: result.height, format: result.blob.type || "image/jpeg" },
  );
  const text = (id: string) =>
    id === "size"
      ? result.forMinKb > 0
        ? fill(t.checkSize, { size: kb(result.blob.size), min: result.forMinKb, max: result.forKb })
        : fill(t.checkSizeNoMin, { size: kb(result.blob.size), max: result.forKb })
      : id === "dimensions"
        ? fill(t.checkDimensions, {
            w: result.width,
            h: result.height,
            ew: result.exactWidth ?? result.width,
            eh: result.exactHeight ?? result.height,
          })
        : t.checkFormat;
  return (
    <div className={compact ? "" : "rounded-md border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"}>
      {!compact ? <p className="mb-2 font-medium">{t.checklistTitle}</p> : null}
      <ul className="space-y-1">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-baseline gap-x-2">
            <span aria-hidden>{row.pass ? "✓" : "✗"}</span>
            <span className={row.pass ? "font-medium text-green-700 dark:text-green-400" : "font-medium text-red-600 dark:text-red-400"}>
              {row.pass ? t.pass : t.fail}
            </span>
            <span>{text(row.id)}</span>
          </li>
        ))}
      </ul>
      {result.padded ? <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.paddedNote}</p> : null}
    </div>
  );
}

/** Disclosed opt-in padding offer, shown only below a minimum. */
function PadOffer({ t, item, onPad }: { t: ImageToKbLabels; item: Item; onPad: (i: Item) => void }) {
  if (!item.result) return null;
  return (
    <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
      <p className="text-sm text-amber-900 dark:text-amber-200">{t.padDisclosure}</p>
      <Button type="button" variant="secondary" onClick={() => onPad(item)}>
        {fill(t.padButton, { min: item.result.forMinKb })}
      </Button>
    </div>
  );
}

export function ImageToKb({
  defaultKb = 50,
  minKb = 0,
  presets = PRESETS,
  labels: t = ENGLISH_IMAGE_TO_KB_LABELS,
  initialFile,
  allowBatch = false,
  showFormPresets = false,
  locale = "en",
  exactWidth,
  exactHeight,
  downloadBaseName,
  presetIds,
  defaultPresetId,
  hidePicker = false,
  cropKind,
}: {
  defaultKb?: number;
  /** Lower size limit some portals enforce (e.g. 10–20 KB). 0 = none. */
  minKb?: number;
  /** Size buttons to show; pass [] to show only the custom box. */
  presets?: number[];
  labels?: ImageToKbLabels;
  /**
   * Pre-load a file into the widget without the user having to pick it again.
   * Used by the signature cleaner: the cleaned file is passed in directly.
   */
  initialFile?: File | null;
  /** Allow several files at once, processed sequentially (main tool pages). */
  allowBatch?: boolean;
  /** Show the exam form-preset picker (main tool pages; exam pages are pre-preset). */
  showFormPresets?: boolean;
  /** Which language preset names/notes are shown in. */
  locale?: "en" | "hi";
  /**
   * Exact pixel size required by the page's official spec (exam pages).
   * Centre-cropped, never stretched. A chosen form preset overrides it.
   */
  exactWidth?: number;
  exactHeight?: number;
  /** Base for the download filename, e.g. "ibps-sbi-photo" → "ibps-sbi-photo-32kb.jpg". */
  downloadBaseName?: string;
  /** Restrict the form-preset picker to these preset ids (signature cleaner). */
  presetIds?: string[];
  /** Preset selected on first render (its min/max/exact rules apply immediately). */
  defaultPresetId?: string;
  /** Hide the file picker (a parent flow already supplied the file, e.g. cleaned signature). */
  hidePicker?: boolean;
  /** Crop guide to show regardless of preset/download name. */
  cropKind?: "photo" | "signature" | "free";
}) {
  const [items, setItems] = useState<Item[]>(() =>
    initialFile ? [{ id: nextItemId++, file: initialFile, status: "ready" }] : [],
  );
  const [targetKb, setTargetKb] = useState(() =>
    String((defaultPresetId ? getFormPreset(defaultPresetId)?.maxKb : undefined) ?? defaultKb),
  );
  const [maxWidth, setMaxWidth] = useState("");
  const [presetId, setPresetId] = useState(defaultPresetId ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [originalDims, setOriginalDims] = useState<{ width: number; height: number } | null>(null);
  const [cropSelection, setCropSelection] = useState<CropSelection | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  // Bumped on every new selection so a slow run for previous files can't show its results.
  const runIdRef = useRef(0);

  const preset = presetId ? getFormPreset(presetId) : undefined;
  const effectiveMinKb = preset?.minKb ?? minKb;
  const effectiveExact = useMemo(
    () =>
      preset?.exactWidth && preset?.exactHeight
        ? { exactWidth: preset.exactWidth, exactHeight: preset.exactHeight }
        : exactWidth && exactHeight
          ? { exactWidth, exactHeight }
          : undefined,
    [preset, exactWidth, exactHeight],
  );
  const single = items.length === 1 ? items[0] : null;

  // Revoke result/preview object URLs when they are replaced or the widget unmounts.
  const resultUrls = items.flatMap((i) => (i.result ? [i.result.url] : []));
  const resultUrlsKey = resultUrls.join("|");
  useEffect(() => {
    const urls = resultUrlsKey ? resultUrlsKey.split("|") : [];
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [resultUrlsKey]);

  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!single) {
      setOriginalUrl(null);
      setOriginalDims(null);
      return;
    }
    const url = URL.createObjectURL(single.file);
    setOriginalUrl(url);
    setOriginalDims(null);
    const img = new Image();
    img.onload = () => setOriginalDims({ width: img.naturalWidth, height: img.naturalHeight });
    img.src = url;
    return () => URL.revokeObjectURL(url);
    // Keyed on the file identity: a new selection is a new File object.
  }, [single?.file]); // eslint-disable-line react-hooks/exhaustive-deps

  const problemMessage = useCallback(
    (problem: ImageFileProblem): string => {
      switch (problem) {
        case "too-large":
          return fill(t.errTooLarge, { mb: Math.round(MAX_IMAGE_BYTES / (1024 * 1024)) });
        case "empty":
          return t.errEmpty;
        default:
          return t.errNotImage;
      }
    },
    [t],
  );

  const onSelectFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      const myRun = ++runIdRef.current;
      const cap = allowBatch ? MAX_BATCH_FILES : 1;
      const messages: string[] = [];
      const valid: File[] = [];
      for (const f of files) {
        const problem = validateImageFile(f);
        if (problem) messages.push(`${f.name}: ${problemMessage(problem)}`);
        else valid.push(f);
      }
      if (valid.length > cap) {
        if (allowBatch) messages.push(fill(t.errTooMany, { max: cap }));
        valid.length = cap;
      }
      // HEIC photos are decoded to JPG on the device here (decoder chunk is
      // lazy-loaded only for them); a decode failure keeps the specific
      // fallback message instead of rejecting the whole batch.
      setBusy(true);
      const prepared: File[] = [];
      for (const f of valid) {
        try {
          prepared.push(await prepareImageFile(f));
        } catch {
          messages.push(`${f.name}: ${t.errHeic}`);
        }
      }
      if (myRun !== runIdRef.current) return;
      setBusy(false);
      setError(messages.length > 0 ? messages.join(" ") : null);
      setCropSelection(null);
      if (prepared.length > 0) {
        setItems(prepared.map((file) => ({ id: nextItemId++, file, status: "ready" as const })));
      } else if (!allowBatch) {
        setItems([]);
      }
    },
    [allowBatch, problemMessage, t],
  );

  useImagePaste(onSelectFiles);

  const target = Number(targetKb);
  const targetValid = Number.isFinite(target) && target >= 5 && target <= 5000;

  const choosePreset = useCallback((id: string) => {
    setPresetId(id);
    const p = id ? getFormPreset(id) : undefined;
    if (p) setTargetKb(String(p.maxKb));
  }, []);

  const run = useCallback(async () => {
    if (items.length === 0 || !targetValid) return;
    const runId = ++runIdRef.current;
    // Snapshot the settings so changing them mid-batch doesn't mix results.
    const snapshot = {
      target,
      minKb: effectiveMinKb,
      maxWidth: (() => {
        const mw = Number(maxWidth);
        return !effectiveExact && maxWidth.trim() && mw > 0 ? mw : undefined;
      })(),
      exact: effectiveExact,
      presetId: preset?.id,
      // Manual framing applies to the single-file flow; batches centre-crop.
      crop: items.length === 1 ? cropSelection : null,
    };
    setBusy(true);
    setError(null);
    setItems((prev) => prev.map((i) => ({ ...i, status: "ready" as const, result: undefined, error: undefined })));
    // Sequential on purpose: decoding several phone photos at once can exhaust
    // memory on low-end Android. One at a time keeps peak use to a single image.
    for (const item of items) {
      if (runId !== runIdRef.current) return;
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: "working" } : i)));
      try {
        const res = await compressToTargetSize(
          item.file,
          snapshot.target,
          snapshot.maxWidth,
          snapshot.minKb,
          snapshot.exact || snapshot.crop
            ? { ...snapshot.exact, crop: snapshot.crop ?? undefined }
            : undefined,
        );
        if (runId !== runIdRef.current) return;
        if (!res) {
          setItems((prev) =>
            prev.map((i) =>
              i.id === item.id
                ? { ...i, status: "error", error: fill(t.errTooBig, { kb: snapshot.target }) }
                : i,
            ),
          );
        } else {
          const result = {
            ...res,
            url: URL.createObjectURL(res.blob),
            forKb: snapshot.target,
            forMinKb: snapshot.minKb,
            exactWidth: snapshot.exact?.exactWidth,
            exactHeight: snapshot.exact?.exactHeight,
            presetId: snapshot.presetId,
          };
          setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: "done", result } : i)));
        }
      } catch (e) {
        if (runId !== runIdRef.current) return;
        // Browser decode errors are technical and English-only; show our own
        // message instead (the HEIC fallback when decoding itself failed).
        const message = e instanceof HeicDecodeError ? t.errHeic : t.errGeneric;
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, status: "error", error: message } : i)),
        );
      }
    }
    if (runId === runIdRef.current) setBusy(false);
  }, [items, target, targetValid, maxWidth, effectiveMinKb, effectiveExact, preset, cropSelection, t]);

  /** Candidate download name for a finished item (before deduping). */
  const candidateName = useCallback(
    (i: Item) => {
      if (!i.result) return "";
      const kb = Math.max(1, Math.round(i.result.blob.size / BYTES_PER_KB));
      const nb = i.result.presetId ?? downloadBaseName;
      return nb ? `${nb}-${kb}kb.jpg` : targetFileName(i.file.name, i.result.forKb);
    },
    [downloadBaseName],
  );

  const download = useCallback(
    (item: Item) => {
      if (!item.result) return;
      const a = document.createElement("a");
      a.href = item.result.url;
      // Batch downloads must not overwrite each other: names are deduped in
      // batch order (same preset, or photo.png + photo.jpg), first file keeps
      // the clean name.
      const done = items.filter((i) => i.result);
      const names = dedupeFileNames(done.map(candidateName));
      a.download = names[done.indexOf(item)] ?? candidateName(item);
      document.body.appendChild(a);
      trackToolComplete("download");
      a.click();
      a.remove();
    },
    [items, candidateName],
  );

  /** All finished batch results in one ZIP (store-only; JPGs don't deflate). */
  const downloadZip = useCallback(async () => {
    const done = items.filter((i) => i.result);
    if (done.length < 2) return;
    const blob = await createZipBlob(
      done.map((i) => ({ name: candidateName(i), blob: i.result!.blob })),
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "compressed-images.zip";
    document.body.appendChild(a);
    trackToolComplete("download");
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }, [items, candidateName]);

  /**
   * Opt-in disclosed padding: only ever runs from the explicit button shown
   * when a result is below the minimum. Never silent, never automatic.
   */
  const padItem = useCallback(async (item: Item) => {
    if (!item.result || item.result.forMinKb <= 0) return;
    const padded = await padJpegBlobToMin(
      item.result.blob,
      item.result.forMinKb * MIN_BYTES_PER_KB,
      item.result.forKb * BYTES_PER_KB,
    );
    if (!padded || padded === item.result.blob) return;
    const url = URL.createObjectURL(padded);
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id && i.result
          ? { ...i, result: { ...i.result, blob: padded, url, padded: true } }
          : i,
      ),
    );
  }, []);

  const result = single?.result;
  const belowMin = !!result && result.forMinKb > 0 && result.blob.size < result.forMinKb * MIN_BYTES_PER_KB;
  const doneCount = items.filter((i) => i.status === "done").length;

  return (
    <div className="space-y-6">
      {hidePicker ? null : (
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          onSelectFiles(Array.from(e.dataTransfer.files ?? []));
        }}
        className={
          "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors " +
          (dragOver ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30" : "border-slate-300 dark:border-slate-600")
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.dropPrompt}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
            {t.choose}
          </Button>
          <Button type="button" variant="secondary" onClick={() => cameraRef.current?.click()}>
            {t.takePhoto}
          </Button>
        </div>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label={t.takePhoto}
          onChange={(e) => onSelectFiles(Array.from(e.target.files ?? []))}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={allowBatch}
          className="hidden"
          aria-label={t.choose}
          onChange={(e) => onSelectFiles(Array.from(e.target.files ?? []))}
        />
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {t.pasteHint}
          {allowBatch ? ` ${fill(t.batchHint, { max: MAX_BATCH_FILES })}` : ""}
        </p>
        {single ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {single.file.name} — {kb(single.file.size)}
            {originalDims ? ` (${originalDims.width} × ${originalDims.height} px)` : ""}
          </p>
        ) : items.length > 1 ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {fill(t.filesSelected, { n: items.length })}
          </p>
        ) : null}
      </div>
      )}

      {showFormPresets ? (
        <div className="space-y-2">
          <Field label={t.presetLabel} htmlFor="kb-form-preset">
            <Select id="kb-form-preset" value={presetId} onChange={(e) => choosePreset(e.target.value)}>
              <option value="">{t.presetNone}</option>
              {(presetIds ? FORM_PRESETS.filter((p) => presetIds.includes(p.id)) : FORM_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>
                  {locale === "hi" ? p.labelHi : p.label}
                </option>
              ))}
            </Select>
          </Field>
          {preset ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {locale === "hi" ? preset.noteHi : preset.note}{" "}
              {preset.examSlug ? (
                <a href={`/exams/${preset.examSlug}`} className="text-blue-600 underline dark:text-blue-400">
                  {t.presetRules}
                </a>
              ) : preset.sourceUrl ? (
                <a
                  href={preset.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline dark:text-blue-400"
                >
                  {t.presetRules}
                </a>
              ) : null}
            </p>
          ) : null}
        </div>
      ) : null}

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          {t.maxSize}
        </legend>
        <div className="flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={String(p) === targetKb && !preset}
              onClick={() => {
                setPresetId("");
                setTargetKb(String(p));
              }}
              className={
                "rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
                (String(p) === targetKb && !preset
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800")
              }
            >
              {p} KB
            </button>
          ))}
          <label htmlFor="target-kb" className="sr-only">
            {t.customSize}
          </label>
          <div className="flex items-center gap-1.5">
            <Input
              id="target-kb"
              type="number"
              min={5}
              max={5000}
              inputMode="numeric"
              className="w-24"
              value={targetKb}
              onChange={(e) => {
                // Editing the size by hand leaves the preset behind, so its
                // minimum/exact-size rules no longer silently apply.
                setPresetId("");
                setTargetKb(e.target.value);
              }}
            />
            <span className="text-sm text-slate-500 dark:text-slate-400">KB</span>
          </div>
          {effectiveMinKb > 0 ? (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {effectiveMinKb > 0
                  ? fill(t.allowed, { min: effectiveMinKb, max: targetValid ? target : "…" })
                  : fill(t.limit, { max: targetValid ? target : "…" })}
            </span>
          ) : null}
        </div>
        {!targetValid && targetKb !== "" ? (
          <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
            {t.errRange}
          </p>
        ) : null}
      </fieldset>

      {effectiveExact && !preset ? (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {fill(t.exactNote, { w: effectiveExact.exactWidth, h: effectiveExact.exactHeight })}
        </p>
      ) : null}

      {!effectiveExact ? (
        <Field label={t.maxWidth} htmlFor="kb-max-width" hint={t.maxWidthHint}>
          <Input
            id="kb-max-width"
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

      {single ? (
        <ImageCropper
          // Remount (reset framing) when the file or the locked aspect changes,
          // e.g. picking a different form preset.
          key={`${single.id}-${effectiveExact ? `${effectiveExact.exactWidth}x${effectiveExact.exactHeight}` : "free"}`}
          file={single.file}
          aspect={
            effectiveExact ? effectiveExact.exactWidth / effectiveExact.exactHeight : null
          }
          kind={
            cropKind ??
            (preset?.uploadId === "signature" || downloadBaseName?.endsWith("signature")
              ? "signature"
              : preset || downloadBaseName
                ? "photo"
                : "free")
          }
          labels={t.crop}
          onChange={setCropSelection}
        />
      ) : null}

      {single &&
      cropKind !== "signature" &&
      preset?.uploadId !== "signature" &&
      !downloadBaseName?.endsWith("signature") &&
      (preset || downloadBaseName || effectiveExact || cropKind === "photo") ? (
        <PhotoChecks file={single.file} lang={locale} />
      ) : null}

      {items.length > 0 ? (
        <Button type="button" onClick={run} disabled={busy || !targetValid}>
          {busy
            ? t.working
            : items.length > 1
              ? fill(t.makeUnderAll, { n: items.length, kb: targetValid ? target : "…" })
              : fill(t.makeUnder, { kb: targetValid ? target : "…" })}
        </Button>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}

      {/* Single file: before/after preview with dimensions and sizes. */}
      {single && result ? (
        <div className="space-y-4 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
          <div className="grid gap-4 sm:grid-cols-2">
            {originalUrl ? (
              <figure className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={originalUrl} alt={t.originalAlt} className="mx-auto max-h-56 w-auto" />
                <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  {fill(t.original, { size: kb(single.file.size) })}
                  {originalDims ? ` · ${originalDims.width} × ${originalDims.height} px` : ""}
                </figcaption>
              </figure>
            ) : null}
            <figure className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={result.url} alt={t.resultAlt} className="mx-auto max-h-56 w-auto" />
              <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                {kb(result.blob.size)} · {result.width} × {result.height} px
              </figcaption>
            </figure>
          </div>
          <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {belowMin ? (
              <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-2 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                {t.belowMinBefore} <strong>{kb(result.blob.size)}</strong>
                {fill(t.belowMinAfter, { min: result.forMinKb })}
              </p>
            ) : (
              <p role="status" className="text-base">
                {t.done} <strong className="text-green-700 dark:text-green-400">{kb(result.blob.size)}</strong>{" "}
                {result.forMinKb > 0
                  ? fill(t.allowed, { min: result.forMinKb, max: result.forKb })
                  : fill(t.limit, { max: result.forKb })}
              </p>
            )}
            <p>{fill(t.dims, { w: result.width, h: result.height, q: Math.round(result.quality * 100) })}</p>
            <p className="text-slate-500 dark:text-slate-400">
              {fill(t.original, { size: kb(single.file.size) })}
              {single.file.size <= result.forKb * BYTES_PER_KB ? t.alreadyUnder : ""}
            </p>
            <ResultChecklist t={t} result={result} />
            {belowMin ? <PadOffer t={t} item={single} onPad={padItem} /> : null}
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => download(single)}>
                {t.download}
              </Button>
              <ShareFileButton
                fileName={candidateName(single)}
                mimeType="image/jpeg"
                getBlob={() => single.result?.blob ?? null}
              />
            </div>
          </div>
        </div>
      ) : null}

      {single && single.status === "error" && single.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {single.error}
        </p>
      ) : null}

      {/* Batch: one row per file with its own status and download. */}
      {items.length > 1 ? (
        <div className="space-y-3">
          <p aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">
            {busy ? t.working : doneCount > 0 ? `${doneCount}/${items.length} — ${t.done}` : ""}
          </p>
          {doneCount > 1 ? (
            <Button type="button" onClick={downloadZip}>
              {fill(t.downloadZip, { n: doneCount })}
            </Button>
          ) : null}
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
            {items.map((item) => {
              const itemBelowMin =
                !!item.result &&
                item.result.forMinKb > 0 &&
                item.result.blob.size < item.result.forMinKb * MIN_BYTES_PER_KB;
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                  {item.result ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.result.url}
                      alt=""
                      className="h-12 w-12 rounded border border-slate-200 object-cover dark:border-slate-700"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800 dark:text-slate-100">{item.file.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {fill(t.original, { size: kb(item.file.size) })}
                      {item.status === "working" ? ` · ${t.working}` : ""}
                      {item.result
                        ? ` → ${kb(item.result.blob.size)} · ${item.result.width} × ${item.result.height} px`
                        : ""}
                    </p>
                    {itemBelowMin && item.result ? (
                      <p className="text-xs text-amber-700 dark:text-amber-300">
                        {fill(t.belowMinShort, { min: item.result.forMinKb })}
                      </p>
                    ) : null}
                    {item.result ? (
                      <div className="mt-1 text-xs">
                        <ResultChecklist t={t} result={item.result} compact />
                      </div>
                    ) : null}
                    {itemBelowMin ? (
                      <div className="mt-2">
                        <PadOffer t={t} item={item} onPad={padItem} />
                      </div>
                    ) : null}
                    {item.status === "error" && item.error ? (
                      <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                        {item.error}
                      </p>
                    ) : null}
                  </div>
                  {item.result ? (
                    <Button type="button" variant="secondary" onClick={() => download(item)}>
                      {t.download}
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {t.footnote}
      </p>
    </div>
  );
}
