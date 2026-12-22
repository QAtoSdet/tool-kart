/**
 * Browser-side PDF merge / split / optimize, built on pdf-lib.
 *
 * This module is loaded on demand (dynamic import) by the PDF tool, so pdf-lib isn't part of the
 * page's first-load JavaScript.
 *
 * Known pdf-lib limits, surfaced to users as warnings rather than silent loss:
 * - Copying pages into a new document (merge, split) doesn't carry fillable form fields across.
 * - Any rewrite of a PDF invalidates a digital signature.
 * - Optimizing re-saves the structure; it does not recompress images, so scans barely shrink.
 */
import { formatPageSelection, parsePageRanges, PdfToolError } from "./pdf-pages";
export { formatPageSelection, parsePageRanges, PdfToolError };
import { degrees, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream } from "pdf-lib";
import type { CancelFlag, ProgressCallback } from "./progress-labels";

/**
 * Progress + cooperative cancellation for heavy PDF operations
 * (Overnight Batch 1). `onProgress` fires after each completed unit
 * (file / output / image / compress step) with a real done/total;
 * `cancelFlag` is checked between units and aborts with code
 * "cancelled" before the next unit starts. A unit already running
 * (one pdf-lib load/save) cannot be interrupted.
 */
export interface PdfProgressOptions {
  onProgress?: ProgressCallback;
  cancelFlag?: CancelFlag;
}

function checkCancelled(opts?: PdfProgressOptions) {
  if (opts?.cancelFlag?.cancelled) {
    throw new PdfToolError("Cancelled — nothing was downloaded.", "cancelled");
  }
}

export type PdfMode = "merge" | "split" | "optimize" | "compress" | "images";

export interface PdfOutput {
  fileName: string;
  blob: Blob;
  pageCount: number;
}

/** A user-facing PDF message with a stable code, so the Hindi UI can show it in Hindi. */
export interface PdfMessage {
  code: string;
  params: Record<string, string | number>;
  /** The English text (also what `warnings` carries). */
  text: string;
}

export interface PdfResult {
  outputs: PdfOutput[];
  /** Plain-language notes about things the output can't keep (forms, signatures). */
  warnings: string[];
  /** The same warnings with codes/params for localisation; parallel to `warnings`. */
  warningDetails?: PdfMessage[];
  /** Compress mode only: whether the output is at or under the requested limit. */
  metTarget?: boolean;
  /** Compress mode only: the requested limit in bytes (1 KB = 1000 bytes, portal-safe). */
  targetBytes?: number;
}

export interface PdfPageInfo {
  /** 1-based page number. */
  page: number;
  widthPt: number;
  heightPt: number;
  rotation: number;
}

export interface PdfFileInfo {
  pageCount: number;
  pages: PdfPageInfo[];
  hasFormFields: boolean;
  isSigned: boolean;
}


/** Collect warnings as English text plus coded details for localisation. */
function warningCollector() {
  const texts: string[] = [];
  const details: PdfMessage[] = [];
  return {
    texts,
    details,
    push(text: string, code: string, params: Record<string, string | number> = {}) {
      texts.push(text);
      details.push({ code, params, text });
    },
  };
}
type Warnings = ReturnType<typeof warningCollector>;
const resultWarnings = (w: Warnings) => ({ warnings: w.texts, warningDetails: w.details });

export function toPdfFileName(inputName: string, suffix: string): string {
  const base = inputName.replace(/\.pdf$/i, "") || "document";
  return `${base}-${suffix}.pdf`;
}


/** Read and parse a PDF, turning pdf-lib's developer-facing errors into user-facing ones. */
export const MAX_PDF_BYTES = 100 * 1000 * 1000;

