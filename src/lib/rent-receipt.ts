/**
 * Rent receipt generator for HRA claims (22 Dec 2026).
 *
 * Rules encoded here, verified against official sources at build time:
 * - Landlord PAN: employee must report the landlord's PAN to the employer
 *   when aggregate rent paid in the year exceeds ₹1,00,000 (CBDT Circular
 *   No. 8/2013 dated 10 Oct 2013; if the landlord has no PAN, a declaration
 *   from the landlord with name and address is furnished instead).
 * - Revenue stamp: Indian Stamp Act, 1899, Schedule I Article 53 — a
 *   receipt for money exceeding ₹5,000 carries ₹1 stamp duty, normally a
 *   ₹1 adhesive revenue stamp signed across by the receiver (landlord).
 *   The Act draws no cash/bank-transfer distinction; employers commonly
 *   insist on the stamp for cash receipts, so the box is shown above
 *   ₹5,000 and the copy says so honestly.
 * - Tenant TDS: rent exceeding ₹50,000 for a month or part of a month —
 *   individual/HUF tenants deduct 2% (section 194-IB of the 1961 Act,
 *   rate reduced from 5% by Finance (No. 2) Act 2024 from 1 Oct 2024;
 *   corresponding provision under the Income-tax Act, 2025 from
 *   1 Apr 2026, thresholds/rates retained per Income Tax Department).
 * - HRA exemption is old-regime only (least-of-three; see HRA calculator).
 *
 * Form numbers for the employee declaration under the Income-tax Act,
 * 2025 were not verified on incometax.gov.in at build time, so no form
 * number is stated anywhere in the copy.
 *
 * Privacy: PAN/address are sensitive. No share-state, no URL parameters,
 * drafts only in localStorage (component), GA events slug-only.
 */
import { amountInWords } from "./gst";

export { amountInWords };

export type PaymentMode = "bank-transfer" | "upi" | "cheque" | "cash";

export const PAYMENT_MODES: PaymentMode[] = ["bank-transfer", "upi", "cheque", "cash"];

/** Aggregate yearly rent above which landlord PAN must be reported (₹). */
export const PAN_THRESHOLD_YEARLY = 100_000;
/** Receipt amount above which ₹1 revenue stamp duty applies (₹). */
export const STAMP_THRESHOLD = 5_000;
/** Monthly rent above which tenant TDS applies (₹). */
export const TDS_THRESHOLD_MONTHLY = 50_000;
/** Tenant TDS rate on rent above the monthly threshold (%). */
export const TDS_RATE_PERCENT = 2;

export interface RentReceiptInput {
  tenantName: string;
  landlordName: string;
  /** Optional; format-validated only, never leaves the device. */
  landlordPan: string;
  propertyAddress: string;
  landlordAddress: string;
  monthlyRent: number;
  paymentMode: PaymentMode;
  /** "YYYY-MM" of the first receipt month. */
  startMonth: string;
  /** 1–12 receipts. */
  months: number;
  /** Optional mid-period rent change: from this "YYYY-MM", rent becomes changedRent. */
  changeMonth: string;
  changedRent: number;
  /** First receipt number; subsequent receipts increment. */
  startNumber: number;
}

export interface Receipt {
  number: number;
  /** "YYYY-MM" */
  month: string;
  monthLabel: string;
  /** ISO date, month-end by default. */
  date: string;
  amount: number;
  amountWordsEn: string;
  amountWordsHi: string;
  needsStamp: boolean;
}

export interface RentWarnings {
  annualTotal: number;
  /** Annual rent > ₹1L and no landlord PAN entered. */
  panRequiredMissing: boolean;
  /** PAN entered but format invalid. */
  panInvalid: boolean;
  /** Any month's rent > ₹50,000. */
  tdsApplies: boolean;
  /** Any receipt > ₹5,000 (revenue stamp box shown). */
  stampApplies: boolean;
  /** Cash payment above stamp threshold — employer stamp insistence. */
  cashAboveStampThreshold: boolean;
}

const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

