/**
 * Pure helpers for the PDF editing tools added 21 Dec 2026: rotate PDF,
 * add page numbers, watermark PDF. No pdf-lib import here — this module is
 * safe for first-load JS; the pdf-lib engine lives in pdf-edit-engine.ts and
 * is dynamic-imported only when a file is picked / processed, exactly like
 * pdf-tools.ts. Hindi copy for coded errors lives in pdf-labels.ts
 * (drafted, NOT native-reviewed).
 */
import { PdfToolError } from "./pdf-pages";

/** Same cap as the other pdf-lib tools (merge/split/compress): 100 MB. */
export const MAX_EDIT_PDF_BYTES = 100 * 1000 * 1000;
/** Page cap for stamping/rotating in one run — honest phone-memory guard. */
export const MAX_EDIT_PAGES = 500;
/** Watermark logo cap: a logo bigger than this is a photo, not a logo. */
export const MAX_WATERMARK_IMAGE_BYTES = 10 * 1024 * 1024;

export function assertEditablePdf(file: { name: string; size: number }): void {
  if (file.size === 0) {
    throw new PdfToolError(`"${file.name}" is empty (0 bytes), so there is nothing to process.`, "file-empty", { name: file.name });
  }
  if (file.size > MAX_EDIT_PDF_BYTES) {
    throw new PdfToolError(
      `"${file.name}" is larger than 100 MB. Processing happens in your browser, so a file that big can crash the tab on a phone. Split it or scan at a lower resolution first.`,
      "file-too-large",
      { name: file.name },
    );
  }
}

export function assertPageCount(pageCount: number): void {
  if (pageCount > MAX_EDIT_PAGES) {
    throw new PdfToolError(
      `This PDF has ${pageCount} pages, but one run handles at most ${MAX_EDIT_PAGES} — more can run a phone out of memory. Split it first, process each part, then merge.`,
      "too-many-pages-edit",
      { pageCount, max: MAX_EDIT_PAGES },
    );
  }
}

/* ------------------------------------------------------------------ */
/* Rotate                                                              */
/* ------------------------------------------------------------------ */

export type RotationDelta = 0 | 90 | 180 | 270;

/** Normalise any angle to 0/90/180/270 (PDF /Rotate only allows multiples of 90). */
export function normaliseRotation(angle: number): RotationDelta {
  const r = ((Math.round(angle) % 360) + 360) % 360;
  return (Math.round(r / 90) * 90 % 360) as RotationDelta;
}

/** New absolute rotation after applying a clockwise delta to a page. */
export function rotatedAngle(current: number, delta: number): RotationDelta {
  return normaliseRotation(current + delta);
}

/**
 * Apply a delta to the selected pages of a per-page delta map (1-based keys).
 * Returns a new map; pages landing back on 0 are dropped so "changed" count
 * stays honest.
 */
export function applyRotation(
  deltas: Record<number, number>,
  pages: number[],
  delta: number,
): Record<number, number> {
  const next = { ...deltas };
  for (const page of pages) {
    const value = normaliseRotation((next[page] ?? 0) + delta);
    if (value === 0) delete next[page];
    else next[page] = value;
  }
  return next;
}

/* ------------------------------------------------------------------ */
/* Page numbers                                                        */
/* ------------------------------------------------------------------ */

export type NumberPosition =
  | "top-left" | "top-centre" | "top-right"
  | "bottom-left" | "bottom-centre" | "bottom-right";
export const NUMBER_POSITIONS: NumberPosition[] = [
  "top-left", "top-centre", "top-right", "bottom-left", "bottom-centre", "bottom-right",
];

export type NumberFormat = "plain" | "page" | "of-total" | "roman" | "roman-upper";
export const NUMBER_FORMATS: NumberFormat[] = ["plain", "page", "of-total", "roman", "roman-upper"];

