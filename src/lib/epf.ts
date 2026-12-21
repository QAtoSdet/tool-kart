/**
 * EPF (Employees' Provident Fund) projection maths (Batch E, 21 Dec 2026).
 *
 * Rules verified 21 Dec 2026 against official sources:
 * - Interest 8.25% for FY2024-25 and FY2025-26 (CBT 239th meeting 2 Mar 2026,
 *   PIB; government ratified Jun 2026). FY2026-27 rate not yet declared —
 *   the rate is an editable input, date-stamped on the page.
 * - Statutory wage ceiling ₹25,000/month from 17 Sep 2026 (S.O. 5109(E),
 *   Code on Social Security 2020; PIB). It was ₹15,000 until 16 Sep 2026.
 * - Employee 12% of PF wages; employer 12% split EPS 8.33% of wages up to the
 *   ceiling (max ₹2,083/month at the ₹25,000 ceiling) + balance to EPF.
 *   Members who joined above the ceiling may have no EPS — full employer
 *   share then goes to EPF (epsMember=false).
 * - EDLI 0.5% of wages up to ceiling (max ₹125) and admin charges 0.5% are
 *   employer-paid on top; neither is deducted from salary or credited to EPF.
 * - Tax: interest on the employee's own contribution above ₹2,50,000 in a
 *   financial year is taxable (₹5,00,000 where the employer does not
 *   contribute) — Income-tax Dept guidance / Rule 9D. We only flag years
 *   over the threshold and estimate the taxable slice; the real Rule 9D
 *   two-account computation is EPFO's, not ours.
 *
 * Interest model: EPFO computes interest on the monthly running balance and
 * credits it once a year. We accrue rate/12 each month on the running
 * balance (opening + that month's contributions) and compound annually,
 * which tracks the official method closely but is still an estimate.
 */

export const EPF_DECLARED_RATE_PERCENT = 8.25;
export const EPF_RATE_FY = "2025-26";
export const EPF_WAGE_CEILING = 25000;
export const EPF_OLD_WAGE_CEILING = 15000;
export const EPS_RATE = 0.0833;
export const EMPLOYEE_RATE = 0.12;
export const EMPLOYER_RATE = 0.12;
export const EDLI_RATE = 0.005;
export const ADMIN_RATE = 0.005;
export const TAXABLE_EMPLOYEE_LIMIT = 250000;
export const TAXABLE_EMPLOYEE_LIMIT_NO_EMPLOYER = 500000;

export type ContributionBasis = "ceiling" | "full";

export interface EpfSplit {
  /** Wages contributions are calculated on. */
  pfWages: number;
  employeeEpf: number;
  employerEps: number;
  employerEpf: number;
  /** Employee + employer EPF credited to the PF account each month. */
  monthlyToEpf: number;
  /** Employer-paid on top, never deducted from salary. */
  edli: number;
  admin: number;
}

/** Monthly contribution split for a given basic+DA. */
export function epfSplit(args: {
  basicDa: number;
  basis: ContributionBasis;
  epsMember: boolean;
  ceiling?: number;
}): EpfSplit {
  const ceiling = args.ceiling ?? EPF_WAGE_CEILING;
  const wages = Math.max(0, args.basicDa);
  const pfWages = args.basis === "ceiling" ? Math.min(wages, ceiling) : wages;
  const employeeEpf = pfWages * EMPLOYEE_RATE;
  const employerTotal = pfWages * EMPLOYER_RATE;
  // EPFO rounds the EPS diversion to the nearest rupee (8.33% of ₹25,000
  // is ₹2,082.50, credited as ₹2,083; employer EPF is the ₹917 balance).
  const employerEps = args.epsMember
    ? Math.round(Math.min(wages, ceiling) * EPS_RATE)
    : 0;
  const employerEpf = Math.max(0, employerTotal - employerEps);
  return {
    pfWages,
    employeeEpf,
    employerEps,
    employerEpf,
    monthlyToEpf: employeeEpf + employerEpf,
    edli: Math.min(wages, ceiling) * EDLI_RATE,
    admin: pfWages * ADMIN_RATE,
  };
}

