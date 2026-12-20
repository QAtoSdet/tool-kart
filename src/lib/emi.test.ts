import { describe, it, expect } from "vitest";
import { calculateEmi, yearlyAmortization, formatINR } from "./emi";

describe("calculateEmi", () => {
  it("matches a known EMI example", () => {
    // ₹10,00,000 at 8.5% for 120 months -> EMI ≈ ₹12,398.57
    const r = calculateEmi({ principal: 1000000, annualRatePercent: 8.5, months: 120 });
    expect(r.emi).toBeCloseTo(12398.57, 1);
    expect(r.totalPayment).toBeCloseTo(12398.57 * 120, 0);
    expect(r.totalInterest).toBeCloseTo(r.totalPayment - 1000000, 0);
  });

  it("handles zero interest (EMI = principal / months)", () => {
    const r = calculateEmi({ principal: 120000, annualRatePercent: 0, months: 12 });
    expect(r.emi).toBe(10000);
    expect(r.totalInterest).toBe(0);
  });

  it("returns zeros for invalid input", () => {
    expect(calculateEmi({ principal: 0, annualRatePercent: 10, months: 12 }).emi).toBe(0);
    expect(calculateEmi({ principal: 1000, annualRatePercent: 10, months: 0 }).emi).toBe(0);
  });
});

describe("yearlyAmortization", () => {
  it("fully amortizes the loan (balance ends at 0)", () => {
    const rows = yearlyAmortization({ principal: 1000000, annualRatePercent: 8.5, months: 120 });
    expect(rows.length).toBe(10); // 10 years
    expect(rows[rows.length - 1].balance).toBeCloseTo(0, 2);
  });

  it("total principal paid equals the original principal", () => {
    const rows = yearlyAmortization({ principal: 500000, annualRatePercent: 10, months: 60 });
    const totalPrincipal = rows.reduce((s, r) => s + r.principalPaid, 0);
    expect(totalPrincipal).toBeCloseTo(500000, 2);
  });
});

describe("formatINR", () => {
  it("formats with Indian grouping and the rupee symbol", () => {
    const out = formatINR(123456);
    expect(out).toContain("₹");
    expect(out).toContain("1,23,456");
  });
});

import { loanSchedule } from "./emi";

describe("loanSchedule prepayment", () => {
  const base = { principal: 1000000, annualRatePercent: 8.5, months: 120 };

  it("with no prepayment matches calculateEmi", () => {
    const s = loanSchedule(base);
    expect(s.monthsTaken).toBe(120);
    expect(s.initialEmi).toBeCloseTo(12398.57, 1);
    expect(s.totalInterest).toBeCloseTo(487828.27, 0);
    expect(s.interestSaved).toBeCloseTo(0, 2);
    expect(s.monthly[119].balance).toBeCloseTo(0, 2);
  });

  it("lump sum reduce-tenure: same EMI, finishes early, known interest", () => {
    // ₹1,00,000 prepaid with month 12 EMI on ₹10L @8.5% / 120m.
    const s = loanSchedule({ ...base, prepayment: { lumpSum: 100000, lumpSumMonth: 12 } });
    expect(s.monthsTaken).toBe(104);
    expect(s.monthsSaved).toBe(16);
    expect(s.totalInterest).toBeCloseTo(384941.97, 0);
    expect(s.interestSaved).toBeCloseTo(102886.3, 0);
    expect(s.totalPrepaid).toBe(100000);
    expect(s.monthly[11].prepaid).toBe(100000);
  });

  it("lump sum reduce-EMI: same end date, lower EMI, saves less than reduce-tenure", () => {
    const s = loanSchedule({
      ...base,
      prepayment: { lumpSum: 100000, lumpSumMonth: 12, strategy: "reduce-emi" },
    });
    expect(s.monthsTaken).toBe(120);
    expect(s.monthsSaved).toBe(0);
    expect(s.finalEmi).toBeCloseTo(11070.63, 0);
    expect(s.totalInterest).toBeCloseTo(444411.26, 0);
    const tenure = loanSchedule({ ...base, prepayment: { lumpSum: 100000, lumpSumMonth: 12 } });
    expect(s.interestSaved).toBeLessThan(tenure.interestSaved);
  });

  it("extra monthly reduce-tenure clears early; principal reconciles", () => {
    const s = loanSchedule({ ...base, prepayment: { extraMonthly: 2000 } });
    expect(s.monthsTaken).toBe(96);
    expect(s.totalInterest).toBeCloseTo(381381.44, 0);
    const principalPaid = s.monthly.reduce((sum, r) => sum + r.principalPaid + r.prepaid, 0);
    expect(principalPaid).toBeCloseTo(1000000, 0);
    expect(s.totalPayment).toBeCloseTo(1000000 + s.totalInterest, 0);
  });

  it("caps an over-large lump sum at the balance", () => {
    const s = loanSchedule({
      principal: 100000,
      annualRatePercent: 10,
      months: 12,
      prepayment: { lumpSum: 500000, lumpSumMonth: 2 },
    });
    expect(s.monthsTaken).toBe(2);
    expect(s.totalPrepaid).toBeLessThan(100000);
    expect(s.monthly[s.monthly.length - 1].balance).toBeCloseTo(0, 2);
    expect(s.totalPayment).toBeCloseTo(100000 + s.totalInterest, 0);
  });

  it("zero-rate loan with lump sum: no interest, exact payoff", () => {
    const s = loanSchedule({
      principal: 120000,
      annualRatePercent: 0,
      months: 12,
      prepayment: { lumpSum: 60000, lumpSumMonth: 1 },
    });
    expect(s.monthsTaken).toBe(6);
    expect(s.totalInterest).toBe(0);
    expect(s.totalPayment).toBe(120000);
  });

  it("processing fee adds to effective cost, not to EMI or interest", () => {
    const s = loanSchedule({ ...base, processingFee: 10000 });
    expect(s.initialEmi).toBeCloseTo(12398.57, 1);
    expect(s.effectiveCost).toBeCloseTo(s.totalPayment + 10000, 2);
    expect(s.totalInterest).toBeCloseTo(487828.27, 0);
  });

  it("yearly rows include prepaid and end at zero balance", () => {
    const s = loanSchedule({ ...base, prepayment: { lumpSum: 100000, lumpSumMonth: 12 } });
    expect(s.yearly[0].prepaid).toBe(100000);
    expect(s.yearly[s.yearly.length - 1].balance).toBeCloseTo(0, 2);
  });

  it("invalid input returns an empty schedule", () => {
    expect(loanSchedule({ principal: 0, annualRatePercent: 8.5, months: 120 }).monthly).toEqual([]);
    expect(loanSchedule({ principal: 1000, annualRatePercent: -1, months: 12 }).monthsTaken).toBe(0);
  });
});
