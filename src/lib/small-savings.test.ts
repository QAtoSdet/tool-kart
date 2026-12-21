import { describe, expect, it } from "vitest";
import { calculateSmallSavings, SCHEMES } from "./small-savings";

// Known values computed independently (monthly lowest-balance model in
// Python) and cross-checked against published worked examples:
// ₹1.5 lakh by 5 April every year for 15 years at 7.1% → ₹40,68,209.

describe("PPF", () => {
  it("₹1,50,000 yearly by 5 April, 15 years at 7.1% → ₹40,68,209", () => {
    const r = calculateSmallSavings({
      scheme: "ppf", amount: 150000, frequency: "yearly",
      annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "by-5th",
    });
    expect(r.totalInvested).toBe(2250000);
    expect(Math.round(r.maturityValue)).toBe(4068209);
    expect(Math.round(r.interestEarned)).toBe(1818209);
    expect(r.schedule).toHaveLength(15);
  });

  it("₹12,500/month by the 5th, 15 years at 7.1% → ₹39,44,599", () => {
    const r = calculateSmallSavings({
      scheme: "ppf", amount: 12500, frequency: "monthly",
      annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "by-5th",
    });
    expect(Math.round(r.maturityValue)).toBe(3944599);
  });

  it("depositing after the 5th earns less: ₹12,500/month → ₹39,22,125", () => {
    const r = calculateSmallSavings({
      scheme: "ppf", amount: 12500, frequency: "monthly",
      annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "after-5th",
    });
    expect(Math.round(r.maturityValue)).toBe(3922125);
  });

  it("yearly deposit after 5 April misses one month of interest each year", () => {
    const early = calculateSmallSavings({
      scheme: "ppf", amount: 150000, frequency: "yearly",
      annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "by-5th",
    });
    const late = calculateSmallSavings({
      scheme: "ppf", amount: 150000, frequency: "yearly",
      annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "after-5th",
    });
    expect(late.maturityValue).toBeLessThan(early.maturityValue);
    // Year 1 interest: 11/12 of a full year on ₹1.5 lakh.
    expect(late.schedule[0].interest).toBeCloseTo((150000 * 0.071 * 11) / 12, 6);
  });

  it("extension with deposits: 20 and 25 years at ₹1.5 lakh/year", () => {
    const base = {
      scheme: "ppf" as const, amount: 150000, frequency: "yearly" as const,
      annualRatePercent: 7.1, timing: "by-5th" as const,
    };
    expect(Math.round(calculateSmallSavings({ ...base, totalYears: 20, depositYears: 20 }).maturityValue)).toBe(6658288);
    expect(Math.round(calculateSmallSavings({ ...base, totalYears: 25, depositYears: 25 }).maturityValue)).toBe(10308015);
  });

  it("extension without deposits keeps compounding after year 15", () => {
    const r = calculateSmallSavings({
      scheme: "ppf", amount: 150000, frequency: "yearly",
      annualRatePercent: 7.1, totalYears: 20, depositYears: 15, timing: "by-5th",
    });
    expect(r.totalInvested).toBe(2250000);
    expect(r.schedule[19].deposit).toBe(0);
    // 15-year value compounded 5 more years.
    expect(r.maturityValue).toBeCloseTo(4068209.22 * Math.pow(1.071, 5), 0);
  });

  it("minimum ₹500/year for 15 years at 7.1% → ₹13,561", () => {
    const r = calculateSmallSavings({
      scheme: "ppf", amount: 500, frequency: "yearly",
      annualRatePercent: 7.1, totalYears: 15, depositYears: 15, timing: "by-5th",
    });
    expect(Math.round(r.maturityValue)).toBe(13561);
  });

  it("one-time deposit grows for the whole term", () => {
    const r = calculateSmallSavings({
      scheme: "ppf", amount: 150000, frequency: "one-time",
      annualRatePercent: 7.1, totalYears: 15, depositYears: 1, timing: "by-5th",
    });
    expect(r.totalInvested).toBe(150000);
    expect(r.maturityValue).toBeCloseTo(150000 * Math.pow(1.071, 15), 4);
  });
});

describe("SSY", () => {
  it("₹1,50,000 yearly for 15 years, maturity at 21, 8.2% → ₹71,82,119", () => {
    const r = calculateSmallSavings({
      scheme: "ssy", amount: 150000, frequency: "yearly",
      annualRatePercent: 8.2, totalYears: 21, depositYears: 15, timing: "by-5th",
    });
    expect(r.totalInvested).toBe(2250000);
    expect(Math.round(r.maturityValue)).toBe(7182119);
    expect(r.schedule).toHaveLength(21);
    expect(r.schedule[15].deposit).toBe(0); // year 16: no deposits, interest only
  });

  it("₹12,500/month by the 5th → ₹69,32,648; after the 5th → ₹68,87,289", () => {
    const base = {
      scheme: "ssy" as const, amount: 12500, frequency: "monthly" as const,
      annualRatePercent: 8.2, totalYears: 21, depositYears: 15,
    };
    expect(Math.round(calculateSmallSavings({ ...base, timing: "by-5th" }).maturityValue)).toBe(6932648);
    expect(Math.round(calculateSmallSavings({ ...base, timing: "after-5th" }).maturityValue)).toBe(6887289);
  });

  it("₹1,000/month by the 5th → ₹5,54,612 on ₹1,80,000 invested", () => {
    const r = calculateSmallSavings({
      scheme: "ssy", amount: 1000, frequency: "monthly",
      annualRatePercent: 8.2, totalYears: 21, depositYears: 15, timing: "by-5th",
    });
    expect(r.totalInvested).toBe(180000);
    expect(Math.round(r.maturityValue)).toBe(554612);
  });

  it("fewer deposit years still matures at 21", () => {
    const r = calculateSmallSavings({
      scheme: "ssy", amount: 150000, frequency: "yearly",
      annualRatePercent: 8.2, totalYears: 21, depositYears: 10, timing: "by-5th",
    });
    expect(r.totalInvested).toBe(1500000);
    expect(r.schedule[10].deposit).toBe(0);
  });
});

describe("scheme config (notified Oct–Dec 2026)", () => {
  it("pins rates and limits", () => {
    expect(SCHEMES.ppf).toMatchObject({ notifiedRatePercent: 7.1, minAnnualDeposit: 500, maxAnnualDeposit: 150000, maturityYears: 15 });
    expect(SCHEMES.ssy).toMatchObject({ notifiedRatePercent: 8.2, minAnnualDeposit: 250, maxAnnualDeposit: 150000, depositYears: 15, maturityYears: 21 });
  });

  it("zero rate returns exactly the deposits", () => {
    const r = calculateSmallSavings({
      scheme: "ppf", amount: 1000, frequency: "monthly",
      annualRatePercent: 0, totalYears: 15, depositYears: 15, timing: "by-5th",
    });
    expect(r.maturityValue).toBe(180000);
    expect(r.interestEarned).toBe(0);
  });
});
