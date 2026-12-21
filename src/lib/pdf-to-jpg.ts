/**
 * PDF → JPG/PNG conversion (Overnight Batch 3, 21 Dec 2026).
 *
 * Rendering needs a real PDF rasteriser — pdf-lib cannot do it — so this uses
 * Mozilla's pdf.js (`pdfjs-dist`), loaded with a dynamic import ONLY when a
 * user actually picks a PDF on this tool, exactly like the HEIC decoder
 * (see heic.ts). It is never part of any page's first-load bundle; the worker
 * is emitted as a separate asset and fetched on first use. Everything runs
 * on the device: the PDF is never uploaded.
 *
 * Low-end-phone guardrails, all surfaced as clear coded errors (Hindi
 * renderings live in pdf-labels.ts):
 * - file size cap, per-batch page cap, thumbnail cap, canvas pixel cap.
 */
import { PdfToolError } from "./pdf-pages";

export const DPI_OPTIONS = [72, 150, 200, 300] as const;
export type DpiOption = (typeof DPI_OPTIONS)[number];
export type ImageFormat = "jpg" | "png";

/** 50 MB: rendering is far heavier than merge/split, so the cap is tighter. */
export const MAX_PDF_BYTES = 50 * 1024 * 1024;
/** Pages converted in one batch (ZIP included) — convert the rest in a second run. */
export const MAX_CONVERT_PAGES = 50;
/** Page thumbnails rendered for tapping; further pages are picked by typing ranges. */
export const MAX_THUMB_PAGES = 60;
/** ~24 MP canvas cap: A4 at 300 DPI is ~8.7 MP, A3 at 300 DPI ~17.4 MP. */
export const MAX_CANVAS_PIXELS = 24_000_000;

export function isPdfFile(file: { name: string; type: string }): boolean {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

/** True when the bytes start with the %PDF- header (catches renamed files). */
export function hasPdfHeader(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  );
}

/** Validate a chosen file before loading pdf.js. Throws coded PdfToolError. */
export function assertConvertibleFile(file: { name: string; type: string; size: number }): void {
  if (file.size === 0) {
    throw new PdfToolError(`"${file.name}" is empty (0 bytes), so there is nothing to convert.`, "file-empty", { name: file.name });
  }
  if (!isPdfFile(file)) {
    throw new PdfToolError(
      `"${file.name}" is not a PDF, so it was not added. Photos go in Image to PDF instead.`,
      "not-pdf-file",
      { name: file.name },
    );
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new PdfToolError(
      `"${file.name}" is over 50 MB. Conversion happens in your browser, and rendering a file that large can crash the tab on a phone. Split it first, or scan at a lower resolution.`,
      "file-too-large-render",
      { name: file.name },
    );
  }
}

/** Pixel size of a page (points, 72 per inch) rendered at the given DPI. */
export function pagePixels(widthPt: number, heightPt: number, dpi: number): { width: number; height: number } {
  return {
    width: Math.max(1, Math.round((widthPt * dpi) / 72)),
    height: Math.max(1, Math.round((heightPt * dpi) / 72)),
  };
}

/** Throw a clear coded error when a page at this DPI would need a huge canvas. */
export function assertCanvasSize(widthPt: number, heightPt: number, dpi: number, page: number): void {
  const { width, height } = pagePixels(widthPt, heightPt, dpi);
  if (width * height > MAX_CANVAS_PIXELS) {
    throw new PdfToolError(
      `Page ${page} is very large, so ${dpi} DPI would need a ${width} × ${height} pixel image — too much memory for many phones. Choose a lower DPI (150 is plenty for screens and forms) and try again.`,
      "page-too-large",
      { page, dpi, width, height },
    );
  }
}

/** Throw when the batch selection exceeds the per-run page cap. */
export function assertSelectionSize(selected: number): void {
  if (selected === 0) {
    throw new PdfToolError("Select at least one page to convert.", "pages-empty");
  }
  if (selected > MAX_CONVERT_PAGES) {
    throw new PdfToolError(
      `You selected ${selected} pages, but one run converts at most ${MAX_CONVERT_PAGES} — rendering more can run a phone out of memory. Convert the first ${MAX_CONVERT_PAGES}, then run the rest as a second batch.`,
      "too-many-pages",
      { selected, max: MAX_CONVERT_PAGES },
    );
  }
}

/**
 * Rough output-size range for guidance only. Real size depends on the page:
 * a text page compresses far better than a full-page photo. The UI labels
 * this an estimate and shows the true size after conversion.
 */
export function estimateImageBytes(
  widthPx: number,
  heightPx: number,
  format: ImageFormat,
  quality: number,
): { low: number; high: number } {
  const pixels = widthPx * heightPx;
  if (format === "png") {
    // Lossless: text pages land low, photo pages high.
    return { low: Math.round(pixels * 0.03), high: Math.round(pixels * 1.2) };
  }
  const q = Math.min(1, Math.max(0.1, quality));
  // Calibrated on a rendered text page (A4 @150 DPI, q85 ≈ 34 KB ≈ 0.016
  // bytes/pixel) at the low end; full-page photos land near the high end.
  return {
    low: Math.round(pixels * (0.008 + 0.02 * q)),
    high: Math.round(pixels * (0.05 + 0.2 * q)),
  };
}

