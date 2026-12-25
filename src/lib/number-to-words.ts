/**
 * Number to words — pure and unit-tested (daily growth, 25 Dec 2026).
 *
 * Two numbering systems:
 *  - "indian": thousand, lakh, crore, then arab / kharab / neel / padma /
 *    shankh beyond crore, grouped 3-then-2 (1,00,00,000).
 *  - "international": thousand, million, billion, trillion, quadrillion,
 *    grouped in threes (10,000,000).
 *
 * Two modes:
 *  - "plain": the number itself, decimals read digit by digit after
 *    "Point" (12.50 → "Twelve Point Five Zero").
 *  - "rupees": cheque/invoice wording — "Rupees One Lakh … and Paise
 *    Seventy-Eight Only". Paise is at most two decimal digits; more digits
 *    are an error, never silently rounded, because this text goes on
 *    cheques and invoices.
 *
 * Input is a string and all arithmetic is on digit strings, so large
 * values never lose precision the way a float would. The integer part is
 * capped at MAX_INTEGER_DIGITS digits; beyond that the result is a clear
 * "too-large" error rather than wrong words.
 */

export type NumberSystem = "indian" | "international";
export type WordsMode = "plain" | "rupees";

export type NumberToWordsError =
  | "empty"
  | "invalid"
  | "too-large"
  | "too-many-decimals"
  | "paise-decimals";

export type NumberToWordsResult =
  | {
      ok: true;
      /** The words, e.g. "One Lakh" or "Rupees One Lakh Only". */
      words: string;
      /** The number re-grouped in the chosen system, e.g. "1,00,000". */
      grouped: string;
    }
  | { ok: false; error: NumberToWordsError };

/** 18 integer digits: up to 9 shankh (Indian) / 999 quadrillion (international). */
export const MAX_INTEGER_DIGITS = 18;
/** Plain mode reads at most this many digits after the decimal point. */
export const MAX_DECIMAL_DIGITS = 10;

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

/** Words for 0–999, e.g. "Four Hundred Fifty-Six" (no "and", matching gst.ts). */
function threeDigits(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigits(rest));
  return parts.join(" ");
}

const INDIAN_SCALES = ["", "Thousand", "Lakh", "Crore", "Arab", "Kharab", "Neel", "Padma", "Shankh"];
const INTERNATIONAL_SCALES = ["", "Thousand", "Million", "Billion", "Trillion", "Quadrillion"];

/**
 * Split a digit string (no sign, no leading zeros unless the value is "0")
 * into groups from the right: Indian takes 3 then 2s, international 3s.
 * Returns groups left-to-right, e.g. indian "100000" → ["1", "00", "000"].
 */
function groupDigits(intPart: string, system: NumberSystem): string[] {
  if (intPart.length <= 3) return [intPart];
  const groups: string[] = [intPart.slice(-3)];
  let rest = intPart.slice(0, -3);
  const size = system === "indian" ? 2 : 3;
  while (rest.length > size) {
    groups.unshift(rest.slice(-size));
    rest = rest.slice(0, -size);
  }
  if (rest) groups.unshift(rest);
  return groups;
}

/** Words for a non-negative integer given as a digit string. */
function integerWords(intPart: string, system: NumberSystem): string {
  if (intPart === "0") return "Zero";
  const scales = system === "indian" ? INDIAN_SCALES : INTERNATIONAL_SCALES;
  const groups = groupDigits(intPart, system);
  const parts: string[] = [];
  groups.forEach((group, i) => {
    const value = Number(group);
    if (value === 0) return;
    const scale = scales[groups.length - 1 - i];
    // Indian scale groups hold at most 2 digits, international up to 3;
    // threeDigits covers both.
    const words = threeDigits(value);
    parts.push(scale ? `${words} ${scale}` : words);
  });
  return parts.join(" ");
}

/**
 * Convert a typed number to words.
 *
 * Accepts commas, spaces and a leading ₹ from paste ("₹1,00,000.50"), an
 * optional leading minus, and one decimal point. Anything else is
 * "invalid" — the caller shows a message instead of guessing.
 */
export function numberToWords(
  input: string,
  system: NumberSystem = "indian",
  mode: WordsMode = "plain",
): NumberToWordsResult {
  const cleaned = input.replace(/[₹,\s]/g, "");
  if (cleaned === "") return { ok: false, error: "empty" };
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(cleaned);
  if (!match || (match[2] === "" && !match[3])) return { ok: false, error: "invalid" };

  const negative = match[1] === "-";
  const intPart = (match[2] || "0").replace(/^0+(?=\d)/, "");
  const fracPart = match[3] ?? "";

  if (intPart.length > MAX_INTEGER_DIGITS) return { ok: false, error: "too-large" };

  const isZero = intPart === "0" && /^0*$/.test(fracPart);
  const sign = negative && !isZero ? "Minus " : "";
  const groupedInt = groupDigits(intPart, system).join(",");
  const grouped = `${negative && !isZero ? "-" : ""}${groupedInt}${
    fracPart ? `.${fracPart}` : ""
  }`;

  if (mode === "rupees") {
    if (fracPart.length > 2) return { ok: false, error: "paise-decimals" };
    const paise = Number(fracPart.padEnd(2, "0") || "0");
    const rupeeWord = intPart === "1" ? "Rupee" : "Rupees";
    const base = `${sign}${rupeeWord} ${integerWords(intPart, system)}`;
    if (paise === 0) return { ok: true, words: `${base} Only`, grouped };
    return { ok: true, words: `${base} and Paise ${twoDigits(paise)} Only`, grouped };
  }

  if (fracPart.length > MAX_DECIMAL_DIGITS) return { ok: false, error: "too-many-decimals" };
  const decimalWords = fracPart
    ? ` Point ${[...fracPart].map((d) => ONES[Number(d)]).join(" ")}`
    : "";
  return { ok: true, words: `${sign}${integerWords(intPart, system)}${decimalWords}`, grouped };
}
