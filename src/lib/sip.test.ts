import { describe, it, expect } from "vitest";
import {
  calculateSip,
  formatINR,
  sipYearlySchedule,
  calculateStepUpSip,
  stepUpSipYearlySchedule,
  calculateLumpsum,
  lumpsumYearlySchedule,
  calculateReverseSip,
} from "./sip";

describe("calculateSip", () => {
  it("computes invested amount correctly", () => {
    const r = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    expect(r.investedAmount).toBe(5000 * 120);
  });

  it("future value exceeds invested when return is positive", () => {
    const r = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    expect(r.futureValue).toBeGreaterThan(r.investedAmount);
    expect(r.estimatedReturns).toBeCloseTo(r.futureValue - r.investedAmount, 2);
  });

  it("future value equals invested at 0% return", () => {
    const r = calculateSip({ monthlyInvestment: 1000, annualRatePercent: 0, years: 2 });
    expect(r.futureValue).toBeCloseTo(r.investedAmount, 2);
  });

  it("returns zeros for invalid input", () => {
    expect(calculateSip({ monthlyInvestment: 0, annualRatePercent: 10, years: 5 }).futureValue).toBe(0);
  });
});

describe("formatINR", () => {
  it("uses Indian grouping", () => {
    expect(formatINR(1234567)).toContain("12,34,567");
  });
});

