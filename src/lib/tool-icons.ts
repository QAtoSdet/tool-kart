/**
 * Identity batch (UI/UX audit items 9–10, 22 Dec 2026): one inline-SVG
 * glyph per tool, replacing the duplicated emoji icons (📄 ×3, 🖼️ ×3,
 * 🏦 ×3 …) that rendered differently on every platform and said nothing
 * about which tool was which.
 *
 * Pure data (no React) so the OG-image renderer (Satori) and the PWA icon
 * route can draw the same marks as the site. Every glyph is drawn on a
 * 24×24 grid with a consistent 1.8 stroke, round caps/joins and
 * currentColor — see src/components/ui/ToolIcon.tsx for rendering.
 * No icon-library dependency: 46 small path sets tree-shake to a few KB.
 */

export interface IconDef {
  /** SVG path `d` strings, stroked, fill none. */
  paths?: string[];
  /** [cx, cy, r] circles, stroked. */
  circles?: [number, number, number][];
  /** [x, y, width, height, rx] rounded rects, stroked. */
  rects?: [number, number, number, number, number][];
}

/** Shared document outline reused by the PDF family (differentiated inside). */
const DOC = "M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z";
const DOC_FOLD = "M14 3v5h5";
const IMAGE_FRAME: [number, number, number, number, number] = [3, 5, 18, 14, 2];
const HOUSE = "M4 11 12 4l8 7M6 9.5V20h12V9.5";
const COIN: [number, number, number] = [12, 12, 8.5];

