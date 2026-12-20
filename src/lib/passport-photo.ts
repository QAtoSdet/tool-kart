/**
 * Passport-size photo maker + print sheet — pure logic, unit-tested.
 *
 * Honesty rules (carried from Batch 10A / PR #20, do not soften):
 * - 35 × 45 mm (3.5 × 4.5 cm) is the common Indian passport-*size* PRINT size.
 *   It is not a Passport Seva upload spec: a PSK/POPSK captures the passport
 *   photo live and passportindia.gov.in publishes no online photo-upload KB
 *   or pixel size. Only minors below 4 and manual/other-centre applications
 *   carry a printed 4.5 × 3.5 cm photo (height × width, same size).
 * - The PAN size (25 × 35 mm) comes from Protean's official scanned-upload
 *   guidelines already sourced in `image-presets.ts` (2.5 × 3.5 cm at
 *   200 DPI = 197 × 276 px, max 20 KB). Here it is offered as a print size;
 *   the upload itself belongs in compress-image-to-kb with that preset.
 * - Stamp size (20 × 25 mm) and 2 × 2 inch are labelled common print sizes,
 *   not any authority's guaranteed specification.
 * - Background help is a near-white threshold flatten only — no AI
 *   background removal, and the UI must say so.
 *
 * Hindi labels are drafted, not native-reviewed (overnight standing
 * approval, 20 Dec 2026) — flagged for Vikas's review.
 */
import { physicalToPixels, type Dimensions } from "./image-compression";
import { luminance } from "./signature-clean";

/** Print resolution for the single photo and both sheets. */
export const PRINT_DPI = 300;

export interface PhotoSizePreset {
  id: string;
  widthMm: number;
  heightMm: number;
  label: string;
  labelHi: string;
  note: string;
  noteHi: string;
}

export const PHOTO_SIZE_PRESETS: PhotoSizePreset[] = [
  {
    id: "indian-passport-size",
    widthMm: 35,
    heightMm: 45,
    label: "Passport-size print — 35 × 45 mm (3.5 × 4.5 cm)",
    labelHi: "पासपोर्ट साइज़ प्रिंट — 35 × 45 mm (3.5 × 4.5 cm)",
    note: "The common Indian passport-size print size for forms, school, office and printed copies. It is a print size, not a Passport Seva upload spec — a PSK captures your passport photo live.",
    noteHi: "फ़ॉर्म, स्कूल, दफ़्तर और छपी प्रतियों के लिए आम भारतीय पासपोर्ट साइज़ प्रिंट साइज़। यह प्रिंट साइज़ है, Passport Seva अपलोड नियम नहीं — PSK पर पासपोर्ट फ़ोटो लाइव ली जाती है।",
  },
  {
    id: "pan-size",
    widthMm: 25,
    heightMm: 35,
    label: "PAN card photo size — 25 × 35 mm (2.5 × 3.5 cm)",
    labelHi: "PAN कार्ड फ़ोटो साइज़ — 25 × 35 mm (2.5 × 3.5 cm)",
    note: "Protean's scanned-upload size is 2.5 × 3.5 cm at 200 DPI (197 × 276 px, max 20 KB) — for the upload itself use Compress Image to KB with the PAN preset. Here it is a print size at 300 DPI.",
    noteHi: "Protean का स्कैन-अपलोड साइज़ 200 DPI पर 2.5 × 3.5 cm है (197 × 276 पिक्सल, ज़्यादा से ज़्यादा 20 KB) — अपलोड के लिए PAN प्रीसेट के साथ KB वाला टूल इस्तेमाल करें। यहाँ यह 300 DPI पर प्रिंट साइज़ है।",
  },
  {
    id: "stamp-size",
    widthMm: 20,
    heightMm: 25,
    label: "Stamp size — 20 × 25 mm",
    labelHi: "स्टैम्प साइज़ — 20 × 25 mm",
    note: "A common small print size. Check your form or office notice — stamp-size requirements vary and this is not any authority's specification.",
    noteHi: "एक आम छोटा प्रिंट साइज़। अपने फ़ॉर्म या दफ़्तर का नोटिस जाँच लें — स्टैम्प साइज़ की माँग अलग-अलग होती है और यह किसी संस्था का नियम नहीं है।",
  },
  {
    id: "two-by-two-inch",
    widthMm: 50.8,
    heightMm: 50.8,
    label: "2 × 2 inch — 50.8 × 50.8 mm",
    labelHi: "2 × 2 इंच — 50.8 × 50.8 mm",
    note: "A common square print size (for example for some visa photos). Visa rules differ by country and change — check the official instructions for your application; this tool only makes the size.",
    noteHi: "एक आम चौकोर प्रिंट साइज़ (जैसे कुछ वीज़ा फ़ोटो के लिए)। वीज़ा नियम देश के हिसाब से अलग होते हैं और बदलते रहते हैं — अपने आवेदन के आधिकारिक निर्देश जाँच लें; यह टूल सिर्फ़ साइज़ बनाता है।",
  },
];

