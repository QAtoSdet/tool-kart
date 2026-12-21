/**
 * pdf-lib engine for rotate / page numbers / watermark (21 Dec 2026).
 * Dynamic-imported by the widgets only when a file is picked, so pdf-lib
 * stays out of first-load JS. Everything runs on the device.
 *
 * Honesty rules shared with pdf-tools.ts: password-protected and corrupt
 * files get clear coded errors; a digital signature is warned about (any
 * rewrite invalidates it); form fields survive because we edit the document
 * in place rather than copying pages.
 */
import { degrees, PDFDict, PDFDocument, PDFName, rgb, StandardFonts } from "pdf-lib";
import { PdfToolError } from "./pdf-pages";
import {
  anchorCentre,
  assertEditablePdf,
  assertPageCount,
  assertWatermarkImage,
  assertWatermarkText,
  centredStamp,
  clamp,
  hexToRgb,
  normaliseRotation,
  planPageNumbers,
  rotatedAngle,
  stampPlacement,
  tileCentres,
  viewedSize,
  type ImageWatermarkOptions,
  type PageNumberOptions,
  type TextWatermarkOptions,
} from "./pdf-edit";

export interface EditResult {
  fileName: string;
  blob: Blob;
  pageCount: number;
  /** English warnings; warningDetails carries codes for Hindi rendering. */
  warnings: string[];
  warningDetails: { code: string; params: Record<string, string | number>; text: string }[];
}

export interface EditFileInfo {
  pageCount: number;
  pages: { page: number; widthPt: number; heightPt: number; rotation: number }[];
  isSigned: boolean;
}

function toFileName(inputName: string, suffix: string): string {
  const base = inputName.replace(/\.pdf$/i, "") || "document";
  return `${base}-${suffix}.pdf`;
}

async function loadPdf(file: File): Promise<PDFDocument> {
  assertEditablePdf(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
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
    doc = await PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true });
  } catch {
    throw new PdfToolError(`"${file.name}" couldn't be read. The file may be damaged or incomplete.`, "file-unreadable", { name: file.name });
  }
  if (doc.isEncrypted) {
    throw new PdfToolError(
      `"${file.name}" is password-protected. Open it in your PDF reader, remove the password (or "Print to PDF"), then try again. This tool does not remove passwords.`,
      "password-protected",
      { name: file.name },
    );
  }
  assertPageCount(doc.getPageCount());
  return doc;
}

function isSigned(doc: PDFDocument): boolean {
  const form = doc.catalog.lookupMaybe(PDFName.of("AcroForm"), PDFDict);
  return !!form?.get(PDFName.of("SigFlags"));
}

function signedWarning(file: File, doc: PDFDocument): EditResult["warningDetails"] {
  if (!isSigned(doc)) return [];
  const text = `"${file.name}" is digitally signed. The signature won't be valid in the new file, so keep the original wherever a signed copy is needed.`;
  return [{ code: "signed", params: { name: file.name }, text }];
}

async function finish(file: File, doc: PDFDocument, suffix: string): Promise<EditResult> {
  const warnings = signedWarning(file, doc);
  const bytes = await doc.save({ useObjectStreams: true, updateFieldAppearances: false });
  return {
    fileName: toFileName(file.name, suffix),
    blob: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    pageCount: doc.getPageCount(),
    warnings: warnings.map((w) => w.text),
    warningDetails: warnings,
  };
}

/** Validate + describe a PDF for the widgets (page count, sizes, rotations). */
export async function inspectEditablePdf(file: File): Promise<EditFileInfo> {
  const doc = await loadPdf(file);
  return {
    pageCount: doc.getPageCount(),
    pages: doc.getPages().map((page, i) => ({
      page: i + 1,
      widthPt: Math.round(page.getWidth()),
      heightPt: Math.round(page.getHeight()),
      rotation: normaliseRotation(page.getRotation().angle),
    })),
    isSigned: isSigned(doc),
  };
}

/**
 * Rotate pages by setting the /Rotate flag only — page content is never
 * re-rendered, so quality and file size are unchanged.
 */
export async function rotatePdfFile(
  file: File,
  deltas: Record<number, number>,
): Promise<EditResult> {
  const changed = Object.entries(deltas).filter(([, d]) => normaliseRotation(d) !== 0);
  if (changed.length === 0) {
    throw new PdfToolError("No page is rotated yet. Tap a page (or Rotate all) first, then download.", "rotate-none");
  }
  const doc = await loadPdf(file);
  const pages = doc.getPages();
  for (const [pageText, delta] of changed) {
    const index = Number(pageText) - 1;
    if (index < 0 || index >= pages.length) continue;
    pages[index].setRotation(degrees(rotatedAngle(pages[index].getRotation().angle, delta)));
  }
  return finish(file, doc, "rotated");
}