export const TOOL_ICONS: Record<string, IconDef> = {
  // ---- Image -------------------------------------------------------------
  "image-compressor": {
    rects: [IMAGE_FRAME],
    circles: [[8.5, 10, 1.6]],
    paths: ["M3 17l5-4 4 3 3-2 6 4", "M17 3v4M15 5h4"], // picture + squeeze mark
  },
  "compress-image-to-kb": {
    rects: [[4, 4, 16, 16, 2]],
    paths: ["M4 12h16M12 4v16", "M9 9l3 3 3-3M9 15l3-3 3 3"], // frame closing to a target
  },
  "image-format-converter": {
    rects: [[3, 7, 12, 12, 2]],
    paths: ["M9 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2", "M7.5 13.5l2.5-2 2 1.6 2.5-2"],
  },
  "signature-cleaner": {
    paths: [
      "M3 17c3-6 5-9 6.5-9S9 15 11 15s3.5-5 5-5 1 4 5 3",
      "M3 21h18",
      "M18.5 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6Z", // sparkle = cleaned
    ],
  },
  "passport-size-photo": {
    rects: [[3, 5, 18, 14, 2]],
    circles: [[9, 10.5, 2.2]],
    paths: ["M5.5 17c.7-1.8 2-2.7 3.5-2.7s2.8.9 3.5 2.7", "M16 9h3M16 12.5h3"],
  },
  "white-background-photo": {
    paths: [
      "M4 4h4M4 4v4M20 4h-4M20 4v4M4 20h4M4 20v-4M20 20h-4M20 20v-4",
      "M7.5 20c.8-2.6 2.4-4 4.5-4s3.7 1.4 4.5 4",
    ],
    circles: [[12, 10, 3]],
  },
  // ---- Documents / PDF ----------------------------------------------------
  "pdf-tools": {
    paths: [DOC, DOC_FOLD, "M9.5 15.5a2.5 2.5 0 1 1 3.4-3.4L17 8.5l1.5 1.5-3.6 4.1a2.5 2.5 0 0 1-5.4 1.4Z"],
  },
  "merge-pdf": {
    paths: [
      "M8 3h5l4 4v6",
      "M5 8H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-1",
      "M8 21v-6a3 3 0 0 1 3-3h6M14 9l3 3-3 3",
    ],
  },
  "split-pdf": {
    paths: [DOC, DOC_FOLD, "M12 9v12", "M8.5 13.5 12 17l3.5-3.5"],
  },
  "image-to-pdf": {
    rects: [[3, 4, 11, 9, 2]],
    circles: [[6.5, 7.5, 1.2]],
    paths: ["M3 11l3.5-3 3 2.4L12 8.5", "M13 16h5M15.5 13.5 18 16l-2.5 2.5", "M17 20h4v-4"],
  },
  "document-scanner": {
    paths: [
      "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3",
      "M4 12h16",
      "M8 8.5h8M8 15.5h5",
    ],
  },
  "pdf-to-jpg": {
    paths: [DOC, DOC_FOLD, "M9 17l2.5-2.5L14 17l1.5-1.5L18 18", "M15.5 12.5h.01"],
    circles: [[15.5, 12.5, 1.3]],
  },
  "compress-pdf": {
    paths: [DOC, DOC_FOLD, "M9 11l3 3 3-3M9 18l3-3 3 3"],
  },
  "rotate-pdf": {
    paths: [
      "M8 6h6l4 4v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z",
      "M14 6v4h4",
      "M4.5 12a7.5 7.5 0 0 1 2-5M4 4v3.5h3.5",
    ],
  },
  "add-page-numbers": {
    paths: [DOC, DOC_FOLD, "M10 12v6M8 14l2-2 2 2", "M15.5 12.5h.01M15.5 16h.01"],
  },
  "watermark-pdf": {
    paths: [
      DOC,
      DOC_FOLD,
      "M12 11.5c1.8 2.1 2.7 3.5 2.7 4.8a2.7 2.7 0 1 1-5.4 0c0-1.3.9-2.7 2.7-4.8Z",
    ],
  },
  "crop-pdf": {
    paths: [
      "M6 2v14a2 2 0 0 0 2 2h14",
      "M2 6h14a2 2 0 0 1 2 2v14",
      "M9.5 12.5h5M9.5 16h3",
    ],
  },
  "protect-pdf": {
    paths: [DOC, DOC_FOLD],
    rects: [[9, 13, 7, 6, 1.5]],
    circles: [[12.5, 16, 1.1]],
  },
  // ---- Generators ---------------------------------------------------------
  "qr-code-generator": {
    rects: [
      [3, 3, 7, 7, 1],
      [14, 3, 7, 7, 1],
      [3, 14, 7, 7, 1],
    ],
    paths: ["M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z", "M6.5 6.5h.01M17.5 6.5h.01M6.5 17.5h.01"],
  },
  "password-generator": {
    circles: [[8, 15, 4.5]],
    paths: ["M11.2 11.8 20 3M16.5 6.5l3 3M13.5 9.5l2.5 2.5"],
  },
  // ---- Calculators / converters ------------------------------------------
  "age-calculator": {
    rects: [[3, 5, 18, 16, 2]],
    paths: ["M3 10h18M8 3v4M16 3v4", "M12 13.5l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3Z"],
  },
  "percentage-calculator": {
    paths: ["M19 5 5 19"],
    circles: [
      [7, 7, 2.6],
      [17, 17, 2.6],
    ],
  },
  "cgpa-to-percentage": {
    paths: [
      "M12 4 2.5 8.5 12 13l9.5-4.5Z",
      "M6.5 10.8V16c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-5.2",
      "M21.5 8.5V15",
    ],
  },
    "attendance-calculator": {
    rects: [[3, 5, 18, 16, 2]],
    paths: ["M3 10h18M8 3v4M16 3v4", "m9 16 2 2 4-4"],
  },
  "word-counter": {
    paths: ["M4 6h16M4 12h10M4 18h13", "M17.5 15.5h.01M20.5 15.5h.01M17.5 18.5h.01M20.5 18.5h.01"],
  },
  "unit-converter": {
    paths: ["M4 7h13M14 4l3 3-3 3", "M20 17H7M10 14l-3 3 3 3"],
  },
  "number-to-words": {
    // digits (top) becoming written lines (bottom)
    paths: ["M4 5h3l-3 5h3", "M10 5v5M8.5 6.5 10 5l1.5 1.5", "M14 5h6M14 10h4", "M4 16h16M4 20h11"],
  },
  // ---- Finance ------------------------------------------------------------
  "emi-calculator": {
    rects: [[5, 3, 14, 18, 2]],
    paths: ["M8.5 7h7", "M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 19h7"],
  },
  "gst-calculator": {
    paths: [
      "M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21Z",
      "M15.5 8.5 8.5 15.5",
    ],
    circles: [
      [9.2, 9.2, 1.4],
      [14.8, 14.8, 1.4],
    ],
  },
  "gst-invoice-generator": {
    paths: [DOC, DOC_FOLD, "M9 12h6M9 15.5h6", "M9 19l1.8 1.8L14.5 17"],
  },
  "sip-calculator": {
    paths: ["M4 20V10M4 20h16", "M7 16l4-5 3 3 5-7", "M15.5 7H19v3.5"],
  },
  "income-tax-calculator": {
    paths: [DOC, DOC_FOLD, "M15 11.5 9.5 17"],
    circles: [
      [10.2, 12.2, 1.3],
      [14.3, 16.3, 1.3],
    ],
  },
  "salary-calculator": {
    rects: [[3, 8, 18, 12, 2]],
    paths: ["M9 8V6a3 3 0 0 1 6 0v2", "M3 13h18", "M12 12v2.5"],
  },
  "hra-calculator": {
    paths: [HOUSE, "M15.5 20.5 9 14"],
    circles: [
      [10, 15, 1.2],
      [14.5, 19.5, 1.2],
    ],
  },
  "rent-receipt-generator": {
    paths: [HOUSE, "M9.5 20v-4h5v4", "M9 12.5h6"],
  },
  "interest-calculator": {
    circles: [COIN],
    paths: ["M15 9 9 15"],
  },
  "ppf-calculator": {
    paths: [
      "M4 9.5 12 4l8 5.5",
      "M5 9.5V20M9.7 9.5V20M14.3 9.5V20M19 9.5V20",
      "M3 20h18M3 9.5h18",
    ],
  },
  "sukanya-samriddhi-calculator": {
    paths: [
      "M12 21v-8",
      "M12 13c0-3.5-2.8-5.5-7-5.5 0 4.2 2 7 7 5.5Z",
      "M12 11c0-3 2.2-4.8 6-4.8 0 3.6-1.7 6-6 4.8Z",
    ],
  },
  "nps-calculator": {
    paths: [
      "M5 18a7 7 0 0 1 14 0",
      "M12 5V3M5.6 8.6 4.2 7.2M18.4 8.6l1.4-1.4",
      "M3 21h18M7 21h10",
    ],
  },
  "gratuity-calculator": {
    rects: [[4, 10, 16, 4, 1]],
    paths: ["M6 14v7h12v-7M12 10v11", "M12 10a2.5 2.5 0 1 1 2.5-2.5c0 1.7-2.5 2.5-2.5 2.5ZM12 10a2.5 2.5 0 1 0-2.5-2.5c0 1.7 2.5 2.5 2.5 2.5Z"],
  },
  "epf-calculator": {
    paths: [
      "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z",
      "M9.5 12.5 11.5 14.5 15 10.5",
    ],
  },
  "loan-eligibility-calculator": {
    circles: [[12, 12, 8.5]],
    paths: ["M8.5 12.5l2.5 2.5 4.5-5.5"],
  },
  // ---- Developer ----------------------------------------------------------
  "json-formatter": {
    paths: [
      "M9 4c-2 0-3 1-3 3v3c0 1-.5 2-2 2 1.5 0 2 1 2 2v3c0 2 1 3 3 3",
      "M15 4c2 0 3 1 3 3v3c0 1 .5 2 2 2-1.5 0-2 1-2 2v3c0 2-1 3-3 3",
    ],
  },
  "base64-encode-decode": {
    rects: [
      [3, 4, 8, 8, 1.5],
      [13, 12, 8, 8, 1.5],
    ],
    paths: ["M7 8h.01M17 16h.01M13 6l4 4M17 6l-4 4"],
  },
  "url-encode-decode": {
    paths: [
      "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-5.7-5.7L12 6.6",
      "M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 5.7 5.7L12 17.4",
    ],
  },
  // ---- Health -------------------------------------------------------------
  "bmi-calculator": {
    paths: ["M12 4v13M6 21h12", "M12 6 5 8m7-2 7 2", "M5 8l-2.5 5a3.5 3.5 0 0 0 5 0L5 8ZM19 8l-2.5 5a3.5 3.5 0 0 0 5 0L19 8Z"],
    circles: [[12, 4, 1.4]],
  },
  "bmr-calculator": {
    paths: [
      "M12 3c.8 3.2-1 4.8-2.4 6.4C8.2 11 7 12.6 7 15a5 5 0 0 0 10 0c0-1.8-.8-3.2-1.8-4.6-.5 1-1.2 1.7-2.2 2.1.4-3-.2-6.4-1-9.5Z",
    ],
  },
};

