import { describe, it, expect } from "vitest";
import { calculateGst, GST_RATES, OLD_GST_RATES } from "./gst";

describe("GST rates", () => {
  // GST 2.0, effective 22 September 2025 (56th GST Council; PIB releases of September 2025).
  // Only change these after a new official notification.
  it("offers the current slabs (0, 5, 18, 40) plus 3% on gold", () => {
    expect(GST_RATES).toEqual([0, 3, 5, 18, 40]);
  });
  it("keeps the abolished 12% and 28% only as old rates", () => {
    expect(OLD_GST_RATES).toEqual([12, 28]);
    for (const r of OLD_GST_RATES) expect(GST_RATES).not.toContain(r);
  });
});

describe("calculateGst", () => {
  it("adds GST on an exclusive amount", () => {
    const r = calculateGst({ amount: 1000, ratePercent: 18, mode: "add" });
    expect(r.base).toBeCloseTo(1000, 2);
    expect(r.gst).toBeCloseTo(180, 2);
    expect(r.total).toBeCloseTo(1180, 2);
    expect(r.cgst).toBeCloseTo(90, 2);
    expect(r.sgst).toBeCloseTo(90, 2);
  });

  it("removes GST from an inclusive amount", () => {
    const r = calculateGst({ amount: 1180, ratePercent: 18, mode: "remove" });
    expect(r.base).toBeCloseTo(1000, 2);
    expect(r.gst).toBeCloseTo(180, 2);
    expect(r.total).toBeCloseTo(1180, 2);
  });

  it("returns zeros for invalid input", () => {
    expect(calculateGst({ amount: 0, ratePercent: 18, mode: "add" }).total).toBe(0);
  });
});

import { amountInWords } from "./gst";

describe("calculateGst supply type and rounding", () => {
  it("inter-state puts the whole GST in IGST", () => {
    const r = calculateGst({ amount: 1000, ratePercent: 18, mode: "add", supplyType: "inter" });
    expect(r.igst).toBe(180);
    expect(r.cgst).toBe(0);
    expect(r.sgst).toBe(0);
    expect(r.total).toBe(1180);
  });

  it("odd paisa: CGST + SGST reconciles exactly to GST", () => {
    // ₹99.99 @ 5% -> GST ₹5.00 (4.9995 rounds to 5.00); halves must sum to 5.00.
    const r = calculateGst({ amount: 99.99, ratePercent: 5, mode: "add" });
    expect(r.gst).toBe(5);
    expect(r.cgst + r.sgst).toBeCloseTo(r.gst, 10);
    expect(r.base + r.gst).toBeCloseTo(r.total, 10);
    // ₹10.01 @ 18% remove: base 8.48, GST 1.53, halves 0.77 + 0.76.
    const r2 = calculateGst({ amount: 10.01, ratePercent: 18, mode: "remove" });
    expect(r2.base + r2.gst).toBeCloseTo(r2.total, 10);
    expect(r2.cgst + r2.sgst).toBeCloseTo(r2.gst, 10);
  });

  it("custom fractional rate works both ways", () => {
    const added = calculateGst({ amount: 2000, ratePercent: 2.5, mode: "add", supplyType: "inter" });
    expect(added.gst).toBe(50);
    expect(added.total).toBe(2050);
    const removed = calculateGst({ amount: 2050, ratePercent: 2.5, mode: "remove" });
    expect(removed.base).toBe(2000);
    expect(removed.gst).toBe(50);
  });

  it("zero rate and invalid input", () => {
    const r = calculateGst({ amount: 500, ratePercent: 0, mode: "add" });
    expect(r).toMatchObject({ base: 500, gst: 0, total: 500, cgst: 0, sgst: 0, igst: 0 });
    expect(calculateGst({ amount: -5, ratePercent: 18, mode: "add" }).total).toBe(0);
    expect(calculateGst({ amount: Number.NaN, ratePercent: 18, mode: "add" }).total).toBe(0);
  });
});

describe("amountInWords (Indian numbering)", () => {
  it("handles zero, one, paise", () => {
    expect(amountInWords(0)).toBe("Zero Rupees Only");
    expect(amountInWords(1)).toBe("One Rupee Only");
    expect(amountInWords(1.5)).toBe("One Rupee and Fifty Paise Only");
    expect(amountInWords(1180)).toBe("One Thousand One Hundred Eighty Rupees Only");
  });

  it("uses lakh and crore, not million", () => {
    expect(amountInWords(123456.78)).toBe(
      "One Lakh Twenty-Three Thousand Four Hundred Fifty-Six Rupees and Seventy-Eight Paise Only",
    );
    expect(amountInWords(10000000)).toBe("One Crore Rupees Only");
    expect(amountInWords(123456789)).toBe(
      "Twelve Crore Thirty-Four Lakh Fifty-Six Thousand Seven Hundred Eighty-Nine Rupees Only",
    );
    expect(amountInWords(1000000000)).toBe("One Hundred Crore Rupees Only");
  });

  it("rejects negative and non-finite", () => {
    expect(amountInWords(-1)).toBe("");
    expect(amountInWords(Number.NaN)).toBe("");
  });
});
