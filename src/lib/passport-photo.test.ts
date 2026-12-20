import { describe, it, expect } from "vitest";
import {
  PHOTO_SIZE_PRESETS,
  PRINT_DPI,
  adjustPhotoPixels,
  getPhotoSizePreset,
  getSheetSize,
  passportChecklist,
  photoPixels,
  setJpegDpi,
  setPngDpi,
  sheetLayout,
  validateCustomMm,
} from "./passport-photo";
import { FORM_PRESETS } from "./image-presets";

const sheet4x6 = getSheetSize("4x6")!;
const a4 = getSheetSize("a4")!;

describe("photo size presets", () => {
  it("passport-size print is 35 × 45 mm = 413 × 531 px at 300 DPI", () => {
    const preset = getPhotoSizePreset("indian-passport-size")!;
    expect([preset.widthMm, preset.heightMm]).toEqual([35, 45]);
    expect(photoPixels(preset.widthMm, preset.heightMm)).toEqual({ width: 413, height: 531 });
    // Labelled a print size, never a PSK upload spec.
    expect(preset.label).toMatch(/print/i);
    expect(preset.note).toMatch(/not a Passport Seva upload spec/);
    expect(preset.note).toMatch(/captures your passport photo live/);
  });

  it("PAN size matches the sourced Protean preset dimensions (25 × 35 mm)", () => {
    const pan = getPhotoSizePreset("pan-size")!;
    const protean = FORM_PRESETS.find((p) => p.id === "pan-protean-photo")!;
    // Protean: 2.5 × 3.5 cm at 200 DPI = 197 × 276 px. Same physical size here.
    expect([pan.widthMm, pan.heightMm]).toEqual([25, 35]);
    expect(photoPixels(pan.widthMm, pan.heightMm, 200)).toEqual({
      width: protean.exactWidth,
      height: protean.exactHeight,
    });
    expect(pan.note).toMatch(/197 × 276/);
  });

  it("stamp and 2 × 2 inch are common print sizes with honest notes", () => {
    expect(photoPixels(20, 25)).toEqual({ width: 236, height: 295 });
    expect(photoPixels(50.8, 50.8)).toEqual({ width: 600, height: 600 });
    expect(getPhotoSizePreset("stamp-size")!.note).toMatch(/not any authority/);
    expect(getPhotoSizePreset("two-by-two-inch")!.note).toMatch(/check the official/);
  });

  it("every preset has Hindi label and note (drafted)", () => {
    for (const preset of PHOTO_SIZE_PRESETS) {
      expect(preset.labelHi, preset.id).toMatch(/[ऀ-ॿ]/);
      expect(preset.noteHi, preset.id).toMatch(/[ऀ-ॿ]/);
    }
  });

  it("custom sizes are bounded", () => {
    expect(validateCustomMm(35, 45)).toBeNull();
    expect(validateCustomMm(9, 45)).toBe("too-small");
    expect(validateCustomMm(35, 151)).toBe("too-large");
    expect(validateCustomMm(Number.NaN, 45)).toBe("not-a-number");
  });
});

describe("sheetLayout", () => {
  it("fits 8 passport-size copies on 4 × 6 inch in auto (landscape) orientation", () => {
    const layout = sheetLayout({ photoWidthMm: 35, photoHeightMm: 45, sheet: sheet4x6 });
    expect(layout.orientation).toBe("landscape");
    expect(layout.sheetPx).toEqual({ width: 1800, height: 1200 });
    expect(layout.photoPx).toEqual({ width: 413, height: 531 });
    expect([layout.cols, layout.rows, layout.maxCopies, layout.copies]).toEqual([4, 2, 8, 8]);
    expect(layout.positions).toHaveLength(8);
  });

  it("portrait 4 × 6 fits fewer, and explicit orientation is honoured", () => {
    const layout = sheetLayout({
      photoWidthMm: 35,
      photoHeightMm: 45,
      sheet: sheet4x6,
      orientation: "portrait",
    });
    expect(layout.sheetPx).toEqual({ width: 1200, height: 1800 });
    expect(layout.maxCopies).toBe(6);
  });

  it("A4 at 300 DPI is 2480 × 3508 px portrait and holds a full grid", () => {
    const layout = sheetLayout({
      photoWidthMm: 35,
      photoHeightMm: 45,
      sheet: a4,
      orientation: "portrait",
    });
    expect(layout.sheetPx).toEqual({ width: 2480, height: 3508 });
    expect([layout.cols, layout.rows]).toEqual([5, 6]);
    expect(layout.maxCopies).toBe(30);
  });

  it("requested copies clamp to what fits; positions stay inside the sheet", () => {
    const layout = sheetLayout({
      photoWidthMm: 35,
      photoHeightMm: 45,
      sheet: sheet4x6,
      copies: 99,
    });
    expect(layout.copies).toBe(layout.maxCopies);
    const few = sheetLayout({ photoWidthMm: 35, photoHeightMm: 45, sheet: sheet4x6, copies: 4 });
    expect(few.positions).toHaveLength(4);
    for (const pos of layout.positions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.x + layout.photoPx.width).toBeLessThanOrEqual(layout.sheetPx.width);
      expect(pos.y + layout.photoPx.height).toBeLessThanOrEqual(layout.sheetPx.height);
    }
    // No overlap between neighbouring copies.
    const [a, b] = layout.positions;
    expect(b.x).toBeGreaterThanOrEqual(a.x + layout.photoPx.width);
  });

  it("a photo larger than the sheet fits zero copies", () => {
    const layout = sheetLayout({ photoWidthMm: 150, photoHeightMm: 150, sheet: sheet4x6 });
    expect(layout.maxCopies).toBe(0);
    expect(layout.positions).toEqual([]);
  });

  it("stamp size packs more copies than passport size on the same sheet", () => {
    const stamp = sheetLayout({ photoWidthMm: 20, photoHeightMm: 25, sheet: sheet4x6 });
    expect(stamp.maxCopies).toBeGreaterThan(8);
  });
});