export function getPhotoSizePreset(id: string): PhotoSizePreset | undefined {
  return PHOTO_SIZE_PRESETS.find((p) => p.id === id);
}

/** Exact pixel size of a physical photo size at a DPI (default print DPI). */
export function photoPixels(
  widthMm: number,
  heightMm: number,
  dpi: number = PRINT_DPI,
): Dimensions {
  return {
    width: physicalToPixels(widthMm, "mm", dpi),
    height: physicalToPixels(heightMm, "mm", dpi),
  };
}

/** Custom size bounds: below 10 mm is unusable, above 150 mm is not an ID photo. */
export const CUSTOM_MM_MIN = 10;
export const CUSTOM_MM_MAX = 150;

export type CustomSizeProblem = "not-a-number" | "too-small" | "too-large";

export function validateCustomMm(
  widthMm: number,
  heightMm: number,
): CustomSizeProblem | null {
  if (!Number.isFinite(widthMm) || !Number.isFinite(heightMm)) return "not-a-number";
  if (widthMm < CUSTOM_MM_MIN || heightMm < CUSTOM_MM_MIN) return "too-small";
  if (widthMm > CUSTOM_MM_MAX || heightMm > CUSTOM_MM_MAX) return "too-large";
  return null;
}

// ---------------------------------------------------------------------------
// Print sheet layout
// ---------------------------------------------------------------------------

export interface SheetSize {
  id: string;
  /** Portrait dimensions; landscape swaps them. */
  widthMm: number;
  heightMm: number;
  label: string;
  labelHi: string;
}

export const SHEET_SIZES: SheetSize[] = [
  {
    id: "4x6",
    widthMm: 101.6, // 4 inch
    heightMm: 152.4, // 6 inch
    label: "4 × 6 inch photo paper",
    labelHi: "4 × 6 इंच फ़ोटो पेपर",
  },
  {
    id: "a4",
    widthMm: 210,
    heightMm: 297,
    label: "A4 sheet",
    labelHi: "A4 शीट",
  },
];

export function getSheetSize(id: string): SheetSize | undefined {
  return SHEET_SIZES.find((s) => s.id === id);
}

export type SheetOrientation = "auto" | "portrait" | "landscape";

export interface SheetLayout {
  orientation: "portrait" | "landscape";
  /** Sheet size in pixels at the DPI. */
  sheetPx: Dimensions;
  /** One photo's size in pixels at the DPI. */
  photoPx: Dimensions;
  cols: number;
  rows: number;
  /** How many copies fit at most (0 when one photo does not fit). */
  maxCopies: number;
  /** Copies actually placed (requested, clamped to maxCopies). */
  copies: number;
  /** Top-left corner of each placed copy, in sheet pixels. */
  positions: { x: number; y: number }[];
}

export interface SheetLayoutOptions {
  photoWidthMm: number;
  photoHeightMm: number;
  sheet: SheetSize;
  orientation?: SheetOrientation;
  /** Copies wanted; undefined/0 = fill the sheet. */
  copies?: number;
  marginMm?: number;
  gapMm?: number;
  dpi?: number;
}

function layoutFor(
  opts: Required<Omit<SheetLayoutOptions, "copies" | "orientation">> & {
    copies?: number;
  },
  orientation: "portrait" | "landscape",
): SheetLayout {
  const { dpi, marginMm, gapMm } = opts;
  const sheetMm =
    orientation === "portrait"
      ? { width: opts.sheet.widthMm, height: opts.sheet.heightMm }
      : { width: opts.sheet.heightMm, height: opts.sheet.widthMm };
  const sheetPx = photoPixels(sheetMm.width, sheetMm.height, dpi);
  const photoPx = photoPixels(opts.photoWidthMm, opts.photoHeightMm, dpi);
  const marginPx = physicalToPixels(marginMm, "mm", dpi);
  const gapPx = physicalToPixels(gapMm, "mm", dpi);

  const fit = (sheetSide: number, photoSide: number) =>
    photoSide <= 0
      ? 0
      : Math.max(
          0,
          Math.floor((sheetSide - marginPx * 2 + gapPx) / (photoSide + gapPx)),
        );
  const cols = fit(sheetPx.width, photoPx.width);
  const rows = fit(sheetPx.height, photoPx.height);
  const maxCopies = cols * rows;
  const copies =
    maxCopies === 0
      ? 0
      : Math.min(maxCopies, Math.max(1, Math.round(opts.copies ?? maxCopies)));

  // Centre the grid on the sheet so margins balance on both sides.
  const gridW = cols > 0 ? cols * photoPx.width + (cols - 1) * gapPx : 0;
  const gridH = rows > 0 ? rows * photoPx.height + (rows - 1) * gapPx : 0;
  const startX = Math.round((sheetPx.width - gridW) / 2);
  const startY = Math.round((sheetPx.height - gridH) / 2);
  const positions = Array.from({ length: copies }, (_, i) => ({
    x: startX + (i % cols) * (photoPx.width + gapPx),
    y: startY + Math.floor(i / cols) * (photoPx.height + gapPx),
  }));

  return { orientation, sheetPx, photoPx, cols, rows, maxCopies, copies, positions };
}

