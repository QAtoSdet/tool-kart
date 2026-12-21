/**
 * Advisory exam-photo checks (Batch E, 21 Dec 2026): background uniformity /
 * whiteness, blur (Laplacian variance), brightness and contrast, computed
 * from pixels on the device. These are warnings with plain-language fixes —
 * never a promise that a portal will accept the photo. The portal decides.
 *
 * Face presence/size uses the browser's built-in FaceDetector only where it
 * exists (Chrome on Android/desktop); where it does not, the UI shows a
 * manual framing guide instead of pretending to detect a face. No AI model
 * is downloaded and nothing is uploaded.
 */

export interface PixelImage {
  data: Uint8ClampedArray | number[];
  width: number;
  height: number;
}

export type PhotoCheckId = "background" | "blur" | "brightness" | "contrast";
export type PhotoCheckLevel = "ok" | "warn";

export interface PhotoCheck {
  id: PhotoCheckId;
  level: PhotoCheckLevel;
  /** Measured value, for display/tests (units differ per check). */
  value: number;
}

export interface PhotoMetrics {
  /** Mean luminance 0–255. */
  brightness: number;
  /** Luminance standard deviation 0–~128. */
  contrast: number;
  /** Variance of the Laplacian; higher = sharper. */
  laplacianVariance: number;
  /** Mean luminance of the border frame (background estimate) 0–255. */
  backgroundBrightness: number;
  /** Std-dev of border luminance; low = plain/uniform background. */
  backgroundSpread: number;
  /** Mean colour saturation of the border 0–1; low = neutral/white. */
  backgroundSaturation: number;
}

function luminance(data: PixelImage["data"], i: number): number {
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
}

/** Pure metrics over RGBA pixels (alpha ignored). Safe on tiny images. */
export function photoMetrics(img: PixelImage): PhotoMetrics {
  const { data, width, height } = img;
  const n = width * height;
  if (n === 0) {
    return { brightness: 0, contrast: 0, laplacianVariance: 0, backgroundBrightness: 0, backgroundSpread: 0, backgroundSaturation: 0 };
  }
  const gray = new Float64Array(n);
  let sum = 0;
  for (let p = 0; p < n; p++) {
    gray[p] = luminance(data, p * 4);
    sum += gray[p];
  }
  const brightness = sum / n;
  let varSum = 0;
  for (let p = 0; p < n; p++) varSum += (gray[p] - brightness) ** 2;
  const contrast = Math.sqrt(varSum / n);

  // Laplacian variance over interior pixels (classic blur measure).
  let lapSum = 0;
  let lapCount = 0;
  const laps: number[] = [];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap = gray[i - width] + gray[i + width] + gray[i - 1] + gray[i + 1] - 4 * gray[i];
      laps.push(lap);
      lapSum += lap;
      lapCount++;
    }
  }
  const lapMean = lapCount ? lapSum / lapCount : 0;
  const laplacianVariance = lapCount
    ? laps.reduce((s, v) => s + (v - lapMean) ** 2, 0) / lapCount
    : 0;

  // Background = border frame (outer ~8% on each side, at least 1px).
  const bx = Math.max(1, Math.round(width * 0.08));
  const by = Math.max(1, Math.round(height * 0.08));
  let bgSum = 0;
  let bgCount = 0;
  let satSum = 0;
  const bgVals: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x >= bx && x < width - bx && y >= by && y < height - by) continue;
      const p = y * width + x;
      bgVals.push(gray[p]);
      bgSum += gray[p];
      bgCount++;
      const r = data[p * 4] / 255;
      const g = data[p * 4 + 1] / 255;
      const b = data[p * 4 + 2] / 255;
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      satSum += mx === 0 ? 0 : (mx - mn) / mx;
    }
  }
  const backgroundBrightness = bgCount ? bgSum / bgCount : 0;
  const backgroundSpread = bgCount
    ? Math.sqrt(bgVals.reduce((s, v) => s + (v - backgroundBrightness) ** 2, 0) / bgCount)
    : 0;
  return {
    brightness,
    contrast,
    laplacianVariance,
    backgroundBrightness,
    backgroundSpread,
    backgroundSaturation: bgCount ? satSum / bgCount : 0,
  };
}