async function loadPdf(file: File): Promise<PDFDocument> {
  if (file.size === 0) throw new PdfToolError(`"${file.name}" is empty (0 bytes), so there is nothing to process.`, "file-empty", { name: file.name });
  if (file.size > MAX_PDF_BYTES) {
    throw new PdfToolError(
      `"${file.name}" is larger than 100 MB. Processing happens in your browser, so a file that big can crash the tab on a phone. Split it or scan at a lower resolution first.`,
      "file-too-large",
      { name: file.name },
    );
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  // The "%PDF-" header must appear near the start; checking first gives a clear message for
  // renamed images, Word files and so on.
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
  if (!head.includes("%PDF-")) {
    throw new PdfToolError(
      `"${file.name}" isn't a real PDF. It may be a different kind of file that was renamed. Open it and save or export it as PDF, then try again.`,
      "not-pdf",
      { name: file.name },
    );
  }
  let doc: PDFDocument;
  try {
    // ignoreEncryption lets us inspect doc.isEncrypted ourselves. Catching pdf-lib's
    // EncryptedPDFError doesn't work: its ES5-compiled error classes fail `instanceof`.
    doc = await PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true });
  } catch {
    throw new PdfToolError(`"${file.name}" couldn't be read. The file may be damaged or incomplete.`, "file-unreadable", { name: file.name });
  }
  if (doc.isEncrypted) {
    throw new PdfToolError(
      `"${file.name}" is password-protected. Open it in your PDF reader, remove the password (or "Print to PDF"), then try again.`,
      "password-protected",
      { name: file.name },
    );
  }
  return doc;
}

function acroForm(doc: PDFDocument): PDFDict | undefined {
  // Look up directly rather than doc.getForm(), which would create an empty form as a side effect.
  return doc.catalog.lookupMaybe(PDFName.of("AcroForm"), PDFDict);
}

function hasFormFields(doc: PDFDocument): boolean {
  return (acroForm(doc)?.lookupMaybe(PDFName.of("Fields"), PDFArray)?.size() ?? 0) > 0;
}

function isSigned(doc: PDFDocument): boolean {
  return !!acroForm(doc)?.get(PDFName.of("SigFlags"));
}

function signatureWarning(name: string) {
  return `"${name}" is digitally signed. The signature won't be valid in the new file, so keep the original wherever a signed copy is needed.`;
}

async function toOutput(doc: PDFDocument, fileName: string): Promise<PdfOutput> {
  const bytes = await doc.save({ useObjectStreams: true, updateFieldAppearances: false });
  return {
    fileName,
    blob: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    pageCount: doc.getPageCount(),
  };
}

export async function mergePdfFiles(files: File[], opts?: PdfProgressOptions): Promise<PdfResult> {
  if (files.length < 2) throw new PdfToolError("Choose at least two PDF files to merge.", "need-two-pdfs");
  const merged = await PDFDocument.create();
  const warnings = warningCollector();
  let filesDone = 0;
  for (const file of files) {
    checkCancelled(opts);
    const source = await loadPdf(file);
    if (hasFormFields(source)) {
      warnings.push(
        `"${file.name}" has fillable form fields. They won't stay fillable in the merged PDF, so fill the form in first and save it with your PDF reader's "Print to PDF".`,
        "form-fields-merge",
        { name: file.name },
      );
    }
    if (isSigned(source)) warnings.push(signatureWarning(file.name), "signed", { name: file.name });
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
    opts?.onProgress?.({ done: ++filesDone, total: files.length });
  }
  return { outputs: [await toOutput(merged, "merged.pdf")], ...resultWarnings(warnings) };
}

/**
 * Extract the requested pages. By default each page becomes its own single-page PDF; with
 * `together` the requested pages are kept, in page order, in one new PDF.
 */
export async function splitPdfFile(file: File, range: string, together = false, opts?: PdfProgressOptions): Promise<PdfResult> {
  const source = await loadPdf(file);
  const pages = parsePageRanges(range, source.getPageCount());
  const warnings = warningCollector();
  if (hasFormFields(source)) {
    warnings.push(`"${file.name}" has fillable form fields. They won't stay fillable in the extracted pages.`, "form-fields-extract", { name: file.name });
  }
  if (isSigned(source)) warnings.push(signatureWarning(file.name), "signed", { name: file.name });

  if (together) {
    const doc = await PDFDocument.create();
    const copied = await doc.copyPages(
      source,
      pages.map((n) => n - 1),
    );
    copied.forEach((page) => doc.addPage(page));
    return { outputs: [await toOutput(doc, toPdfFileName(file.name, "extracted"))], ...resultWarnings(warnings) };
  }

  const outputs: PdfOutput[] = [];
  for (const pageNumber of pages) {
    checkCancelled(opts);
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(source, [pageNumber - 1]);
    doc.addPage(page);
    outputs.push(await toOutput(doc, toPdfFileName(file.name, `page-${pageNumber}`)));
    opts?.onProgress?.({ done: outputs.length, total: pages.length });
  }
  return { outputs, ...resultWarnings(warnings) };
}