/**
 * Grid layout for copies of one photo on a sheet. "auto" orientation picks
 * whichever way fits more copies (ties keep portrait, the way home printers
 * usually feed paper) — e.g. 35 × 45 mm fits 8 on a 4 × 6 inch sheet only in
 * landscape.
 */
export function sheetLayout(options: SheetLayoutOptions): SheetLayout {
  const base = {
    photoWidthMm: options.photoWidthMm,
    photoHeightMm: options.photoHeightMm,
    sheet: options.sheet,
    copies: options.copies,
    marginMm: options.marginMm ?? 2.5,
    gapMm: options.gapMm ?? 2,
    dpi: options.dpi ?? PRINT_DPI,
  };
  const wanted = options.orientation ?? "auto";
  if (wanted !== "auto") return layoutFor(base, wanted);
  const portrait = layoutFor(base, "portrait");
  const landscape = layoutFor(base, "landscape");
  return landscape.maxCopies > portrait.maxCopies ? landscape : portrait;
}

// ---------------------------------------------------------------------------
// DPI metadata: canvas encoders write no print density, so a "300 DPI" file
// would open at 72/96 DPI in print software. Patch the real headers instead
// of only claiming the number in the UI.
// ---------------------------------------------------------------------------

/**
 * Return a copy of JPEG bytes whose JFIF header declares `dpi`
 * (density unit = dots per inch). Inserts a JFIF APP0 segment when the
 * encoder did not write one. Non-JPEG input is returned unchanged.
 */
export function setJpegDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (bytes.length < 2 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const density = Math.max(1, Math.min(65535, Math.round(dpi)));

  // Walk segments looking for APP0/JFIF.
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    if (marker === 0xda) break; // start of scan — no header beyond here
    const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (segLen < 2) break;
    const isJfif =
      marker === 0xe0 &&
      segLen >= 16 &&
      bytes[offset + 4] === 0x4a && // J
      bytes[offset + 5] === 0x46 && // F
      bytes[offset + 6] === 0x49 && // I
      bytes[offset + 7] === 0x46 && // F
      bytes[offset + 8] === 0x00;
    if (isJfif) {
      const out = new Uint8Array(bytes);
      // JFIF: version(2) units(1) Xdensity(2) Ydensity(2) after "JFIF\0".
      const unitsAt = offset + 11;
      out[unitsAt] = 1; // dots per inch
      out[unitsAt + 1] = density >> 8;
      out[unitsAt + 2] = density & 0xff;
      out[unitsAt + 3] = density >> 8;
      out[unitsAt + 4] = density & 0xff;
      return out;
    }
    offset += 2 + segLen;
  }

  // No JFIF segment: insert a minimal one right after SOI.
  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10, // APP0, length 16
    0x4a, 0x46, 0x49, 0x46, 0x00, // "JFIF\0"
    0x01, 0x01, // version 1.1
    0x01, // units: dots per inch
    density >> 8, density & 0xff,
    density >> 8, density & 0xff,
    0x00, 0x00, // no thumbnail
  ]);
  const out = new Uint8Array(bytes.length + app0.length);
  out.set(bytes.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(bytes.subarray(2), 2 + app0.length);
  return out;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Return a copy of PNG bytes with a pHYs chunk declaring `dpi`
 * (pixels per metre, unit = metre), replacing any existing pHYs.
 * Non-PNG input is returned unchanged.
 */
export function setPngDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 8 || signature.some((b, i) => bytes[i] !== b)) return bytes;
  const perMetre = Math.max(1, Math.round(dpi / 0.0254));

  const chunk = new Uint8Array(4 + 4 + 9 + 4);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9); // data length
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  view.setUint32(8, perMetre);
  view.setUint32(12, perMetre);
  chunk[16] = 1; // unit: metre
  view.setUint32(17, crc32(chunk.subarray(4, 17)));

  // Rebuild: signature + IHDR + new pHYs + everything else except old pHYs.
  const parts: Uint8Array[] = [bytes.subarray(0, 8)];
  let offset = 8;
  let inserted = false;
  while (offset + 8 <= bytes.length) {
    const len = new DataView(bytes.buffer, bytes.byteOffset + offset).getUint32(0);
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    const total = 12 + len;
    if (offset + total > bytes.length) break;
    if (type !== "pHYs") parts.push(bytes.subarray(offset, offset + total));
    if (type === "IHDR" && !inserted) {
      parts.push(chunk);
      inserted = true;
    }
    offset += total;
    if (type === "IEND") break;
  }
  if (!inserted) return bytes;
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** Stamp print density into an encoded blob (JPEG or PNG), keeping its type. */
export async function withPrintDpi(blob: Blob, dpi: number = PRINT_DPI): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const patched =
    blob.type === "image/png" ? setPngDpi(bytes, dpi) : setJpegDpi(bytes, dpi);
  return patched === bytes ? blob : new Blob([patched.buffer as ArrayBuffer], { type: blob.type });
}