/** PAN format check only (AAAAA9999A); cannot prove the PAN exists. */
export function isValidPan(pan: string): boolean {
  return PAN_RE.test(pan.trim().toUpperCase());
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return ym;
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

/** Add n months to a "YYYY-MM" string. */
export function addMonths(ym: string, n: number): string {
  const [y, m] = ym.split("-").map(Number);
  const total = y * 12 + (m - 1) + n;
  const yy = Math.floor(total / 12);
  const mm = (total % 12) + 1;
  return `${yy}-${String(mm).padStart(2, "0")}`;
}

/** Last day of a "YYYY-MM" month as ISO date. */
export function monthEndDate(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const day = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${ym}-${String(day).padStart(2, "0")}`;
}

/** Default start: April of the current tax year (Apr–Mar). */
export function defaultStartMonth(today = new Date()): string {
  const y = today.getFullYear();
  const startYear = today.getMonth() >= 3 ? y : y - 1; // April = month index 3
  return `${startYear}-04`;
}

function rentForMonth(input: RentReceiptInput, ym: string): number {
  if (
    input.changeMonth &&
    input.changedRent > 0 &&
    ym >= input.changeMonth
  ) {
    return input.changedRent;
  }
  return input.monthlyRent;
}

export function buildReceipts(input: RentReceiptInput): Receipt[] {
  const months = Math.min(12, Math.max(1, Math.floor(input.months) || 1));
  const receipts: Receipt[] = [];
  for (let i = 0; i < months; i++) {
    const ym = addMonths(input.startMonth, i);
    const amount = rentForMonth(input, ym);
    receipts.push({
      number: input.startNumber + i,
      month: ym,
      monthLabel: monthLabel(ym),
      date: monthEndDate(ym),
      amount,
      amountWordsEn: amountInWords(amount),
      amountWordsHi: amountInWordsHindi(amount),
      needsStamp: amount > STAMP_THRESHOLD,
    });
  }
  return receipts;
}

export function rentWarnings(input: RentReceiptInput, receipts: Receipt[]): RentWarnings {
  const annualTotal = receipts.reduce((sum, r) => sum + r.amount, 0);
  const pan = input.landlordPan.trim();
  return {
    annualTotal,
    panRequiredMissing: annualTotal > PAN_THRESHOLD_YEARLY && pan === "",
    panInvalid: pan !== "" && !isValidPan(pan),
    tdsApplies: receipts.some((r) => r.amount > TDS_THRESHOLD_MONTHLY),
    stampApplies: receipts.some((r) => r.needsStamp),
    cashAboveStampThreshold:
      input.paymentMode === "cash" && receipts.some((r) => r.needsStamp),
  };
}

/* ---- Hindi amount in words (Indian system: हज़ार, लाख, करोड़) ---- */

const HI_ONES = [
  "शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ", "दस",
  "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस", "बीस",
  "इक्कीस", "बाईस", "तेईस", "चौबीस", "पच्चीस", "छब्बीस", "सत्ताईस", "अट्ठाईस", "उनतीस", "तीस",
  "इकतीस", "बत्तीस", "तैंतीस", "चौंतीस", "पैंतीस", "छत्तीस", "सैंतीस", "अड़तीस", "उनतालीस", "चालीस",
  "इकतालीस", "बयालीस", "तैंतालीस", "चवालीस", "पैंतालीस", "छियालीस", "सैंतालीस", "अड़तालीस", "उनचास", "पचास",
  "इक्यावन", "बावन", "तिरपन", "चौवन", "पचपन", "छप्पन", "सत्तावन", "अट्ठावन", "उनसठ", "साठ",
  "इकसठ", "बासठ", "तिरसठ", "चौंसठ", "पैंसठ", "छियासठ", "सड़सठ", "अड़सठ", "उनहत्तर", "सत्तर",
  "इकहत्तर", "बहत्तर", "तिहत्तर", "चौहत्तर", "पचहत्तर", "छिहत्तर", "सतहत्तर", "अठहत्तर", "उनासी", "अस्सी",
  "इक्यासी", "बयासी", "तिरासी", "चौरासी", "पचासी", "छियासी", "सत्तासी", "अट्ठासी", "नवासी", "नब्बे",
  "इक्यानवे", "बानवे", "तिरानवे", "चौरानवे", "पचानवे", "छियानवे", "सत्तानवे", "अट्ठानवे", "निन्यानवे",
];

function hiTwoDigits(n: number): string {
  return HI_ONES[n];
}

function hiIndianWords(n: number): string {
  if (n === 0) return HI_ONES[0];
  const parts: string[] = [];
  const crore = Math.floor(n / 10_000_000);
  if (crore > 0) parts.push(`${hiIndianWords(crore)} करोड़`);
  const lakh = Math.floor((n % 10_000_000) / 100_000);
  if (lakh > 0) parts.push(`${hiTwoDigits(lakh)} लाख`);
  const thousand = Math.floor((n % 100_000) / 1_000);
  if (thousand > 0) parts.push(`${hiTwoDigits(thousand)} हज़ार`);
  const hundred = Math.floor((n % 1_000) / 100);
  if (hundred > 0) parts.push(`${HI_ONES[hundred]} सौ`);
  const rest = n % 100;
  if (rest > 0) parts.push(hiTwoDigits(rest));
  return parts.join(" ");
}

/**
 * Hindi amount in words, Indian numbering, e.g. 15000 →
 * "पंद्रह हज़ार रुपये मात्र". Negative or non-finite input returns "".
 */
export function amountInWordsHindi(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "";
  const totalPaise = Math.round(amount * 100);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;
  const rupeeWords = `${hiIndianWords(rupees)} ${rupees === 1 ? "रुपया" : "रुपये"}`;
  if (paise === 0) return `${rupeeWords} मात्र`;
  return `${rupeeWords} और ${hiTwoDigits(paise)} पैसे मात्र`;
}

/** Indian-format currency, e.g. ₹15,000. */
export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}
