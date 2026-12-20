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
  realValue,
  solveLumpsumRate,
  solveSipRate,
  estimateEquityTax,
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

// Reference values below were computed with independent closed-form formulas (not this module).
describe("existing corpus", () => {
  it("a ₹1 lakh corpus grows alongside a ₹5,000 SIP: 11,61,695 + 3,30,039 = 14,91,734", () => {
    const r = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10, existingCorpus: 100000 });
    expect(r.futureValue).toBeCloseTo(1491734.07, 0);
    expect(r.investedAmount).toBe(5000 * 120 + 100000);
    expect(r.estimatedReturns).toBeCloseTo(r.futureValue - r.investedAmount, 6);
  });

  it("changes nothing when there is no corpus, or a negative one", () => {
    const base = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    expect(calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10, existingCorpus: 0 })).toEqual(base);
    expect(calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10, existingCorpus: -500 })).toEqual(base);
  });

  it("at 0% the corpus just adds to the invested total", () => {
    const r = calculateSip({ monthlyInvestment: 1000, annualRatePercent: 0, years: 1, existingCorpus: 5000 });
    expect(r.futureValue).toBe(1000 * 12 + 5000);
    expect(r.estimatedReturns).toBe(0);
  });

  it("flows into the growth schedule: it starts from the corpus and ends at the headline value", () => {
    const input = { monthlyInvestment: 5000, annualRatePercent: 12, years: 3, existingCorpus: 100000 };
    const s = sipYearlySchedule(input);
    const final = calculateSip(input);
    expect(s[s.length - 1].value).toBeCloseTo(final.futureValue, 6);
    expect(s[0].invested).toBe(5000 * 12 + 100000);
  });

  it("step-up SIP with a corpus: ₹1 lakh + ₹5,000 rising 10% a year at 12% for 2 years = ₹2,69,594", () => {
    const r = calculateStepUpSip({ monthlyInvestment: 5000, stepUpPercent: 10, annualRatePercent: 12, years: 2, existingCorpus: 100000 });
    expect(r.futureValue).toBe(269594);
    // 100000 + 5000×12 + 5500×12 = 226,000 put in.
    expect(r.investedAmount).toBe(226000);
  });
});

describe("SIP frequency", () => {
  it("monthly is the default and matches the original calculation", () => {
    const a = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    expect(calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10, frequency: "monthly" })).toEqual(a);
  });

  it("yearly: ₹10,000 a year at 10% for 3 years = ₹36,410 (₹30,000 invested)", () => {
    const r = calculateSip({ monthlyInvestment: 10000, annualRatePercent: 10, years: 3, frequency: "yearly" });
    expect(r.futureValue).toBeCloseTo(36410, 6);
    expect(r.investedAmount).toBe(30000);
  });

  it("quarterly: ₹1,000 a quarter at 12% for 1 year = ₹4,309.14", () => {
    const r = calculateSip({ monthlyInvestment: 1000, annualRatePercent: 12, years: 1, frequency: "quarterly" });
    expect(r.futureValue).toBeCloseTo(4309.1358, 3);
    expect(r.investedAmount).toBe(4000);
  });

  it("weekly: ₹100 a week at 5.2% for 52 weeks = ₹5,340.17 (₹5,200 invested)", () => {
    const r = calculateSip({ monthlyInvestment: 100, annualRatePercent: 5.2, years: 1, frequency: "weekly" });
    expect(r.futureValue).toBeCloseTo(5340.1722, 3);
    expect(r.investedAmount).toBe(5200);
  });

  it("the schedule respects the frequency and ends at the headline value", () => {
    const input = { monthlyInvestment: 10000, annualRatePercent: 10, years: 3, frequency: "yearly" as const };
    const s = sipYearlySchedule(input);
    expect(s.map((p) => p.years)).toEqual([1, 2, 3]);
    expect(s[s.length - 1].value).toBeCloseTo(36410, 6);
    expect(s[0].invested).toBe(10000);
  });
});

describe("realValue (inflation-adjusted)", () => {
  it("₹1,210 after 2 years at 10% inflation is worth ₹1,000 today", () => {
    expect(realValue(1210, 10, 2)).toBeCloseTo(1000, 9);
  });

  it("100% inflation for a year halves the value", () => {
    expect(realValue(1000, 100, 1)).toBe(500);
  });

  it("the ₹11,61,695 SIP is worth about ₹6,48,685 in today's money at 6% inflation over 10 years", () => {
    const fv = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 }).futureValue;
    expect(realValue(fv, 6, 10)).toBeCloseTo(648684.63, 1);
  });

  it("returns the value unchanged for zero or invalid inflation or tenure", () => {
    expect(realValue(1000, 0, 5)).toBe(1000);
    expect(realValue(1000, -3, 5)).toBe(1000);
    expect(realValue(1000, 6, 0)).toBe(1000);
  });
});

