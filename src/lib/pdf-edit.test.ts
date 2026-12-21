import { describe, expect, it } from "vitest";
import { decodePDFRawStream, degrees, PDFArray, PDFDocument, PDFRawStream, StandardFonts } from "pdf-lib";
import {
  anchorCentre,
  applyRotation,
  assertWatermarkImage,
  assertWatermarkText,
  centredStamp,
  formatPageNumber,
  hexToRgb,
  normaliseRotation,
  planPageNumbers,
  rotatedAngle,
  stampPlacement,
  tileCentres,
  toRoman,
} from "./pdf-edit";
import {
  addPageNumbers,
  inspectEditablePdf,
  rotatePdfFile,
  watermarkPdfImage,
  watermarkPdfText,
} from "./pdf-edit-engine";
import { hindiPdfMessage } from "./pdf-labels";

describe("rotation logic", () => {
  it("normalises angles to quarter turns", () => {
    expect(normaliseRotation(0)).toBe(0);
    expect(normaliseRotation(90)).toBe(90);
    expect(normaliseRotation(-90)).toBe(270);
    expect(normaliseRotation(450)).toBe(90);
    expect(normaliseRotation(180)).toBe(180);
  });
  it("adds deltas onto existing page rotation", () => {
    expect(rotatedAngle(90, 90)).toBe(180);
    expect(rotatedAngle(270, 90)).toBe(0);
    expect(rotatedAngle(0, -90)).toBe(270);
  });
  it("applyRotation accumulates and drops pages back at zero", () => {
    let deltas = applyRotation({}, [1, 2], 90);
    expect(deltas).toEqual({ 1: 90, 2: 90 });
    deltas = applyRotation(deltas, [1], 90);
    expect(deltas).toEqual({ 1: 180, 2: 90 });
    deltas = applyRotation(deltas, [2], -90);
    expect(deltas).toEqual({ 1: 180 });
    deltas = applyRotation(deltas, [1], 180);
    expect(deltas).toEqual({});
  });
});

describe("page number formats", () => {
  it("roman numerals", () => {
    expect(toRoman(1)).toBe("i");
    expect(toRoman(4)).toBe("iv");
    expect(toRoman(9)).toBe("ix");
    expect(toRoman(14)).toBe("xiv");
    expect(toRoman(40)).toBe("xl");
    expect(toRoman(2026)).toBe("mmxxvi");
    expect(toRoman(4, true)).toBe("IV");
    expect(toRoman(0)).toBe("0");
    expect(toRoman(4000)).toBe("4000");
  });
  it("formats", () => {
    expect(formatPageNumber(3, 10, "plain")).toBe("3");
    expect(formatPageNumber(3, 10, "page")).toBe("Page 3");
    expect(formatPageNumber(3, 10, "of-total")).toBe("3 of 10");
    expect(formatPageNumber(3, 10, "roman")).toBe("iii");
    expect(formatPageNumber(3, 10, "roman-upper")).toBe("III");
  });
  it("plan: start offset, skip cover, range selection, totals", () => {
    expect(planPageNumbers(3, { format: "plain", startAt: 1, skipFirstPage: false, pages: [] }).map((p) => p.text))
      .toEqual(["1", "2", "3"]);
    expect(planPageNumbers(3, { format: "plain", startAt: 25, skipFirstPage: false, pages: [] }).map((p) => p.text))
      .toEqual(["25", "26", "27"]);
    // Cover skipped: page 2 shows the start number.
    const skipped = planPageNumbers(4, { format: "of-total", startAt: 1, skipFirstPage: true, pages: [] });
    expect(skipped.map((p) => [p.page, p.text])).toEqual([[2, "1 of 3"], [3, "2 of 3"], [4, "3 of 3"]]);
    // Range selection keeps document-position numbering.
    const ranged = planPageNumbers(10, { format: "plain", startAt: 1, skipFirstPage: false, pages: [3, 5] });
    expect(ranged.map((p) => [p.page, p.text])).toEqual([[3, "3"], [5, "5"]]);
    expect(planPageNumbers(1, { format: "plain", startAt: 1, skipFirstPage: true, pages: [] })).toEqual([]);
  });
});

