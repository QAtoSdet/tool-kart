/**
 * Image compression helpers.
 *
 * The dimension math is pure and unit-tested. The actual pixel encoding uses the
 * browser Canvas API and runs only on the client — images are never uploaded.
 */

import { isHeicFile, decodeHeicToJpeg } from "./heic";

export { isHeicFile };

export interface Dimensions {
  width: number;
  height: number;
}

/**
 * Scale dimensions to fit within a max width/height while preserving aspect ratio.
 * If neither max is given (or the image already fits), the original size is kept.
 * Never upscales.
 */
export function fitWithin(
  original: Dimensions,
  maxWidth?: number,
  maxHeight?: number,
): Dimensions {
  const { width, height } = original;
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };

  let scale = 1;
  if (maxWidth && maxWidth > 0) scale = Math.min(scale, maxWidth / width);
  if (maxHeight && maxHeight > 0) scale = Math.min(scale, maxHeight / height);

  // Never upscale.
  scale = Math.min(scale, 1);

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** Human-readable byte size, e.g. 1536 -> "1.5 KB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb < 10 ? 2 : 1)} MB`;
}

/** Percentage reduction from original to compressed (0 if not smaller). */
export function reductionPercent(originalBytes: number, newBytes: number): number {
  if (originalBytes <= 0) return 0;
  const pct = ((originalBytes - newBytes) / originalBytes) * 100;
  return Math.max(0, Math.round(pct));
}

export type OutputFormat = "image/jpeg" | "image/png" | "image/webp";

export const OUTPUT_FORMAT_LABELS: Record<OutputFormat, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

/** Map a filename + target format to an output filename. */
export function outputFileName(inputName: string, format: OutputFormat): string {
  const base = inputName.replace(/\.[^.]+$/, "") || "image";
  const ext = format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp";
  return `${base}-compressed.${ext}`;
}

/** Map an input filename to a converted output filename. */
export function convertedFileName(inputName: string, format: OutputFormat): string {
  const base = inputName.replace(/\.[^.]+$/, "") || "image";
  const ext = format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp";
  return `${base}-converted.${ext}`;
}

/**
 * Quality for lossy output in the format converter. Visually indistinguishable from 1.0 for
 * photos, but in a real-browser test 1.0 made files 2–3× larger (and often larger than the input).
 */
export const CONVERT_QUALITY = 0.92;

// Non-standard but real MIME types some phones, apps and OSes report.
const MIME_FORMATS: Record<string, OutputFormat> = {
  "image/jpeg": "image/jpeg",
  "image/jpg": "image/jpeg",
  "image/pjpeg": "image/jpeg",
  "image/png": "image/png",
  "image/x-png": "image/png",
  "image/webp": "image/webp",
};
const EXTENSION_FORMATS: Record<string, OutputFormat> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
/** MIME types that carry no real information, so the extension decides. */
const GENERIC_MIME = new Set(["", "application/octet-stream"]);

/**
 * Work out whether a file is a JPG, PNG or WebP the converter can handle. Trusts a known MIME
 * type; falls back to the extension only when the MIME type is missing or generic. Anything else
 * (HEIC, GIF, PDF…) returns null.
 */
export function detectImageFormat(file: { name: string; type: string }): OutputFormat | null {
  const type = file.type.toLowerCase();
  if (MIME_FORMATS[type]) return MIME_FORMATS[type];
  if (!GENERIC_MIME.has(type)) return null;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return file.name.includes(".") ? (EXTENSION_FORMATS[ext] ?? null) : null;
}

/**
 * Largest input we accept. A phone photo is 2–5 MB and a high-DPI scan rarely passes
 * 15 MB; beyond 25 MB decoding on a low-end Android risks running the tab out of
 * memory, so we refuse with a clear message instead of crashing mid-compression.
 */
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

/** Most files processed in one batch (sequentially, to bound memory on phones). */
export const MAX_BATCH_FILES = 10;

export type ImageFileProblem = "empty" | "too-large" | "unsupported";

