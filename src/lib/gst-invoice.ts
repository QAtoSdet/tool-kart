/**
 * GST invoice math + validation — pure and unit-tested.
 *
 * Rules encoded here (checked 21 Dec 2026 against official sources):
 *  - Tax invoice particulars: Rule 46, CGST Rules 2017 (CBIC tax information
 *    portal). Invoice serial: max 16 characters, letters/numerals/"-"/"/",
 *    unique for the financial year — Rule 46(b).
 *  - Rates since the 2025 rate rationalisation (56th GST Council, effective
 *    22 Sep 2025; PIB release 4 Sep 2025): 0/5/18% plus 40% de-merit rate and
 *    the special 3% on gold/precious metals. The old 12/28% slabs were
 *    abolished, except specified tobacco goods which kept 28% + compensation
 *    cess until a later notified date — so 12/28 stay available here, clearly
 *    labelled legacy, and a custom rate covers anything else notified.
 *  - Intra-state supply (seller state = place of supply): CGST + SGST, or
 *    CGST + UTGST where the place of supply is a Union Territory without a
 *    legislature. Inter-state: IGST. This follows the place-of-supply
 *    honesty from the GST calculator: the tool compares the two states the
 *    user picks; it cannot decide the legal place of supply for them.
 *  - Composition dealers issue a bill of supply and must not collect tax
 *    from the recipient (s.10 CGST Act) — the "bill-of-supply" document type
 *    therefore charges no GST.
 *  - E-invoicing (Rule 48(4)) applies above ₹5 crore aggregate turnover in
 *    any FY from 2017-18 (Notification 10/2023-Central Tax, from 1 Aug 2023).
 *    This generator does not report to an IRP and cannot create an IRN; it
 *    only prints an IRN the user already obtained elsewhere.
 *
 * Money is rounded to paise per line so printed lines reconcile:
 * taxable + CGST + SGST/UTGST + IGST + cess = line total.
 */
import { amountInWords } from "./gst";

export interface GstState {
  code: string;
  name: string;
  /** UT without a legislature: the state half is UTGST, not SGST. */
  utgst?: boolean;
}

/** GST state codes (first two digits of a GSTIN). */
export const GST_STATES: GstState[] = [
  { code: "01", name: "Jammu & Kashmir" },
  { code: "02", name: "Himachal Pradesh" },
  { code: "03", name: "Punjab" },
  { code: "04", name: "Chandigarh", utgst: true },
  { code: "05", name: "Uttarakhand" },
  { code: "06", name: "Haryana" },
  { code: "07", name: "Delhi" },
  { code: "08", name: "Rajasthan" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "10", name: "Bihar" },
  { code: "11", name: "Sikkim" },
  { code: "12", name: "Arunachal Pradesh" },
  { code: "13", name: "Nagaland" },
  { code: "14", name: "Manipur" },
  { code: "15", name: "Mizoram" },
  { code: "16", name: "Tripura" },
  { code: "17", name: "Meghalaya" },
  { code: "18", name: "Assam" },
  { code: "19", name: "West Bengal" },
  { code: "20", name: "Jharkhand" },
  { code: "21", name: "Odisha" },
  { code: "22", name: "Chhattisgarh" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "24", name: "Gujarat" },
  { code: "25", name: "Daman & Diu (old code)", utgst: true },
  { code: "26", name: "Dadra & Nagar Haveli and Daman & Diu", utgst: true },
  { code: "27", name: "Maharashtra" },
  { code: "28", name: "Andhra Pradesh (old code)" },
  { code: "29", name: "Karnataka" },
  { code: "30", name: "Goa" },
  { code: "31", name: "Lakshadweep", utgst: true },
  { code: "32", name: "Kerala" },
  { code: "33", name: "Tamil Nadu" },
  { code: "34", name: "Puducherry" },
  { code: "35", name: "Andaman & Nicobar Islands", utgst: true },
  { code: "36", name: "Telangana" },
  { code: "37", name: "Andhra Pradesh" },
  { code: "38", name: "Ladakh", utgst: true },
  { code: "97", name: "Other Territory", utgst: true },
  { code: "99", name: "Centre Jurisdiction" },
];

export function stateByCode(code: string): GstState | undefined {
  return GST_STATES.find((s) => s.code === code);
}

export type GstinError = "length" | "format" | "state" | "checksum";

export interface GstinResult {
  /** Normalised (trimmed, upper-case) value checked. */
  value: string;
  valid: boolean;
  errors: GstinError[];
  /** State code (first 2 digits) when the shape allows reading it. */
  stateCode: string;
  stateName: string;
  /** PAN embedded in positions 3–12, when readable. */
  pan: string;
}

const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** GSTIN check digit (mod-36, alternating factor 2/1 from the right). */
export function gstinCheckDigit(first14: string): string {
  let factor = 2;
  let total = 0;
  for (let i = first14.length - 1; i >= 0; i--) {
    const code = GSTIN_CHARS.indexOf(first14[i]);
    if (code < 0) return "";
    let add = factor * code;
    factor = factor === 2 ? 1 : 2;
    add = Math.floor(add / 36) + (add % 36);
    total += add;
  }
  return GSTIN_CHARS[(36 - (total % 36)) % 36];
}

