import { describe, expect, it } from "vitest";
import { EPF_WAGE_CEILING } from "./epf";
import {
  PF_WAGE_CEILING_MONTHLY,
  calculateHra,
  calculateSalary,
  isFiftyPercentCity,
  pfMonthly,
  type SalaryInput,
} from "./salary";

const base: SalaryInput = {
  ctc: 1_200_000,
  basicPercentOfCtc: 50,
  hraPercentOfBasic: 50,
  pfCeiling: true,
  gratuityInCtc: true,
  professionalTaxMonthly: 200,
  rentMonthly: 25_000,
  city: "Bengaluru",
  other80C: 0,
  otherDeductions: 0,
};

describe("HRA city list by period", () => {
  it("TY 2026-27 has eight 50% cities (Rule 279, verified on incometaxindia.gov.in)", () => {
    for (const city of ["Delhi", "Mumbai", "Kolkata", "Chennai", "Hyderabad", "Pune", "Ahmedabad", "Bengaluru"]) {
      expect(isFiftyPercentCity(city, "ty2026-27"), city).toBe(true);
    }
    expect(isFiftyPercentCity("Other", "ty2026-27")).toBe(false);
    expect(isFiftyPercentCity("Jaipur", "ty2026-27")).toBe(false);
  });

  it("FY 2025-26 keeps the classic four 50% cities", () => {
    for (const city of ["Delhi", "Mumbai", "Kolkata", "Chennai"]) {
      expect(isFiftyPercentCity(city, "fy2025-26"), city).toBe(true);
    }
    for (const city of ["Hyderabad", "Pune", "Ahmedabad", "Bengaluru"]) {
      expect(isFiftyPercentCity(city, "fy2025-26"), city).toBe(false);
    }
  });
});

describe("calculateHra (least of three)", () => {
  it("rent limb binds: basic+DA ₹50k/mo, HRA ₹25k, rent ₹25k, Bengaluru TY 2026-27", () => {
    const r = calculateHra({
      basicPlusDaMonthly: 50_000, hraMonthly: 25_000, rentMonthly: 25_000,
      months: 12, city: "Bengaluru", period: "ty2026-27",
    });
    expect(r.limits).toEqual({
      actualHra: 300_000,
      rentMinus10PercentBasic: 240_000,
      percentOfBasic: 300_000,
    });
    expect(r.exemption).toBe(240_000);
    expect(r.taxableHra).toBe(60_000);
    expect(r.binding).toBe("rent");
  });

  it("Bengaluru gains ₹60,000 from the Apr 2026 city-list change at rent ₹30k/mo", () => {
    const input = {
      basicPlusDaMonthly: 50_000, hraMonthly: 25_000, rentMonthly: 30_000,
      months: 12, city: "Bengaluru",
    } as const;
    const before = calculateHra({ ...input, period: "fy2025-26" });
    const after = calculateHra({ ...input, period: "ty2026-27" });
    expect(before.exemption).toBe(240_000); // 40% cap binds
    expect(before.binding).toBe("percentOfBasic");
    expect(after.exemption).toBe(300_000);
    expect(after.exemption - before.exemption).toBe(60_000);
  });

  it("no rent paid means no exemption, however large the HRA", () => {
    const r = calculateHra({
      basicPlusDaMonthly: 50_000, hraMonthly: 25_000, rentMonthly: 0,
      months: 12, city: "Delhi", period: "ty2026-27",
    });
    expect(r.exemption).toBe(0);
    expect(r.taxableHra).toBe(300_000);
  });

  it("rent at or below 10% of basic+DA means no exemption", () => {
    const r = calculateHra({
      basicPlusDaMonthly: 50_000, hraMonthly: 25_000, rentMonthly: 5_000,
      months: 12, city: "Mumbai", period: "ty2026-27",
    });
    expect(r.exemption).toBe(0);
  });

  it("actual HRA binds when HRA is small; part-year scales all limbs", () => {
    const r = calculateHra({
      basicPlusDaMonthly: 50_000, hraMonthly: 10_000, rentMonthly: 30_000,
      months: 6, city: "Other", period: "ty2026-27",
    });
    expect(r.limits.actualHra).toBe(60_000);
    expect(r.exemption).toBe(60_000);
    expect(r.binding).toBe("actualHra");
    expect(r.basicPlusDa).toBe(300_000);
  });
});

