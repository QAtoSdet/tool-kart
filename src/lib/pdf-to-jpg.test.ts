import { describe, expect, it } from "vitest";
import {
  assertCanvasSize,
  assertConvertibleFile,
  assertSelectionSize,
  classifyPdfError,
  createPdfEngine,
  estimateImageBytes,
  hasPdfHeader,
  MAX_CONVERT_PAGES,
  outputFileName,
  pagePixels,
} from "./pdf-to-jpg";

describe("pdf-to-jpg pure helpers", () => {
  it("A4 at 150/300 DPI pixel sizes", () => {
    // A4 = 595.28 × 841.89 pt
    expect(pagePixels(595.28, 841.89, 150)).toEqual({ width: 1240, height: 1754 });
    expect(pagePixels(595.28, 841.89, 300)).toEqual({ width: 2480, height: 3508 });
    expect(pagePixels(612, 792, 72)).toEqual({ width: 612, height: 792 }); // Letter
  });

  it("output names are zero-padded and sanitised", () => {
    expect(outputFileName("certificate.pdf", 3, 12, "jpg")).toBe("certificate-page-03.jpg");
    expect(outputFileName("a/b:c.pdf", 1, 1, "png")).toBe("a-b-c-page-1.png");
    expect(outputFileName(".pdf", 2, 9, "jpg")).toBe("document-page-2.jpg");
  });

  it("size estimate grows with DPI pixels, quality and PNG", () => {
    const a = estimateImageBytes(1240, 1754, "jpg", 0.85);
    const b = estimateImageBytes(2480, 3508, "jpg", 0.85);
    expect(b.low).toBeGreaterThan(a.low * 3);
    expect(estimateImageBytes(1240, 1754, "jpg", 0.5).high).toBeLessThan(a.high);
    expect(estimateImageBytes(1240, 1754, "png", 0.85).high).toBeGreaterThan(a.high);
    expect(a.low).toBeLessThan(a.high);
  });

  it("file validation: empty, non-PDF, oversize", () => {
    expect(() => assertConvertibleFile({ name: "x.pdf", type: "application/pdf", size: 0 })).toThrowError(
      expect.objectContaining({ code: "file-empty" }),
    );
    expect(() => assertConvertibleFile({ name: "x.jpg", type: "image/jpeg", size: 10 })).toThrowError(
      expect.objectContaining({ code: "not-pdf-file" }),
    );
    expect(() =>
      assertConvertibleFile({ name: "x.pdf", type: "application/pdf", size: 51 * 1024 * 1024 }),
    ).toThrowError(expect.objectContaining({ code: "file-too-large-render" }));
    expect(() => assertConvertibleFile({ name: "x.PDF", type: "", size: 10 })).not.toThrow();
  });

  it("selection and canvas caps carry codes", () => {
    expect(() => assertSelectionSize(0)).toThrowError(expect.objectContaining({ code: "pages-empty" }));
    expect(() => assertSelectionSize(MAX_CONVERT_PAGES + 1)).toThrowError(
      expect.objectContaining({ code: "too-many-pages" }),
    );
    expect(() => assertSelectionSize(MAX_CONVERT_PAGES)).not.toThrow();
    // A0-ish page at 300 DPI blows the canvas cap; A4 does not.
    expect(() => assertCanvasSize(2384, 3370, 300, 1)).toThrowError(
      expect.objectContaining({ code: "page-too-large" }),
    );
    expect(() => assertCanvasSize(595, 842, 300, 1)).not.toThrow();
  });

  it("header check catches renamed files", () => {
    expect(hasPdfHeader(new TextEncoder().encode("%PDF-1.7"))).toBe(true);
    expect(hasPdfHeader(new TextEncoder().encode("\xff\xd8\xff\xe0"))).toBe(false);
    expect(hasPdfHeader(new Uint8Array(0))).toBe(false);
  });

  it("classifies password / invalid / unreadable honestly", () => {
    const pw = classifyPdfError(Object.assign(new Error("No password given"), { name: "PasswordException" }), "bank.pdf");
    expect(pw.code).toBe("password-protected");
    expect(pw.message).toMatch(/does not remove passwords/);
    const inv = classifyPdfError(Object.assign(new Error("Invalid PDF structure"), { name: "InvalidPDFException" }), "x.pdf");
    expect(inv.code).toBe("not-pdf");
    expect(classifyPdfError(new Error("boom"), "x.pdf").code).toBe("file-unreadable");
  });
});

describe("pdf engine with injected pdf.js", () => {
  const pdfFile = () =>
    new File([new TextEncoder().encode("%PDF-1.7 fake")], "doc.pdf", { type: "application/pdf" });

  it("rejects a renamed non-PDF before loading pdf.js", async () => {
    let loaded = false;
    const engine = createPdfEngine(async () => {
      loaded = true;
      throw new Error("should not load");
    });
    const fake = new File(["hello"], "doc.pdf", { type: "application/pdf" });
    await expect(engine.open(fake)).rejects.toMatchObject({ code: "not-pdf" });
    expect(loaded).toBe(false);
  });

  it("password-protected PDF fails fast with the honest code (no hang)", async () => {
    const fakePdfJs = {
      getDocument: () => {
        const task: { onPassword?: () => void; promise: Promise<never>; destroy: () => Promise<void> } = {
          promise: new Promise<never>(() => undefined), // pdf.js waits for a password
          destroy: async () => undefined,
        };
        queueMicrotask(() => task.onPassword?.());
        return task;
      },
    };
    const engine = createPdfEngine(async () => fakePdfJs as never);
    await expect(engine.open(pdfFile())).rejects.toMatchObject({ code: "password-protected" });
  });

  it("invalid PDF maps to not-pdf", async () => {
    const fakePdfJs = {
      getDocument: () => ({
        onPassword: undefined,
        promise: Promise.reject(Object.assign(new Error("Invalid PDF structure"), { name: "InvalidPDFException" })),
        destroy: async () => undefined,
      }),
    };
    const engine = createPdfEngine(async () => fakePdfJs as never);
    await expect(engine.open(pdfFile())).rejects.toMatchObject({ code: "not-pdf" });
  });
});