/**
 * Format + checksum validation only. A passing GSTIN is well-formed; it does
 * NOT prove the registration exists or is active — verify on gst.gov.in
 * (Search Taxpayer) before relying on it for input tax credit.
 */
export function validateGstin(raw: string): GstinResult {
  const value = raw.trim().toUpperCase().replace(/[\s-]/g, "");
  const errors: GstinError[] = [];
  if (value.length !== 15) errors.push("length");
  const shape = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value);
  if (value.length === 15 && !shape) errors.push("format");
  const stateCode = /^\d{2}/.test(value) ? value.slice(0, 2) : "";
  const state = stateCode ? stateByCode(stateCode) : undefined;
  if (stateCode && !state) errors.push("state");
  if (shape && gstinCheckDigit(value.slice(0, 14)) !== value[14]) errors.push("checksum");
  return {
    value,
    valid: errors.length === 0,
    errors,
    stateCode,
    stateName: state?.name ?? "",
    pan: shape ? value.slice(2, 12) : "",
  };
}

/** Rule 46(b): consecutive serial, ≤16 chars, letters/numerals/"-"/"/" only. */
export function validateInvoiceNumber(raw: string): { valid: boolean; error?: "empty" | "tooLong" | "chars" } {
  const value = raw.trim();
  if (!value) return { valid: false, error: "empty" };
  if (value.length > 16) return { valid: false, error: "tooLong" };
  if (!/^[A-Za-z0-9/-]+$/.test(value)) return { valid: false, error: "chars" };
  return { valid: true };
}

export type SupplyKind = "intra" | "inter";

export interface SupplyDetermination {
  kind: SupplyKind;
  /** "SGST" or "UTGST" for the state half of an intra-state supply. */
  stateTaxLabel: "SGST" | "UTGST";
  sellerState: string;
  placeOfSupply: string;
}

/**
 * CGST+SGST/UTGST when seller state equals place of supply, IGST otherwise.
 * The user supplies both states; the legal place-of-supply determination
 * (IGST Act ss.10–13) stays with them — the UI says so.
 */
export function determineSupply(sellerStateCode: string, placeOfSupplyCode: string): SupplyDetermination {
  const pos = stateByCode(placeOfSupplyCode);
  return {
    kind: sellerStateCode && sellerStateCode === placeOfSupplyCode ? "intra" : "inter",
    stateTaxLabel: pos?.utgst ? "UTGST" : "SGST",
    sellerState: stateByCode(sellerStateCode)?.name ?? "",
    placeOfSupply: pos?.name ?? "",
  };
}

export type DocumentType = "tax-invoice" | "bill-of-supply" | "proforma";

export interface InvoiceLineInput {
  description: string;
  hsn: string;
  qty: number;
  unit: string;
  /** Price per unit in rupees. */
  rate: number;
  /** Discount percent on qty × rate (0–100). */
  discountPercent: number;
  /** GST rate percent for this line. */
  taxRate: number;
  /** Compensation cess percent for this line (0 unless notified goods). */
  cessRate: number;
  /** True when `rate` already includes GST + cess. */
  taxInclusive: boolean;
}

export interface InvoiceLineResult extends InvoiceLineInput {
  gross: number;
  discount: number;
  taxable: number;
  cgst: number;
  /** SGST or UTGST amount (label from the supply determination). */
  sgst: number;
  igst: number;
  cess: number;
  total: number;
}

export interface InvoiceTotals {
  lines: InvoiceLineResult[];
  gross: number;
  discount: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
  /** Other charges (e.g. freight) taxable value + its tax, if any. */
  otherChargesTaxable: number;
  otherChargesTax: number;
  /** Before round-off. */
  grandTotal: number;
  roundOff: number;
  /** Amount payable (grandTotal + roundOff). */
  payable: number;
  advancePaid: number;
  balanceDue: number;
  amountInWords: string;
  /** Per-rate tax summary rows for the invoice footer table. */
  taxSummary: { rate: number; taxable: number; cgst: number; sgst: number; igst: number; cess: number }[];
}

const roundPaise = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

function splitTax(tax: number, kind: SupplyKind): { cgst: number; sgst: number; igst: number } {
  if (kind === "inter") return { cgst: 0, sgst: 0, igst: tax };
  const cgst = roundPaise(tax / 2);
  return { cgst, sgst: roundPaise(tax - cgst), igst: 0 };
}

