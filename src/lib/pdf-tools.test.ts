import { describe, expect, it } from "vitest";
import { PDFDict, PDFDocument, PDFName, PDFNumber, StandardFonts } from "pdf-lib";
import {
  mergePdfFiles,
  optimizePdfFile,
  parsePageRanges,
  PdfToolError,
  splitPdfFile,
  toPdfFileName,
} from "./pdf-tools";

// ---------- fixtures: real PDFs built with pdf-lib ----------

const asFile = (bytes: Uint8Array, name: string) => new File([bytes], name, { type: "application/pdf" });

/** n pages; page i is (300 + 10·i + offset) points wide, so page order is checkable afterwards. */
async function pdf(n: number, name: string, opts: { offset?: number; title?: string; objectStreams?: boolean } = {}) {
  const doc = await PDFDocument.create();
  if (opts.title) doc.setTitle(opts.title);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < n; i++) {
    const page = doc.addPage([300 + 10 * i + (opts.offset ?? 0), 842]);
    for (let line = 0; line < 30; line++) {
      page.drawText(`Page ${i + 1}, line ${line}: invoice details`, { x: 20, y: 800 - line * 20, size: 10, font });
    }
  }
  return asFile(await doc.save({ useObjectStreams: opts.objectStreams ?? true }), name);
}

async function formPdf(name = "form.pdf") {
  const doc = await PDFDocument.create();
  doc.setTitle("Application form");
  const page = doc.addPage([595, 842]);
  const field = doc.getForm().createTextField("applicant.name");
  field.setText("Asha Rao");
  field.addToPage(page, { x: 50, y: 700, width: 300, height: 24 });
  return asFile(await doc.save(), name);
}

async function signedPdf(name = "signed.pdf") {
  const doc = await PDFDocument.create();
  doc.addPage();
  doc.getForm(); // creates the AcroForm
  doc.catalog.lookup(PDFName.of("AcroForm"), PDFDict).set(PDFName.of("SigFlags"), PDFNumber.of(3));
  return asFile(await doc.save(), name);
}

async function encryptedPdf(name = "statement.pdf") {
  const doc = await PDFDocument.create();
  doc.addPage();
  doc.context.trailerInfo.Encrypt = doc.context.obj({ Filter: "Standard", V: 2 });
  return asFile(await doc.save({ useObjectStreams: false }), name);
}

const open = async (blob: Blob) => PDFDocument.load(new Uint8Array(await blob.arrayBuffer()));
const widths = (doc: PDFDocument) => doc.getPages().map((p) => Math.round(p.getWidth()));
const message = async (fn: () => Promise<unknown>) => {
  try {
    await fn();
  } catch (e) {
    return e;
  }
  throw new Error("expected an error");
};

// ---------- page ranges ----------

