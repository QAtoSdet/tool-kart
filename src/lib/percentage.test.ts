import { describe, it, expect } from "vitest";
import { percentOf, whatPercent, percentChange } from "./percentage";

describe("percentOf", () => {
  it("computes X% of Y", () => {
    expect(percentOf(15, 200)).toBe(30);
    expect(percentOf(0, 200)).toBe(0);
  });
});

describe("whatPercent", () => {
  it("computes X is what % of Y", () => {
    expect(whatPercent(30, 200)).toBe(15);
  });
  it("returns null when dividing by zero", () => {
    expect(whatPercent(30, 0)).toBeNull();
  });
});

describe("percentChange", () => {
  it("computes increase and decrease", () => {
    expect(percentChange(200, 250)).toBe(25);
    expect(percentChange(200, 150)).toBe(-25);
  });
  it("returns null when old value is zero", () => {
    expect(percentChange(0, 100)).toBeNull();
  });
});

import {
  marksPercentage, divisionFor, divisionBandFor, marksNeeded, discountFromPercent,
  discountFromPrices, adjustByPercent, percentDifference,
} from "./percentage";

describe("marksPercentage", () => {
  it("sums marks first, never averages subject percentages", () => {
    // 85/100 + 72/100 + 45/50 = 202/250 = 80.8 (averaging 85,72,90 would give 82.33)
    expect(marksPercentage([
      { obtained: 85, total: 100 }, { obtained: 72, total: 100 }, { obtained: 45, total: 50 },
    ])).toEqual({ ok: true, obtained: 202, total: 250, percentage: 80.8 });
  });
  it("rejects obtained above total and zero totals", () => {
    expect(marksPercentage([{ obtained: 110, total: 100 }]).ok).toBe(false);
    expect(marksPercentage([{ obtained: 10, total: 0 }]).ok).toBe(false);
    expect(marksPercentage([]).ok).toBe(false);
  });
  it("division bands and marks needed", () => {
    expect(divisionFor(80.8)).toMatch(/Distinction/);
    expect(divisionFor(65)).toMatch(/First division/);
    expect(divisionFor(55)).toMatch(/Second division/);
    expect(divisionBandFor(75)).toBe("distinction");
    expect(divisionBandFor(60)).toBe("first");
    expect(divisionBandFor(50)).toBe("second");
    expect(divisionBandFor(40)).toBe("third");
    expect(divisionBandFor(33)).toBe("pass-range");
    expect(divisionBandFor(32.99)).toBe("below-pass");
    expect(divisionBandFor(-1)).toBeNull();
    expect(divisionBandFor(101)).toBeNull();
    expect(divisionFor(35)).toBe(
      "Pass range in many boards (33% to below 40%) — check your board's pass mark",
    );
    expect(divisionFor(20)).toBe(
      "Below 33% — below the pass mark in most boards; check your board's rule",
    );
    expect(divisionFor(101)).toBe("");
    expect(marksNeeded(500, 90)).toBe(450);
    expect(marksNeeded(0, 90)).toBeNull();
  });
});

describe("discount modes", () => {
  it("MRP + % off", () => {
    expect(discountFromPercent(1999, 40))
      .toEqual({ ok: true, discountAmount: 799.6, sellingPrice: 1199.4, percentOff: 40 });
  });
  it("MRP + selling price", () => {
    expect(discountFromPrices(2000, 1500))
      .toEqual({ ok: true, discountAmount: 500, sellingPrice: 1500, percentOff: 25 });
  });
  it("rejects selling price above MRP and % off above 100", () => {
    expect(discountFromPrices(1000, 1200).ok).toBe(false);
    expect(discountFromPercent(1000, 110).ok).toBe(false);
  });
});

describe("adjustByPercent and percentDifference", () => {
  it("increase and decrease", () => {
    expect(adjustByPercent(1000, 18, "increase")).toEqual({ ok: true, result: 1180, changeAmount: 180 });
    expect(adjustByPercent(1000, 18, "decrease")).toEqual({ ok: true, result: 820, changeAmount: 180 });
    expect(adjustByPercent(1000, 110, "decrease").ok).toBe(false);
  });
  it("difference uses the average as base, unlike percent change", () => {
    expect(percentDifference(80, 100)).toBeCloseTo(22.222, 2);
    expect(percentChange(80, 100)).toBe(25);
    expect(percentDifference(0, 0)).toBeNull();
  });
});
