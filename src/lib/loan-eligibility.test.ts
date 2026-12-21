import { describe, expect, it } from "vitest";
import {
  calculateLoanEligibility,
  homeLoanLtvCapPercent,
  minPropertyValueForLoan,
  principalFromEmi,
  sensitivityTable,
} from "./loan-eligibility";
import { calculateEmi } from "./emi";

describe("loan eligibility (FOIR)", () => {
  it("default example: ₹1L income, ₹10k existing, 50% FOIR, 8.5%, 20y", () => {
    const r = calculateLoanEligibility({
      monthlyIncome: 100_000,
      existingEmis: 10_000,
      foirPercent: 50,
      annualRatePercent: 8.5,
      months: 240,
    });
    expect(r.pooledIncome).toBe(100_000);
    expect(r.foirCapEmi).toBe(50_000);
    expect(r.maxAffordableEmi).toBe(40_000);
    expect(Math.round(r.maxLoan)).toBe(4_609_234);
    expect(r.obligationsExceedCap).toBe(false);
  });

  it("inverse EMI round-trips against the EMI lib", () => {
    for (const [emi, rate, months] of [
      [40_000, 8.5, 240],
      [12_345, 11.25, 60],
      [86_782, 8.5, 360],
      [5_000, 0, 36],
    ] as const) {
      const principal = principalFromEmi(emi, rate, months);
      const back = calculateEmi({ principal, annualRatePercent: rate, months });
      expect(back.emi).toBeCloseTo(emi, 6);
    }
  });

  it("obligations at or above the FOIR cap leave zero eligibility", () => {
    const at = calculateLoanEligibility({
      monthlyIncome: 80_000, existingEmis: 40_000, foirPercent: 50,
      annualRatePercent: 9, months: 240,
    });
    expect(at.maxAffordableEmi).toBe(0);
    expect(at.maxLoan).toBe(0);
    expect(at.obligationsExceedCap).toBe(true);

    const over = calculateLoanEligibility({
      monthlyIncome: 80_000, existingEmis: 55_000, foirPercent: 50,
      annualRatePercent: 9, months: 240,
    });
    expect(over.maxAffordableEmi).toBe(0);
    expect(over.maxLoan).toBe(0);
    expect(over.existingFoirPercent).toBeCloseTo(68.75);
  });

  it("co-applicant income pools before the FOIR cap", () => {
    const solo = calculateLoanEligibility({
      monthlyIncome: 60_000, existingEmis: 0, foirPercent: 50,
      annualRatePercent: 8.5, months: 240,
    });
    const pooled = calculateLoanEligibility({
      monthlyIncome: 60_000, coApplicantIncome: 40_000, existingEmis: 10_000,
      foirPercent: 50, annualRatePercent: 8.5, months: 240,
    });
    expect(pooled.pooledIncome).toBe(100_000);
    expect(pooled.maxAffordableEmi).toBe(40_000);
    expect(pooled.maxLoan).toBeGreaterThan(solo.maxLoan);
    // Same affordable EMI as the ₹1L-solo default example.
    expect(Math.round(pooled.maxLoan)).toBe(4_609_234);
  });

  it("zero rate: max loan is EMI × months; zero income is zero", () => {
    expect(principalFromEmi(10_000, 0, 120)).toBe(1_200_000);
    const r = calculateLoanEligibility({
      monthlyIncome: 0, existingEmis: 0, foirPercent: 50,
      annualRatePercent: 8.5, months: 240,
    });
    expect(r.maxLoan).toBe(0);
  });

  it("sensitivity table holds EMI fixed and moves the right way", () => {
    const grid = sensitivityTable(40_000, [7.5, 8.5, 9.5], [15, 20, 25, 30]);
    expect(grid).toHaveLength(3);
    expect(Math.round(grid[1][1].maxLoan)).toBe(4_609_234); // 8.5%, 20y
    // Higher rate → smaller loan; longer tenure → larger loan.
    expect(grid[0][1].maxLoan).toBeGreaterThan(grid[1][1].maxLoan);
    expect(grid[2][1].maxLoan).toBeLessThan(grid[1][1].maxLoan);
    expect(grid[1][3].maxLoan).toBeGreaterThan(grid[1][0].maxLoan);
  });

  it("RBI LTV caps by loan size (Master Circular – Housing Finance 3(a))", () => {
    expect(homeLoanLtvCapPercent(3_000_000)).toBe(90);
    expect(homeLoanLtvCapPercent(3_000_001)).toBe(80);
    expect(homeLoanLtvCapPercent(7_500_000)).toBe(80);
    expect(homeLoanLtvCapPercent(7_500_001)).toBe(75);
    // Default-example loan sits in the 80% band.
    expect(Math.round(minPropertyValueForLoan(4_609_234))).toBe(5_761_543);
    expect(minPropertyValueForLoan(0)).toBe(0);
  });
});
