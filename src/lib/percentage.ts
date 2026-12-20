/**
 * Percentage calculations — pure and unit-tested. Three common scenarios.
 */

/** What is X% of Y?  e.g. 15% of 200 = 30 */
export function percentOf(percent: number, value: number): number {
  return (percent / 100) * value;
}

/** X is what percent of Y?  e.g. 30 is what % of 200 = 15 */
export function whatPercent(x: number, y: number): number | null {
  if (y === 0) return null;
  return (x / y) * 100;
}

/** Percentage increase/decrease from old to new.  e.g. 200 -> 250 = +25% */
export function percentChange(oldValue: number, newValue: number): number | null {
  if (oldValue === 0) return null;
  return ((newValue - oldValue) / Math.abs(oldValue)) * 100;
}

/** Trim to a readable number of decimals without trailing zeros. */
export function trim(value: number): string {
  if (!Number.isFinite(value)) return "";
  return String(Number(value.toFixed(4)));
}

// ---------------------------------------------------------------------------
// Marks, discount, increase/decrease and difference modes (Batch 6)
// ---------------------------------------------------------------------------

export interface MarksRow {
  obtained: number;
  total: number;
}

export type MarksResult =
  | { ok: true; obtained: number; total: number; percentage: number }
  | { ok: false; error: string };

/**
 * Subject-wise marks → overall percentage. Totals are summed first (never
 * average the per-subject percentages — that is wrong when subjects carry
 * different maximum marks).
 */
export function marksPercentage(rows: MarksRow[]): MarksResult {
  if (rows.length === 0) return { ok: false, error: "Add at least one subject." };
  let obtained = 0;
  let total = 0;
  for (const r of rows) {
    if (!Number.isFinite(r.total) || r.total <= 0) {
      return { ok: false, error: "Every subject needs total marks above 0." };
    }
    if (!Number.isFinite(r.obtained) || r.obtained < 0) {
      return { ok: false, error: "Obtained marks cannot be negative." };
    }
    if (r.obtained > r.total) {
      return { ok: false, error: "Obtained marks cannot be more than the total for a subject." };
    }
    obtained += r.obtained;
    total += r.total;
  }
  return {
    ok: true,
    obtained,
    total,
    percentage: Math.round((obtained / total) * 10000) / 100,
  };
}

/**
 * Commonly used division bands in India. Boards and universities set their
 * own pass marks and division rules, so callers must present this as the
 * common convention, not a universal rule.
 */
export type DivisionBand =
  | "distinction" | "first" | "second" | "third" | "pass-range" | "below-pass";

/** Which division band a percentage falls in, or null outside 0–100. */
export function divisionBandFor(percentage: number): DivisionBand | null {
  if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) return null;
  if (percentage >= 75) return "distinction";
  if (percentage >= 60) return "first";
  if (percentage >= 50) return "second";
  if (percentage >= 40) return "third";
  if (percentage >= 33) return "pass-range";
  return "below-pass";
}

const DIVISION_TEXT_EN: Record<DivisionBand, string> = {
  distinction: "Distinction (75% and above, common convention)",
  first: "First division (60% and above)",
  second: "Second division (50% to below 60%)",
  third: "Third division (40% to below 50%)",
  "pass-range": "Pass range in many boards (33% to below 40%) — check your board's pass mark",
  "below-pass": "Below 33% — below the pass mark in most boards; check your board's rule",
};

export function divisionFor(percentage: number): string {
  const band = divisionBandFor(percentage);
  return band === null ? "" : DIVISION_TEXT_EN[band];
}

/** Marks needed out of `total` to reach `targetPercent`. */
export function marksNeeded(total: number, targetPercent: number): number | null {
  if (!Number.isFinite(total) || total <= 0) return null;
  if (!Number.isFinite(targetPercent) || targetPercent < 0 || targetPercent > 100) return null;
  return Math.ceil(((total * targetPercent) / 100) * 100) / 100;
}

export type DiscountResult =
  | { ok: true; discountAmount: number; sellingPrice: number; percentOff: number }
  | { ok: false; error: string };

const round2 = (n: number) => Math.round(n * 100) / 100;

/** MRP + % off → discount amount and selling price. */
export function discountFromPercent(mrp: number, percentOff: number): DiscountResult {
  if (!Number.isFinite(mrp) || mrp < 0) return { ok: false, error: "Enter an MRP of 0 or more." };
  if (!Number.isFinite(percentOff) || percentOff < 0 || percentOff > 100) {
    return { ok: false, error: "Enter a discount between 0% and 100%." };
  }
  const discountAmount = round2((mrp * percentOff) / 100);
  return {
    ok: true,
    discountAmount,
    sellingPrice: round2(mrp - discountAmount),
    percentOff: round2(percentOff),
  };
}

/** MRP + selling price → discount amount and % off. */
export function discountFromPrices(mrp: number, sellingPrice: number): DiscountResult {
  if (!Number.isFinite(mrp) || mrp <= 0) return { ok: false, error: "Enter an MRP above 0." };
  if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
    return { ok: false, error: "Enter a selling price of 0 or more." };
  }
  if (sellingPrice > mrp) {
    return { ok: false, error: "Selling price is above the MRP — that is a markup, not a discount." };
  }
  const discountAmount = round2(mrp - sellingPrice);
  return {
    ok: true,
    discountAmount,
    sellingPrice: round2(sellingPrice),
    percentOff: round2((discountAmount / mrp) * 100),
  };
}

/** Increase or decrease a value by a percentage. */
export function adjustByPercent(
  value: number,
  percent: number,
  direction: "increase" | "decrease",
): { ok: true; result: number; changeAmount: number } | { ok: false; error: string } {
  if (!Number.isFinite(value)) return { ok: false, error: "Enter a valid number." };
  if (!Number.isFinite(percent) || percent < 0) {
    return { ok: false, error: "Enter a percentage of 0 or more." };
  }
  if (direction === "decrease" && percent > 100) {
    return { ok: false, error: "A decrease above 100% would take the value below zero." };
  }
  const changeAmount = round2((value * percent) / 100);
  return {
    ok: true,
    changeAmount,
    result: round2(direction === "increase" ? value + changeAmount : value - changeAmount),
  };
}

/**
 * Percentage difference between two values: |a − b| ÷ average(a, b) × 100.
 * Unlike percent change, neither value is the base — used when comparing
 * two measurements where neither is "the original".
 */
export function percentDifference(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const avg = (Math.abs(a) + Math.abs(b)) / 2;
  if (avg === 0) return null;
  return (Math.abs(a - b) / avg) * 100;
}