describe("sipYearlySchedule", () => {
  const input = { monthlyInvestment: 5000, annualRatePercent: 12, years: 10 };

  it("has one point per year and ends at the headline result", () => {
    const s = sipYearlySchedule(input);
    expect(s.map((p) => p.years)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const final = calculateSip(input);
    expect(s[9].invested).toBe(final.investedAmount);
    expect(s[9].value).toBeCloseTo(final.futureValue, 6);
  });

  it("grows every year, with value above invested at a positive return", () => {
    const s = sipYearlySchedule(input);
    for (let i = 1; i < s.length; i++) expect(s[i].value).toBeGreaterThan(s[i - 1].value);
    expect(s.every((p) => p.value > p.invested)).toBe(true);
  });

  it("adds a final part-year point", () => {
    expect(sipYearlySchedule({ ...input, years: 2.5 }).map((p) => p.years)).toEqual([1, 2, 2.5]);
    expect(sipYearlySchedule({ ...input, years: 0.5 }).map((p) => p.years)).toEqual([0.5]);
  });

  it("is empty for invalid input", () => {
    expect(sipYearlySchedule({ ...input, monthlyInvestment: 0 })).toEqual([]);
    expect(sipYearlySchedule({ ...input, years: 0 })).toEqual([]);
  });
});

describe("calculateStepUpSip", () => {
  it("equals calculateSip when stepUp is 0%", () => {
    const regular = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    const stepUp = calculateStepUpSip({ monthlyInvestment: 5000, stepUpPercent: 0, annualRatePercent: 12, years: 10 });
    expect(stepUp.futureValue).toBeCloseTo(regular.futureValue, -2); // within ₹100 (rounding)
    expect(stepUp.investedAmount).toBe(regular.investedAmount);
  });

  it("produces a higher future value than the regular SIP with the same starting investment", () => {
    const regular = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    const stepUp = calculateStepUpSip({ monthlyInvestment: 5000, stepUpPercent: 10, annualRatePercent: 12, years: 10 });
    expect(stepUp.futureValue).toBeGreaterThan(regular.futureValue);
    expect(stepUp.investedAmount).toBeGreaterThan(regular.investedAmount);
  });

  it("increases the final monthly investment by stepUp% each year", () => {
    // After 2 years at 10% step-up, final monthly = 5000 × 1.1^1 = 5500 (year 2).
    const r = calculateStepUpSip({ monthlyInvestment: 5000, stepUpPercent: 10, annualRatePercent: 12, years: 2 });
    expect(r.finalMonthlyInvestment).toBe(5500);
  });

  it("returns zeros for invalid input", () => {
    const r = calculateStepUpSip({ monthlyInvestment: 0, stepUpPercent: 10, annualRatePercent: 12, years: 10 });
    expect(r.futureValue).toBe(0);
  });

  it("futureValue = investedAmount + estimatedReturns", () => {
    const r = calculateStepUpSip({ monthlyInvestment: 3000, stepUpPercent: 15, annualRatePercent: 10, years: 5 });
    expect(r.futureValue).toBe(r.investedAmount + r.estimatedReturns);
  });
});

describe("stepUpSipYearlySchedule", () => {
  it("last point matches calculateStepUpSip", () => {
    const input = { monthlyInvestment: 5000, stepUpPercent: 10, annualRatePercent: 12, years: 5 };
    const schedule = stepUpSipYearlySchedule(input);
    const final = calculateStepUpSip(input);
    expect(schedule[schedule.length - 1].value).toBe(final.futureValue);
    expect(schedule[schedule.length - 1].invested).toBe(final.investedAmount);
  });

  it("grows each year", () => {
    const s = stepUpSipYearlySchedule({ monthlyInvestment: 5000, stepUpPercent: 10, annualRatePercent: 12, years: 5 });
    for (let i = 1; i < s.length; i++) expect(s[i].value).toBeGreaterThan(s[i - 1].value);
  });
});

describe("calculateLumpsum", () => {
  it("doubles in ~6 years at 12% (rule of 72)", () => {
    // 72 / 12 = 6 years to double
    const r = calculateLumpsum({ principal: 100000, annualRatePercent: 12, years: 6 });
    expect(r.futureValue).toBeGreaterThan(190000);
    expect(r.futureValue).toBeLessThan(210000);
  });

  it("equals principal at 0% return", () => {
    const r = calculateLumpsum({ principal: 50000, annualRatePercent: 0, years: 10 });
    expect(r.futureValue).toBe(50000);
    expect(r.estimatedReturns).toBe(0);
  });

  it("futureValue = principal + estimatedReturns", () => {
    const r = calculateLumpsum({ principal: 200000, annualRatePercent: 10, years: 15 });
    expect(r.futureValue).toBe(r.principal + r.estimatedReturns);
  });

  it("returns zeros for invalid input", () => {
    expect(calculateLumpsum({ principal: 0, annualRatePercent: 10, years: 5 }).futureValue).toBe(0);
    expect(calculateLumpsum({ principal: 10000, annualRatePercent: 10, years: 0 }).futureValue).toBe(0);
  });
});

describe("lumpsumYearlySchedule", () => {
  it("last point matches calculateLumpsum", () => {
    const input = { principal: 100000, annualRatePercent: 12, years: 5 };
    const s = lumpsumYearlySchedule(input);
    const final = calculateLumpsum(input);
    expect(s[s.length - 1].value).toBe(final.futureValue);
  });

  it("grows each year at a positive return", () => {
    const s = lumpsumYearlySchedule({ principal: 100000, annualRatePercent: 10, years: 5 });
    for (let i = 1; i < s.length; i++) expect(s[i].value).toBeGreaterThan(s[i - 1].value);
  });
});

describe("calculateReverseSip", () => {
  it("the resulting monthly SIP reaches at least the target amount", () => {
    const { requiredMonthlyInvestment } = calculateReverseSip({
      targetAmount: 5000000, // ₹50 lakh
      annualRatePercent: 12,
      years: 15,
    });
    // Verify by plugging back in.
    const check = calculateSip({ monthlyInvestment: requiredMonthlyInvestment, annualRatePercent: 12, years: 15 });
    expect(check.futureValue).toBeGreaterThanOrEqual(5000000);
  });

  it("investedAmount + estimatedReturns ≈ targetAmount (within ₹1,000 due to ceil)", () => {
    const r = calculateReverseSip({ targetAmount: 1000000, annualRatePercent: 10, years: 10 });
    // We use Math.ceil so invested is slightly more, returns are slightly less.
    expect(r.investedAmount + r.estimatedReturns).toBeCloseTo(1000000, -4);
  });

  it("returns zeros for invalid input", () => {
    expect(calculateReverseSip({ targetAmount: 0, annualRatePercent: 12, years: 10 }).requiredMonthlyInvestment).toBe(0);
  });

  it("at 0% return, monthly = target / months", () => {
    const r = calculateReverseSip({ targetAmount: 120000, annualRatePercent: 0, years: 10 });
    // 120000 / 120 months = 1000, ceil = 1000
    expect(r.requiredMonthlyInvestment).toBe(1000);
  });
});
