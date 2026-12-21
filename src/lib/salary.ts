/**
 * Salary take-home (CTC → in-hand) and HRA exemption helpers.
 *
 * CTC model (all assumptions are editable in the UI and labelled there):
 *   CTC = basic + HRA + special allowance (the balancing figure)
 *       + employer PF contribution + gratuity provision (optional).
 * Gross cash salary = basic + HRA + special. Employer PF and the gratuity
 * provision are employer cost, not cash in hand and not taxable salary now.
 * Take-home = gross cash − employee PF − professional tax − income tax.
 * Income tax reuses the income-tax lib (slabs, 87A rebate + marginal relief,
 * surcharge, cess; FY 2025-26 / AY 2026-27 figures, unchanged for
 * FY 2026-27 per that lib's header). Old-regime deductions modelled here:
 * HRA exemption, 80C (employee PF + user-entered, capped at ₹1.5 lakh) and a
 * user-entered "other deductions" figure. Professional tax is a user-typed
 * monthly amount — deliberately no state table to maintain (rates vary by
 * state and salary slab; some states levy none).
 *
 * PF: 12% of basic for employee and employer, optionally capped at the
 * statutory wage ceiling — ₹25,000/month from 17 Sep 2026 (S.O. 5109(E),
 * Code on Social Security; ₹3,000/month each), shared with the EPF tool
 * via EPF_WAGE_CEILING so the two calculators cannot drift (re-audit fix). The employer's 12% is
 * shown as one total; in practice part of it goes to EPS (pension) with its
 * own ceiling — the split does not change take-home, so it is not modelled.
 * Gratuity provision: 15/26 of monthly basic per year of service ≈ 4.81% of
 * annual basic, the usual CTC provision.
 *
 * HRA city list (verified 21 Dec 2026 on the official Income Tax Department
 * site, incometaxindia.gov.in, "Employees – Benefits allowable" [TY 2026-27]:
 * Schedule III Table Sl. No. 11 & Rule 279 of the Income-tax Rules, 2026 —
 * 50% of salary if the house is in Delhi, Mumbai, Kolkata, Chennai,
 * Hyderabad, Pune, Ahmedabad or Bengaluru, 40% elsewhere; salary = basic +
 * DA forming part of retirement benefits + turnover-based commission).
 * Up to FY 2025-26 (Income-tax Act, 1961 s.10(13A), Rule 2A) only Delhi,
 * Mumbai, Kolkata and Chennai were 50% cities. HRA exemption is old-regime
 * only in both periods.
 */
import { compareRegimes, hraExemption, type Comparison } from "./income-tax";
import { EPF_WAGE_CEILING } from "./epf";

export const PF_RATE = 0.12;
/** Statutory PF wage ceiling, shared with the EPF calculator (single source). */
export const PF_WAGE_CEILING_MONTHLY = EPF_WAGE_CEILING;
/** 15 days' wages per year of service: 15/26 of a month ≈ 4.81% of annual basic. */
export const GRATUITY_PROVISION_RATE = 15 / 26 / 12;

export type HraPeriod = "ty2026-27" | "fy2025-26";

/** Cities where the HRA cap is 50% of salary (basic + DA), by period. */
export const HRA_FIFTY_PERCENT_CITIES: Record<HraPeriod, string[]> = {
  "ty2026-27": ["Delhi", "Mumbai", "Kolkata", "Chennai", "Hyderabad", "Pune", "Ahmedabad", "Bengaluru"],
  "fy2025-26": ["Delhi", "Mumbai", "Kolkata", "Chennai"],
};

/** Every city offered in the picker (the 8 current 50% cities + "other"). */
export const HRA_CITY_OPTIONS = [...HRA_FIFTY_PERCENT_CITIES["ty2026-27"], "Other"] as const;
export type HraCity = (typeof HRA_CITY_OPTIONS)[number];

/** Is the 50%-of-salary HRA cap available for this city in this period? */
export function isFiftyPercentCity(city: string, period: HraPeriod): boolean {
  return HRA_FIFTY_PERCENT_CITIES[period].includes(city);
}

export interface HraCalcInput {
  /** Basic + DA per month (₹). */
  basicPlusDaMonthly: number;
  /** HRA received per month (₹). */
  hraMonthly: number;
  /** Rent paid per month (₹). */
  rentMonthly: number;
  /** Months in the year the rented house was occupied (1–12). */
  months: number;
  city: string;
  period: HraPeriod;
}

export interface HraCalcResult {
  fiftyPercent: boolean;
  /** Annual figures for the occupied period. */
  basicPlusDa: number;
  hraReceived: number;
  rentPaid: number;
  limits: { actualHra: number; rentMinus10PercentBasic: number; percentOfBasic: number };
  exemption: number;
  taxableHra: number;
  /** Which limit binds (the least); "rent" also when rent ≤ 10% of basic. */
  binding: "actualHra" | "rent" | "percentOfBasic";
}

/** Least-of-three HRA exemption for a monthly-input, part-year aware case. */
export function calculateHra(input: HraCalcInput): HraCalcResult {
  const months = Math.min(12, Math.max(0, input.months || 0));
  const basicPlusDa = Math.max(0, input.basicPlusDaMonthly || 0) * months;
  const hraReceived = Math.max(0, input.hraMonthly || 0) * months;
  const rentPaid = Math.max(0, input.rentMonthly || 0) * months;
  const fiftyPercent = isFiftyPercentCity(input.city, input.period);
  const { exemption, limits } = hraExemption({
    basicPlusDa,
    hraReceived,
    rentPaid,
    metro: fiftyPercent,
  });
  const binding =
    exemption === limits.rentMinus10PercentBasic
      ? "rent"
      : exemption === limits.actualHra
        ? "actualHra"
        : "percentOfBasic";
  return {
    fiftyPercent,
    basicPlusDa,
    hraReceived,
    rentPaid,
    limits,
    exemption,
    taxableHra: Math.max(0, hraReceived - exemption),
    binding,
  };
}

