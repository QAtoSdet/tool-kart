/**
 * Loan eligibility (FOIR) math — pure and unit-tested.
 *
 * Method lenders commonly use (a convention, not a law): total fixed
 * obligations — existing EMIs plus the proposed new EMI — are capped at a
 * share of net monthly income called FOIR (Fixed Obligation to Income
 * Ratio). There is no RBI-mandated FOIR; each lender sets its own slab by
 * income, employer category, credit score and product. Published Indian
 * bank/HFC eligibility guides cluster around 40–50% at lower incomes,
 * about 50% as the common default, and 55–65% for higher incomes where the
 * absolute surplus left over is large (checked 21 December 2026). The
 * calculator therefore defaults to 50% and lets the user slide 30–70%.
 *
 *   affordable EMI = max(0, (income + co-applicant income) × FOIR − existing EMIs)
 *   max loan       = affordable EMI × (1 − (1 + r)^−n) / r
 *
 * The second line is the standard reducing-balance EMI formula solved for
 * principal (the inverse of calculateEmi in emi.ts; a round-trip test pins
 * the two together).
 *
 * For home loans a second, regulatory cap sits on top: RBI's loan-to-value
 * (LTV) limits for individual housing loans — up to 90% for loans up to
 * ₹30 lakh, 80% above ₹30 lakh and up to ₹75 lakh, 75% above ₹75 lakh
 * (RBI Master Circular – Housing Finance, RBI/2024-25/11 dated 2 April
 * 2024, para 3(a), read on rbi.org.in 21 December 2026; stamp duty and
 * registration are kept out of the property cost except for homes costing
 * up to ₹10 lakh). The band is set by the loan amount, not the property
 * price. Lenders may lend less than the cap; the cap is a ceiling.
 */

export interface LoanEligibilityInput {
  /** Net (take-home) monthly income of the applicant (₹). */
  monthlyIncome: number;
  /** Net monthly income of a co-applicant whose income is pooled (₹). */
  coApplicantIncome?: number;
  /** Existing EMIs and other fixed monthly obligations (₹). */
  existingEmis: number;
  /** FOIR cap as a percentage of pooled income, e.g. 50 for 50%. */
  foirPercent: number;
  /** Annual interest rate as a percentage, e.g. 8.5 for 8.5%. */
  annualRatePercent: number;
  /** Tenure in months. */
  months: number;
}

export interface LoanEligibilityResult {
  /** Applicant + co-applicant income the FOIR cap is applied to. */
  pooledIncome: number;
  /** FOIR ceiling on ALL EMIs together (existing + new). */
  foirCapEmi: number;
  /** Room left for the new EMI after existing obligations (>= 0). */
  maxAffordableEmi: number;
  /** Largest loan that EMI supports at the given rate/tenure. */
  maxLoan: number;
  /** Total interest over the tenure if the max loan is taken. */
  totalInterest: number;
  /** Existing obligations as a share of pooled income (%). */
  existingFoirPercent: number;
  /** True when existing obligations already meet/exceed the FOIR cap. */
  obligationsExceedCap: boolean;
}

/**
 * Largest principal whose EMI equals `emi` — inverse of calculateEmi.
 * Handles the r = 0 edge case (principal = EMI × months).
 */
export function principalFromEmi(emi: number, annualRatePercent: number, months: number): number {
  if (emi <= 0 || months <= 0 || annualRatePercent < 0) return 0;
  const r = annualRatePercent / 12 / 100;
  if (r === 0) return emi * months;
  return (emi * (1 - Math.pow(1 + r, -months))) / r;
}

export function calculateLoanEligibility(input: LoanEligibilityInput): LoanEligibilityResult {
  const pooledIncome = Math.max(0, input.monthlyIncome) + Math.max(0, input.coApplicantIncome ?? 0);
  const existing = Math.max(0, input.existingEmis);
  const foir = Math.min(100, Math.max(0, input.foirPercent));
  const foirCapEmi = (pooledIncome * foir) / 100;
  const maxAffordableEmi = Math.max(0, foirCapEmi - existing);
  const maxLoan = principalFromEmi(maxAffordableEmi, input.annualRatePercent, input.months);
  return {
    pooledIncome,
    foirCapEmi,
    maxAffordableEmi,
    maxLoan,
    totalInterest: Math.max(0, maxAffordableEmi * Math.max(0, input.months) - maxLoan),
    existingFoirPercent: pooledIncome > 0 ? (existing / pooledIncome) * 100 : 0,
    obligationsExceedCap: existing >= foirCapEmi && foirCapEmi >= 0 && pooledIncome > 0,
  };
}

export interface SensitivityCell {
  annualRatePercent: number;
  years: number;
  maxLoan: number;
}

/**
 * Max-loan sensitivity grid: rows are rates around the chosen rate,
 * columns are tenures. The affordable EMI is held fixed — only the
 * rate/tenure conversion changes.
 */
export function sensitivityTable(
  maxAffordableEmi: number,
  rates: number[],
  yearsList: number[],
): SensitivityCell[][] {
  return rates.map((annualRatePercent) =>
    yearsList.map((years) => ({
      annualRatePercent,
      years,
      maxLoan: principalFromEmi(maxAffordableEmi, annualRatePercent, years * 12),
    })),
  );
}

/**
 * RBI LTV cap (%) for an individual housing loan of this size
 * (Master Circular – Housing Finance, para 3(a); see header).
 */
export function homeLoanLtvCapPercent(loanAmount: number): number {
  if (loanAmount <= 3_000_000) return 90;
  if (loanAmount <= 7_500_000) return 80;
  return 75;
}

/** Minimum property value that supports this loan under the RBI LTV cap. */
export function minPropertyValueForLoan(loanAmount: number): number {
  if (loanAmount <= 0) return 0;
  return loanAmount / (homeLoanLtvCapPercent(loanAmount) / 100);
}

/**
 * Indicative FOIR bands as published in Indian lender eligibility guides
 * (convention, not law — see header). Shown on the page so the slider
 * default is explainable; the user's lender slab prevails.
 */
export const FOIR_BANDS = [
  { incomeLabel: "Up to about ₹50,000/month", foirLabel: "40–50%" },
  { incomeLabel: "₹50,000 – ₹1,00,000/month", foirLabel: "45–55%" },
  { incomeLabel: "Above ₹1,00,000/month", foirLabel: "50–65%" },
] as const;
