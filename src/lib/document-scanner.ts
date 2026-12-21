/**
 * Document scanner engine — pure pixel/geometry math, no dependencies.
 *
 * Everything here operates on plain RGBA buffers (Uint8ClampedArray) so it is
 * unit-testable without a canvas, following the signature-clean.ts pattern.
 * The component owns decoding/encoding; this module owns:
 *   - corner ordering + homography (perspective) warp with bilinear sampling
 *   - automatic document corner detection (lightweight CV, see detectCorners)
 *   - enhance modes: colour / greyscale / black-and-white (adaptive
 *     threshold) / "magic" whitening, plus brightness/contrast
 *   - quality hints (blur, glare, darkness) and output-size planning
 *
 * Deliberately no OCR and no AI model: a heavy on-device model would hurt
 * low-end phones, and text extraction is out of scope (stated on-page).
 */

export interface Point {
  x: number;
  y: number;
}

/** Corners in TL, TR, BR, BL order, in source-image pixel coordinates. */
export type Quad = [Point, Point, Point, Point];

export type ScanMode = "colour" | "grey" | "bw" | "magic";
export type ScanPageSize = "a4" | "letter" | "original";

export const MAX_SCAN_PAGES = 20;
export const MAX_SCAN_FILE_BYTES = 25 * 1000 * 1000;
/** Long-edge cap for a decoded source photo (keeps warp memory sane). */
export const MAX_SOURCE_EDGE = 3000;
/** Long-edge cap for an "original ratio" output page. */
export const MAX_OUTPUT_EDGE = 3000;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function luminance(r: number, g: number, b: number): number {
  return Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
}

/**
 * Order four points as TL, TR, BR, BL. Sorts by angle around the centroid
 * (robust for rotated documents), then rotates the list so it starts at the
 * top-left-most point (smallest x+y).
 */
export function orderCorners(points: Point[]): Quad {
  if (points.length !== 4) throw new Error("orderCorners needs exactly 4 points");
  const cx = points.reduce((s, p) => s + p.x, 0) / 4;
  const cy = points.reduce((s, p) => s + p.y, 0) / 4;
  const sorted = [...points].sort(
    (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx),
  );
  // atan2 order starting at -PI gives TL-ish first for upright quads; rotate
  // so the smallest (x+y) leads, and ensure clockwise (positive shoelace in
  // screen coordinates where y grows downward).
  let start = 0;
  for (let i = 1; i < 4; i++) {
    if (sorted[i].x + sorted[i].y < sorted[start].x + sorted[start].y) start = i;
  }
  const quad = [0, 1, 2, 3].map((i) => sorted[(start + i) % 4]) as Quad;
  if (signedArea(quad) < 0) {
    // Counter-clockwise: flip TR/BL.
    return [quad[0], quad[3], quad[2], quad[1]];
  }
  return quad;
}