const ROMAN_TABLE: [number, string][] = [
  [1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"],
  [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"],
];

/** Roman numeral for 1–3999; outside that, falls back to the plain number. */
export function toRoman(n: number, upper = false): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return String(n);
  let rest = n;
  let out = "";
  for (const [value, glyph] of ROMAN_TABLE) {
    while (rest >= value) {
      out += glyph;
      rest -= value;
    }
  }
  return upper ? out.toUpperCase() : out;
}

export interface PageNumberOptions {
  position: NumberPosition;
  format: NumberFormat;
  /** Number printed on the first numbered page. */
  startAt: number;
  /** Skip page 1 (cover page); numbering still starts at startAt on page 2. */
  skipFirstPage: boolean;
  fontSize: number;
  /** #rrggbb */
  colour: string;
  /** Distance from the page edge, in points (72 = 1 inch). */
  marginPt: number;
  /** 1-based pages to stamp; empty means all pages. */
  pages: number[];
}

export const DEFAULT_PAGE_NUMBER_OPTIONS: PageNumberOptions = {
  position: "bottom-centre",
  format: "plain",
  startAt: 1,
  skipFirstPage: false,
  fontSize: 11,
  colour: "#333333",
  marginPt: 36,
  pages: [],
};

/** The text printed for a given display number. */
export function formatPageNumber(display: number, totalDisplay: number, format: NumberFormat): string {
  switch (format) {
    case "page": return `Page ${display}`;
    case "of-total": return `${display} of ${totalDisplay}`;
    case "roman": return toRoman(display);
    case "roman-upper": return toRoman(display, true);
    default: return String(display);
  }
}

/**
 * Which pages get stamped and with what text. `pages` (range selection) and
 * skipFirstPage filter the stamps; the display number always follows the
 * page's position in the document (startAt + index, minus 1 when the cover
 * is skipped) so "1 of N" totals stay truthful for the stamped set.
 */
export function planPageNumbers(
  pageCount: number,
  options: Pick<PageNumberOptions, "format" | "startAt" | "skipFirstPage" | "pages">,
): { page: number; text: string; display: number }[] {
  const selected = options.pages.length > 0 ? new Set(options.pages) : null;
  const firstStampedIndex = options.skipFirstPage ? 1 : 0;
  const totalDisplay = options.startAt + Math.max(0, pageCount - 1 - firstStampedIndex);
  const plan: { page: number; text: string; display: number }[] = [];
  for (let i = 0; i < pageCount; i++) {
    const page = i + 1;
    if (options.skipFirstPage && page === 1) continue;
    if (selected && !selected.has(page)) continue;
    const display = options.startAt + (i - firstStampedIndex);
    plan.push({ page, display, text: formatPageNumber(display, totalDisplay, options.format) });
  }
  return plan;
}

/* ------------------------------------------------------------------ */
/* Shared geometry: stamping on possibly-rotated pages                 */
/* ------------------------------------------------------------------ */

export interface StampPlacement {
  x: number;
  y: number;
  /** Text rotation in degrees (counter-clockwise in PDF space) so the stamp
   *  reads upright when the page is viewed with its /Rotate applied. */
  rotateDeg: number;
}

/**
 * Where to draw text of `textWidth`×`fontSize` so it appears at `position`
 * on the page *as viewed* (i.e. after the page's /Rotate is applied).
 *
 * pdf-lib draws in unrotated page space (origin bottom-left, width/height
 * from the media box). A page with /Rotate 90 is displayed rotated 90°
 * clockwise, so viewed coordinates (vx, vy) from the viewed bottom-left map
 * back to unrotated space differently per rotation, and the text itself must
 * be rotated by the same angle to read upright. Crop-box offsets are not
 * modelled (pdf-lib getWidth/getHeight ignore them too) — noted honestly in
 * the tool copy for the rare offset-crop PDF.
 */
export function stampPlacement(args: {
  pageWidthPt: number;
  pageHeightPt: number;
  rotation: number;
  position: NumberPosition;
  textWidthPt: number;
  fontSizePt: number;
  marginPt: number;
}): StampPlacement {
  const { pageWidthPt: w, pageHeightPt: h, position, textWidthPt: tw, fontSizePt: fs, marginPt: m } = args;
  const rotation = normaliseRotation(args.rotation);
  // Viewed dimensions swap for quarter turns.
  const viewedW = rotation === 90 || rotation === 270 ? h : w;
  const viewedH = rotation === 90 || rotation === 270 ? w : h;
  const horiz = position.endsWith("left") ? "left" : position.endsWith("right") ? "right" : "centre";
  const vert = position.startsWith("top") ? "top" : "bottom";
  // Anchor = bottom-left of the text box in viewed space.
  const vx = horiz === "left" ? m : horiz === "right" ? viewedW - m - tw : (viewedW - tw) / 2;
  const vy = vert === "bottom" ? m : viewedH - m - fs;
  // Map viewed bottom-left anchor to unrotated space. Drawing text rotated by
  // `rotation` degrees CCW in PDF space makes it appear upright after the
  // viewer applies the clockwise /Rotate; the anchor is the text origin.
  switch (rotation) {
    case 90:
      // Viewed (vx, vy) -> unrotated (w - vy, vx); text runs up the page.
      return { x: w - vy, y: vx, rotateDeg: 90 };
    case 180:
      return { x: w - vx, y: h - vy, rotateDeg: 180 };
    case 270:
      return { x: vy, y: h - vx, rotateDeg: 270 };
    default:
      return { x: vx, y: vy, rotateDeg: 0 };
  }
}

/** #rrggbb (or #rgb) -> 0–1 rgb; invalid input falls back to dark grey. */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return { r: 0.2, g: 0.2, b: 0.2 };
  let body = match[1];
  if (body.length === 3) body = body.split("").map((c) => c + c).join("");
  const value = parseInt(body, 16);
  return { r: ((value >> 16) & 255) / 255, g: ((value >> 8) & 255) / 255, b: (value & 255) / 255 };
}

