/**
 * White-background photo segmentation — classical CV, no AI model.
 *
 * Approach decision (21 Dec 2026, documented in docs/STATUS.md):
 * - BRIA RMBG-1.4/2.0 weights are non-commercial (CC BY-NC / BRIA licence;
 *   commercial use needs a paid agreement) — rejected for an AdSense site.
 * - ISNet (DIS) and MODNet weights are Apache-2.0, but quantised ONNX files
 *   are ~26–44 MB plus onnxruntime-web; that download and inference cost is
 *   a poor fit for low-end phones and would need third-party hosting,
 *   weakening the "nothing uploads / works offline" promise.
 * - Chosen: hybrid classical — border-seeded flood fill by colour distance
 *   to sampled border colours, distance-ramp feathering, plus a manual
 *   erase/restore brush for the cases classical CV gets wrong (busy
 *   backgrounds, hair edges, glasses). Honest limits are stated on-page.
 *
 * All functions are pure over RGBA buffers so they are unit-testable on
 * synthetic images. Mask convention: 255 = subject (keep), 0 = background.
 */

export interface RgbaImage {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export type BackgroundChoice = "white" | "light-grey" | "light-blue" | "transparent";

export const BACKGROUND_COLORS: Record<Exclude<BackgroundChoice, "transparent">, [number, number, number]> = {
  white: [255, 255, 255],
  "light-grey": [238, 238, 238],
  "light-blue": [214, 232, 245],
};

/** Sensitivity slider 0–100 → colour-distance tolerance (Euclidean RGB). */
export function sensitivityToTolerance(sensitivity: number): number {
  const s = Math.min(100, Math.max(0, sensitivity));
  return 12 + (s / 100) * 110; // 12 … 122
}

function colorDistance(data: Uint8ClampedArray, i: number, r: number, g: number, b: number): number {
  const dr = data[i] - r;
  const dg = data[i + 1] - g;
  const db = data[i + 2] - b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Sample border colours (subsampled, deduplicated by coarse quantisation)
 * so a gradient wall contributes several reference colours, not one average.
 */
export function sampleBorderColors(img: RgbaImage, maxSamples = 192): Array<[number, number, number]> {
  const { data, width, height } = img;
  const seen = new Map<string, [number, number, number]>();
  const step = Math.max(1, Math.floor((2 * (width + height)) / 1024));
  const add = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    const key = `${data[i] >> 4},${data[i + 1] >> 4},${data[i + 2] >> 4}`;
    if (!seen.has(key)) seen.set(key, [data[i], data[i + 1], data[i + 2]]);
  };
  for (let x = 0; x < width; x += step) {
    add(x, 0);
    add(x, height - 1);
  }
  for (let y = 0; y < height; y += step) {
    add(0, y);
    add(width - 1, y);
  }
  return [...seen.values()].slice(0, maxSamples);
}

/** Distance from a pixel to the nearest sampled border colour. */
function borderDistance(data: Uint8ClampedArray, i: number, samples: Array<[number, number, number]>): number {
  let best = Infinity;
  for (const [r, g, b] of samples) {
    const d = colorDistance(data, i, r, g, b);
    if (d < best) best = d;
    if (best === 0) break;
  }
  return best;
}

export interface SegmentationResult {
  /** 255 subject, 0 background, intermediate at feathered edges. */
  mask: Uint8ClampedArray;
  /** Fraction of pixels classified background (0–1) — quality signal. */
  backgroundFraction: number;
}

/**
 * Border-seeded flood fill: a pixel becomes background only if it is
 * connected to the border through pixels whose colour is within tolerance
 * of a sampled border colour. Enclosed regions matching the background
 * colour (e.g. a white shirt against a white wall, not touching the edge
 * path) stay subject — the key advantage over a global threshold.
 * Feathering: alpha ramps across a distance band around the tolerance.
 */
export function segmentBackground(
  img: RgbaImage,
  options: { sensitivity?: number; feather?: number } = {},
): SegmentationResult {
  const { data, width, height } = img;
  const tolerance = sensitivityToTolerance(options.sensitivity ?? 50);
  const featherBand = Math.max(1, (options.feather ?? 30) / 100) * tolerance * 0.9;
  const samples = sampleBorderColors(img);
  const n = width * height;
  const dist = new Float32Array(n);
  for (let p = 0; p < n; p++) dist[p] = borderDistance(data, p * 4, samples);

  const reached = new Uint8Array(n);
  const stack: number[] = [];
  const seed = (p: number) => {
    if (!reached[p] && dist[p] <= tolerance + featherBand) {
      reached[p] = 1;
      stack.push(p);
    }
  };
  for (let x = 0; x < width; x++) {
    seed(x);
    seed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    seed(y * width);
    seed(y * width + width - 1);
  }
  while (stack.length) {
    const p = stack.pop()!;
    const x = p % width;
    const y = (p / width) | 0;
    if (x > 0) seed(p - 1);
    if (x < width - 1) seed(p + 1);
    if (y > 0) seed(p - width);
    if (y < height - 1) seed(p + width);
  }

  const mask = new Uint8ClampedArray(n);
  let bg = 0;
  for (let p = 0; p < n; p++) {
    if (!reached[p]) {
      mask[p] = 255;
      continue;
    }
    // Alpha ramps 0 → 255 as distance crosses [tolerance-feather, tolerance+feather].
    const t = (dist[p] - (tolerance - featherBand)) / (2 * featherBand);
    mask[p] = Math.round(Math.min(1, Math.max(0, t)) * 255);
    if (mask[p] < 128) bg++;
  }
  return { mask, backgroundFraction: n ? bg / n : 0 };
}

/** Separable box blur on a mask — extra edge softening (feather slider). */
export function blurMask(mask: Uint8ClampedArray, width: number, height: number, radius: number): Uint8ClampedArray {
  if (radius <= 0) return mask;
  const r = Math.round(radius);
  const tmp = new Float32Array(mask.length);
  const out = new Uint8ClampedArray(mask.length);
  for (let y = 0; y < height; y++) {
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += mask[y * width + Math.min(width - 1, Math.max(0, x))];
    for (let x = 0; x < width; x++) {
      tmp[y * width + x] = sum / (2 * r + 1);
      const sub = mask[y * width + Math.max(0, x - r)];
      const add = mask[y * width + Math.min(width - 1, x + r + 1)];
      sum += add - sub;
    }
  }
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[Math.min(height - 1, Math.max(0, y)) * width + x];
    for (let y = 0; y < height; y++) {
      out[y * width + x] = Math.round(sum / (2 * r + 1));
      const sub = tmp[Math.max(0, y - r) * width + x];
      const add = tmp[Math.min(height - 1, y + r + 1) * width + x];
      sum += add - sub;
    }
  }
  return out;
}