export function signedArea(quad: Point[]): number {
  let a = 0;
  for (let i = 0; i < quad.length; i++) {
    const p = quad[i];
    const q = quad[(i + 1) % quad.length];
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

/** True when the quad is convex and large enough to warp sensibly. */
export function isUsableQuad(quad: Quad, width: number, height: number): boolean {
  const area = Math.abs(signedArea(quad));
  if (area < width * height * 0.04) return false;
  for (let i = 0; i < 4; i++) {
    const a = quad[i];
    const b = quad[(i + 1) % 4];
    const c = quad[(i + 2) % 4];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (cross <= 0) return false; // concave or self-intersecting (screen coords)
  }
  return true;
}

/** Inset full-frame corners — the honest fallback when detection fails. */
export function insetCorners(width: number, height: number, ratio = 0.04): Quad {
  const mx = width * ratio;
  const my = height * ratio;
  return [
    { x: mx, y: my },
    { x: width - mx, y: my },
    { x: width - mx, y: height - my },
    { x: mx, y: height - my },
  ];
}

/**
 * Homography mapping (x,y) -> ((a x + b y + c)/(g x + h y + 1),
 * (d x + e y + f)/(g x + h y + 1)) that sends `from` corners to `to`
 * corners. Solved as an 8x8 linear system (Gaussian elimination).
 * Returns null for degenerate quads.
 */
export function solveHomography(from: Quad, to: Quad): number[] | null {
  const A: number[][] = [];
  const B: number[] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = from[i];
    const { x: u, y: v } = to[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    B.push(v);
  }
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
    }
    if (Math.abs(A[pivot][col]) < 1e-12) return null;
    [A[col], A[pivot]] = [A[pivot], A[col]];
    [B[col], B[pivot]] = [B[pivot], B[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = A[r][col] / A[col][col];
      for (let c = col; c < n; c++) A[r][c] -= factor * A[col][c];
      B[r] -= factor * B[col];
    }
  }
  return B.map((b, i) => b / A[i][i]);
}

export function applyHomography(h: number[], x: number, y: number): Point {
  const den = h[6] * x + h[7] * y + 1;
  return {
    x: (h[0] * x + h[1] * y + h[2]) / den,
    y: (h[3] * x + h[4] * y + h[5]) / den,
  };
}

/**
 * Perspective-warp the quad region of `src` into an outW x outH rectangle.
 * Inverse mapping (output -> source) with bilinear sampling; pixels mapping
 * outside the source become white.
 */
export function warpPixels(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  quad: Quad,
  outW: number,
  outH: number,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(outW * outH * 4);
  const rect: Quad = [
    { x: 0, y: 0 },
    { x: outW - 1, y: 0 },
    { x: outW - 1, y: outH - 1 },
    { x: 0, y: outH - 1 },
  ];
  const h = solveHomography(rect, quad);
  if (!h) {
    out.fill(255);
    return out;
  }
  const [a, b, c, d, e, f, g, hh] = h;
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const den = g * x + hh * y + 1;
      const sx = (a * x + b * y + c) / den;
      const sy = (d * x + e * y + f) / den;
      const o = (y * outW + x) * 4;
      if (sx < 0 || sy < 0 || sx > srcW - 1 || sy > srcH - 1) {
        out[o] = out[o + 1] = out[o + 2] = 255;
        out[o + 3] = 255;
        continue;
      }
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(x0 + 1, srcW - 1);
      const y1 = Math.min(y0 + 1, srcH - 1);
      const fx = sx - x0;
      const fy = sy - y0;
      for (let ch = 0; ch < 3; ch++) {
        const top =
          src[(y0 * srcW + x0) * 4 + ch] * (1 - fx) + src[(y0 * srcW + x1) * 4 + ch] * fx;
        const bottom =
          src[(y1 * srcW + x0) * 4 + ch] * (1 - fx) + src[(y1 * srcW + x1) * 4 + ch] * fx;
        out[o + ch] = top * (1 - fy) + bottom * fy;
      }
      out[o + 3] = 255;
    }
  }
  return out;
}

/** Average edge lengths of a quad: [width, height] of the document in px. */
export function quadEdgeSizes(quad: Quad): { width: number; height: number } {
  const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
  return {
    width: (dist(quad[0], quad[1]) + dist(quad[3], quad[2])) / 2,
    height: (dist(quad[0], quad[3]) + dist(quad[1], quad[2])) / 2,
  };
}

const PAGE_MM: Record<"a4" | "letter", [number, number]> = {
  a4: [210, 297],
  letter: [215.9, 279.4],
};

/**
 * Output pixel size for a page. A4/Letter at the chosen DPI, oriented to
 * match the document quad; "original" keeps the quad's own ratio and size,
 * capped at MAX_OUTPUT_EDGE. `scale` (0-1) shrinks for KB targets.
 */
export function outputDimensions(
  quad: Quad,
  pageSize: ScanPageSize,
  dpi: number,
  scale = 1,
): { width: number; height: number } {
  const edges = quadEdgeSizes(quad);
  const landscape = edges.width > edges.height;
  let width: number;
  let height: number;
  if (pageSize === "original") {
    width = Math.max(50, Math.round(edges.width));
    height = Math.max(50, Math.round(edges.height));
    const long = Math.max(width, height);
    if (long > MAX_OUTPUT_EDGE) {
      const k = MAX_OUTPUT_EDGE / long;
      width = Math.round(width * k);
      height = Math.round(height * k);
    }
  } else {
    const [mmW, mmH] = PAGE_MM[pageSize];
    width = Math.round((mmW / 25.4) * dpi);
    height = Math.round((mmH / 25.4) * dpi);
    if (landscape) [width, height] = [height, width];
  }
  const s = clamp(scale, 0.1, 1);
  return {
    width: Math.max(50, Math.round(width * s)),
    height: Math.max(50, Math.round(height * s)),
  };
}