export function clamp(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

/* ------------------------------------------------------------------ */
/* Watermark                                                           */
/* ------------------------------------------------------------------ */

export type WatermarkMode = "text" | "image";
export type WatermarkLayout = "single" | "tile";
export type WatermarkAnchor = "centre" | "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface TextWatermarkOptions {
  text: string;
  fontSize: number;
  /** 0–1 */
  opacity: number;
  /** Degrees, counter-clockwise as viewed; -60..60 in the UI. */
  angleDeg: number;
  colour: string;
  layout: WatermarkLayout;
  pages: number[];
}

export interface ImageWatermarkOptions {
  /** 0–1 */
  opacity: number;
  /** Width as a fraction of the viewed page width (0.05–1). */
  scale: number;
  anchor: WatermarkAnchor;
  pages: number[];
}

export const DEFAULT_TEXT_WATERMARK: TextWatermarkOptions = {
  text: "DRAFT",
  fontSize: 60,
  opacity: 0.18,
  angleDeg: 45,
  colour: "#888888",
  layout: "single",
  pages: [],
};

export const DEFAULT_IMAGE_WATERMARK: ImageWatermarkOptions = {
  opacity: 0.35,
  scale: 0.5,
  anchor: "centre",
  pages: [],
};

/**
 * Centres (viewed space, origin bottom-left) for a tiled watermark: a grid
 * spaced by the text box plus gaps, covering the whole page including edges
 * so rotation doesn't leave bare corners. Capped so a tiny font on a poster
 * page can't stamp thousands of copies.
 */
export function tileCentres(
  viewedWidthPt: number,
  viewedHeightPt: number,
  cellWidthPt: number,
  cellHeightPt: number,
  maxTiles = 120,
): { x: number; y: number }[] {
  const stepX = Math.max(40, cellWidthPt * 1.6);
  const stepY = Math.max(40, cellHeightPt * 2.4);
  const centres: { x: number; y: number }[] = [];
  for (let y = stepY / 2; y < viewedHeightPt + stepY / 2; y += stepY) {
    for (let x = stepX / 2; x < viewedWidthPt + stepX / 2; x += stepX) {
      centres.push({ x, y });
      if (centres.length >= maxTiles) return centres;
    }
  }
  return centres.length > 0 ? centres : [{ x: viewedWidthPt / 2, y: viewedHeightPt / 2 }];
}