/**
 * Re-save the PDF itself (not a copy of its pages), so form fields, bookmarks and the title all
 * survive. Gains come from compact object streams: large for many text PDFs, near zero for scans.
 */
export async function optimizePdfFile(file: File): Promise<PdfResult> {
  const doc = await loadPdf(file);
  const warnings = warningCollector();
  if (isSigned(doc)) warnings.push(signatureWarning(file.name), "signed", { name: file.name });
  return { outputs: [await toOutput(doc, toPdfFileName(file.name, "optimized"))], ...resultWarnings(warnings) };
}

// ---------- inspection (page counts / sizes for the page-chip grid) ----------

/** Validate a PDF and report its pages, so the UI can show counts before processing. */
export async function inspectPdfFile(file: File): Promise<PdfFileInfo> {
  const doc = await loadPdf(file);
  return {
    pageCount: doc.getPageCount(),
    pages: doc.getPages().map((page, i) => ({
      page: i + 1,
      widthPt: Math.round(page.getWidth()),
      heightPt: Math.round(page.getHeight()),
      rotation: page.getRotation().angle,
    })),
    hasFormFields: hasFormFields(doc),
    isSigned: isSigned(doc),
  };
}

// ---------- merge with page removal / rotation ----------

export interface MergeItem {
  file: File;
  /** 1-based pages to leave out of this file. */
  removedPages?: number[];
  /** Extra clockwise rotation in degrees (90/180/270) per 1-based page. */
  rotations?: Record<number, number>;
}

/**
 * Merge in list order, honouring per-file page removal and rotation. This is also the
 * "organise" path: removing/rotating pages of the inputs before they are joined.
 */
export async function mergePdfItems(items: MergeItem[], opts?: PdfProgressOptions): Promise<PdfResult> {
  if (items.length < 2) throw new PdfToolError("Choose at least two PDF files to merge.", "need-two-pdfs");
  const merged = await PDFDocument.create();
  const warnings = warningCollector();
  let kept = 0;
  let itemsDone = 0;
  for (const item of items) {
    checkCancelled(opts);
    const source = await loadPdf(item.file);
    if (hasFormFields(source)) {
      warnings.push(
        `"${item.file.name}" has fillable form fields. They won't stay fillable in the merged PDF, so fill the form in first and save it with your PDF reader's "Print to PDF".`,
        "form-fields-merge",
        { name: item.file.name },
      );
    }
    if (isSigned(source)) warnings.push(signatureWarning(item.file.name), "signed", { name: item.file.name });
    const removed = new Set(item.removedPages ?? []);
    const indices = source.getPageIndices().filter((i) => !removed.has(i + 1));
    if (indices.length === 0) {
      warnings.push(`Every page of "${item.file.name}" was removed, so it adds nothing to the merged PDF.`, "file-all-removed", { name: item.file.name });
      opts?.onProgress?.({ done: ++itemsDone, total: items.length });
      continue;
    }
    const pages = await merged.copyPages(source, indices);
    pages.forEach((page, k) => {
      const extra = item.rotations?.[indices[k] + 1] ?? 0;
      if (extra % 360 !== 0) {
        page.setRotation(degrees(((page.getRotation().angle + extra) % 360 + 360) % 360));
      }
      merged.addPage(page);
      kept++;
    });
    opts?.onProgress?.({ done: ++itemsDone, total: items.length });
  }
  if (kept === 0) throw new PdfToolError("Every page was removed, so there is nothing to merge. Keep at least one page.", "all-pages-removed");
  return { outputs: [await toOutput(merged, "merged.pdf")], ...resultWarnings(warnings) };
}

// ---------- split: tap-select, range groups, every-N ----------

/** Groups for "split every N pages": [[1,2],[3,4],...] */
export function chunkPages(totalPages: number, every: number): number[][] {
  if (!Number.isInteger(every) || every < 1) throw new PdfToolError("Split every how many pages? Enter a whole number of 1 or more.", "split-every-invalid");
  const groups: number[][] = [];
  for (let start = 1; start <= totalPages; start += every) {
    groups.push(Array.from({ length: Math.min(every, totalPages - start + 1) }, (_, i) => start + i));
  }
  return groups;
}

/** Parse "1-3; 4-6; 8" (semicolons or new lines) into one page group per output file. */
export function parseSplitGroups(input: string, totalPages: number): number[][] {
  const segments = input.split(/[;\n]/).map((s) => s.trim()).filter(Boolean);
  if (segments.length === 0) {
    throw new PdfToolError("Enter one range per file, separated by semicolons — for example 1-3; 4-6; 8.", "ranges-empty");
  }
  return segments.map((segment) => parsePageRanges(segment, totalPages));
}