describe("DPI metadata", () => {
  it("patches an existing JFIF header to 300 DPI", () => {
    const jpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01,
      0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xda,
    ]);
    const out = setJpegDpi(jpeg, PRINT_DPI);
    expect(out[13]).toBe(1); // units: dots per inch
    expect((out[14] << 8) | out[15]).toBe(300);
    expect((out[16] << 8) | out[17]).toBe(300);
    expect(out.length).toBe(jpeg.length);
  });

  it("inserts a JFIF header when the encoder wrote none", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x04, 0x00, 0x00, 0xff, 0xda]);
    const out = setJpegDpi(jpeg, 300);
    expect(Array.from(out.subarray(2, 6))).toEqual([0xff, 0xe0, 0x00, 0x10]);
    expect((out[14] << 8) | out[15]).toBe(300);
    expect(out.length).toBe(jpeg.length + 18);
  });

  it("leaves non-JPEG bytes unchanged", () => {
    const bytes = new Uint8Array([1, 2, 3]);
    expect(setJpegDpi(bytes, 300)).toBe(bytes);
    expect(setPngDpi(bytes, 300)).toBe(bytes);
  });

  it("adds a pHYs chunk to PNG at 300 DPI (11811 px/m) with a valid CRC", () => {
    // Minimal PNG: signature + IHDR(13) + IEND, CRCs dummy — we only check ours.
    const ihdr = new Uint8Array(25);
    new DataView(ihdr.buffer).setUint32(0, 13);
    ihdr.set([0x49, 0x48, 0x44, 0x52], 4); // IHDR
    const iend = new Uint8Array(12);
    iend.set([0x49, 0x45, 0x4e, 0x44], 4); // IEND
    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      ...ihdr,
      ...iend,
    ]);
    const out = setPngDpi(png, 300);
    expect(out.length).toBe(png.length + 21);
    // pHYs starts right after signature + IHDR.
    const at = 8 + 25;
    expect(String.fromCharCode(...out.subarray(at + 4, at + 8))).toBe("pHYs");
    const view = new DataView(out.buffer, out.byteOffset);
    expect(view.getUint32(at + 8)).toBe(11811); // round(300 / 0.0254)
    expect(view.getUint32(at + 12)).toBe(11811);
    expect(out[at + 16]).toBe(1); // unit: metre
    // Re-running replaces rather than duplicates.
    expect(setPngDpi(out, 300).length).toBe(out.length);
  });
});

describe("adjustPhotoPixels", () => {
  const px = (r: number, g: number, b: number) => new Uint8ClampedArray([r, g, b, 255]);

  it("whitens a light grey plain background but not skin or dark pixels", () => {
    const bg = px(210, 208, 205);
    adjustPhotoPixels(bg, 1, 1, { whitenBackground: true });
    expect(bg[0]).toBeGreaterThanOrEqual(240);

    const skin = px(198, 140, 110); // saturated + below threshold
    adjustPhotoPixels(skin, 1, 1, { whitenBackground: true });
    expect(Array.from(skin)).toEqual([198, 140, 110, 255]);

    const hair = px(30, 28, 26);
    adjustPhotoPixels(hair, 1, 1, { whitenBackground: true });
    expect(Array.from(hair)).toEqual([30, 28, 26, 255]);

    const colouredWall = px(200, 210, 235); // light but clearly blue
    adjustPhotoPixels(colouredWall, 1, 1, { whitenBackground: true });
    expect(colouredWall[2]).toBe(235);
  });

  it("brightness and contrast move mid-tones as labelled", () => {
    const bright = px(100, 100, 100);
    adjustPhotoPixels(bright, 1, 1, { brightness: 20 });
    expect(bright[0]).toBeGreaterThan(140);

    const contrasty = px(200, 60, 128);
    adjustPhotoPixels(contrasty, 1, 1, { contrast: 30 });
    expect(contrasty[0]).toBeGreaterThan(200);
    expect(contrasty[1]).toBeLessThan(60);
  });

  it("no adjustments = untouched", () => {
    const data = px(210, 208, 205);
    adjustPhotoPixels(data, 1, 1, {});
    expect(Array.from(data)).toEqual([210, 208, 205, 255]);
  });
});

describe("passportChecklist", () => {
  it("passes exact dimensions, 300 DPI and JPG; KB row only when asked", () => {
    const rows = passportChecklist(
      { expected: { width: 413, height: 531 }, dpi: 300 },
      { width: 413, height: 531, format: "image/jpeg", sizeBytes: 80_000 },
    );
    expect(rows.map((r) => r.id)).toEqual(["dimensions", "dpi", "format"]);
    expect(rows.every((r) => r.pass)).toBe(true);

    const withKb = passportChecklist(
      { expected: { width: 413, height: 531 }, dpi: 300, maxKb: 50 },
      { width: 413, height: 531, format: "image/jpeg", sizeBytes: 80_000 },
    );
    expect(withKb.find((r) => r.id === "size")!.pass).toBe(false);
  });
});
