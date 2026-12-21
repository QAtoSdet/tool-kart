import { describe, expect, it } from "vitest";
import { calculateEpf, epfSplit } from "./epf";

describe("epfSplit", () => {
  it("at the ₹25,000 ceiling: employee ₹3,000, EPS ₹2,083, employer EPF ₹917", () => {
    const s = epfSplit({ basicDa: 25000, basis: "ceiling", epsMember: true });
    expect(s.employeeEpf).toBe(3000);
    expect(Math.round(s.employerEps)).toBe(2083);
    expect(Math.round(s.employerEpf)).toBe(917);
    expect(s.edli).toBe(125);
    expect(s.admin).toBe(125);
  });

  it("below the ceiling splits 12% into 8.33% EPS + 3.67% EPF", () => {
    const s = epfSplit({ basicDa: 15000, basis: "ceiling", epsMember: true });
    expect(s.employeeEpf).toBe(1800);
    expect(Math.round(s.employerEps)).toBe(1250);
    expect(Math.round(s.employerEpf)).toBe(550);
  });

  it("ceiling basis caps a higher salary; full basis does not, EPS stays capped", () => {
    const capped = epfSplit({ basicDa: 60000, basis: "ceiling", epsMember: true });
    expect(capped.pfWages).toBe(25000);
    expect(capped.employeeEpf).toBe(3000);
    const full = epfSplit({ basicDa: 60000, basis: "full", epsMember: true });
    expect(full.employeeEpf).toBe(7200);
    expect(Math.round(full.employerEps)).toBe(2083);
    expect(Math.round(full.employerEpf)).toBe(7200 - 2083);
    expect(full.edli).toBe(125);
  });

  it("non-EPS member: full employer 12% goes to EPF", () => {
    const s = epfSplit({ basicDa: 60000, basis: "full", epsMember: false });
    expect(s.employerEps).toBe(0);
    expect(s.employerEpf).toBe(7200);
    expect(s.monthlyToEpf).toBe(14400);
  });
});

describe("calculateEpf", () => {
  const base = {
    monthlyBasicDa: 25000,
    basis: "ceiling" as const,
    epsMember: true,
    vpfMonthly: 0,
    currentBalance: 0,
    currentAge: 30,
    retirementAge: 58,
    annualHikePercent: 0,
    annualRatePercent: 8.25,
  };

  it("projects 28 years with interest and a year table", () => {
    const r = calculateEpf(base);
    expect(r.years).toHaveLength(28);
    expect(r.years[27].ageAtYearEnd).toBe(58);
    expect(r.totalEmployee).toBe(3000 * 12 * 28);
    expect(r.finalBalance).toBeGreaterThan(r.totalEmployee + r.totalEmployerEpf);
    expect(r.totalInterest).toBeGreaterThan(0);
    // Balance is monotonic and equals contributions + interest (rounding).
    const sum = r.totalEmployee + r.totalEmployerEpf + r.totalVpf + r.totalInterest;
    expect(Math.abs(r.finalBalance - sum)).toBeLessThan(50);
  });

  it("zero rate: balance is exactly contributions plus opening balance", () => {
    const r = calculateEpf({ ...base, annualRatePercent: 0, currentBalance: 100000, retirementAge: 31 });
    expect(r.totalInterest).toBe(0);
    expect(r.finalBalance).toBe(100000 + (3000 + 917) * 12);
  });

  it("hike raises later contributions; VPF adds to employee side", () => {
    const r = calculateEpf({ ...base, basis: "full", monthlyBasicDa: 40000, annualHikePercent: 10, vpfMonthly: 5000, retirementAge: 33 });
    expect(r.years[1].monthlyBasicDa).toBe(44000);
    expect(r.years[0].vpfContribution).toBe(60000);
    expect(r.totalVpf).toBe(180000);
  });

  it("flags years where own contribution crosses ₹2.5 lakh", () => {
    const under = calculateEpf(base);
    expect(under.anyYearOverTaxLimit).toBe(false); // ₹36,000/yr
    const over = calculateEpf({ ...base, basis: "full", monthlyBasicDa: 200000 });
    expect(over.anyYearOverTaxLimit).toBe(true); // ₹2,88,000/yr
    expect(over.years[0].estimatedTaxableInterest).toBeGreaterThan(0);
    const vpfOver = calculateEpf({ ...base, vpfMonthly: 20000 });
    expect(vpfOver.anyYearOverTaxLimit).toBe(true); // 36k + 240k > 250k
  });

  it("retirement age at or below current age yields no years, balance kept", () => {
    const r = calculateEpf({ ...base, currentAge: 58, retirementAge: 58, currentBalance: 500000 });
    expect(r.years).toHaveLength(0);
    expect(r.finalBalance).toBe(500000);
  });
});