describe("target amount with an existing corpus", () => {
  it("₹5 lakh already invested cuts the SIP for ₹50 lakh in 15 years at 12% to ₹3,968 (from about ₹9,900)", () => {
    const withCorpus = calculateReverseSip({ targetAmount: 5000000, annualRatePercent: 12, years: 15, existingCorpus: 500000 });
    expect(withCorpus.existingCorpusGrowsTo).toBe(2997901);
    expect(withCorpus.requiredMonthlyInvestment).toBe(3968);
    const without = calculateReverseSip({ targetAmount: 5000000, annualRatePercent: 12, years: 15 });
    expect(without.requiredMonthlyInvestment).toBeGreaterThan(withCorpus.requiredMonthlyInvestment * 2);
    expect(without.existingCorpusGrowsTo).toBe(0);
  });

  it("the SIP plus the grown corpus actually reaches the target (round trip)", () => {
    const r = calculateReverseSip({ targetAmount: 5000000, annualRatePercent: 12, years: 15, existingCorpus: 500000 });
    const sip = calculateSip({ monthlyInvestment: r.requiredMonthlyInvestment, annualRatePercent: 12, years: 15, existingCorpus: 500000 });
    expect(sip.futureValue).toBeGreaterThanOrEqual(5000000);
    expect(sip.futureValue).toBeLessThan(5000000 + 1000);
  });

  it("needs no SIP when the corpus alone reaches the target", () => {
    const r = calculateReverseSip({ targetAmount: 5000000, annualRatePercent: 12, years: 15, existingCorpus: 1000000 });
    expect(r.existingCorpusGrowsTo).toBe(5995802);
    expect(r.requiredMonthlyInvestment).toBe(0);
    expect(r.investedAmount).toBe(0);
  });
});

describe("solveSipRate (what return did my SIP give?)", () => {
  it("recovers 12% from the value of ₹5,000 a month over 10 years", () => {
    const fv = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 }).futureValue;
    expect(solveSipRate({ monthlyInvestment: 5000, years: 10, finalValue: fv })).toBeCloseTo(12, 6);
  });

  it("round-trips: feeding the answer back into the SIP calculator reproduces the final value", () => {
    const rate = solveSipRate({ monthlyInvestment: 3000, years: 7, finalValue: 400000 })!;
    expect(calculateSip({ monthlyInvestment: 3000, annualRatePercent: rate, years: 7 }).futureValue).toBeCloseTo(400000, 2);
  });

  it("is 0% when the final value equals what was put in", () => {
    expect(solveSipRate({ monthlyInvestment: 1000, years: 1, finalValue: 12000 })).toBeCloseTo(0, 6);
  });

  it("is negative when you got back less than you invested, and still round-trips", () => {
    const rate = solveSipRate({ monthlyInvestment: 1000, years: 1, finalValue: 11000 })!;
    expect(rate).toBeLessThan(0);
    expect(calculateSip({ monthlyInvestment: 1000, annualRatePercent: rate, years: 1 }).futureValue).toBeCloseTo(11000, 2);
  });

  it("works for yearly SIPs", () => {
    const rate = solveSipRate({ monthlyInvestment: 10000, years: 3, finalValue: 36410, frequency: "yearly" })!;
    expect(rate).toBeCloseTo(10, 6);
  });

  it("returns null for unusable input or an impossible result", () => {
    expect(solveSipRate({ monthlyInvestment: 0, years: 5, finalValue: 100000 })).toBeNull();
    expect(solveSipRate({ monthlyInvestment: 1000, years: 0, finalValue: 100000 })).toBeNull();
    expect(solveSipRate({ monthlyInvestment: 1000, years: 5, finalValue: 0 })).toBeNull();
    // Needs far more than 1,000% a year.
    expect(solveSipRate({ monthlyInvestment: 1000, years: 1, finalValue: 1e15 })).toBeNull();
  });
});

describe("solveLumpsumRate (CAGR)", () => {
  it("doubling in 6 years is 12.2462% a year", () => {
    expect(solveLumpsumRate({ principal: 100000, years: 6, finalValue: 200000 })).toBeCloseTo(12.246205, 5);
  });

  it("round-trips through the lumpsum calculator", () => {
    const rate = solveLumpsumRate({ principal: 100000, years: 6, finalValue: 200000 })!;
    expect(calculateLumpsum({ principal: 100000, annualRatePercent: rate, years: 6 }).futureValue).toBeCloseTo(200000, -1);
  });

  it("is negative for a loss and null for unusable input", () => {
    expect(solveLumpsumRate({ principal: 100000, years: 2, finalValue: 81000 })).toBeCloseTo(-10, 6);
    expect(solveLumpsumRate({ principal: 0, years: 2, finalValue: 81000 })).toBeNull();
    expect(solveLumpsumRate({ principal: 1000, years: 0, finalValue: 2000 })).toBeNull();
  });
});
describe("estimateEquityTax (111A/112A, PIB Finance (No.2) Act 2024)", () => {
  it("LTCG: 12.5% above ₹1.25L exemption, plus 4% cess", () => {
    const t = estimateEquityTax(11_00_000, 5_00_000, "long-term");
    expect(t.taxableGains).toBe(3_75_000);
    expect(t.taxBeforeCess).toBe(46_875);
    expect(t.totalTax).toBe(48_750);
    expect(t.afterTaxValue).toBe(11_00_000 - 48_750);
  });
  it("LTCG at or below the exemption is untaxed", () => {
    expect(estimateEquityTax(2_00_000, 1_25_000, "long-term").totalTax).toBe(0);
  });
  it("STCG: flat 20% plus cess, no exemption", () => {
    expect(estimateEquityTax(2_00_000, 1_00_000, "short-term").totalTax).toBe(20_800);
  });
  it("losses estimate to zero tax", () => {
    expect(estimateEquityTax(90_000, -10_000, "long-term").totalTax).toBe(0);
  });
});
