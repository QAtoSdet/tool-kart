import { describe, expect, it } from "vitest";
import {
  annuityMonthlyPension,
  npsExitSplit,
  npsPrematureSplit,
  npsTaxDeduction,
  projectNps,
} from "./nps";
import { calculateGratuity, roundedServiceYears, wagesUnderCode } from "./gratuity";

describe("NPS projection", () => {
  it("₹10,000/month age 30→60 at 10% (known value)", () => {
    const r = projectNps({ monthlyContribution: 10000, currentAge: 30, retirementAge: 60, annualReturnPercent: 10 });
    expect(r.years).toBe(30);
    expect(r.totalInvested).toBe(3_600_000);
    expect(Math.round(r.corpus)).toBe(22_793_253);
    expect(r.schedule).toHaveLength(30);
    expect(r.schedule[29].value).toBeCloseTo(r.corpus, 6);
  });
  it("step-up increases invested and corpus", () => {
    const flat = projectNps({ monthlyContribution: 10000, currentAge: 30, retirementAge: 60, annualReturnPercent: 10 });
    const step = projectNps({ monthlyContribution: 10000, currentAge: 30, retirementAge: 60, annualReturnPercent: 10, stepUpPercent: 10 });
    expect(Math.round(step.totalInvested)).toBe(19_739_283);
    expect(Math.round(step.corpus)).toBe(64_197_245);
    expect(step.corpus).toBeGreaterThan(flat.corpus);
  });
  it("zero return returns invested; existing corpus grows", () => {
    const r = projectNps({ monthlyContribution: 1000, currentAge: 59, retirementAge: 60, annualReturnPercent: 0, existingCorpus: 500_000 });
    expect(r.corpus).toBe(512_000);
  });
});

describe("NPS exit split (PFRDA Dec 2025 rules)", () => {
  it("non-government standard corpus: 80/20, tax-free capped at 60%", () => {
    const s = npsExitSplit(10_000_000, "non-government", 80);
    expect(s.band).toBe("standard");
    expect(s.maxLumpPercent).toBe(80);
    expect(s.minAnnuityPercent).toBe(20);
    expect(s.lumpSum).toBe(8_000_000);
    expect(s.annuityAmount).toBe(2_000_000);
    expect(s.taxFreeLumpSum).toBe(6_000_000);
    expect(s.taxableLumpSum).toBe(2_000_000);
  });
  it("choosing 60% lump sum leaves nothing taxable", () => {
    const s = npsExitSplit(10_000_000, "non-government", 60);
    expect(s.taxableLumpSum).toBe(0);
    expect(s.annuityAmount).toBe(4_000_000);
  });
  it("government stays 60/40 and clamps choice", () => {
    const s = npsExitSplit(10_000_000, "government", 80);
    expect(s.maxLumpPercent).toBe(60);
    expect(s.lumpSum).toBe(6_000_000);
    expect(s.taxableLumpSum).toBe(0);
  });
  it("corpus ≤ ₹8 lakh: full withdrawal, tax-free still 60%", () => {
    const s = npsExitSplit(800_000, "non-government", 100);
    expect(s.band).toBe("full-withdrawal");
    expect(s.minAnnuityPercent).toBe(0);
    expect(s.lumpSum).toBe(800_000);
    expect(s.taxFreeLumpSum).toBe(480_000);
    expect(s.taxableLumpSum).toBe(320_000);
  });
  it("₹8–12 lakh band exposes ₹6 lakh SUR alternative", () => {
    const s = npsExitSplit(1_000_000, "non-government");
    expect(s.band).toBe("small-corpus");
    expect(s.smallCorpusLumpCap).toBe(600_000);
    expect(s.maxLumpPercent).toBe(80);
    expect(npsExitSplit(1_200_001, "non-government").band).toBe("standard");
    expect(npsExitSplit(800_001, "government").smallCorpusLumpCap).toBe(600_000);
  });
  it("premature exit 20/80, full at ≤ ₹5 lakh", () => {
    expect(npsPrematureSplit(500_000)).toEqual({ fullWithdrawalAllowed: true, maxLumpSum: 500_000, minAnnuity: 0 });
    const p = npsPrematureSplit(1_000_000);
    expect(p.fullWithdrawalAllowed).toBe(false);
    expect(p.maxLumpSum).toBe(200_000);
    expect(p.minAnnuity).toBe(800_000);
  });
  it("annuity pension and tax deduction ceilings", () => {
    expect(annuityMonthlyPension(2_000_000, 7.5)).toBe(12_500);
    expect(npsTaxDeduction(240_000)).toEqual({
      under80ccd1: 150_000, under80ccd1b: 50_000,
      oldRegimeSelfTotal: 200_000, newRegimeSelfTotal: 0,
    });
    expect(npsTaxDeduction(120_000).oldRegimeSelfTotal).toBe(120_000);
    expect(npsTaxDeduction(180_000).under80ccd1b).toBe(30_000);
  });
});