/**
 * Advisory verdicts. Thresholds are deliberately lenient — they catch the
 * common portal-rejection causes (coloured/busy background, obvious blur,
 * very dark/bright photo), not borderline cases.
 */
export function photoChecks(m: PhotoMetrics): PhotoCheck[] {
  const backgroundOk =
    m.backgroundBrightness >= 200 && m.backgroundSpread <= 28 && m.backgroundSaturation <= 0.18;
  return [
    { id: "background", level: backgroundOk ? "ok" : "warn", value: Math.round(m.backgroundBrightness) },
    { id: "blur", level: m.laplacianVariance >= 60 ? "ok" : "warn", value: Math.round(m.laplacianVariance) },
    { id: "brightness", level: m.brightness >= 70 && m.brightness <= 225 ? "ok" : "warn", value: Math.round(m.brightness) },
    { id: "contrast", level: m.contrast >= 22 ? "ok" : "warn", value: Math.round(m.contrast) },
  ];
}

export type FaceCheckResult =
  | { status: "unsupported" }
  | { status: "none" }
  | { status: "multiple"; count: number }
  | { status: "one"; widthRatio: number; heightRatio: number; centreOffsetRatio: number };

/** Judge a detected face box against generic passport framing (advisory). */
export function judgeFaceBox(
  box: { x: number; y: number; width: number; height: number },
  imageWidth: number,
  imageHeight: number,
): { sizeOk: boolean; centredOk: boolean; widthRatio: number; heightRatio: number } {
  const widthRatio = imageWidth ? box.width / imageWidth : 0;
  const heightRatio = imageHeight ? box.height / imageHeight : 0;
  const centreX = imageWidth ? (box.x + box.width / 2) / imageWidth : 0.5;
  return {
    // Face detectors return the face, not head+shoulders; a face filling
    // roughly a third to two-thirds of the height is normal passport framing.
    sizeOk: heightRatio >= 0.3 && heightRatio <= 0.75 && widthRatio >= 0.25,
    centredOk: Math.abs(centreX - 0.5) <= 0.15,
    widthRatio,
    heightRatio,
  };
}

interface FaceDetectorLike {
  detect(source: CanvasImageSource): Promise<{ boundingBox: { x: number; y: number; width: number; height: number } }[]>;
}

/**
 * Face check via the platform FaceDetector when present. Returns
 * "unsupported" elsewhere — the UI then shows the manual guide. Never throws.
 */
export async function detectFace(
  source: CanvasImageSource,
  imageWidth: number,
  imageHeight: number,
): Promise<FaceCheckResult> {
  const ctor = (globalThis as { FaceDetector?: new (o?: object) => FaceDetectorLike }).FaceDetector;
  if (!ctor) return { status: "unsupported" };
  try {
    const faces = await new ctor({ fastMode: true, maxDetectedFaces: 4 }).detect(source);
    if (faces.length === 0) return { status: "none" };
    if (faces.length > 1) return { status: "multiple", count: faces.length };
    const box = faces[0].boundingBox;
    const judged = judgeFaceBox(box, imageWidth, imageHeight);
    const centreX = imageWidth ? (box.x + box.width / 2) / imageWidth : 0.5;
    return {
      status: "one",
      widthRatio: judged.widthRatio,
      heightRatio: judged.heightRatio,
      centreOffsetRatio: Math.abs(centreX - 0.5),
    };
  } catch {
    return { status: "unsupported" };
  }
}

/** Downscale a decoded image to at most `maxSide` and read its pixels. */
export function pixelsFromImage(
  img: HTMLImageElement,
  maxSide = 256,
): { pixels: PixelImage; canvas: HTMLCanvasElement } | null {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight, 1));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, width, height);
  try {
    const imageData = ctx.getImageData(0, 0, width, height);
    return { pixels: { data: imageData.data, width, height }, canvas };
  } catch {
    return null;
  }
}