/** "certificate.pdf" page 3 of 12 → "certificate-page-03.jpg" (zero-padded). */
export function outputFileName(pdfName: string, page: number, totalPages: number, format: ImageFormat): string {
  const base = (pdfName.replace(/\.pdf$/i, "") || "document").replace(/[\\/:*?"<>|]/g, "-").trim() || "document";
  const pad = String(totalPages).length;
  return `${base}-page-${String(page).padStart(pad, "0")}.${format}`;
}

/** Map a pdf.js failure to a coded, user-honest PdfToolError. */
export function classifyPdfError(error: unknown, name: string): PdfToolError {
  if (error instanceof PdfToolError) return error;
  const errName = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : "";
  if (errName === "PasswordException" || /password/i.test(message)) {
    return new PdfToolError(
      `"${name}" is password-protected, so its pages can't be converted here. Open it in your PDF reader with the password, save an unlocked copy (or Print to PDF), then convert that copy. This tool does not remove passwords.`,
      "password-protected",
      { name },
    );
  }
  if (errName === "InvalidPDFException" || /invalid pdf/i.test(message)) {
    return new PdfToolError(
      `"${name}" isn't a readable PDF. It may be damaged, incomplete, or another file renamed to .pdf. Open it in a PDF reader and re-save or export it as PDF, then try again.`,
      "not-pdf",
      { name },
    );
  }
  return new PdfToolError(
    `"${name}" couldn't be read. The file may be damaged or incomplete.`,
    "file-unreadable",
    { name },
  );
}

/* ------------------------------------------------------------------ */
/* pdf.js engine (lazy-loaded; injectable for tests)                   */
/* ------------------------------------------------------------------ */

export interface PdfPageThumb {
  page: number;
  url: string;
  widthPt: number;
  heightPt: number;
}

export interface OpenPdf {
  numPages: number;
  /** Render a small preview; returns null when the page can't be previewed. */
  renderThumb(page: number): Promise<PdfPageThumb | null>;
  /** Page size in points, without rendering. */
  pageSizePt(page: number): Promise<{ widthPt: number; heightPt: number }>;
  /** Render one page to a JPG/PNG blob at the given DPI. */
  renderPage(page: number, dpi: number, format: ImageFormat, quality: number): Promise<Blob>;
  destroy(): Promise<void>;
}

export interface PdfEngine {
  open(file: File): Promise<OpenPdf>;
}

type PdfJsModule = typeof import("pdfjs-dist");

let pdfJsPromise: Promise<PdfJsModule> | null = null;

/**
 * Load pdf.js once, on first use. The worker is a separate emitted asset
 * (webpack `new URL(..., import.meta.url)`), fetched only when a PDF is
 * actually opened — first-load JS is untouched.
 */
export function loadPdfJs(): Promise<PdfJsModule> {
  if (!pdfJsPromise) {
    pdfJsPromise = import("pdfjs-dist").then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      return mod;
    });
    // A failed chunk fetch (offline) must not poison later attempts.
    pdfJsPromise.catch(() => {
      pdfJsPromise = null;
    });
  }
  return pdfJsPromise;
}

function canvasToBlob(canvas: HTMLCanvasElement, format: ImageFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas produced no image"))),
      format === "jpg" ? "image/jpeg" : "image/png",
      format === "jpg" ? quality : undefined,
    );
  });
}

/** Real engine backed by pdf.js. `load` is injectable for tests. */
export function createPdfEngine(load: () => Promise<PdfJsModule> = loadPdfJs): PdfEngine {
  return {
    async open(file: File): Promise<OpenPdf> {
      assertConvertibleFile(file);
      const data = new Uint8Array(await file.arrayBuffer());
      if (!hasPdfHeader(data)) {
        throw new PdfToolError(
          `"${file.name}" isn't a real PDF — it may be another kind of file renamed to .pdf. Open it in a PDF reader and export it as PDF, then try again.`,
          "not-pdf",
          { name: file.name },
        );
      }
      const pdfjs = await load();
      const loadingTask = pdfjs.getDocument({ data, useSystemFonts: true });
      // Password honesty: never prompt for or strip a password here.
      loadingTask.onPassword = () => {
        void loadingTask.destroy();
      };
      let doc: Awaited<typeof loadingTask.promise>;
      try {
        doc = await Promise.race([
          loadingTask.promise,
          new Promise<never>((_, reject) => {
            const prev = loadingTask.onPassword;
            loadingTask.onPassword = (...args: unknown[]) => {
              prev?.(...args);
              reject(Object.assign(new Error("Password required"), { name: "PasswordException" }));
            };
          }),
        ]);
      } catch (e) {
        throw classifyPdfError(e, file.name);
      }

      async function renderToCanvas(pageNumber: number, scale: number): Promise<{ canvas: HTMLCanvasElement; widthPt: number; heightPt: number }> {
        const page = await doc.getPage(pageNumber);
        try {
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas is not available in this browser");
          // White background: JPG has no transparency, and PDF pages are paper.
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          return { canvas, widthPt: base.width, heightPt: base.height };
        } finally {
          page.cleanup();
        }
      }

      async function pageSizePt(page: number) {
        const p = await doc.getPage(page);
        try {
          const v = p.getViewport({ scale: 1 });
          return { widthPt: v.width, heightPt: v.height };
        } finally {
          p.cleanup();
        }
      }

      return {
        numPages: doc.numPages,
        pageSizePt,
        async renderThumb(page: number) {
          try {
            const size = await pageSizePt(page);
            const scale = 160 / Math.max(1, size.widthPt);
            const { canvas } = await renderToCanvas(page, scale);
            const blob = await canvasToBlob(canvas, "jpg", 0.7);
            return { page, url: URL.createObjectURL(blob), widthPt: size.widthPt, heightPt: size.heightPt };
          } catch {
            return null;
          }
        },
        async renderPage(page: number, dpi: number, format: ImageFormat, quality: number) {
          const size = await pageSizePt(page);
          assertCanvasSize(size.widthPt, size.heightPt, dpi, page);
          const { canvas } = await renderToCanvas(page, dpi / 72);
          return canvasToBlob(canvas, format, quality);
        },
        async destroy() {
          await loadingTask.destroy();
        },
      };
    },
  };
}