describe("pfMonthly", () => {
  it("invariant: salary PF ceiling is the EPF ceiling (single source, no drift)", () => {
    expect(PF_WAGE_CEILING_MONTHLY).toBe(EPF_WAGE_CEILING);
    expect(PF_WAGE_CEILING_MONTHLY).toBe(25_000);
  });
  it("caps at ₹3,000/month with the ₹25,000 wage ceiling (from 17 Sep 2026)", () => {
    expect(pfMonthly(50_000, true)).toBe(3_000);
    expect(pfMonthly(10_000, true)).toBe(1_200);
  });
  it("is 12% of full basic without the ceiling", () => {
    expect(pfMonthly(50_000, false)).toBe(6_000);
  });
});

describe("calculateSalary", () => {
  it("₹12L CTC default structure: breakup sums back to CTC", () => {
    const r = calculateSalary(base);
    expect(r.basic).toBe(600_000);
    expect(r.hra).toBe(300_000);
    expect(r.employeePf).toBe(36_000);
    expect(r.employerPf).toBe(36_000);
    expect(Math.round(r.gratuityProvision)).toBe(28_846);
    expect(Math.round(r.specialAllowance)).toBe(235_154);
    expect(
      Math.round(r.basic + r.hra + r.specialAllowance + r.employerPf + r.gratuityProvision),
    ).toBe(1_200_000);
    expect(Math.round(r.grossCash)).toBe(1_135_154);
  });

  it("₹12L CTC: new-regime tax is nil (87A), take-home ≈ ₹91,396/month", () => {
    const r = calculateSalary(base);
    expect(r.hraExemptionAmount).toBe(240_000);
    expect(r.newRegime.tax).toBe(0);
    expect(Math.round(r.newRegime.takeHomeMonthly)).toBe(91_396);
    expect(Math.round(r.newRegime.takeHomeAnnual)).toBe(1_096_754);
    // Old regime, even with ₹2.4L HRA exemption, pays tax here.
    expect(r.oldRegime.tax).toBe(77_304);
    expect(r.better).toBe("new");
    expect(r.takeHomePercentOfCtc).toBeCloseTo(91.4, 1);
    expect(Math.round(r.gapFromCtc)).toBe(103_246);
  });

  it("without the PF ceiling, PF is 12% of full basic and special shrinks", () => {
    const r = calculateSalary({ ...base, pfCeiling: false });
    expect(r.employeePf).toBe(72_000);
    expect(Math.round(r.specialAllowance)).toBe(199_154);
  });

  it("gratuity toggle moves the provision into special allowance", () => {
    const withG = calculateSalary(base);
    const without = calculateSalary({ ...base, gratuityInCtc: false });
    expect(without.gratuityProvision).toBe(0);
    expect(Math.round(without.specialAllowance - withG.specialAllowance)).toBe(28_846);
  });

  it("80C is capped at ₹1.5 lakh including employee PF", () => {
    const r = calculateSalary({ ...base, other80C: 200_000 });
    expect(r.section80CAllowed).toBe(150_000);
  });

  it("₹6L CTC, no rent/PT: both regimes nil tax, in-hand ≈ ₹42,798/month", () => {
    const r = calculateSalary({
      ...base, ctc: 600_000, rentMonthly: 0, city: "Other", professionalTaxMonthly: 0,
    });
    expect(r.newRegime.tax).toBe(0);
    expect(r.oldRegime.tax).toBe(0);
    expect(r.better).toBe("equal");
    expect(Math.round(r.newRegime.takeHomeMonthly)).toBe(42_798);
  });

  it("₹25L CTC: new regime still wins on these assumptions", () => {
    const r = calculateSalary({ ...base, ctc: 2_500_000 });
    expect(r.newRegime.tax).toBe(293_515);
    expect(r.oldRegime.tax).toBe(473_586);
    expect(Math.round(r.newRegime.takeHomeMonthly)).toBe(172_666);
    expect(r.better).toBe("new");
  });

  it("professional tax is taken exactly as typed (no state table)", () => {
    const a = calculateSalary({ ...base, professionalTaxMonthly: 0 });
    const b = calculateSalary({ ...base, professionalTaxMonthly: 250 });
    expect(a.newRegime.takeHomeAnnual - b.newRegime.takeHomeAnnual).toBe(3_000);
  });

  it("assumptions exceeding CTC surface as a negative special allowance", () => {
    const r = calculateSalary({ ...base, basicPercentOfCtc: 90, hraPercentOfBasic: 50 });
    expect(r.specialAllowance).toBeLessThan(0);
  });
});