/**
 * Convert a viewed-space centre + viewed angle into pdf-lib draw parameters
 * for text/image of the given size, honouring the page /Rotate (same mapping
 * as stampPlacement, but centre-based for watermark symmetry).
 */
export function centredStamp(args: {
  pageWidthPt: number;
  pageHeightPt: number;
  rotation: number;
  centreViewed: { x: number; y: number };
  widthPt: number;
  heightPt: number;
  angleDeg: number;
}): StampPlacement {
  const { pageWidthPt: w, pageHeightPt: h, centreViewed: c, widthPt: tw, heightPt: th, angleDeg } = args;
  const rotation = normaliseRotation(args.rotation);
  // Rotate the half-size offset by the total draw angle so the box stays centred.
  const total = rotation + angleDeg;
  const rad = (total * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const halfX = (tw / 2) * cos - (th / 2) * sin;
  const halfY = (tw / 2) * sin + (th / 2) * cos;
  let cx: number;
  let cy: number;
  switch (rotation) {
    case 90: cx = w - c.y; cy = c.x; break;
    case 180: cx = w - c.x; cy = h - c.y; break;
    case 270: cx = c.y; cy = h - c.x; break;
    default: cx = c.x; cy = c.y;
  }
  return { x: cx - halfX, y: cy - halfY, rotateDeg: total };
}

/** Viewed page size after /Rotate. */
export function viewedSize(widthPt: number, heightPt: number, rotation: number): { width: number; height: number } {
  const r = normaliseRotation(rotation);
  return r === 90 || r === 270 ? { width: heightPt, height: widthPt } : { width: widthPt, height: heightPt };
}

/** Centre (viewed space) for an anchored image watermark with a margin. */
export function anchorCentre(
  viewedWidthPt: number,
  viewedHeightPt: number,
  imageWidthPt: number,
  imageHeightPt: number,
  anchor: WatermarkAnchor,
  marginPt = 36,
): { x: number; y: number } {
  const left = marginPt + imageWidthPt / 2;
  const right = viewedWidthPt - marginPt - imageWidthPt / 2;
  const bottom = marginPt + imageHeightPt / 2;
  const top = viewedHeightPt - marginPt - imageHeightPt / 2;
  switch (anchor) {
    case "top-left": return { x: left, y: top };
    case "top-right": return { x: right, y: top };
    case "bottom-left": return { x: left, y: bottom };
    case "bottom-right": return { x: right, y: bottom };
    default: return { x: viewedWidthPt / 2, y: viewedHeightPt / 2 };
  }
}

export function assertWatermarkText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new PdfToolError("Type the watermark text first — for example DRAFT, COPY or your name.", "watermark-text-empty");
  }
  if (trimmed.length > 60) {
    throw new PdfToolError("Keep the watermark text to 60 characters or fewer so it fits the page.", "watermark-text-long");
  }
  // pdf-lib standard fonts are WinAnsi: Devanagari etc. cannot be drawn.
  // Say so honestly instead of producing boxes or crashing.
  if (/[^\u0000-\u00FF]/.test(trimmed)) {
    throw new PdfToolError(
      "This watermark font only supports English/Latin letters, so that text can't be drawn. Use English text (for example DRAFT or COPY), or upload a logo image with your text instead.",
      "watermark-text-charset",
    );
  }
  return trimmed;
}

export function assertWatermarkImage(file: { name: string; type: string; size: number }): "png" | "jpg" {
  if (file.size === 0) {
    throw new PdfToolError(`"${file.name}" is empty (0 bytes).`, "image-empty", { name: file.name });
  }
  if (file.size > MAX_WATERMARK_IMAGE_BYTES) {
    throw new PdfToolError(
      `"${file.name}" is over 10 MB. A watermark logo should be small — resize it first (a few hundred pixels wide is plenty).`,
      "watermark-image-large",
      { name: file.name },
    );
  }
  if (file.type === "image/png" || /\.png$/i.test(file.name)) return "png";
  if (file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name)) return "jpg";
  throw new PdfToolError(
    `"${file.name}" is not a PNG or JPG, so it can't be a watermark here. Convert it first with the image format converter. A PNG with a transparent background works best.`,
    "watermark-image-type",
    { name: file.name },
  );
}