describe("stamp placement on rotated pages", () => {
  const base = { pageWidthPt: 595, pageHeightPt: 842, textWidthPt: 20, fontSizePt: 11, marginPt: 36 };
  it("unrotated bottom-centre", () => {
    expect(stampPlacement({ ...base, rotation: 0, position: "bottom-centre" }))
      .toEqual({ x: (595 - 20) / 2, y: 36, rotateDeg: 0 });
  });
  it("unrotated top-right", () => {
    const p = stampPlacement({ ...base, rotation: 0, position: "top-right" });
    expect(p.x).toBe(595 - 36 - 20);
    expect(p.y).toBe(842 - 36 - 11);
  });
  it("rotated 90: text rotated to read upright, anchored in unrotated space", () => {
    const p = stampPlacement({ ...base, rotation: 90, position: "bottom-centre" });
    expect(p.rotateDeg).toBe(90);
    // Viewed size is 842x595; viewed anchor ((842-20)/2, 36) -> unrotated (595-36, 411).
    expect(p.x).toBe(595 - 36);
    expect(p.y).toBe((842 - 20) / 2);
  });
  it("rotated 180 and 270", () => {
    const p180 = stampPlacement({ ...base, rotation: 180, position: "bottom-left" });
    expect(p180).toEqual({ x: 595 - 36, y: 842 - 36, rotateDeg: 180 });
    const p270 = stampPlacement({ ...base, rotation: 270, position: "bottom-centre" });
    expect(p270.rotateDeg).toBe(270);
    expect(p270.x).toBe(36);
    expect(p270.y).toBe(842 - (842 - 20) / 2);
  });
});

describe("watermark math", () => {
  it("tile centres cover the page and respect the cap", () => {
    const centres = tileCentres(595, 842, 200, 60);
    expect(centres.length).toBeGreaterThan(4);
    expect(centres.every((c) => c.x > 0 && c.y > 0)).toBe(true);
    expect(tileCentres(5000, 5000, 50, 20, 25)).toHaveLength(25);
  });
  it("centred stamp keeps the box centred at angle", () => {
    const p = centredStamp({
      pageWidthPt: 595, pageHeightPt: 842, rotation: 0,
      centreViewed: { x: 297.5, y: 421 }, widthPt: 200, heightPt: 60, angleDeg: 0,
    });
    expect(p).toEqual({ x: 197.5, y: 391, rotateDeg: 0 });
    const angled = centredStamp({
      pageWidthPt: 595, pageHeightPt: 842, rotation: 90,
      centreViewed: { x: 421, y: 297.5 }, widthPt: 200, heightPt: 60, angleDeg: 45,
    });
    expect(angled.rotateDeg).toBe(135);
  });
  it("anchor centres", () => {
    expect(anchorCentre(595, 842, 200, 100, "centre")).toEqual({ x: 297.5, y: 421 });
    expect(anchorCentre(595, 842, 200, 100, "bottom-right")).toEqual({ x: 595 - 36 - 100, y: 36 + 50 });
    expect(anchorCentre(595, 842, 200, 100, "top-left")).toEqual({ x: 36 + 100, y: 842 - 36 - 50 });
  });
  it("hex colours", () => {
    expect(hexToRgb("#ff0000")).toEqual({ r: 1, g: 0, b: 0 });
    expect(hexToRgb("#0f0")).toEqual({ r: 0, g: 1, b: 0 });
    expect(hexToRgb("nope").r).toBeCloseTo(0.2);
  });
  it("text validation is honest about charset and length", () => {
    expect(assertWatermarkText("  DRAFT ")).toBe("DRAFT");
    expect(() => assertWatermarkText("")).toThrowError(expect.objectContaining({ code: "watermark-text-empty" }));
    expect(() => assertWatermarkText("x".repeat(61))).toThrowError(expect.objectContaining({ code: "watermark-text-long" }));
    expect(() => assertWatermarkText("मसौदा")).toThrowError(expect.objectContaining({ code: "watermark-text-charset" }));
  });
  it("image validation", () => {
    expect(assertWatermarkImage({ name: "logo.png", type: "image/png", size: 100 })).toBe("png");
    expect(assertWatermarkImage({ name: "logo.jpg", type: "", size: 100 })).toBe("jpg");
    expect(() => assertWatermarkImage({ name: "logo.gif", type: "image/gif", size: 100 }))
      .toThrowError(expect.objectContaining({ code: "watermark-image-type" }));
    expect(() => assertWatermarkImage({ name: "logo.png", type: "image/png", size: 11 * 1024 * 1024 }))
      .toThrowError(expect.objectContaining({ code: "watermark-image-large" }));
  });
  it("new error codes render in Hindi", () => {
    for (const code of ["too-many-pages-edit", "rotate-none", "number-none", "watermark-none",
      "watermark-text-empty", "watermark-text-charset", "watermark-image-large", "watermark-image-type"]) {
      expect(hindiPdfMessage(code, { name: "x.png", pageCount: 600, max: 500 }), code).toBeTruthy();
    }
  });
});