export interface EpfYear {
  year: number;
  ageAtYearEnd: number;
  monthlyBasicDa: number;
  employeeContribution: number;
  employerEpfContribution: number;
  vpfContribution: number;
  epsContribution: number;
  interest: number;
  balance: number;
  /** Employee's own contribution crossed the ₹2.5L tax threshold this year. */
  overTaxLimit: boolean;
  /** Rough estimate of taxable interest for the year (Rule 9D is EPFO's). */
  estimatedTaxableInterest: number;
}

export interface EpfInput {
  monthlyBasicDa: number;
  basis: ContributionBasis;
  epsMember: boolean;
  /** Extra voluntary contribution, ₹/month (in addition to the 12%). */
  vpfMonthly: number;
  currentBalance: number;
  currentAge: number;
  retirementAge: number;
  annualHikePercent: number;
  annualRatePercent: number;
  ceiling?: number;
}

export interface EpfResult {
  years: EpfYear[];
  finalBalance: number;
  totalEmployee: number;
  totalEmployerEpf: number;
  totalVpf: number;
  totalEps: number;
  totalInterest: number;
  splitNow: EpfSplit;
  anyYearOverTaxLimit: boolean;
}

export function calculateEpf(input: EpfInput): EpfResult {
  const years = Math.max(0, Math.min(50, Math.round(input.retirementAge - input.currentAge)));
  const monthlyRate = Math.max(0, input.annualRatePercent) / 100 / 12;
  let balance = Math.max(0, input.currentBalance);
  let basicDa = Math.max(0, input.monthlyBasicDa);
  const rows: EpfYear[] = [];
  let totalEmployee = 0;
  let totalEmployerEpf = 0;
  let totalVpf = 0;
  let totalEps = 0;
  let totalInterest = 0;
  // Running taxable-account approximation for the Rule 9D flag: excess
  // employee contributions accumulate and earn interest that is taxable.
  let taxableAccount = 0;

  for (let y = 1; y <= years; y++) {
    const split = epfSplit({
      basicDa,
      basis: input.basis,
      epsMember: input.epsMember,
      ceiling: input.ceiling,
    });
    const vpf = Math.max(0, input.vpfMonthly);
    const monthlyCredit = split.monthlyToEpf + vpf;
    let yearInterest = 0;
    for (let m = 0; m < 12; m++) {
      balance += monthlyCredit;
      yearInterest += balance * monthlyRate;
    }
    balance += yearInterest;
    const employeeYear = split.employeeEpf * 12;
    const vpfYear = vpf * 12;
    const ownYear = employeeYear + vpfYear;
    const excess = Math.max(0, ownYear - TAXABLE_EMPLOYEE_LIMIT);
    // Interest on the taxable account: opening taxable balance earns a full
    // year; this year's excess earns roughly half a year on average.
    const estimatedTaxableInterest =
      excess > 0 || taxableAccount > 0
        ? (taxableAccount + excess / 2) * (Math.max(0, input.annualRatePercent) / 100)
        : 0;
    taxableAccount += excess + estimatedTaxableInterest;
    rows.push({
      year: y,
      ageAtYearEnd: input.currentAge + y,
      monthlyBasicDa: Math.round(basicDa),
      employeeContribution: Math.round(employeeYear),
      employerEpfContribution: Math.round(split.employerEpf * 12),
      vpfContribution: Math.round(vpfYear),
      epsContribution: Math.round(split.employerEps * 12),
      interest: Math.round(yearInterest),
      balance: Math.round(balance),
      overTaxLimit: ownYear > TAXABLE_EMPLOYEE_LIMIT,
      estimatedTaxableInterest: Math.round(estimatedTaxableInterest),
    });
    totalEmployee += employeeYear;
    totalEmployerEpf += split.employerEpf * 12;
    totalVpf += vpfYear;
    totalEps += split.employerEps * 12;
    totalInterest += yearInterest;
    basicDa *= 1 + Math.max(0, input.annualHikePercent) / 100;
  }

  return {
    years: rows,
    finalBalance: Math.round(balance),
    totalEmployee: Math.round(totalEmployee),
    totalEmployerEpf: Math.round(totalEmployerEpf),
    totalVpf: Math.round(totalVpf),
    totalEps: Math.round(totalEps),
    totalInterest: Math.round(totalInterest),
    splitNow: epfSplit({
      basicDa: input.monthlyBasicDa,
      basis: input.basis,
      epsMember: input.epsMember,
      ceiling: input.ceiling,
    }),
    anyYearOverTaxLimit: rows.some((r) => r.overTaxLimit),
  };
}
