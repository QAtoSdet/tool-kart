/**
 * PDF assembly for the document scanner. Imported lazily by the component
 * (dynamic import) so pdf-lib (~170 kB) stays out of first-load JS, the
 * same pattern as PdfTools -> pdf-tools.
 */
import { PDFDocument, degrees } from "pdf-lib";
import { layoutImageOnPage, type ImagePageSize } from "./pdf-tools";
import type { ScanPageSize } from "./document-scanner";

export interface ScanPdfPage {
  jpegBytes: Uint8Array;
  width: number;
  height: number;
}

/**
 * Build a multi-page PDF, one scanned page per PDF page, in order.
 * A4/Letter pages centre the scan with the chosen margin; "original"
 * makes each PDF page exactly the scan's ratio (fit, no margin).
 */
export async function buildScanPdf(
  pages: ScanPdfPage[],
  pageSize: ScanPageSize,
  marginMm: number,
): Promise<Uint8Array> {
  if (pages.length === 0) throw new Error("Add at least one page first.");
  const doc = await PDFDocument.create();
  const layoutSize: ImagePageSize = pageSize === "original" ? "fit" : pageSize;
  for (const page of pages) {
    const embedded = await doc.embedJpg(page.jpegBytes);
    const layout = layoutImageOnPage(page.width, page.height, {
      pageSize: layoutSize,
      orientation: "auto",
      marginMm: pageSize === "original" ? 0 : marginMm,
    });
    const pdfPage = doc.addPage([layout.pageWidth, layout.pageHeight]);
    pdfPage.drawImage(embedded, {
      x: layout.x,
      y: layout.y,
      width: layout.width,
      height: layout.height,
      rotate: degrees(layout.rotate),
    });
  }
  return doc.save();
}