// Raster types browsers can decode into a canvas even though we never output them.
// SVG is deliberately excluded: it is a vector document, not a photo, and its
// intrinsic size is unreliable for form uploads.
const DECODABLE_MIME = new Set([
  "image/gif",
  "image/bmp",
  "image/x-ms-bmp",
  "image/avif",
]);
const DECODABLE_EXTENSIONS = new Set(["gif", "bmp", "avif"]);

/**
 * Validate a picked/dropped/pasted file before decoding. Returns null when the file
 * is a raster image we can work with, or the specific problem so the UI can explain
 * it (a huge scan needs shrinking, and so on) instead
 * of failing later with a generic decode error.
 */
export function validateImageFile(file: {
  name: string;
  type: string;
  size: number;
}): ImageFileProblem | null {
  if (file.size <= 0) return "empty";
  if (file.size > MAX_IMAGE_BYTES) return "too-large";
  // HEIC/HEIF is accepted: prepareImageFile (src/lib/heic.ts) decodes it on
  // the device at selection time, with a specific fallback error if that fails.
  if (isHeicFile(file)) return null;
  if (detectImageFormat(file)) return null;
  const type = file.type.toLowerCase();
  if (DECODABLE_MIME.has(type)) return null;
  if (GENERIC_MIME.has(type)) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (file.name.includes(".") && DECODABLE_EXTENSIONS.has(ext)) return null;
  }
  return "unsupported";
}

// ---------------------------------------------------------------------------
// Resize maths: exact pixels, percentage, physical units, centre crop.
// ---------------------------------------------------------------------------

/** Scale dimensions by a percentage (50 = half size). Never returns 0. */
export function scaleDimensions(original: Dimensions, percent: number): Dimensions {
  if (original.width <= 0 || original.height <= 0 || !(percent > 0)) {
    return { width: 0, height: 0 };
  }
  return {
    width: Math.max(1, Math.round((original.width * percent) / 100)),
    height: Math.max(1, Math.round((original.height * percent) / 100)),
  };
}

export type PhysicalUnit = "mm" | "cm" | "in";

const MM_PER_UNIT: Record<PhysicalUnit, number> = { mm: 1, cm: 10, in: 25.4 };

/** Convert a physical length to pixels at a print resolution, e.g. 3.5 cm @300dpi = 413. */
export function physicalToPixels(value: number, unit: PhysicalUnit, dpi: number): number {
  if (!(value > 0) || !(dpi > 0)) return 0;
  return Math.max(1, Math.round(((value * MM_PER_UNIT[unit]) / 25.4) * dpi));
}

/** Pixel dimensions for a physical size, e.g. a 3.5 × 4.5 cm photo at 300 DPI. */
export function dimensionsFromPhysical(
  width: number,
  height: number,
  unit: PhysicalUnit,
  dpi: number,
): Dimensions {
  return {
    width: physicalToPixels(width, unit, dpi),
    height: physicalToPixels(height, unit, dpi),
  };
}

/**
 * The other side's length when one side is set and the aspect ratio is locked.
 * `known` names the side the user typed; returns the linked side in pixels.
 */
