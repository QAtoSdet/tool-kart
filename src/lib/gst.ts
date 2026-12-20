/**
 * GST (Goods & Services Tax) math — pure and unit-tested.
 *
 * Supports both directions:
 *  - "add": amount is the base (exclusive) price; add GST on top.
 *  - "remove": amount is the gross (inclusive) price; extract the base + GST.
 *
 * And both supply types:
 *  - "intra" (within one state): GST splits into CGST + SGST, half each.
 *  - "inter" (to another state): the whole GST is IGST.
 *
 * Money is rounded to paise so the printed lines always reconcile:
 * base + GST = total, and CGST + SGST = GST (SGST takes the odd paisa).
 */

export type GstMode = "add" | "remove";
export type GstSupplyType = "intra" | "inter";

export interface GstInput {
  amount: number;
  ratePercent: number;
  mode: GstMode;
  /** Defaults to "intra" (CGST + SGST). */
  supplyType?: GstSupplyType;
}

export interface GstResult {
  base: number;
  gst: number;
  total: number;
  /** Half of GST on an intra-state supply; 0 inter-state. */
  cgst: number;
  /** Half of GST on an intra-state supply (takes the odd paisa); 0 inter-state. */
  sgst: number;
  /** Whole GST on an inter-state supply; 0 intra-state. */
  igst: number;
}

const roundPaise = (n: number) => Math.round(n * 100) / 100;

export function calculateGst({ amount, ratePercent, mode, supplyType = "intra" }: GstInput): GstResult {
  if (!(amount > 0) || !(ratePercent >= 0)) {
    return { base: 0, gst: 0, total: 0, cgst: 0, sgst: 0, igst: 0 };
  }

  let base: number;
  let gst: number;
  let total: number;

  if (mode === "add") {
    base = roundPaise(amount);
    gst = roundPaise((base * ratePercent) / 100);
    total = roundPaise(base + gst);
  } else {
    // amount is inclusive of GST; back out the base.
    total = roundPaise(amount);
    base = roundPaise(total / (1 + ratePercent / 100));
    gst = roundPaise(total - base);
  }

  if (supplyType === "inter") {
    return { base, gst, total, cgst: 0, sgst: 0, igst: gst };
  }
  const cgst = roundPaise(gst / 2);
  const sgst = roundPaise(gst - cgst);
  return { base, gst, total, cgst, sgst, igst: 0 };
}

/**
 * Current rates since GST 2.0 (56th GST Council, effective 22 September 2025): slabs of 0%, 5%,
 * 18% and 40%, plus the special 3% rate on gold and other precious metals. Source: PIB releases
 * of September 2025.
 */
export const GST_RATES = [0, 3, 5, 18, 40];

/** Slabs abolished on 22 September 2025, kept only for checking older bills. */
export const OLD_GST_RATES = [12, 28];

/** Date the current slabs took effect (ISO). */
export const GST_RATES_FROM = "2025-09-22";

const ONES = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

/** Words for 0–99. */
function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  const rest = n % 10;
  return TENS[Math.floor(n / 10)] + (rest ? `-${ONES[rest]}` : "");
}

/** Indian-system words for a whole number: thousand, lakh, crore (recursing above crore). */
function indianWords(n: number): string {
  if (n === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(n / 10_000_000);
  if (crore > 0) parts.push(`${indianWords(crore)} Crore`);
  const lakh = Math.floor((n % 10_000_000) / 100_000);
  if (lakh > 0) parts.push(`${twoDigits(lakh)} Lakh`);
  const thousand = Math.floor((n % 100_000) / 1_000);
  if (thousand > 0) parts.push(`${twoDigits(thousand)} Thousand`);
  const hundred = Math.floor((n % 1_000) / 100);
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  const rest = n % 100;
  if (rest > 0) parts.push(twoDigits(rest));
  return parts.join(" ");
}

/**
 * Amount in words for an invoice, Indian numbering (lakh/crore), e.g.
 * 123456.78 → "One Lakh Twenty-Three Thousand Four Hundred Fifty-Six Rupees
 * and Seventy-Eight Paise Only". Negative or non-finite input returns "".
 */
export function amountInWords(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "";
  const totalPaise = Math.round(amount * 100);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;
  const rupeeWords = `${indianWords(rupees)} ${rupees === 1 ? "Rupee" : "Rupees"}`;
  if (paise === 0) return `${rupeeWords} Only`;
  return `${rupeeWords} and ${twoDigits(paise)} Paise Only`;
}