describe("gratuity", () => {
  it("covered 15/26 known values", () => {
    const g = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 10, months: 0, mode: "covered" });
    expect(g.eligible).toBe(true);
    expect(Math.round(g.payable)).toBe(288_462);
    expect(Math.round(g.taxExempt)).toBe(288_462);
    expect(g.taxable).toBe(0);
    const g5 = calculateGratuity({ monthlyBasicPlusDa: 30000, years: 5, months: 0, mode: "covered" });
    expect(Math.round(g5.payable)).toBe(86_538);
  });
  it("rounding: >6 months counts as a year, exactly 6 does not", () => {
    expect(roundedServiceYears(10, 6)).toBe(10);
    expect(roundedServiceYears(10, 7)).toBe(11);
    const g = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 10, months: 7, mode: "covered" });
    expect(Math.round(g.payable)).toBe(317_308);
  });
  it("5-year eligibility and death/disablement exception", () => {
    const under = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 4, months: 11, mode: "covered" });
    expect(under.eligible).toBe(false);
    expect(under.ineligibleReason).toBe("under-5-years");
    expect(under.payable).toBe(0);
    const death = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 2, months: 0, mode: "covered", reason: "death-disablement" });
    expect(death.eligible).toBe(true);
    expect(Math.round(death.payable)).toBe(57_692);
  });
  it("fixed-term: eligible from 1 year, pro-rata", () => {
    const under = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 0, months: 11, mode: "fixed-term" });
    expect(under.eligible).toBe(false);
    expect(under.ineligibleReason).toBe("under-1-year");
    const g = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 1, months: 6, mode: "fixed-term" });
    expect(g.eligible).toBe(true);
    expect(g.countedYears).toBe(1.5);
    expect(Math.round(g.payable)).toBe(43_269);
  });
  it("not-covered 15/30 and half-average-salary tax exemption", () => {
    const g = calculateGratuity({ monthlyBasicPlusDa: 50000, years: 10, months: 0, mode: "not-covered", averageMonthlySalary: 48000 });
    expect(g.payable).toBe(250_000);
    expect(g.taxExempt).toBe(240_000);
    expect(g.taxable).toBe(10_000);
  });
  it("₹20 lakh ceiling and taxable excess; government fully exempt", () => {
    const g = calculateGratuity({ monthlyBasicPlusDa: 300000, years: 30, months: 0, mode: "covered" });
    expect(g.formulaAmount).toBeGreaterThan(2_000_000);
    expect(g.payable).toBe(2_000_000);
    expect(g.cappedAt20Lakh).toBe(true);
    expect(g.taxExempt).toBe(2_000_000);
    const govt = calculateGratuity({ monthlyBasicPlusDa: 300000, years: 30, months: 0, mode: "covered", government: true, actualReceived: 3_000_000 });
    expect(govt.taxExempt).toBe(3_000_000);
    expect(govt.taxable).toBe(0);
  });
  it("wage definition: at least 50% of total remuneration", () => {
    expect(wagesUnderCode(40000, 100000)).toBe(50000);
    expect(wagesUnderCode(60000, 100000)).toBe(60000);
    expect(wagesUnderCode(40000, 0)).toBe(40000);
  });
});