/** Stamp page numbers, upright on rotated pages too. */
export async function addPageNumbers(file: File, options: PageNumberOptions): Promise<EditResult> {
  const doc = await loadPdf(file);
  const pageCount = doc.getPageCount();
  const plan = planPageNumbers(pageCount, options);
  if (plan.length === 0) {
    throw new PdfToolError(
      "No pages would get a number with these settings. Check the page range and the skip-first-page option.",
      "number-none",
    );
  }
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontSize = clamp(options.fontSize, 6, 72, 11);
  const marginPt = clamp(options.marginPt, 0, 144, 36);
  const { r, g, b } = hexToRgb(options.colour);
  const pages = doc.getPages();
  for (const item of plan) {
    const page = pages[item.page - 1];
    const textWidth = font.widthOfTextAtSize(item.text, fontSize);
    const placement = stampPlacement({
      pageWidthPt: page.getWidth(),
      pageHeightPt: page.getHeight(),
      rotation: page.getRotation().angle,
      position: options.position,
      textWidthPt: textWidth,
      fontSizePt: fontSize,
      marginPt,
    });
    page.drawText(item.text, {
      x: placement.x,
      y: placement.y,
      size: fontSize,
      font,
      color: rgb(r, g, b),
      rotate: degrees(placement.rotateDeg),
    });
  }
  return finish(file, doc, "numbered");
}

/** Stamp a text watermark, single centred or tiled, on the chosen pages. */
export async function watermarkPdfText(file: File, options: TextWatermarkOptions): Promise<EditResult> {
  const text = assertWatermarkText(options.text);
  const doc = await loadPdf(file);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSize = clamp(options.fontSize, 10, 200, 60);
  const opacity = clamp(options.opacity, 0.02, 1, 0.18);
  const angle = clamp(options.angleDeg, -90, 90, 45);
  const { r, g, b } = hexToRgb(options.colour);
  const textWidth = font.widthOfTextAtSize(text, fontSize);
  const selected = options.pages.length > 0 ? new Set(options.pages) : null;
  let stamped = 0;
  doc.getPages().forEach((page, i) => {
    if (selected && !selected.has(i + 1)) return;
    stamped++;
    const w = page.getWidth();
    const h = page.getHeight();
    const rotation = page.getRotation().angle;
    const viewed = viewedSize(w, h, rotation);
    const centres =
      options.layout === "tile"
        ? tileCentres(viewed.width, viewed.height, textWidth, fontSize)
        : [{ x: viewed.width / 2, y: viewed.height / 2 }];
    for (const centre of centres) {
      const placement = centredStamp({
        pageWidthPt: w,
        pageHeightPt: h,
        rotation,
        centreViewed: centre,
        widthPt: textWidth,
        heightPt: fontSize,
        angleDeg: angle,
      });
      page.drawText(text, {
        x: placement.x,
        y: placement.y,
        size: fontSize,
        font,
        color: rgb(r, g, b),
        opacity,
        rotate: degrees(placement.rotateDeg),
      });
    }
  });
  if (stamped === 0) {
    throw new PdfToolError("No pages are selected for the watermark. Check the page range.", "watermark-none");
  }
  return finish(file, doc, "watermarked");
}

/** Stamp an image (logo) watermark at an anchor, scaled to page width. */
export async function watermarkPdfImage(
  file: File,
  imageFile: File,
  options: ImageWatermarkOptions,
): Promise<EditResult> {
  const kind = assertWatermarkImage(imageFile);
  const doc = await loadPdf(file);
  const imageBytes = new Uint8Array(await imageFile.arrayBuffer());
  let image;
  try {
    image = kind === "png" ? await doc.embedPng(imageBytes) : await doc.embedJpg(imageBytes);
  } catch {
    throw new PdfToolError(
      `"${imageFile.name}" couldn't be read as a ${kind.toUpperCase()} image. It may be damaged or a different format with a renamed extension. Re-save it as PNG or JPG and try again.`,
      "watermark-image-unreadable",
      { name: imageFile.name },
    );
  }
  const opacity = clamp(options.opacity, 0.02, 1, 0.35);
  const scale = clamp(options.scale, 0.05, 1, 0.5);
  const selected = options.pages.length > 0 ? new Set(options.pages) : null;
  let stamped = 0;
  doc.getPages().forEach((page, i) => {
    if (selected && !selected.has(i + 1)) return;
    stamped++;
    const w = page.getWidth();
    const h = page.getHeight();
    const rotation = page.getRotation().angle;
    const viewed = viewedSize(w, h, rotation);
    const imageWidth = viewed.width * scale;
    const imageHeight = imageWidth * (image.height / Math.max(1, image.width));
    const centre = anchorCentre(viewed.width, viewed.height, imageWidth, imageHeight, options.anchor);
    const placement = centredStamp({
      pageWidthPt: w,
      pageHeightPt: h,
      rotation,
      centreViewed: centre,
      widthPt: imageWidth,
      heightPt: imageHeight,
      angleDeg: 0,
    });
    page.drawImage(image, {
      x: placement.x,
      y: placement.y,
      width: imageWidth,
      height: imageHeight,
      opacity,
      rotate: degrees(placement.rotateDeg),
    });
  });
  if (stamped === 0) {
    throw new PdfToolError("No pages are selected for the watermark. Check the page range.", "watermark-none");
  }
  return finish(file, doc, "watermarked");
}
