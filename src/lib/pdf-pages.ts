/** Pure page-selection helpers shared by the UI (no pdf-lib, safe for first load). */

/** Errors with messages written for users. Anything else is an unexpected bug. */
export class PdfToolError extends Error {
  /** Stable code + params so the Hindi UI can render the same error in Hindi. */
  code?: string;
  params: Record<string, string | number>;
  constructor(message: string, code?: string, params: Record<string, string | number> = {}) {
    super(message);
    this.name = "PdfToolError";
    this.code = code;
    this.params = params;
  }
}

/**
 * Parse "1-3, 5, 8-10" (or "all") into sorted, unique 1-based page numbers, validated against the
 * document's page count *before* expanding ranges — so a typo like "1-1000000000" fails instantly
 * instead of freezing the tab.
 */
export function parsePageRanges(input: string, totalPages: number): number[] {
  const raw = input.trim().toLowerCase();
  if (!raw) throw new PdfToolError("Enter the pages you want, such as 1-3, 5 — or type all.", "pages-empty");
  if (raw === "all") return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = new Set<number>();
  for (const segment of raw.split(",")) {
    const part = segment.trim();
    if (!part) continue;
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) {
      throw new PdfToolError(`"${part}" isn't a page or range. Use whole numbers like 1-3, 5 or 8-10.`, "page-invalid", { part });
    }
    const a = Number(match[1]);
    const b = match[2] === undefined ? a : Number(match[2]);
    if (a < 1 || b < 1) throw new PdfToolError("Page numbers start at 1.", "page-start");
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    if (hi > totalPages) {
      throw new PdfToolError(
        `This PDF has ${totalPages} page${totalPages === 1 ? "" : "s"}, so page ${hi} doesn't exist.`,
        "page-missing",
        { totalPages, page: hi },
      );
    }
    for (let p = lo; p <= hi; p++) pages.add(p);
  }
  if (pages.size === 0) throw new PdfToolError("Enter the pages you want, such as 1-3, 5 — or type all.", "pages-empty");
  return [...pages].sort((x, y) => x - y);
}


/** "1-3, 5" text for a set of selected pages (keeps the typed box and chips in sync). */
export function formatPageSelection(pages: number[]): string {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(j > i ? `${sorted[i]}-${sorted[j]}` : `${sorted[i]}`);
    i = j + 1;
  }
  return parts.join(", ");
}