export function linkedDimension(
  original: Dimensions,
  known: "width" | "height",
  value: number,
): number {
  if (original.width <= 0 || original.height <= 0 || !(value > 0)) return 0;
  const ratio = known === "width" ? original.height / original.width : original.width / original.height;
  return Math.max(1, Math.round(value * ratio));
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Largest centred rectangle of `original` with the target aspect ratio (width/height).
 * Used to fill an exact form size (e.g. 200 × 230) without stretching the photo:
 * the sides that don't fit are cropped away evenly. Callers must tell the user.
 */
export function centerCropRect(original: Dimensions, targetAspect: number): CropRect {
  const { width, height } = original;
  if (width <= 0 || height <= 0 || !(targetAspect > 0)) {
    return { x: 0, y: 0, width: Math.max(0, width), height: Math.max(0, height) };
  }
  const aspect = width / height;
  if (Math.abs(aspect - targetAspect) < 1e-9) return { x: 0, y: 0, width, height };
  if (aspect > targetAspect) {
    const w = Math.max(1, Math.round(height * targetAspect));
    return { x: Math.round((width - w) / 2), y: 0, width: w, height };
  }
  const h = Math.max(1, Math.round(width / targetAspect));
  return { x: 0, y: Math.round((height - h) / 2), width, height: h };
}

/** A sensible output for an input, so the default isn't a pointless same-format re-save. */
export function defaultConversionTarget(input: OutputFormat): OutputFormat {
  return input === "image/jpeg" ? "image/png" : "image/jpeg";
}

/**
 * A user-chosen crop: rectangle in ROTATED image coordinates plus the
 * clockwise quarter-turn rotation applied before cropping (see image-crop.ts).
 * When present it wins over centre-cropping — the user framed it themselves.
 */
export interface CropSelection {
  rect: CropRect;
  rotation: 0 | 90 | 180 | 270;
}

/**
 * Draw `source` (a rect in rotated coordinates) of `bitmap` into the target
 * box, applying the quarter-turn rotation. Never stretches beyond the
 * rect→target scale the caller chose. Exported for the crop preview.
 */
export function drawCroppedImage(
  ctx: CanvasRenderingContext2D,
  bitmap: CanvasImageSource & Dimensions,
  source: CropRect,
  rotation: CropSelection["rotation"],
  target: Dimensions,
): void {
  if (rotation === 0) {
    ctx.drawImage(bitmap, source.x, source.y, source.width, source.height, 0, 0, target.width, target.height);
    return;
  }
  ctx.save();
  ctx.translate(target.width / 2, target.height / 2);
  ctx.scale(target.width / source.width, target.height / source.height);
  ctx.translate(-(source.x + source.width / 2), -(source.y + source.height / 2));
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-bitmap.width / 2, -bitmap.height / 2);
  ctx.drawImage(bitmap, 0, 0);
  ctx.restore();
}

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  /**
   * Exact output size in pixels. When both are given they win over maxWidth/maxHeight
   * and the image is centre-cropped to that aspect ratio first, so it is never
   * stretched. Unlike fitWithin this can upscale a small image to the exact size.
   */
  exactWidth?: number;
  exactHeight?: number;
  /** Centre-crop to this aspect ratio (width/height) before resizing, e.g. 3.5/4.5. */
  cropToAspect?: number;
  /** User-framed crop; wins over cropToAspect/centre-crop when given. */
  crop?: CropSelection;
  /** 0..1 quality for lossy formats (jpeg/webp). Ignored for png. */
  quality: number;
  format: OutputFormat;
}

export interface CompressResult {
  blob: Blob;
  width: number;
  height: number;
}

/**
 * Compress/resize an image file entirely in the browser via Canvas.
 * Throws if run outside a browser (no document/canvas).
 */
export async function compressImage(
  file: File | Blob,
  options: CompressOptions,
): Promise<CompressResult> {
  if (typeof document === "undefined") {
    throw new Error("compressImage can only run in the browser");
  }

  const bitmap = await loadBitmap(file);
  const exact =
    options.exactWidth && options.exactWidth > 0 && options.exactHeight && options.exactHeight > 0
      ? { width: Math.round(options.exactWidth), height: Math.round(options.exactHeight) }
      : null;
  // Exact sizes are filled by centre-cropping to their aspect ratio, never stretching.
  const cropAspect = options.cropToAspect ?? (exact ? exact.width / exact.height : undefined);
  const source =
    options.crop?.rect ??
    (cropAspect
      ? centerCropRect({ width: bitmap.width, height: bitmap.height }, cropAspect)
      : { x: 0, y: 0, width: bitmap.width, height: bitmap.height });
  const target =
    exact ?? fitWithin({ width: source.width, height: source.height }, options.maxWidth, options.maxHeight);

  const canvas = document.createElement("canvas");
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get 2D canvas context");

  // White background for formats without alpha (JPEG) so transparency isn't black.
  if (options.format === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, target.width, target.height);
  }
  drawCroppedImage(
    ctx,
    bitmap as CanvasImageSource & Dimensions,
    source,
    options.crop?.rotation ?? 0,
    target,
  );

  if (typeof (bitmap as ImageBitmap).close === "function") {
    (bitmap as ImageBitmap).close();
  }

  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, width: target.width, height: target.height };
}