async function extractGroups(file: File, groups: number[][], suffix: (g: number[], i: number) => string, opts?: PdfProgressOptions): Promise<PdfResult> {
  const source = await loadPdf(file);
  const warnings = warningCollector();
  if (hasFormFields(source)) warnings.push(`"${file.name}" has fillable form fields. They won't stay fillable in the extracted pages.`, "form-fields-extract", { name: file.name });
  if (isSigned(source)) warnings.push(signatureWarning(file.name), "signed", { name: file.name });
  const outputs: PdfOutput[] = [];
  for (let i = 0; i < groups.length; i++) {
    checkCancelled(opts);
    const doc = await PDFDocument.create();
    const copied = await doc.copyPages(source, groups[i].map((n) => n - 1));
    copied.forEach((page) => doc.addPage(page));
    outputs.push(await toOutput(doc, toPdfFileName(file.name, suffix(groups[i], i))));
    opts?.onProgress?.({ done: outputs.length, total: groups.length });
  }
  return { outputs, ...resultWarnings(warnings) };
}

/** Split into one PDF per range group, e.g. "1-3; 4-6". */
export async function splitPdfRanges(file: File, input: string, opts?: PdfProgressOptions): Promise<PdfResult> {
  const info = await inspectPdfFile(file);
  const groups = parseSplitGroups(input, info.pageCount);
  return extractGroups(file, groups, (g) => `pages-${g[0]}-${g[g.length - 1]}`, opts);
}

/** Split into chunks of N pages each (last chunk may be smaller). */
export async function splitPdfEveryN(file: File, every: number, opts?: PdfProgressOptions): Promise<PdfResult> {
  const info = await inspectPdfFile(file);
  const groups = chunkPages(info.pageCount, every);
  return extractGroups(file, groups, (g) => (g.length === 1 ? `page-${g[0]}` : `pages-${g[0]}-${g[g.length - 1]}`), opts);
}

// ---------- image -> PDF ----------

export type ImagePageSize = "a4" | "letter" | "fit";
export type ImageOrientation = "auto" | "portrait" | "landscape";

export interface ImageToPdfOptions {
  pageSize: ImagePageSize;
  orientation: ImageOrientation;
  marginMm: number;
}

export interface ImageLayout {
  pageWidth: number;
  pageHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
  rotate: number;
}

const PAGE_SIZES_PT: Record<"a4" | "letter", [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

/**
 * Where an image lands on its page. Pure geometry (unit-tested): the image is centred,
 * never stretched, and rotation is expressed as pdf-lib drawImage arguments whose
 * bounding box is the centred rectangle.
 */
export function layoutImageOnPage(
  imageWidth: number,
  imageHeight: number,
  options: ImageToPdfOptions,
  rotation = 0,
): ImageLayout {
  const rotate = ((rotation % 360) + 360) % 360;
  const swapped = rotate === 90 || rotate === 270;
  const effW = swapped ? imageHeight : imageWidth;
  const effH = swapped ? imageWidth : imageHeight;
  const marginPt = Math.max(0, options.marginMm) * (72 / 25.4);

  let pageWidth: number;
  let pageHeight: number;
  if (options.pageSize === "fit") {
    // Image pixels at 96 dpi -> points, plus the chosen margin on every side.
    pageWidth = effW * 0.75 + marginPt * 2;
    pageHeight = effH * 0.75 + marginPt * 2;
  } else {
    [pageWidth, pageHeight] = PAGE_SIZES_PT[options.pageSize];
    const landscape = options.orientation === "landscape" || (options.orientation === "auto" && effW > effH);
    if (landscape) [pageWidth, pageHeight] = [pageHeight, pageWidth];
  }
  const availW = Math.max(10, pageWidth - marginPt * 2);
  const availH = Math.max(10, pageHeight - marginPt * 2);
  const scale = Math.min(availW / effW, availH / effH);
  const boxW = effW * scale;
  const boxH = effH * scale;
  const cx = (pageWidth - boxW) / 2;
  const cy = (pageHeight - boxH) / 2;
  // drawImage rotates counter-clockwise around (x, y); pick the origin so the
  // rotated image's bounding box is exactly the centred box above.
  switch (rotate) {
    case 90:
      return { pageWidth, pageHeight, x: cx + boxW, y: cy, width: boxH, height: boxW, rotate };
    case 180:
      return { pageWidth, pageHeight, x: cx + boxW, y: cy + boxH, width: boxW, height: boxH, rotate };
    case 270:
      return { pageWidth, pageHeight, x: cx, y: cy + boxH, width: boxH, height: boxW, rotate };
    default:
      return { pageWidth, pageHeight, x: cx, y: cy, width: boxW, height: boxH, rotate: 0 };
  }
}

export interface ImageItem {
  file: File;
  rotation?: number;
}

function imageKind(bytes: Uint8Array): "jpeg" | "png" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  return null;
}