export function calculateLine(
  input: InvoiceLineInput,
  kind: SupplyKind,
  chargeTax: boolean,
): InvoiceLineResult {
  const qty = clean(input.qty);
  const rate = clean(input.rate);
  const discountPercent = Math.min(100, clean(input.discountPercent));
  const taxRate = chargeTax ? clean(input.taxRate) : 0;
  const cessRate = chargeTax ? clean(input.cessRate) : 0;
  const gross = roundPaise(qty * rate);
  const discount = roundPaise((gross * discountPercent) / 100);
  const net = roundPaise(gross - discount);

  let taxable: number;
  let tax: number;
  let cess: number;
  let total: number;
  if (input.taxInclusive && taxRate + cessRate > 0) {
    total = net;
    taxable = roundPaise(total / (1 + (taxRate + cessRate) / 100));
    tax = roundPaise((taxable * taxRate) / 100);
    cess = roundPaise(total - taxable - tax);
    if (cessRate === 0) {
      // Keep the paisa in tax, not cess, when no cess applies.
      tax = roundPaise(total - taxable);
      cess = 0;
    }
  } else {
    taxable = net;
    tax = roundPaise((taxable * taxRate) / 100);
    cess = roundPaise((taxable * cessRate) / 100);
    total = roundPaise(taxable + tax + cess);
  }
  const { cgst, sgst, igst } = splitTax(tax, kind);
  return { ...input, gross, discount, taxable, cgst, sgst, igst, cess, total };
}

export interface InvoiceCalcOptions {
  documentType: DocumentType;
  sellerStateCode: string;
  placeOfSupplyCode: string;
  roundToRupee: boolean;
  /** Extra taxable charges (freight/packing), exclusive of GST. */
  otherCharges: number;
  otherChargesTaxRate: number;
  advancePaid: number;
}

export function calculateInvoice(
  lines: InvoiceLineInput[],
  options: InvoiceCalcOptions,
): InvoiceTotals & { supply: SupplyDetermination } {
  const supply = determineSupply(options.sellerStateCode, options.placeOfSupplyCode);
  const chargeTax = options.documentType !== "bill-of-supply";
  const results = lines.map((l) => calculateLine(l, supply.kind, chargeTax));

  const sum = (pick: (l: InvoiceLineResult) => number) =>
    roundPaise(results.reduce((acc, l) => acc + pick(l), 0));

  const otherChargesTaxable = roundPaise(clean(options.otherCharges));
  const otherTaxRate = chargeTax ? clean(options.otherChargesTaxRate) : 0;
  const otherTax = roundPaise((otherChargesTaxable * otherTaxRate) / 100);
  const otherSplit = splitTax(otherTax, supply.kind);

  const cgst = roundPaise(sum((l) => l.cgst) + otherSplit.cgst);
  const sgst = roundPaise(sum((l) => l.sgst) + otherSplit.sgst);
  const igst = roundPaise(sum((l) => l.igst) + otherSplit.igst);
  const cess = sum((l) => l.cess);
  const taxable = roundPaise(sum((l) => l.taxable) + otherChargesTaxable);
  const grandTotal = roundPaise(sum((l) => l.total) + otherChargesTaxable + otherTax);
  const payable = options.roundToRupee ? Math.round(grandTotal) : grandTotal;
  const roundOff = roundPaise(payable - grandTotal);
  const advancePaid = roundPaise(Math.min(clean(options.advancePaid), payable));

  const byRate = new Map<number, InvoiceTotals["taxSummary"][number]>();
  const addSummary = (rate: number, t: number, c: number, s: number, i: number, ce: number) => {
    const row = byRate.get(rate) ?? { rate, taxable: 0, cgst: 0, sgst: 0, igst: 0, cess: 0 };
    row.taxable = roundPaise(row.taxable + t);
    row.cgst = roundPaise(row.cgst + c);
    row.sgst = roundPaise(row.sgst + s);
    row.igst = roundPaise(row.igst + i);
    row.cess = roundPaise(row.cess + ce);
    byRate.set(rate, row);
  };
  for (const l of results) {
    addSummary(chargeTax ? clean(l.taxRate) : 0, l.taxable, l.cgst, l.sgst, l.igst, l.cess);
  }
  if (otherChargesTaxable > 0) {
    addSummary(otherTaxRate, otherChargesTaxable, otherSplit.cgst, otherSplit.sgst, otherSplit.igst, 0);
  }

  return {
    supply,
    lines: results,
    gross: sum((l) => l.gross),
    discount: sum((l) => l.discount),
    taxable,
    cgst,
    sgst,
    igst,
    cess,
    otherChargesTaxable,
    otherChargesTax: otherTax,
    grandTotal,
    roundOff,
    payable,
    advancePaid,
    balanceDue: roundPaise(payable - advancePaid),
    amountInWords: amountInWords(payable),
    taxSummary: [...byRate.values()].sort((a, b) => a.rate - b.rate),
  };
}

/** Current slabs (from 22 Sep 2025) + legacy slabs kept for old/tobacco bills. */
export const INVOICE_TAX_RATES = [0, 3, 5, 18, 40] as const;
export const LEGACY_TAX_RATES = [12, 28] as const;

/** Common units of quantity (UQC-style short codes). */
export const INVOICE_UNITS = [
  "NOS", "PCS", "KGS", "GMS", "LTR", "MLT", "MTR", "SQM", "HRS", "DAY", "MON", "SET", "BOX", "OTH",
] as const;
