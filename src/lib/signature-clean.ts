/**
 * Signature background cleaner.
 *
 * Phone photos of signatures often have off-white, shadowed or yellowed backgrounds and grey ink.
 * This module whitens the background and darkens the ink so the result is crisper, more
 * contrast-y, and — crucially — reaches the minimum KB floor that IBPS and other portals require
 * (a pure-white/near-black image compresses to a smaller JPEG than a noisy phone photo).
 *
 * The algorithm is simple and runs entirely on the client via Canvas:
 *   1. Convert each pixel to its perceptual luminance.
 *   2. Pixels brighter than `bgThreshold` → white (#ffffff).
 *   3. Pixels darker than (255 - `fgThreshold`) → boosted toward black by `fgBoost`.
 *   4. Pixels in between are linearly stretched to fill the full range.
 *
 * All pixel math is pure (operates on a Uint8ClampedArray) so it can be tested without a canvas.
 */

import { isHeicFile, prepareImageFile } from "./heic";

/** Default threshold: pixels with luminance above this become white. */
export const DEFAULT_BG_THRESHOLD = 180;
/** Default foreground boost: dark pixels are pushed toward black by this factor (0–1). */
export const DEFAULT_FG_BOOST = 0.6;

export interface CleanOptions {
  /** 0–255. Pixels with luminance ≥ this become white. Higher = more aggressive. Default: 180. */
  bgThreshold?: number;
  /**
   * 0–1. How far dark pixels are pushed toward black.
   * 0 = no change, 1 = pure black. Default: 0.6.
   */
  fgBoost?: number;
  /** Crop to the ink bounding box (plus a small margin) after cleaning. Default false. */
  trimMargins?: boolean;
}

export interface InkBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Bounding box of ink pixels (luminance below `bgThreshold`), expanded by
 * `marginRatio` of the box size on each side and clamped to the image.
 * Returns null when no ink is found (blank page) so callers keep the full frame.
 * Pure pixel math, testable without a canvas.
 */
export function findInkBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  bgThreshold: number = DEFAULT_BG_THRESHOLD,
  marginRatio = 0.04,
): InkBounds | null {
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      if (luminance(data[o], data[o + 1], data[o + 2]) < bgThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const mx = Math.max(2, Math.round(bw * marginRatio));
  const my = Math.max(2, Math.round(bh * marginRatio));
  const x = Math.max(0, minX - mx);
  const y = Math.max(0, minY - my);
  return {
    x,
    y,
    width: Math.min(width - x, bw + mx * 2),
    height: Math.min(height - y, bh + my * 2),
  };
}

/**
 * Perceptual luminance of an RGB pixel (0–255).
 * Uses the same coefficients as CSS `color()` / WCAG calculations.
 */
export function luminance(r: number, g: number, b: number): number {
  return Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
}

/**
 * Process an ImageData pixel array in-place.
 *
 * @param data   The raw pixel buffer (RGBA, 4 bytes per pixel, as returned by getImageData).
 * @param width  Image width in pixels (used for bounds checking only).
 * @param height Image height in pixels.
 * @param opts   Threshold and boost parameters.
 */
export function cleanSignaturePixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  opts: CleanOptions = {},
): void {
  const bg = opts.bgThreshold ?? DEFAULT_BG_THRESHOLD;
  const fgBoost = Math.max(0, Math.min(1, opts.fgBoost ?? DEFAULT_FG_BOOST));

  const nPixels = width * height;
  for (let i = 0; i < nPixels; i++) {
    const offset = i * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    // Alpha stays unchanged.

    const lum = luminance(r, g, b);

    if (lum >= bg) {
      // Background pixel → pure white.
      data[offset] = 255;
      data[offset + 1] = 255;
      data[offset + 2] = 255;
    } else {
      // Foreground pixel → darken toward black based on fgBoost.
      // The darker the pixel, the stronger the pull.
      const darkness = 1 - lum / bg; // 0 (barely dark) … 1 (pure black)
      const factor = 1 - darkness * fgBoost;
      const val = Math.round(lum * factor);
      data[offset] = val;
      data[offset + 1] = val;
      data[offset + 2] = val;
    }
  }
}

/**
 * Clean a signature image (File or Blob) in the browser via Canvas.
 * Returns a new Blob with the cleaned image encoded as JPEG.
 *
 * Throws if called outside the browser.
 */
export async function cleanSignature(
  file: File | Blob,
  opts: CleanOptions = {},
): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new Error("cleanSignature can only run in the browser");
  }

  // HEIC (iPhone) signatures are decoded on-device first (lazy decoder).
  const source = isHeicFile({ name: (file as File).name ?? "", type: file.type })
    ? await prepareImageFile(
        file instanceof File ? file : new File([file], "signature.heic", { type: file.type }),
      )
    : file;

  // Load the image.
  let img: HTMLImageElement | ImageBitmap;
  const url = URL.createObjectURL(source);
  try {
    if (typeof createImageBitmap === "function") {
      // Respect EXIF orientation so a sideways phone photo cleans upright.
      img = await createImageBitmap(source, { imageOrientation: "from-image" });
    } else {
      const el = new Image();
      await new Promise<void>((resolve, reject) => {
        el.onload = () => resolve();
        el.onerror = () => reject(new Error("Could not load image for cleaning"));
        el.src = url!;
      });
      img = el;
    }
  } finally {
    if (url) URL.revokeObjectURL(url);
  }

  const w = (img as HTMLImageElement).naturalWidth ?? (img as ImageBitmap).width;
  const h = (img as HTMLImageElement).naturalHeight ?? (img as ImageBitmap).height;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get 2D canvas context");

  // White background (in case of transparent PNG).
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img as CanvasImageSource, 0, 0);

  if (typeof (img as ImageBitmap).close === "function") {
    (img as ImageBitmap).close();
  }

  const imageData = ctx.getImageData(0, 0, w, h);
  cleanSignaturePixels(imageData.data, w, h, opts);
  ctx.putImageData(imageData, 0, 0);

  // Optional trim: crop to the ink so the signature fills the frame portals expect.
  let outCanvas = canvas;
  if (opts.trimMargins) {
    const bounds = findInkBounds(
      imageData.data,
      w,
      h,
      opts.bgThreshold ?? DEFAULT_BG_THRESHOLD,
    );
    if (bounds && (bounds.width < w || bounds.height < h)) {
      outCanvas = document.createElement("canvas");
      outCanvas.width = bounds.width;
      outCanvas.height = bounds.height;
      const octx = outCanvas.getContext("2d");
      if (!octx) throw new Error("Could not get 2D canvas context");
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, bounds.width, bounds.height);
      octx.drawImage(canvas, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);
    }
  }

  // Encode at high quality — the compress-to-KB step will reduce it.
  return new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas could not produce an image blob after cleaning"));
      },
      "image/jpeg",
      0.95,
    );
  });
}

/** Wraps a cleaned Blob back into a File so it can be passed to the ImageToKb widget. */
export function blobToFile(blob: Blob, name: string): File {
  return new File([blob], name, { type: blob.type });
}