TOOL_ICONS["interest-calculator"].circles = [
  COIN,
  [9.8, 9.8, 1.3],
  [14.2, 14.2, 1.3],
];

/** One glyph per category (homepage category cards, grouped summaries). */
export const CATEGORY_ICONS: Record<string, IconDef> = {
  Image: {
    rects: [IMAGE_FRAME],
    circles: [[8.5, 10, 1.6]],
    paths: ["M3 17l5-4 4 3 3-2 6 4"],
  },
  Finance: {
    circles: [[9, 9, 6]],
    paths: ["M9 5.5v7M6.8 7.5h4.4M6.8 10h4.4", "M13.5 15.5 20 9M16 9h4v4"],
  },
  Calculators: TOOL_ICONS["emi-calculator"],
  Converters: TOOL_ICONS["unit-converter"],
  Generators: {
    paths: [
      "M6 21 15.5 11.5",
      "M17 3l.9 2.6L20.5 6.5l-2.6.9L17 10l-.9-2.6L13.5 6.5l2.6-.9Z",
      "M20 13l.5 1.5L22 15l-1.5.5L20 17l-.5-1.5L18 15l1.5-.5Z",
      "M4 14l.5 1.5L6 16l-1.5.5L4 18l-.5-1.5L2 16l1.5-.5Z",
    ],
  },
  Documents: {
    paths: [DOC, DOC_FOLD, "M9 13h6M9 16.5h4"],
  },
  Developer: {
    paths: ["M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"],
  },
  Health: {
    paths: [
      "M12 20.5C6 16.5 3.5 13.3 3.5 9.8A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8.5 3.8c0 3.5-2.5 6.7-8.5 10.7Z",
      "M6 12h3l1.5-3 2.5 5L14.5 12H18",
    ],
  },
};