// ---------- enhance ----------

export interface EnhanceOptions {
  mode: ScanMode;
  /** -100..100 */
  brightness: number;
  /** -100..100 */
  contrast: number;
}

function brightnessContrast(v: number, brightness: number, contrast: number): number {
  const b = brightness * 1.28; // -128..128
  const factor = (259 * (contrast * 1.28 + 255)) / (255 * (259 - contrast * 1.28));
  return clamp(factor * (v - 128) + 128 + b, 0, 255);
}

/** Greyscale copy of an RGBA buffer (luminance per pixel). */
export function toGreyscale(data: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const grey = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    grey[i] = luminance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
  }
  return grey;
}

/**
 * Adaptive (local-mean) threshold via an integral image: a pixel becomes
 * black when it is `offset` darker than the mean of its neighbourhood.
 * Handles uneven lighting/shadows far better than a global threshold.
 */
export function adaptiveThreshold(
  grey: Uint8Array,
  width: number,
  height: number,
  windowSize?: number,
  offset = 12,
): Uint8Array {
  const win = windowSize ?? Math.max(15, Math.round(Math.min(width, height) / 12) | 1);
  const half = Math.floor(win / 2);
  const integral = new Float64Array((width + 1) * (height + 1));
  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    for (let x = 0; x < width; x++) {
      rowSum += grey[y * width + x];
      integral[(y + 1) * (width + 1) + x + 1] =
        integral[y * (width + 1) + x + 1] + rowSum;
    }
  }
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - half);
    const y1 = Math.min(height - 1, y + half);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - half);
      const x1 = Math.min(width - 1, x + half);
      const count = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum =
        integral[(y1 + 1) * (width + 1) + x1 + 1] -
        integral[y0 * (width + 1) + x1 + 1] -
        integral[(y1 + 1) * (width + 1) + x0] +
        integral[y0 * (width + 1) + x0];
      out[y * width + x] = grey[y * width + x] < sum / count - offset ? 0 : 255;
    }
  }
  return out;
}

/**
 * Apply an enhance mode in place.
 * - colour: brightness/contrast only.
 * - grey: greyscale + brightness/contrast.
 * - bw: adaptive threshold (brightness/contrast applied first, so the
 *   sliders still change how much ink survives).
 * - magic: whitening stretch — the paper level (95th percentile luminance)
 *   maps to white and shadows lift, colour ratios preserved. Same family of
 *   technique as the signature cleaner's whitening, gentler for documents.
 */
export function enhancePixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  opts: EnhanceOptions,
): void {
  const { mode, brightness, contrast } = opts;
  const n = width * height;
  if (mode === "bw") {
    const grey = toGreyscale(data, width, height);
    for (let i = 0; i < n; i++) grey[i] = brightnessContrast(grey[i], brightness, contrast);
    const bw = adaptiveThreshold(grey, width, height);
    for (let i = 0; i < n; i++) {
      data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = bw[i];
      data[i * 4 + 3] = 255;
    }
    return;
  }
  if (mode === "magic") {
    const grey = toGreyscale(data, width, height);
    const hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) hist[grey[i]]++;
    const percentile = (p: number) => {
      const target = n * p;
      let seen = 0;
      for (let v = 0; v < 256; v++) {
        seen += hist[v];
        if (seen >= target) return v;
      }
      return 255;
    };
    const paper = Math.max(percentile(0.95), 1);
    const floor = percentile(0.02);
    const range = Math.max(paper - floor, 1);
    for (let i = 0; i < n; i++) {
      const lum = grey[i];
      // Stretch luminance so paper -> white; scale colour by the same gain.
      const stretched = clamp(((lum - floor) / range) * 255, 0, 255);
      const gain = lum > 0 ? stretched / lum : 1;
      for (let ch = 0; ch < 3; ch++) {
        data[i * 4 + ch] = brightnessContrast(data[i * 4 + ch] * gain, brightness, contrast);
      }
      data[i * 4 + 3] = 255;
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    if (mode === "grey") {
      const v = brightnessContrast(
        luminance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]),
        brightness,
        contrast,
      );
      data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = v;
    } else {
      for (let ch = 0; ch < 3; ch++) {
        data[i * 4 + ch] = brightnessContrast(data[i * 4 + ch], brightness, contrast);
      }
    }
    data[i * 4 + 3] = 255;
  }
}