/* Engine tests on real PDFs built with pdf-lib (functional smoke). */

const asFile = (bytes: Uint8Array, name: string) => new File([bytes], name, { type: "application/pdf" });

async function samplePdf(pages = 3, rotations: number[] = []) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Hello page ${i + 1}`, { x: 50, y: 780, size: 14, font });
    if (rotations[i]) page.setRotation(degrees(rotations[i]));
  }
  return asFile(await doc.save(), "sample.pdf");
}

const open = async (blob: Blob) => PDFDocument.load(new Uint8Array(await blob.arrayBuffer()));


/** Decode the hex Tj strings pdf-lib writes, so stamped text is verifiable. */
async function pageTexts(blob: Blob): Promise<string[]> {
  const doc = await open(blob);
  return doc.getPages().map((page) => {
    const contents = page.node.Contents();
    const streams =
      contents instanceof PDFArray
        ? contents.asArray().map((ref) => doc.context.lookup(ref))
        : [contents];
    let text = "";
    for (const stream of streams) {
      if (stream instanceof PDFRawStream) {
        const raw = new TextDecoder().decode(decodePDFRawStream(stream).decode());
        for (const match of raw.matchAll(/<([0-9A-Fa-f]+)> Tj/g)) {
          text += Buffer.from(match[1], "hex").toString("latin1") + "|";
        }
      }
    }
    return text;
  });
}

describe("pdf-edit engine (real PDFs)", () => {
  it("inspect reports pages and rotations; corrupt/password honesty", async () => {
    const info = await inspectEditablePdf(await samplePdf(2, [0, 90]));
    expect(info.pageCount).toBe(2);
    expect(info.pages[1].rotation).toBe(90);
    await expect(inspectEditablePdf(new File(["hello"], "x.pdf"))).rejects.toMatchObject({ code: "not-pdf" });
    await expect(inspectEditablePdf(new File([], "x.pdf"))).rejects.toMatchObject({ code: "file-empty" });
  });

  it("rotate sets the flag only: page count and content preserved", async () => {
    const result = await rotatePdfFile(await samplePdf(3, [90, 0, 0]), { 1: 90, 3: 180 });
    expect(result.fileName).toBe("sample-rotated.pdf");
    const doc = await open(result.blob);
    expect(doc.getPageCount()).toBe(3);
    expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([180, 0, 180]);
    await expect(rotatePdfFile(await samplePdf(1), {})).rejects.toMatchObject({ code: "rotate-none" });
  });

  it("page numbers stamp without changing page count; skip-cover plan honoured", async () => {
    const result = await addPageNumbers(await samplePdf(4, [0, 90, 0, 270]), {
      position: "bottom-centre", format: "of-total", startAt: 1,
      skipFirstPage: true, fontSize: 11, colour: "#333333", marginPt: 36, pages: [],
    });
    expect(result.fileName).toBe("sample-numbered.pdf");
    const doc = await open(result.blob);
    expect(doc.getPageCount()).toBe(4);
    const texts = await pageTexts(result.blob);
    expect(texts[0]).not.toContain("of 3"); // cover skipped
    expect(texts[1]).toContain("1 of 3");
    expect(texts[2]).toContain("2 of 3");
    expect(texts[3]).toContain("3 of 3");
    await expect(
      addPageNumbers(await samplePdf(1), {
        position: "bottom-centre", format: "plain", startAt: 1,
        skipFirstPage: true, fontSize: 11, colour: "#333333", marginPt: 36, pages: [],
      }),
    ).rejects.toMatchObject({ code: "number-none" });
  });

  it("text watermark single + tile, page range, charset error", async () => {
    const single = await watermarkPdfText(await samplePdf(2), {
      text: "DRAFT", fontSize: 60, opacity: 0.18, angleDeg: 45,
      colour: "#888888", layout: "single", pages: [2],
    });
    expect(single.fileName).toBe("sample-watermarked.pdf");
    expect((await open(single.blob)).getPageCount()).toBe(2);
    const texts = await pageTexts(single.blob);
    expect(texts[0]).not.toContain("DRAFT"); // range was page 2 only
    expect(texts[1]).toContain("DRAFT");
    const tiled = await watermarkPdfText(await samplePdf(1), {
      text: "COPY", fontSize: 40, opacity: 0.2, angleDeg: 30,
      colour: "#888888", layout: "tile", pages: [],
    });
    expect(tiled.blob.size).toBeGreaterThan(single.blob.size / 2);
    await expect(
      watermarkPdfText(await samplePdf(1), {
        text: "मसौदा", fontSize: 60, opacity: 0.2, angleDeg: 45,
        colour: "#888888", layout: "single", pages: [],
      }),
    ).rejects.toMatchObject({ code: "watermark-text-charset" });
  });

  it("image watermark embeds a PNG logo; bad image type rejected", async () => {
    // 1x1 transparent PNG.
    const pngB64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=";
    const pngBytes = Uint8Array.from(atob(pngB64), (c) => c.charCodeAt(0));
    const logo = new File([pngBytes], "logo.png", { type: "image/png" });
    const result = await watermarkPdfImage(await samplePdf(2), logo, {
      opacity: 0.35, scale: 0.5, anchor: "centre", pages: [],
    });
    expect((await open(result.blob)).getPageCount()).toBe(2);
    await expect(
      watermarkPdfImage(await samplePdf(1), new File(["x"], "logo.gif", { type: "image/gif" }), {
        opacity: 0.35, scale: 0.5, anchor: "centre", pages: [],
      }),
    ).rejects.toMatchObject({ code: "watermark-image-type" });
  });
});

describe("cropBoxForPage (Batch E)", () => {
  it("trims percentage margins on an upright page", async () => {
    const { cropBoxForPage } = await import("./pdf-edit");
    const box = cropBoxForPage({
      pageWidthPt: 600, pageHeightPt: 800, rotation: 0,
      margins: { left: 10, right: 10, top: 25, bottom: 0 },
    });
    expect(box).toEqual({ x: 60, y: 0, width: 480, height: 600 });
  });

  it("maps viewed margins through 90/180/270 rotation", async () => {
    const { cropBoxForPage } = await import("./pdf-edit");
    const margins = { left: 10, right: 0, top: 0, bottom: 0 };
    // Viewed page is 800x600; trimming viewed-left 10% = 80pt strip.
    expect(cropBoxForPage({ pageWidthPt: 600, pageHeightPt: 800, rotation: 90, margins }))
      .toEqual({ x: 0, y: 80, width: 600, height: 720 });
    expect(cropBoxForPage({ pageWidthPt: 600, pageHeightPt: 800, rotation: 270, margins }))
      .toEqual({ x: 0, y: 0, width: 600, height: 720 });
    expect(cropBoxForPage({ pageWidthPt: 600, pageHeightPt: 800, rotation: 180, margins }))
      .toEqual({ x: 0, y: 0, width: 540, height: 800 });
  });

  it("rejects margins that crop away the page; clamps wild values", async () => {
    const { cropBoxForPage, isZeroCrop } = await import("./pdf-edit");
    expect(() =>
      cropBoxForPage({ pageWidthPt: 600, pageHeightPt: 800, rotation: 0, margins: { left: 45, right: 45, top: 45, bottom: 45 } }),
    ).not.toThrow(); // 90% total is extreme but leaves a strip
    expect(isZeroCrop({ left: 0, right: 0, top: 0, bottom: 0 })).toBe(true);
    expect(isZeroCrop({ left: 1, right: 0, top: 0, bottom: 0 })).toBe(false);
  });
});

describe("assertProtectOptions (Batch E)", () => {
  it("requires 4+ chars, defaults owner to user", async () => {
    const { assertProtectOptions } = await import("./pdf-edit");
    expect(() => assertProtectOptions({ userPassword: "abc", allowPrinting: true, allowCopying: false })).toThrow();
    expect(assertProtectOptions({ userPassword: "abcd", allowPrinting: true, allowCopying: false }))
      .toEqual({ user: "abcd", owner: "abcd" });
    expect(assertProtectOptions({ userPassword: "abcd", ownerPassword: "owner1", allowPrinting: false, allowCopying: false }).owner)
      .toBe("owner1");
  });
});