/* ------------------------------------------------------------------ */
/* Crop PDF (Batch E)                                                  */
/* ------------------------------------------------------------------ */

export interface CropMargins {
  /** Percent of page width/height trimmed from each side (0–45). */
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const DEFAULT_CROP_MARGINS: CropMargins = { left: 5, right: 5, top: 5, bottom: 5 };

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Crop box in PDF points (origin bottom-left) for a page, from percentage
 * margins as the user sees the page (top = top). Rotation is handled by
 * mapping the viewed margins back to unrotated page coordinates, so what
 * the preview shows is what gets cropped on sideways pages too.
 * Throws when the margins would leave nothing (or almost nothing).
 */
export function cropBoxForPage(args: {
  pageWidthPt: number;
  pageHeightPt: number;
  rotation: number;
  margins: CropMargins;
}): CropBox {
  const clampPct = (v: number) => Math.min(45, Math.max(0, Number.isFinite(v) ? v : 0));
  const m = {
    left: clampPct(args.margins.left),
    right: clampPct(args.margins.right),
    top: clampPct(args.margins.top),
    bottom: clampPct(args.margins.bottom),
  };
  if (m.left + m.right >= 95 || m.top + m.bottom >= 95) {
    throw new PdfToolError(
      "Those margins would crop away almost the whole page. Reduce them so at least a small strip remains.",
      "crop-too-much",
    );
  }
  const viewed = viewedSize(args.pageWidthPt, args.pageHeightPt, args.rotation);
  // Viewed-space box (origin bottom-left of the viewed page).
  const vx = (viewed.width * m.left) / 100;
  const vy = (viewed.height * m.bottom) / 100;
  const vw = viewed.width * (1 - (m.left + m.right) / 100);
  const vh = viewed.height * (1 - (m.top + m.bottom) / 100);
  const rot = normaliseRotation(args.rotation);
  const W = args.pageWidthPt;
  const H = args.pageHeightPt;
  switch (rot) {
    case 90:
      // Displayed 90° clockwise: viewed (vx,vy) maps to page (W-vy, vx).
      return { x: W - vy - vh, y: vx, width: vh, height: vw };
    case 180:
      return { x: W - vx - vw, y: H - vy - vh, width: vw, height: vh };
    case 270:
      // Displayed 270° clockwise: viewed (vx,vy) maps to page (vy, H-vx).
      return { x: vy, y: H - vx - vw, width: vh, height: vw };
    default:
      return { x: vx, y: vy, width: vw, height: vh };
  }
}

/** True when every margin is zero (nothing would change). */
export function isZeroCrop(m: CropMargins): boolean {
  return [m.left, m.right, m.top, m.bottom].every((v) => !Number.isFinite(v) || v <= 0);
}

/* ------------------------------------------------------------------ */
/* Protect / unlock PDF (Batch E)                                      */
/* ------------------------------------------------------------------ */

export interface ProtectOptions {
  userPassword: string;
  /** Optional stronger owner password; defaults to the user password. */
  ownerPassword?: string;
  allowPrinting: boolean;
  allowCopying: boolean;
}

/** Validate protect inputs; returns the trimmed passwords. */
export function assertProtectOptions(options: ProtectOptions): { user: string; owner: string } {
  const user = options.userPassword ?? "";
  if (user.length < 4) {
    throw new PdfToolError(
      "Choose a password of at least 4 characters. Longer is stronger — a short phrase you can remember beats a short code.",
      "protect-password-short",
    );
  }
  if (user.length > 127) {
    throw new PdfToolError("That password is over 127 characters, which PDF passwords cannot hold. Shorten it.", "protect-password-long");
  }
  const owner = options.ownerPassword?.trim() ? options.ownerPassword : user;
  return { user, owner };
}