/** Homepage intent-path glyphs + search-result kind glyphs. */
export const INTENT_ICONS: Record<string, IconDef> = {
  exam: TOOL_ICONS["passport-size-photo"],
  money: {
    rects: [[3, 7, 18, 13, 2.5]],
    paths: ["M3 10.5h18", "M16.5 15h.01"],
    circles: [[16.5, 15, 1.4]],
  },
  pdf: CATEGORY_ICONS.Documents,
  lock: {
    rects: [[5, 11, 14, 9, 2]],
    paths: ["M8 11V8a4 4 0 0 1 8 0v3", "M12 15v2"],
  },
  menu: { paths: ["M4 7h16M4 12h16M4 17h16"] },
  close: { paths: ["M6 6l12 12M18 6L6 18"] },
  search: {
    circles: [[11, 11, 6.5]],
    paths: ["M16 16l4.5 4.5"],
  },
  chevron: { paths: ["M6 9.5l6 6 6-6"] },
  star: {
    paths: ["M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"],
  },
  guide: {
    paths: [
      "M5 4a1 1 0 0 1 1-1h13v16H6a1 1 0 0 0-1 1Z",
      "M5 19a1 1 0 0 1 1-1h13",
      "M9 7h6M9 10.5h4",
    ],
  },
};

/** Brand colour (identity batch): deep teal, see globals.css @theme. */
export const BRAND = {
  /** Primary — white text on it is 5.47:1; it on white is 5.47:1. */
  primary: "#0f766e",
  /** Hover / pressed. */
  strong: "#115e59",
  /** Dark-mode text accent on slate-900: 9.59:1. */
  bright: "#2dd4bf",
  /** Warm latch accent in the logo mark only (never small text). */
  accent: "#f59e0b",
} as const;
