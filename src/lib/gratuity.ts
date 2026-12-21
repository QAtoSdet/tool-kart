/**
 * Gratuity math — pure, tested.
 *
 * Law verified 21 Dec 2026 against official sources:
 * - The four Labour Codes were made effective 21 Nov 2025 (PIB release
 *   PRID 2192463, 21 Nov 2025). Gratuity is now Chapter V (sections
 *   53–58) of the Code on Social Security, 2020; the Payment of Gratuity
 *   Act, 1972 stands repealed subject to savings. The Social Security
 *   (Central) Rules, 2026 were notified 8 May 2026 (G.S.R. 344(E));
 *   state-sphere establishments follow their state's rules, which were
 *   still being notified state by state through 2026.
 * - Section 53: gratuity after not less than 5 years' continuous service
 *   on superannuation, retirement/resignation, death/disablement, expiry
 *   of fixed-term contract, or a notified event. The 5-year condition
 *   does not apply on death, disablement or expiry of fixed-term
 *   employment; fixed-term employees are eligible after 1 year, paid
 *   pro-rata (PIB factsheet 22 Nov 2025). Working journalists: 3 years.
 *   Rate: 15 days' wages at the last-drawn rate per completed year or
 *   part in excess of 6 months; monthly-rated: wages × 15/26 × years.
 *   Ceiling: amount notified by the Central Government — ₹20 lakh.
 *   Better terms under award/agreement/contract are preserved (s.53(5)).
 * - Uniform wage definition (PIB factsheet): wages = basic pay + DA +
 *   retaining allowance; if excluded payouts (HRA, bonus, conveyance,
 *   overtime, commission…) exceed 50% of total remuneration, the excess
 *   is added back to wages — so wages are at least 50% of remuneration.
 * - Tax (Income Tax Department, incometaxindia.gov.in, s.10(10)):
 *   government employees fully exempt; non-government covered by the
 *   Gratuity Act/Code: least of (15/26 × last salary × years with
 *   >6-month rounding), ₹20 lakh, gratuity received; not covered: least
 *   of (½ × average salary of last 10 months × completed years),
 *   ₹20 lakh, gratuity received. ₹20 lakh limit since 29 Mar 2018
 *   (S.O. 1420(E) covered; S.O. 1213(E) dated 8 Mar 2019 not covered).
 */

export type GratuityMode = "covered" | "not-covered" | "fixed-term";
export type GratuityReason = "normal" | "death-disablement";

export const GRATUITY_CAP = 2_000_000;

/** Years counted for the 15/26 formula: part-year over 6 months rounds up. */
export function roundedServiceYears(years: number, months: number): number {
  const y = Math.max(0, Math.floor(years));
  const m = Math.min(11, Math.max(0, Math.floor(months)));
  return m > 6 ? y + 1 : y;
}

/**
 * Wages under the Codes' uniform definition: basic + DA (+ retaining
 * allowance), but at least 50% of total remuneration.
 */
export function wagesUnderCode(basicPlusDa: number, totalRemuneration: number): number {
  const basic = Math.max(0, basicPlusDa);
  const total = Math.max(0, totalRemuneration);
  return Math.max(basic, total / 2);
}

export interface GratuityInput {
  /** Last-drawn monthly basic + DA (wages). */
  monthlyBasicPlusDa: number;
  years: number;
  months: number;
  mode: GratuityMode;
  reason?: GratuityReason;
  /** Government employee: gratuity fully tax-exempt. Default false. */
  government?: boolean;
  /** Average monthly salary of last 10 months (not-covered tax). Default: basic+DA. */
  averageMonthlySalary?: number;
  /** Gratuity actually received, if different from the computed amount. */
  actualReceived?: number;
}

export interface GratuityResult {
  eligible: boolean;
  /** Why not eligible, as a stable code the UI localises. */
  ineligibleReason: "under-5-years" | "under-1-year" | null;
  /** Service years used in the formula (rounded, or pro-rata for fixed-term). */
  countedYears: number;
  /** Formula amount before the ₹20 lakh ceiling. */
  formulaAmount: number;
  /** Payable after the statutory ceiling (covered/fixed-term). */
  payable: number;
  cappedAt20Lakh: boolean;
  /** Tax-exempt part under s.10(10). */
  taxExempt: number;
  taxable: number;
}

export function calculateGratuity(input: GratuityInput): GratuityResult {
  const salary = Math.max(0, input.monthlyBasicPlusDa);
  const years = Math.max(0, Math.floor(input.years));
  const months = Math.min(11, Math.max(0, Math.floor(input.months)));
  const totalMonths = years * 12 + months;
  const reason = input.reason ?? "normal";

  let eligible = true;
  let ineligibleReason: GratuityResult["ineligibleReason"] = null;
  if (reason === "normal") {
    if (input.mode === "fixed-term") {
      if (totalMonths < 12) { eligible = false; ineligibleReason = "under-1-year"; }
    } else if (totalMonths < 60) {
      eligible = false; ineligibleReason = "under-5-years";
    }
  }

  const countedYears =
    input.mode === "fixed-term" ? totalMonths / 12 : roundedServiceYears(years, months);
  const divisor = input.mode === "not-covered" ? 30 : 26;
  const formulaAmount = eligible ? (salary * 15 * countedYears) / divisor : 0;
  const payable =
    input.mode === "not-covered" ? formulaAmount : Math.min(formulaAmount, GRATUITY_CAP);
  const received = input.actualReceived ?? payable;

  let taxExempt: number;
  if (input.government) {
    taxExempt = received;
  } else if (input.mode === "not-covered") {
    const avg = Math.max(0, input.averageMonthlySalary ?? salary);
    taxExempt = Math.min(0.5 * avg * years, GRATUITY_CAP, received);
  } else {
    taxExempt = Math.min(
      (salary * 15 * roundedServiceYears(years, months)) / 26,
      GRATUITY_CAP,
      received,
    );
  }
  if (!eligible) taxExempt = Math.min(taxExempt, received);

  return {
    eligible,
    ineligibleReason,
    countedYears,
    formulaAmount,
    payable,
    cappedAt20Lakh: input.mode !== "not-covered" && formulaAmount > GRATUITY_CAP,
    taxExempt,
    taxable: Math.max(0, received - taxExempt),
  };
}