// ---------- quality hints ----------

export interface QualityHints {
  /** Variance of the Laplacian — low means blurry. */
  blurScore: number;
  /** Fraction of near-white clipped pixels (glare / overexposure). */
  glareRatio: number;
  meanLuminance: number;
  blurry: boolean;
  glare: boolean;
  dark: boolean;
}

/** Cheap quality checks on a (downscaled) RGBA buffer. Hints only. */
export function qualityHints(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): QualityHints {
  const grey = toGreyscale(data, width, height);
  let sum = 0;
  let clipped = 0;
  for (let i = 0; i < grey.length; i++) {
    sum += grey[i];
    if (grey[i] >= 252) clipped++;
  }
  let lapSum = 0;
  let lapSq = 0;
  let lapN = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap = 4 * grey[i] - grey[i - 1] - grey[i + 1] - grey[i - width] - grey[i + width];
      lapSum += lap;
      lapSq += lap * lap;
      lapN++;
    }
  }
  const mean = lapN ? lapSum / lapN : 0;
  const variance = lapN ? lapSq / lapN - mean * mean : 0;
  const meanLuminance = grey.length ? sum / grey.length : 0;
  const glareRatio = grey.length ? clipped / grey.length : 0;
  return {
    blurScore: variance,
    glareRatio,
    meanLuminance,
    blurry: variance < 60,
    glare: glareRatio > 0.18,
    dark: meanLuminance < 70,
  };
}

// ---------- corner detection ----------

/** Otsu threshold for a greyscale buffer. */
export function otsuThreshold(grey: Uint8Array): number {
  const hist = new Uint32Array(256);
  for (const v of grey) hist[v]++;
  const total = grey.length;
  let sumAll = 0;
  for (let v = 0; v < 256; v++) sumAll += v * hist[v];
  let sumBg = 0;
  let weightBg = 0;
  let best = 0;
  let bestThreshold = 127;
  for (let t = 0; t < 256; t++) {
    weightBg += hist[t];
    if (weightBg === 0) continue;
    const weightFg = total - weightBg;
    if (weightFg === 0) break;
    sumBg += t * hist[t];
    const meanBg = sumBg / weightBg;
    const meanFg = (sumAll - sumBg) / weightFg;
    const between = weightBg * weightFg * (meanBg - meanFg) ** 2;
    if (between > best) {
      best = between;
      bestThreshold = t;
    }
  }
  return bestThreshold;
}

/** Largest 4-connected component of a binary mask; returns pixel indices. */
function largestComponent(mask: Uint8Array, width: number, height: number): number[] {
  const seen = new Uint8Array(width * height);
  let best: number[] = [];
  const stack: number[] = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue;
    const component: number[] = [];
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    while (stack.length) {
      const i = stack.pop()!;
      component.push(i);
      const x = i % width;
      const y = (i / width) | 0;
      if (x > 0 && mask[i - 1] && !seen[i - 1]) { seen[i - 1] = 1; stack.push(i - 1); }
      if (x < width - 1 && mask[i + 1] && !seen[i + 1]) { seen[i + 1] = 1; stack.push(i + 1); }
      if (y > 0 && mask[i - width] && !seen[i - width]) { seen[i - width] = 1; stack.push(i - width); }
      if (y < height - 1 && mask[i + width] && !seen[i + width]) { seen[i + width] = 1; stack.push(i + width); }
    }
    if (component.length > best.length) best = component;
  }
  return best;
}