async function loadBitmap(
  file: File | Blob,
  heicDecoded = false,
): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      // EXIF orientation applied at decode, so a portrait phone photo is
      // upright before any user rotation/crop maths sees its dimensions.
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Fall through to the <img> approach.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not load image"));
      img.src = url;
    });
    return img;
  } catch (e) {
    // A HEIC file that reached here without prepareImageFile (or on a browser
    // whose native decode failed): lazy-decode it once and retry. A decode
    // failure surfaces as HeicDecodeError for the fallback message.
    if (!heicDecoded && isHeicFile({ name: (file as File).name ?? "", type: file.type })) {
      return loadBitmap(await decodeHeicToJpeg(file), true);
    }
    throw e;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas could not produce an image blob"));
      },
      format,
      format === "image/png" ? undefined : quality,
    );
  });
}

// ---------------------------------------------------------------------------
// Compress to a target file size (e.g. "under 50 KB" for an exam or job form).
// ---------------------------------------------------------------------------

/**
 * Bytes per KB used for targets. Portals differ on 1000 vs 1024; using 1000 means a file that
 * meets the target is under the limit under either definition (50 KB → ≤ 50,000 bytes).
 */
export const BYTES_PER_KB = 1000;
/**
 * For a *minimum* the stricter definition is the larger one: a file that is at least 10 × 1,024
 * bytes passes a 10 KB minimum whichever way the portal counts.
 */
export const MIN_BYTES_PER_KB = 1024;

/** Encodes the image at the given size and JPEG quality. Injected so the search is testable. */
export type Encoder = (dims: Dimensions, quality: number) => Promise<Blob>;

export interface TargetSizeResult {
  blob: Blob;
  width: number;
  height: number;
  /** JPEG quality used, 0..1. */
  quality: number;
}

/** Keep quality at or above this before shrinking dimensions, so text/faces stay legible. */
export const MIN_QUALITY = 0.4;
const MAX_QUALITY = 0.92;
const QUALITY_STEPS = 6;
const MAX_ROUNDS = 8;
/** Don't shrink the longest side below this. */
export const MIN_SIDE = 64;

/**
 * Find the largest/best-looking encoding whose size is ≤ `targetBytes`.
 *
 * Each round, at the current dimensions:
 *  1. If even MIN_QUALITY is too big, shrink the dimensions (file size scales roughly with pixel
 *     count, so scale by √(target/size)) and try again.
 *  2. Otherwise binary-search the highest quality that still fits.
 * Never upscales. Returns null if the target can't be met without going below MIN_SIDE.
 */