/** Build one PDF from JPG/PNG photos or scans, one image per page, in list order. */
export async function imagesToPdf(items: ImageItem[], options: ImageToPdfOptions, opts?: PdfProgressOptions): Promise<PdfResult> {
  if (items.length === 0) throw new PdfToolError("Choose at least one JPG or PNG image.", "need-image");
  const doc = await PDFDocument.create();
  let imagesDone = 0;
  for (const item of items) {
    checkCancelled(opts);
    if (item.file.size === 0) throw new PdfToolError(`"${item.file.name}" is empty (0 bytes).`, "image-empty", { name: item.file.name });
    const bytes = new Uint8Array(await item.file.arrayBuffer());
    const kind = imageKind(bytes);
    if (!kind) {
      throw new PdfToolError(
        `"${item.file.name}" isn't a JPG or PNG. WebP and other formats need converting first — use the image format converter, then add the JPG here. (HEIC photos are decoded when added through the tool.)`,
        "not-jpg-png",
        { name: item.file.name },
      );
    }
    let embedded;
    try {
      embedded = kind === "jpeg" ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);
    } catch {
      throw new PdfToolError(`"${item.file.name}" couldn't be read. The image may be damaged — try saving it again as JPG.`, "image-unreadable", { name: item.file.name });
    }
    const layout = layoutImageOnPage(embedded.width, embedded.height, options, item.rotation ?? 0);
    const page = doc.addPage([layout.pageWidth, layout.pageHeight]);
    page.drawImage(embedded, {
      x: layout.x,
      y: layout.y,
      width: layout.width,
      height: layout.height,
      rotate: degrees(layout.rotate),
    });
    opts?.onProgress?.({ done: ++imagesDone, total: items.length });
  }
  return { outputs: [await toOutput(doc, "images.pdf")], warnings: [] };
}

// ---------- compress to a KB limit ----------

/** Re-encode one embedded JPEG smaller. Browser default uses canvas; tests inject a fake. */
export type JpegRecompressor = (
  bytes: Uint8Array,
  width: number,
  height: number,
  scale: number,
  quality: number,
) => Promise<{ bytes: Uint8Array; width: number; height: number } | null>;

const browserRecompressJpeg: JpegRecompressor = async (bytes, _w, _h, scale, quality) => {
  if (typeof document === "undefined" || typeof createImageBitmap === "undefined") return null;
  try {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob) return null;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
  } catch {
    return null;
  }
};

interface EmbeddedJpeg {
  ref: ReturnType<PDFDocument["context"]["nextRef"]>;
  dict: PDFDict;
  bytes: Uint8Array;
  width: number;
  height: number;
}