export interface SalaryInput {
  /** Annual cost to company (₹). */
  ctc: number;
  /** Basic as a percentage of CTC (editable assumption, commonly 40–50%). */
  basicPercentOfCtc: number;
  /** HRA as a percentage of basic (editable assumption, commonly 40–50%). */
  hraPercentOfBasic: number;
  /** Cap PF wages at the statutory ceiling (₹25,000/month); otherwise 12% of full basic. */
  pfCeiling: boolean;
  /** Include the gratuity provision (≈4.81% of basic) inside CTC. */
  gratuityInCtc: boolean;
  /** Professional tax per month, as typed by the user (₹; 0 if none). */
  professionalTaxMonthly: number;
  /** Rent paid per month, for the old-regime HRA exemption (₹; 0 if none). */
  rentMonthly: number;
  /** City of the rented house, for the HRA 50%/40% cap. */
  city: string;
  /** Other 80C investments beyond employee PF (₹/year). */
  other80C: number;
  /** Other old-regime deductions (80D, home-loan interest, …) as entered (₹/year). */
  otherDeductions: number;
}

export interface RegimeTakeHome {
  tax: number;
  taxableIncome: number;
  takeHomeAnnual: number;
  takeHomeMonthly: number;
}

export interface SalaryResult {
  basic: number;
  hra: number;
  /** Balancing cash allowance; negative means the assumptions exceed CTC. */
  specialAllowance: number;
  employerPf: number;
  employeePf: number;
  gratuityProvision: number;
  /** basic + HRA + special — salary before employee-side deductions. */
  grossCash: number;
  professionalTaxAnnual: number;
  /** Old-regime HRA exemption at the current (TY 2026-27) city list. */
  hraExemptionAmount: number;
  /** 80C allowed: employee PF + other 80C, capped at ₹1,50,000. */
  section80CAllowed: number;
  oldRegimeDeductions: number;
  taxComparison: Comparison;
  newRegime: RegimeTakeHome;
  oldRegime: RegimeTakeHome;
  better: "new" | "old" | "equal";
  /** Take-home under the better regime, as a percentage of CTC. */
  takeHomePercentOfCtc: number;
  /** CTC minus better-regime take-home (deferred PF/gratuity + tax + PT). */
  gapFromCtc: number;
}

const nonNeg = (n: number) => Math.max(0, n || 0);

/** Monthly PF contribution (one side) for a monthly basic. */
export function pfMonthly(basicMonthly: number, ceiling: boolean): number {
  const wage = ceiling
    ? Math.min(nonNeg(basicMonthly), PF_WAGE_CEILING_MONTHLY)
    : nonNeg(basicMonthly);
  return PF_RATE * wage;
}

export function calculateSalary(input: SalaryInput): SalaryResult {
  const ctc = nonNeg(input.ctc);
  const basic = (ctc * nonNeg(input.basicPercentOfCtc)) / 100;
  const hra = (basic * nonNeg(input.hraPercentOfBasic)) / 100;
  const employeePf = pfMonthly(basic / 12, input.pfCeiling) * 12;
  const employerPf = employeePf;
  const gratuityProvision = input.gratuityInCtc ? basic * GRATUITY_PROVISION_RATE : 0;
  const specialAllowance = ctc - basic - hra - employerPf - gratuityProvision;
  const grossCash = basic + hra + specialAllowance;
  const professionalTaxAnnual = nonNeg(input.professionalTaxMonthly) * 12;

  const hraExemptionAmount = calculateHra({
    basicPlusDaMonthly: basic / 12,
    hraMonthly: hra / 12,
    rentMonthly: nonNeg(input.rentMonthly),
    months: 12,
    city: input.city,
    period: "ty2026-27",
  }).exemption;
  const section80CAllowed = Math.min(1_50_000, employeePf + nonNeg(input.other80C));
  const oldRegimeDeductions =
    hraExemptionAmount + section80CAllowed + nonNeg(input.otherDeductions);

  const taxComparison = compareRegimes({
    grossIncome: Math.max(0, grossCash),
    salaried: true,
    ageGroup: "below60",
    oldRegimeDeductions,
  });

  const takeHome = (tax: number, taxableIncome: number): RegimeTakeHome => {
    const annual = grossCash - employeePf - professionalTaxAnnual - tax;
    return { tax, taxableIncome, takeHomeAnnual: annual, takeHomeMonthly: annual / 12 };
  };
  const newRegime = takeHome(taxComparison.newRegime.totalTax, taxComparison.newRegime.taxableIncome);
  const oldRegime = takeHome(taxComparison.oldRegime.totalTax, taxComparison.oldRegime.taxableIncome);
  const betterTakeHome = Math.max(newRegime.takeHomeAnnual, oldRegime.takeHomeAnnual);

  return {
    basic,
    hra,
    specialAllowance,
    employerPf,
    employeePf,
    gratuityProvision,
    grossCash,
    professionalTaxAnnual,
    hraExemptionAmount,
    section80CAllowed,
    oldRegimeDeductions,
    taxComparison,
    newRegime,
    oldRegime,
    better: taxComparison.better,
    takeHomePercentOfCtc: ctc > 0 ? (betterTakeHome / ctc) * 100 : 0,
    gapFromCtc: ctc - betterTakeHome,
  };
}