/**
 * Manual brush: paint mask toward `value` (0 erase → background,
 * 255 restore → subject) inside a soft-edged circle. Mutates and returns mask.
 */
export function applyBrush(
  mask: Uint8ClampedArray,
  width: number,
  height: number,
  cx: number,
  cy: number,
  radius: number,
  value: 0 | 255,
): Uint8ClampedArray {
  const r = Math.max(1, radius);
  const x0 = Math.max(0, Math.floor(cx - r));
  const x1 = Math.min(width - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r));
  const y1 = Math.min(height - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d >= 1) continue;
      const strength = d < 0.7 ? 1 : 1 - (d - 0.7) / 0.3;
      const p = y * width + x;
      mask[p] = Math.round(mask[p] + (value - mask[p]) * strength);
    }
  }
  return mask;
}

/** Composite subject over the chosen background (or transparent alpha). */
export function composite(img: RgbaImage, mask: Uint8ClampedArray, choice: BackgroundChoice): RgbaImage {
  const { data, width, height } = img;
  const out = new Uint8ClampedArray(data.length);
  const bg = choice === "transparent" ? null : BACKGROUND_COLORS[choice];
  for (let p = 0; p < width * height; p++) {
    const i = p * 4;
    const a = mask[p] / 255;
    if (bg) {
      out[i] = data[i] * a + bg[0] * (1 - a);
      out[i + 1] = data[i + 1] * a + bg[1] * (1 - a);
      out[i + 2] = data[i + 2] * a + bg[2] * (1 - a);
      out[i + 3] = 255;
    } else {
      out[i] = data[i];
      out[i + 1] = data[i + 1];
      out[i + 2] = data[i + 2];
      out[i + 3] = mask[p];
    }
  }
  return { data: out, width, height };
}

/** Working-size cap: segmentation runs at most this long side (phone-safe). */
export const MAX_WORKING_SIDE = 1600;

export function workingSize(width: number, height: number, maxSide = MAX_WORKING_SIDE): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}