export async function searchTargetSize(
  original: Dimensions,
  targetBytes: number,
  encode: Encoder,
  /**
   * Optional lower limit (some exam portals reject files that are too small, e.g. 10–20 KB).
   * Only matters when the image fits easily: then quality is raised to 100% to reach it. If it
   * still falls short the result is returned anyway and the caller warns the user.
   */
  minBytes = 0,
  options?: {
    /**
     * The dimensions are a form requirement (e.g. exactly 200 × 230 px), so only
     * quality may change. Returns null if even MIN_QUALITY exceeds the target,
     * rather than silently shrinking below the required pixel size.
     */
    fixedDimensions?: boolean;
  },
): Promise<TargetSizeResult | null> {
  if (targetBytes <= 0 || original.width <= 0 || original.height <= 0) return null;
  let dims = { ...original };

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const low = await encode(dims, MIN_QUALITY);
    if (low.size <= targetBytes) {
      const top = await encode(dims, MAX_QUALITY);
      if (top.size <= targetBytes) {
        if (top.size < minBytes) {
          const full = await encode(dims, 1);
          if (full.size <= targetBytes && full.size > top.size) return { blob: full, ...dims, quality: 1 };
        }
        return { blob: top, ...dims, quality: MAX_QUALITY };
      }

      let best: TargetSizeResult = { blob: low, ...dims, quality: MIN_QUALITY };
      let lo = MIN_QUALITY;
      let hi = MAX_QUALITY;
      for (let i = 0; i < QUALITY_STEPS; i++) {
        const mid = (lo + hi) / 2;
        const blob = await encode(dims, mid);
        if (blob.size <= targetBytes) {
          best = { blob, ...dims, quality: mid };
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return best;
    }

    if (options?.fixedDimensions) return null;

    // Too big even at minimum quality: shrink, with a 5% safety margin, by at least 10%.
    const factor = Math.min(0.9, Math.sqrt(targetBytes / low.size) * 0.95);
    const next = {
      width: Math.max(1, Math.round(dims.width * factor)),
      height: Math.max(1, Math.round(dims.height * factor)),
    };
    if (Math.max(next.width, next.height) < MIN_SIDE) return null;
    dims = next;
  }
  return null;
}

/**
 * Browser wrapper: compress `file` to a JPEG of at most `targetKb` KB, optionally capping the
 * width first. Runs entirely on the device via Canvas.
 */
export interface TargetSizeOptions {
  maxHeight?: number;
  /**
   * Exact output size in pixels (a form requirement such as 200 × 230). The image is
   * centre-cropped to that aspect ratio and only quality is searched; returns null if
   * the KB limit can't be met at that size.
   */
  exactWidth?: number;
  exactHeight?: number;
  /** User-framed crop; wins over centre-cropping to the exact aspect. */
  crop?: CropSelection;
}

export async function compressToTargetSize(
  file: File | Blob,
  targetKb: number,
  maxWidth?: number,
  /** Optional minimum in KB, measured with the stricter 1 KB = 1,024 bytes. */
  minKb = 0,
  options?: TargetSizeOptions,
): Promise<TargetSizeResult | null> {
  if (typeof document === "undefined") {
    throw new Error("compressToTargetSize can only run in the browser");
  }
  const bitmap = await loadBitmap(file);
  try {
    const exact =
      options?.exactWidth && options.exactWidth > 0 && options?.exactHeight && options.exactHeight > 0
        ? { width: Math.round(options.exactWidth), height: Math.round(options.exactHeight) }
        : null;
    const source =
      options?.crop?.rect ??
      (exact
        ? centerCropRect({ width: bitmap.width, height: bitmap.height }, exact.width / exact.height)
        : { x: 0, y: 0, width: bitmap.width, height: bitmap.height });
    const start =
      exact ?? fitWithin({ width: source.width, height: source.height }, maxWidth, options?.maxHeight);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2D canvas context");

    const encode: Encoder = (dims, quality) => {
      canvas.width = dims.width;
      canvas.height = dims.height;
      // White background so transparent PNGs don't turn black in JPEG.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, dims.width, dims.height);
      drawCroppedImage(
        ctx,
        bitmap as CanvasImageSource & Dimensions,
        source,
        options?.crop?.rotation ?? 0,
        dims,
      );
      return canvasToBlob(canvas, "image/jpeg", quality);
    };

    return await searchTargetSize(start, targetKb * BYTES_PER_KB, encode, minKb * MIN_BYTES_PER_KB, {
      fixedDimensions: exact !== null,
    });
  } finally {
    if (typeof (bitmap as ImageBitmap).close === "function") (bitmap as ImageBitmap).close();
  }
}

/** Output filename for a target-size result, e.g. "photo.png" + 50 → "photo-50kb.jpg". */
export function targetFileName(inputName: string, targetKb: number): string {
  const base = inputName.replace(/\.[^.]+$/, "") || "image";
  return `${base}-${targetKb}kb.jpg`;
}