describe("parsePageRanges", () => {
  it("parses ranges and single pages, sorted and unique", () => {
    expect(parsePageRanges("8-10, 1-3, 5, 2", 10)).toEqual([1, 2, 3, 5, 8, 9, 10]);
    expect(parsePageRanges(" 4 ", 10)).toEqual([4]);
    expect(parsePageRanges("3-1", 10)).toEqual([1, 2, 3]); // reversed range is fine
    expect(parsePageRanges("1 - 2", 10)).toEqual([1, 2]);
  });

  it("accepts 'all'", () => {
    expect(parsePageRanges("ALL", 3)).toEqual([1, 2, 3]);
  });

  it.each([
    ["", /type all/],
    [" , ", /type all/],
    ["1.5", /isn't a page or range/],
    ["1-3-5", /isn't a page or range/],
    ["-3", /isn't a page or range/],
    ["abc", /isn't a page or range/],
    ["0", /start at 1/],
    ["0-2", /start at 1/],
    ["11", /has 10 pages, so page 11 doesn't exist/],
  ])("rejects %j with a clear message", (input, msg) => {
    expect(() => parsePageRanges(input, 10)).toThrow(PdfToolError);
    expect(() => parsePageRanges(input, 10)).toThrow(msg);
  });

  it("rejects a huge range instantly instead of expanding it", () => {
    const t0 = performance.now();
    expect(() => parsePageRanges("1-1000000000", 10)).toThrow(/page 1000000000 doesn't exist/);
    expect(performance.now() - t0).toBeLessThan(50);
  });

  it("uses singular 'page' for a one-page PDF", () => {
    expect(() => parsePageRanges("2", 1)).toThrow("This PDF has 1 page, so page 2 doesn't exist.");
  });
});

describe("toPdfFileName", () => {
  it("adds a suffix and keeps one .pdf", () => {
    expect(toPdfFileName("Bank Statement.PDF", "page-2")).toBe("Bank Statement-page-2.pdf");
    expect(toPdfFileName(".pdf", "optimized")).toBe("document-optimized.pdf");
  });
});

// ---------- merge ----------

describe("mergePdfFiles", () => {
  it("joins every page in file order", async () => {
    const r = await mergePdfFiles([await pdf(2, "a.pdf"), await pdf(3, "b.pdf", { offset: 100 })]);
    const doc = await open(r.outputs[0].blob);
    expect(r.outputs[0].pageCount).toBe(5);
    expect(widths(doc)).toEqual([300, 310, 400, 410, 420]);
    expect(r.outputs[0].fileName).toBe("merged.pdf");
    expect(r.warnings).toEqual([]);
  });

  it("warns about form fields instead of dropping them silently", async () => {
    const r = await mergePdfFiles([await pdf(1, "a.pdf"), await formPdf()]);
    expect(r.warnings.join(" ")).toMatch(/"form\.pdf" has fillable form fields/);
  });

  it("warns that a digital signature won't survive", async () => {
    const r = await mergePdfFiles([await pdf(1, "a.pdf"), await signedPdf()]);
    expect(r.warnings.join(" ")).toMatch(/"signed\.pdf" is digitally signed/);
  });

  it("needs at least two files", async () => {
    expect(await message(() => mergePdfFiles([]))).toBeInstanceOf(PdfToolError);
  });
});

// ---------- split ----------

describe("splitPdfFile", () => {
  it("makes one single-page PDF per requested page", async () => {
    const r = await splitPdfFile(await pdf(5, "report.pdf"), "1-2, 5");
    expect(r.outputs.map((o) => o.fileName)).toEqual([
      "report-page-1.pdf",
      "report-page-2.pdf",
      "report-page-5.pdf",
    ]);
    expect(r.outputs.every((o) => o.pageCount === 1)).toBe(true);
    expect(widths(await open(r.outputs[2].blob))).toEqual([340]); // really page 5
  });

  it("can keep the requested pages together in one PDF, in page order", async () => {
    const r = await splitPdfFile(await pdf(5, "report.pdf"), "5, 1-2", true);
    expect(r.outputs).toHaveLength(1);
    expect(r.outputs[0].fileName).toBe("report-extracted.pdf");
    expect(r.outputs[0].pageCount).toBe(3);
    // Source pages 1, 2 and 5 are 300, 310 and 340 wide, and "5, 1-2" comes out in page order.
    expect(widths(await open(r.outputs[0].blob))).toEqual([300, 310, 340]);
  });

  it("validates pages against the real page count", async () => {
    const three = await pdf(3, "x.pdf");
    const e = await message(() => splitPdfFile(three, "4"));
    expect((e as Error).message).toBe("This PDF has 3 pages, so page 4 doesn't exist.");
  });

  it("warns about form fields", async () => {
    const r = await splitPdfFile(await formPdf(), "1");
    expect(r.warnings.join(" ")).toMatch(/form fields/);
  });
});

// ---------- optimize ----------

describe("optimizePdfFile", () => {
  it("shrinks a PDF saved without object streams", async () => {
    const original = await pdf(40, "big.pdf", { objectStreams: false });
    const r = await optimizePdfFile(original);
    expect(r.outputs[0].blob.size).toBeLessThan(original.size);
    expect(r.outputs[0].pageCount).toBe(40);
  });

  it("keeps form fields, their values and the title", async () => {
    const r = await optimizePdfFile(await formPdf());
    const doc = await open(r.outputs[0].blob);
    expect(doc.getForm().getTextField("applicant.name").getText()).toBe("Asha Rao");
    expect(doc.getTitle()).toBe("Application form");
    expect(r.warnings).toEqual([]);
  });

  it("warns about a signature", async () => {
    const r = await optimizePdfFile(await signedPdf());
    expect(r.warnings.join(" ")).toMatch(/digitally signed/);
  });
});

// ---------- user-facing errors ----------

describe("errors are written for users", () => {
  it("password-protected PDF", async () => {
    const e = await message(async () => optimizePdfFile(await encryptedPdf()));
    expect(e).toBeInstanceOf(PdfToolError);
    expect((e as Error).message).toMatch(/"statement\.pdf" is password-protected/);
    expect((e as Error).message).not.toMatch(/ignoreEncryption|PDFDocument/);
  });

  it("a file that isn't a PDF", async () => {
    const e = await message(() => optimizePdfFile(new File(["hello"], "notes.pdf")));
    expect((e as Error).message).toMatch(/^"notes\.pdf" isn't a real PDF\. It may be a different kind of file that was renamed/);
  });

  it("a damaged PDF", async () => {
    const good = new Uint8Array(await (await pdf(2, "x.pdf")).arrayBuffer());
    const truncated = asFile(good.subarray(0, 60), "broken.pdf");
    const e = await message(() => optimizePdfFile(truncated));
    expect(e).toBeInstanceOf(PdfToolError);
    expect((e as Error).message).toMatch(/"broken\.pdf" couldn't be read/);
  });
});

// ---------- Batch 3: page-level merge, split groups, image->PDF, compress to KB ----------

import {
  chunkPages,
  compressPdfToKb,
  formatPageSelection,
  imagesToPdf,
  inspectPdfFile,
  layoutImageOnPage,
  mergePdfItems,
  parseSplitGroups,
  splitPdfEveryN,
  splitPdfRanges,
} from "./pdf-tools";

const TINY_JPEG_B64 =
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==";
const TINY_PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=";
const b64Bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

describe("inspectPdfFile", () => {
  it("reports page count and sizes, and rejects empty files specifically", async () => {
    const info = await inspectPdfFile(await pdf(3, "a.pdf"));
    expect(info.pageCount).toBe(3);
    expect(info.pages.map((p) => p.widthPt)).toEqual([300, 310, 320]);
    const e = await message(() => inspectPdfFile(new File([], "empty.pdf")));
    expect((e as Error).message).toMatch(/empty \(0 bytes\)/);
  });
});

describe("mergePdfItems", () => {
  it("removes and rotates chosen pages, preserving order", async () => {
    const r = await mergePdfItems([
      { file: await pdf(3, "a.pdf"), removedPages: [2], rotations: { 3: 90 } },
      { file: await pdf(2, "b.pdf", { offset: 100 }) },
    ]);
    const doc = await open(r.outputs[0].blob);
    expect(widths(doc)).toEqual([300, 320, 400, 410]);
    expect(doc.getPages()[1].getRotation().angle).toBe(90);
  });

  it("fails clearly when every page is removed", async () => {
    const e = await message(async () =>
      mergePdfItems([
        { file: await pdf(1, "a.pdf"), removedPages: [1] },
        { file: await pdf(1, "b.pdf"), removedPages: [1] },
      ]),
    );
    expect((e as Error).message).toMatch(/nothing to merge/);
  });
});

describe("split groups and every-N", () => {
  it("formats selections and chunks pages", () => {
    expect(formatPageSelection([5, 1, 2, 3, 3])).toBe("1-3, 5");
    expect(formatPageSelection([])).toBe("");
    expect(chunkPages(5, 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(() => chunkPages(5, 0)).toThrow(/whole number/);
    expect(parseSplitGroups("1-3; 4-6; 8", 8)).toEqual([[1, 2, 3], [4, 5, 6], [8]]);
    expect(() => parseSplitGroups("1-3; 9", 8)).toThrow(/page 9 doesn't exist/);
  });

  it("splits one file per range group", async () => {
    const r = await splitPdfRanges(await pdf(6, "doc.pdf"), "1-2; 5-6");
    expect(r.outputs.map((o) => o.fileName)).toEqual(["doc-pages-1-2.pdf", "doc-pages-5-6.pdf"]);
    expect(widths(await open(r.outputs[1].blob))).toEqual([340, 350]);
  });

  it("splits every N pages", async () => {
    const r = await splitPdfEveryN(await pdf(5, "doc.pdf"), 2);
    expect(r.outputs.map((o) => o.pageCount)).toEqual([2, 2, 1]);
  });
});

describe("layoutImageOnPage", () => {
  it("centres on A4 without stretching, auto-landscape for wide images", () => {
    const portrait = layoutImageOnPage(1000, 2000, { pageSize: "a4", orientation: "auto", marginMm: 0 });
    expect(portrait.pageWidth).toBeCloseTo(595.28);
    expect(portrait.height).toBeCloseTo(841.89);
    expect(portrait.width).toBeCloseTo(420.945);
    const wide = layoutImageOnPage(2000, 1000, { pageSize: "a4", orientation: "auto", marginMm: 10 });
    expect(wide.pageWidth).toBeGreaterThan(wide.pageHeight);
    expect(wide.x).toBeGreaterThan(0);
  });

  it("fit page follows the image, and rotation swaps the box", () => {
    const fit = layoutImageOnPage(800, 600, { pageSize: "fit", orientation: "auto", marginMm: 0 });
    expect(fit.pageWidth).toBeCloseTo(600);
    expect(fit.pageHeight).toBeCloseTo(450);
    const rotated = layoutImageOnPage(800, 600, { pageSize: "fit", orientation: "auto", marginMm: 0 }, 90);
    expect(rotated.pageWidth).toBeCloseTo(450);
    expect(rotated.pageHeight).toBeCloseTo(600);
    expect(rotated.rotate).toBe(90);
    // Bounding box of the rotated draw is the centred box.
    expect(rotated.x - rotated.height).toBeCloseTo(0);
    expect(rotated.y + rotated.width).toBeCloseTo(600);
  });
});

describe("imagesToPdf", () => {
  it("makes one page per image in order", async () => {
    const r = await imagesToPdf(
      [
        { file: new File([b64Bytes(TINY_JPEG_B64)], "a.jpg", { type: "image/jpeg" }) },
        { file: new File([b64Bytes(TINY_PNG_B64)], "b.png", { type: "image/png" }), rotation: 90 },
      ],
      { pageSize: "letter", orientation: "portrait", marginMm: 10 },
    );
    const doc = await open(r.outputs[0].blob);
    expect(doc.getPageCount()).toBe(2);
    expect(Math.round(doc.getPages()[0].getWidth())).toBe(612);
  });

  it("rejects unprepared HEIC/WebP at the lib layer with a specific message", async () => {
    const e = await message(() =>
      imagesToPdf([{ file: new File(["x"], "photo.heic") }], { pageSize: "a4", orientation: "auto", marginMm: 10 }),
    );
    expect((e as Error).message).toMatch(/isn't a JPG or PNG.*HEIC/);
  });
});

describe("compressPdfToKb", () => {
  async function scannedPdf(padBytes: number, name = "scan.pdf") {
    const doc = await PDFDocument.create();
    const jpg = new Uint8Array([...b64Bytes(TINY_JPEG_B64), ...new Uint8Array(padBytes).fill(7)]);
    const img = await doc.embedJpg(jpg);
    const page = doc.addPage([595, 842]);
    page.drawImage(img, { x: 0, y: 0, width: 595, height: 842 });
    return asFile(await doc.save({ useObjectStreams: true }), name);
  }

  it("meets the limit by recompressing embedded JPEG scans", async () => {
    const file = await scannedPdf(60000);
    expect(file.size).toBeGreaterThan(50000);
    const r = await compressPdfToKb(file, 20, async () => ({
      bytes: b64Bytes(TINY_JPEG_B64),
      width: 1,
      height: 1,
    }));
    expect(r.metTarget).toBe(true);
    expect(r.outputs[0].blob.size).toBeLessThanOrEqual(20000);
    expect(r.warnings.join(" ")).toMatch(/re-encoded at lower quality/);
  });

  it("reports an explicit miss when the limit cannot be met", async () => {
    const file = await scannedPdf(60000);
    const r = await compressPdfToKb(file, 10, async () => null);
    expect(r.metTarget).toBe(false);
    expect(r.warnings.join(" ")).toMatch(/still above your 10 KB limit/);
  });

  it("is honest when there are no JPEG scans to recompress", async () => {
    const file = await pdf(40, "text.pdf", { objectStreams: false });
    const r = await compressPdfToKb(file, 10, async () => null);
    if (!r.metTarget) expect(r.warnings.join(" ")).toMatch(/no JPEG scan images|still above/);
  });

  it("validates the target", async () => {
    const e = await message(async () => compressPdfToKb(await pdf(1, "a.pdf"), 5));
    expect((e as Error).message).toMatch(/between 10 KB and 10240 KB/);
  });
});