/** Andrew monotone-chain convex hull. */
export function convexHull(points: Point[]): Point[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (pts.length < 3) return pts;
  const cross = (o: Point, a: Point, b: Point) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Point[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Point[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * Reduce a convex hull to its four most corner-like points: the extremes of
 * (x+y), (x-y) in both directions. For a document-shaped hull these are the
 * paper corners; duplicates mean the shape is not document-like.
 */
function hullToQuad(hull: Point[]): Quad | null {
  if (hull.length < 4) return null;
  const pick = (score: (p: Point) => number) =>
    hull.reduce((best, p) => (score(p) > score(best) ? p : best), hull[0]);
  const tl = pick((p) => -(p.x + p.y));
  const br = pick((p) => p.x + p.y);
  const tr = pick((p) => p.x - p.y);
  const bl = pick((p) => p.y - p.x);
  const corners = [tl, tr, br, bl];
  if (new Set(corners).size < 4) return null;
  return orderCorners(corners);
}

export interface DetectionResult {
  quad: Quad;
  /** True when a document-like region was found; false = inset fallback. */
  detected: boolean;
}

/**
 * Automatic document corner detection — lightweight classical CV, no model:
 *   1. Caller downscales the photo (component uses ~360px long edge).
 *   2. Otsu threshold splits paper from background; both polarities tried
 *      (white paper on a dark table, dark cover on a light table).
 *   3. Largest connected component = the paper; its convex hull's four
 *      extreme points = corners.
 *   4. The quad must cover 12–97% of the frame, be convex, and fill most of
 *      its hull, else we honestly fall back to inset full-frame corners for
 *      the user to drag. Works best when the paper contrasts with the
 *      surface; white paper on a white table will usually need manual drag.
 */
export function detectCorners(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): DetectionResult {
  const fallback: DetectionResult = { quad: insetCorners(width, height), detected: false };
  if (width < 40 || height < 40) return fallback;
  const grey = toGreyscale(data, width, height);
  const t = otsuThreshold(grey);
  let bestQuad: Quad | null = null;
  let bestScore = 0;
  for (const brightPaper of [true, false]) {
    const mask = new Uint8Array(width * height);
    for (let i = 0; i < grey.length; i++) {
      mask[i] = brightPaper ? (grey[i] > t ? 1 : 0) : grey[i] <= t ? 1 : 0;
    }
    const component = largestComponent(mask, width, height);
    const coverage = component.length / (width * height);
    if (coverage < 0.12 || coverage > 0.97) continue;
    // Sample component pixels for the hull (every nth keeps it fast).
    const step = Math.max(1, Math.floor(component.length / 4000));
    const points: Point[] = [];
    for (let i = 0; i < component.length; i += step) {
      points.push({ x: component[i] % width, y: Math.floor(component[i] / width) });
    }
    const hull = convexHull(points);
    const quad = hullToQuad(hull);
    if (!quad || !isUsableQuad(quad, width, height)) continue;
    const quadArea = Math.abs(signedArea(quad));
    const hullArea = Math.abs(signedArea(hull));
    if (hullArea === 0) continue;
    const fill = quadArea / hullArea;
    if (fill < 0.72) continue;
    // The background polarity often yields the whole frame as its "quad";
    // a document filling >93% of the frame needs no detection anyway.
    if (quadArea > width * height * 0.93) continue;
    // Prefer the polarity whose quad best explains its region, mildly
    // favouring larger documents.
    const score = fill * (0.5 + coverage);
    if (score > bestScore) {
      bestScore = score;
      bestQuad = quad;
    }
  }
  return bestQuad ? { quad: bestQuad, detected: true } : fallback;
}

/** Scale a quad from detection-image coordinates to source coordinates. */
export function scaleQuad(quad: Quad, scaleX: number, scaleY: number): Quad {
  return quad.map((p) => ({ x: p.x * scaleX, y: p.y * scaleY })) as Quad;
}

// ---------- KB-target planning ----------

export interface RenderAttempt {
  scale: number;
  quality: number;
}

/**
 * Quality/scale ladder for fitting a PDF under a KB target: try full size
 * first, then trade JPEG quality, then resolution. The caller renders,
 * measures the real PDF, and stops at the first attempt under target; if
 * none fits, the smallest is used and the miss is reported honestly.
 */
export function kbTargetLadder(): RenderAttempt[] {
  return [
    { scale: 1, quality: 0.85 },
    { scale: 1, quality: 0.7 },
    { scale: 0.85, quality: 0.65 },
    { scale: 0.7, quality: 0.6 },
    { scale: 0.55, quality: 0.55 },
    { scale: 0.42, quality: 0.5 },
    { scale: 0.32, quality: 0.45 },
  ];
}