// ---------------------------------------------------------------------------
// Pixel help: brightness/contrast + near-white background flattening.
// Threshold only — this cannot remove a coloured or busy background, and the
// UI says so. No AI model is downloaded.
// ---------------------------------------------------------------------------

export interface PhotoAdjustments {
  /** -50..50, 0 = unchanged. */
  brightness?: number;
  /** -50..50, 0 = unchanged. */
  contrast?: number;
  /** Whiten near-white, low-saturation pixels (plain wall / paper). */
  whitenBackground?: boolean;
  /** Luminance at/above which a low-saturation pixel counts as background. */
  whitenThreshold?: number;
}

export const DEFAULT_WHITEN_THRESHOLD = 190;
/** Above this channel spread a pixel is coloured, not background. */
const MAX_BG_SATURATION = 28;

export function adjustPhotoPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  opts: PhotoAdjustments = {},
): void {
  const brightness = Math.max(-50, Math.min(50, opts.brightness ?? 0)) * 2.55;
  const contrastPct = Math.max(-50, Math.min(50, opts.contrast ?? 0));
  const contrast = (259 * (contrastPct * 2.55 + 255)) / (255 * (259 - contrastPct * 2.55));
  const threshold = opts.whitenThreshold ?? DEFAULT_WHITEN_THRESHOLD;
  const whiten = opts.whitenBackground ?? false;
  if (brightness === 0 && contrastPct === 0 && !whiten) return;

  const nPixels = width * height;
  for (let i = 0; i < nPixels; i++) {
    const o = i * 4;
    let r = data[o];
    let g = data[o + 1];
    let b = data[o + 2];

    if (whiten) {
      const lum = luminance(r, g, b);
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum >= threshold && spread <= MAX_BG_SATURATION) {
        // Strong but graded: just above the threshold lightens a little,
        // clearly-light background goes (nearly) pure white.
        const t = Math.min(1, (lum - threshold) / Math.max(1, 255 - threshold));
        const blend = 0.55 + 0.45 * t;
        r += (255 - r) * blend;
        g += (255 - g) * blend;
        b += (255 - b) * blend;
      }
    }
    if (brightness !== 0 || contrastPct !== 0) {
      r = contrast * (r - 128) + 128 + brightness;
      g = contrast * (g - 128) + 128 + brightness;
      b = contrast * (b - 128) + 128 + brightness;
    }
    data[o] = r;
    data[o + 1] = g;
    data[o + 2] = b;
  }
}

// ---------------------------------------------------------------------------
// Result checklist (dimensions / DPI / format / optional KB target)
// ---------------------------------------------------------------------------

export type PassportCheckId = "dimensions" | "dpi" | "format" | "size";

export interface PassportCheckRow {
  id: PassportCheckId;
  pass: boolean;
}

export function passportChecklist(spec: {
  expected: Dimensions;
  dpi: number;
  /** Optional KB ceiling the user asked for. */
  maxKb?: number;
}, result: {
  width: number;
  height: number;
  format: string;
  sizeBytes: number;
}): PassportCheckRow[] {
  const rows: PassportCheckRow[] = [
    {
      id: "dimensions",
      pass: result.width === spec.expected.width && result.height === spec.expected.height,
    },
    // Density is written into the file header by withPrintDpi; the row
    // states the declared value so the user can verify it in print software.
    { id: "dpi", pass: spec.dpi === PRINT_DPI },
    { id: "format", pass: result.format === "image/jpeg" },
  ];
  if (spec.maxKb && spec.maxKb > 0) {
    rows.push({ id: "size", pass: result.sizeBytes <= spec.maxKb * 1000 });
  }
  return rows;
}