function embeddedJpegs(doc: PDFDocument): EmbeddedJpeg[] {
  const found: EmbeddedJpeg[] = [];
  for (const [ref, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    const dict = object.dict;
    const subtype = dict.lookupMaybe(PDFName.of("Subtype"), PDFName)?.asString();
    const filter = dict.lookupMaybe(PDFName.of("Filter"), PDFName)?.asString();
    if (subtype !== "/Image" || filter !== "/DCTDecode") continue;
    // Skip images with transparency masks or CMYK colour: re-encoding those as plain
    // RGB JPEGs would change how the page looks.
    if (dict.get(PDFName.of("SMask"))) continue;
    const colorSpace = dict.lookupMaybe(PDFName.of("ColorSpace"), PDFName)?.asString();
    if (colorSpace === "/DeviceCMYK") continue;
    const width = dict.lookupMaybe(PDFName.of("Width"), PDFNumber)?.asNumber() ?? 0;
    const height = dict.lookupMaybe(PDFName.of("Height"), PDFNumber)?.asNumber() ?? 0;
    if (width < 1 || height < 1) continue;
    found.push({ ref, dict, bytes: object.getContents(), width, height });
  }
  return found;
}

/** Quality/scale ladder, gentlest first. Exported for tests. */
export const COMPRESS_LADDER: { scale: number; quality: number }[] = [
  { scale: 1, quality: 0.72 },
  { scale: 0.85, quality: 0.62 },
  { scale: 0.7, quality: 0.52 },
  { scale: 0.55, quality: 0.45 },
  { scale: 0.42, quality: 0.38 },
  { scale: 0.32, quality: 0.32 },
  { scale: 0.24, quality: 0.28 },
];

/**
 * Shrink a PDF toward a KB limit (1 KB = 1000 bytes, so the result is under the limit
 * whichever way a portal counts). Strategy, in order: compact re-save; then re-encode
 * embedded JPEG scans at falling quality/scale. Text stays selectable — pages are never
 * rasterised. If the limit still can't be met, the smallest result is returned with
 * metTarget=false and an explicit warning instead of a silent miss.
 */
export async function compressPdfToKb(
  file: File,
  targetKb: number,
  recompress: JpegRecompressor = browserRecompressJpeg,
  opts?: PdfProgressOptions,
): Promise<PdfResult> {
  if (!Number.isFinite(targetKb) || targetKb < 10 || targetKb > 10240) {
    throw new PdfToolError("Enter a size limit between 10 KB and 10240 KB (10 MB).", "target-range");
  }
  const targetBytes = Math.floor(targetKb * 1000);
  const warnings = warningCollector();

  const base = await loadPdf(file);
  if (isSigned(base)) warnings.push(signatureWarning(file.name), "signed", { name: file.name });
  const optimized = await toOutput(base, toPdfFileName(file.name, "compressed"));
  let best = optimized;
  if (optimized.blob.size <= targetBytes) {
    return { outputs: [optimized], ...resultWarnings(warnings), metTarget: true, targetBytes };
  }

  const probe = await loadPdf(file);
  const images = embeddedJpegs(probe);
  if (images.length === 0) {
    warnings.push(
      "This PDF has no JPEG scan images to recompress (it is mostly text, or its scans use another format), so compact re-saving is all that can be done here. Scanned PDFs like this usually need re-scanning at a lower resolution, or saving pages as JPG and rebuilding with Image to PDF.",
      "no-jpeg-scans",
    );
    return { outputs: [best], ...resultWarnings(warnings), metTarget: false, targetBytes };
  }

  let recompressed = false;
  let stepsDone = 0;
  for (const step of COMPRESS_LADDER) {
    checkCancelled(opts);
    const doc = await loadPdf(file);
    let changed = false;
    for (const image of embeddedJpegs(doc)) {
      const smaller = await recompress(image.bytes, image.width, image.height, step.scale, step.quality);
      if (!smaller || smaller.bytes.length >= image.bytes.length) continue;
      const dict = doc.context.obj({
        Type: "XObject",
        Subtype: "Image",
        Width: smaller.width,
        Height: smaller.height,
        ColorSpace: "DeviceRGB",
        BitsPerComponent: 8,
        Filter: "DCTDecode",
      });
      doc.context.assign(image.ref, PDFRawStream.of(dict, smaller.bytes));
      changed = true;
    }
    opts?.onProgress?.({ done: ++stepsDone, total: COMPRESS_LADDER.length });
    if (!changed) break;
    recompressed = true;
    const candidate = await toOutput(doc, toPdfFileName(file.name, "compressed"));
    if (candidate.blob.size < best.blob.size) best = candidate;
    if (best.blob.size <= targetBytes) break;
  }

  if (recompressed) {
    warnings.push(
      "Scan images inside the PDF were re-encoded at lower quality to reach the size limit, so pages may look softer. Text stays selectable. Check names, numbers and stamps are still readable before uploading.",
      "recompressed",
    );
  }
  const metTarget = best.blob.size <= targetBytes;
  if (!metTarget) {
    warnings.push(
      `Even after recompressing, this PDF is ${Math.ceil(best.blob.size / 1000)} KB — still above your ${targetKb} KB limit. Re-scan at a lower resolution, remove pages you don't need with Split PDF, or rebuild from JPGs with Image to PDF.`,
      "still-above-limit",
      { kb: Math.ceil(best.blob.size / 1000), targetKb },
    );
  }
  return { outputs: [best], ...resultWarnings(warnings), metTarget, targetBytes };
}
