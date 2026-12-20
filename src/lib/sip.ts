/**
 * SIP (Systematic Investment Plan) and lumpsum investment math — pure, tested.
 *
 * Regular SIP future value with monthly compounding:
 *   FV = P × [ ((1+i)^n − 1) / i ] × (1+i)
 * where P = monthly investment, i = monthly rate (annual/12/100), n = months.
 * The trailing (1+i) assumes investment at the start of each month.
 *
 * Step-up (growing) SIP: monthly investment increases by stepUpPercent% each year.
 * Lumpsum: one-time investment compounded annually (or monthly).
 * Reverse SIP: given a target future value, calculate the required monthly investment.
 */

/** How often a SIP installment is paid. */
export type SipFrequency = "weekly" | "monthly" | "quarterly" | "yearly";

export const SIP_FREQUENCIES: { value: SipFrequency; label: string; perYear: number }[] = [
  { value: "weekly", label: "Weekly", perYear: 52 },
  { value: "monthly", label: "Monthly", perYear: 12 },
  { value: "quarterly", label: "Quarterly", perYear: 4 },
  { value: "yearly", label: "Yearly", perYear: 1 },
];

const periodsPerYear = (frequency: SipFrequency): number =>
  SIP_FREQUENCIES.find((f) => f.value === frequency)!.perYear;

export interface SipInput {
  /** Amount invested each installment (monthly unless `frequency` says otherwise). */
  monthlyInvestment: number;
  annualRatePercent: number;
  years: number;
  /** How often the installment is paid. Default monthly. */
  frequency?: SipFrequency;
  /**
   * Money already invested that keeps growing alongside the SIP. It compounds at the same rate and
   * the same period as the installments. Default 0.
   */
  existingCorpus?: number;
}

export interface SipResult {
  /** Installments plus any existing corpus. */
  investedAmount: number;
  estimatedReturns: number;
  futureValue: number;
}

/**
 * Future value of a SIP, with the return split evenly across installment periods and compounded each
 * period (monthly: rate/12). Installments are paid at the start of each period.
 */
export function calculateSip({
  monthlyInvestment,
  annualRatePercent,
  years,
  frequency = "monthly",
  existingCorpus = 0,
}: SipInput): SipResult {
  const perYear = periodsPerYear(frequency);
  const n = Math.round(years * perYear);
  if (monthlyInvestment <= 0 || n <= 0) {
    return { investedAmount: 0, estimatedReturns: 0, futureValue: 0 };
  }

  const corpus = Math.max(0, existingCorpus);
  const i = annualRatePercent / perYear / 100;
  const instalments = monthlyInvestment * n;
  const invested = instalments + corpus;

  let futureValue: number;
  if (i === 0) {
    futureValue = invested;
  } else {
    const sipValue = monthlyInvestment * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
    futureValue = sipValue + corpus * Math.pow(1 + i, n);
  }

  return {
    investedAmount: invested,
    estimatedReturns: futureValue - invested,
    futureValue,
  };
}

/**
 * What an amount is worth in today's money after `years` of inflation at `inflationPercent` a year.
 * Returns the value unchanged when there is no inflation to adjust for.
 */
export function realValue(value: number, inflationPercent: number, years: number): number {
  if (!(inflationPercent > 0) || !(years > 0)) return value;
  return value / Math.pow(1 + inflationPercent / 100, years);
}
/** Format a number as Indian Rupees with grouping (no decimals). */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export interface SipYear {
  /** Elapsed years (whole years, plus a final fractional point if the tenure isn't whole). */
  years: number;
  invested: number;
  value: number;
}

/**
 * Invested amount and value at the end of each year, for the growth chart. Built from
 * `calculateSip` itself, so the last point always matches the headline result.
 */
export function sipYearlySchedule(input: SipInput): SipYear[] {
  const months = Math.round(input.years * 12);
  if (input.monthlyInvestment <= 0 || months <= 0) return [];
  const points: number[] = [];
  for (let m = 12; m < months; m += 12) points.push(m);
  points.push(months);
  return points.map((m) => {
    const r = calculateSip({ ...input, years: m / 12 });
    return { years: m / 12, invested: r.investedAmount, value: r.futureValue };
  });
}

// ---------------------------------------------------------------------------
// Step-up SIP (annual increase in monthly investment)
// ---------------------------------------------------------------------------

export interface StepUpSipInput {
  monthlyInvestment: number;
  /** Annual increase in monthly investment, as a percentage (e.g. 10 = 10%). */
  stepUpPercent: number;
  annualRatePercent: number;
  years: number;
  /** Money already invested that keeps growing alongside the SIP (compounded monthly). Default 0. */
  existingCorpus?: number;
}

export interface StepUpSipResult {
  investedAmount: number;
  estimatedReturns: number;
  futureValue: number;
  /** The monthly investment in the final year. */
  finalMonthlyInvestment: number;
}

/**
 * Step-up SIP: the monthly investment grows by `stepUpPercent`% at the start of each year.
 * Calculated year by year, treating each year as a regular SIP segment that grows from the
 * previous year's accumulated corpus.
 */
export function calculateStepUpSip({
  monthlyInvestment,
  stepUpPercent,
  annualRatePercent,
  years,
  existingCorpus = 0,
}: StepUpSipInput): StepUpSipResult {
  const totalMonths = Math.round(years * 12);
  if (monthlyInvestment <= 0 || totalMonths <= 0) {
    return { investedAmount: 0, estimatedReturns: 0, futureValue: 0, finalMonthlyInvestment: monthlyInvestment };
  }

  const monthlyRate = annualRatePercent / 12 / 100;
  const stepFactor = 1 + stepUpPercent / 100;

  const startingCorpus = Math.max(0, existingCorpus);
  let corpus = startingCorpus;
  let totalInvested = startingCorpus;
  let currentMonthly = monthlyInvestment;
  let monthsRemaining = totalMonths;

  while (monthsRemaining > 0) {
    const monthsThisYear = Math.min(12, monthsRemaining);
    // Grow the existing corpus for the months of this year.
    corpus = corpus * Math.pow(1 + monthlyRate, monthsThisYear);
    // Add this year's SIP contributions.
    if (monthlyRate === 0) {
      corpus += currentMonthly * monthsThisYear;
    } else {
      corpus += currentMonthly * ((Math.pow(1 + monthlyRate, monthsThisYear) - 1) / monthlyRate) * (1 + monthlyRate);
    }
    totalInvested += currentMonthly * monthsThisYear;
    monthsRemaining -= monthsThisYear;
    if (monthsRemaining > 0) currentMonthly = currentMonthly * stepFactor;
  }

  return {
    investedAmount: Math.round(totalInvested),
    estimatedReturns: Math.round(corpus - totalInvested),
    futureValue: Math.round(corpus),
    finalMonthlyInvestment: Math.round(currentMonthly),
  };
}

export interface StepUpSipYear {
  years: number;
  invested: number;
  value: number;
  monthlyInvestment: number;
}

/** Year-by-year schedule for the step-up SIP growth chart. */
export function stepUpSipYearlySchedule(input: StepUpSipInput): StepUpSipYear[] {
  const totalMonths = Math.round(input.years * 12);
  if (input.monthlyInvestment <= 0 || totalMonths <= 0) return [];

  const points: number[] = [];
  for (let m = 12; m < totalMonths; m += 12) points.push(m);
  points.push(totalMonths);

  return points.map((m) => {
    const r = calculateStepUpSip({ ...input, years: m / 12 });
    return { years: m / 12, invested: r.investedAmount, value: r.futureValue, monthlyInvestment: r.finalMonthlyInvestment };
  });
}

// ---------------------------------------------------------------------------
// Lumpsum investment
// ---------------------------------------------------------------------------

export interface LumpsumInput {
  principal: number;
  annualRatePercent: number;
  years: number;
}

export interface LumpsumResult {
  principal: number;
  estimatedReturns: number;
  futureValue: number;
}

/**
 * Lumpsum (one-time) investment compounded annually.
 * FV = P × (1 + r)^n, where r = annual rate / 100.
 */
export function calculateLumpsum({ principal, annualRatePercent, years }: LumpsumInput): LumpsumResult {
  if (principal <= 0 || years <= 0) {
    return { principal: 0, estimatedReturns: 0, futureValue: 0 };
  }
  const r = annualRatePercent / 100;
  const fv = r === 0 ? principal : principal * Math.pow(1 + r, years);
  return {
    principal: Math.round(principal),
    estimatedReturns: Math.round(fv - principal),
    futureValue: Math.round(fv),
  };
}

export interface LumpsumYear {
  years: number;
  principal: number;
  value: number;
}

/** Year-by-year schedule for lumpsum growth chart. */
export function lumpsumYearlySchedule(input: LumpsumInput): LumpsumYear[] {
  const years = Math.round(input.years);
  if (input.principal <= 0 || years <= 0) return [];

  const points: number[] = [];
  for (let y = 1; y < years; y++) points.push(y);
  points.push(input.years); // exact tenure (may be fractional from the input)
  return points.map((y) => {
    const r = calculateLumpsum({ ...input, years: y });
    return { years: y, principal: r.principal, value: r.futureValue };
  });
}

// ---------------------------------------------------------------------------
// Reverse SIP (target amount → required monthly investment)
// ---------------------------------------------------------------------------

export interface ReverseSipInput {
  targetAmount: number;
  annualRatePercent: number;
  years: number;
  /** Money already invested that will keep growing towards the target (compounded monthly). Default 0. */
  existingCorpus?: number;
}

export interface ReverseSipResult {
  requiredMonthlyInvestment: number;
  /** Total of the monthly installments only (not the existing corpus). */
  investedAmount: number;
  /** Target minus everything you put in (installments and existing corpus). */
  estimatedReturns: number;
  /** What the existing corpus alone is projected to be worth at the end. 0 when there is none. */
  existingCorpusGrowsTo: number;
}

/**
 * Reverse SIP: given a target future value, compute the monthly SIP needed.
 * Rearranges the standard SIP formula: P = FV × i / [ ((1+i)^n − 1) × (1+i) ].
 * An existing corpus grows on its own, so only the remaining gap has to come from the SIP; if the
 * corpus alone reaches the target, no SIP is needed.
 */
export function calculateReverseSip({
  targetAmount,
  annualRatePercent,
  years,
  existingCorpus = 0,
}: ReverseSipInput): ReverseSipResult {
  const n = Math.round(years * 12);
  if (targetAmount <= 0 || n <= 0) {
    return { requiredMonthlyInvestment: 0, investedAmount: 0, estimatedReturns: 0, existingCorpusGrowsTo: 0 };
  }
  const corpus = Math.max(0, existingCorpus);
  const i = annualRatePercent / 12 / 100;
  const corpusGrowsTo = i === 0 ? corpus : corpus * Math.pow(1 + i, n);
  const gap = Math.max(0, targetAmount - corpusGrowsTo);

  let monthly: number;
  if (gap === 0) {
    monthly = 0;
  } else if (i === 0) {
    monthly = gap / n;
  } else {
    monthly = (gap * i) / ((Math.pow(1 + i, n) - 1) * (1 + i));
  }
  const requiredMonthly = Math.ceil(monthly); // round up so the actual SIP slightly exceeds the target
  const invested = monthly * n;
  return {
    requiredMonthlyInvestment: requiredMonthly,
    investedAmount: Math.round(invested),
    estimatedReturns: Math.round(targetAmount - invested - corpus),
    existingCorpusGrowsTo: Math.round(corpusGrowsTo),
  };
}

// ---------------------------------------------------------------------------
// Return-rate finders ("what return did I get?")
// ---------------------------------------------------------------------------

export interface SipRateInput {
  /** Installment amount (monthly unless `frequency` says otherwise). */
  monthlyInvestment: number;
  years: number;
  /** What the SIP is worth now (or at the end). */
  finalValue: number;
  frequency?: SipFrequency;
}

/**
 * The annual return (nominal, % a year) that makes a SIP of the given installments grow to
 * `finalValue`, in the same model as `calculateSip`, so typing the answer into the SIP calculator
 * reproduces `finalValue`. Found by bisection (the value rises with the rate). Negative when you got
 * back less than you put in. Returns null if the inputs are unusable or the rate would be outside
 * −99% to 1,000%.
 */
export function solveSipRate({ monthlyInvestment, years, finalValue, frequency = "monthly" }: SipRateInput): number | null {
  if (!(monthlyInvestment > 0) || !(years > 0) || !(finalValue > 0)) return null;
  if (Math.round(years * periodsPerYear(frequency)) <= 0) return null;
  const valueAt = (rate: number) => calculateSip({ monthlyInvestment, annualRatePercent: rate, years, frequency }).futureValue;

  let lo = -99;
  let hi = 1000;
  if (finalValue < valueAt(lo) || finalValue > valueAt(hi)) return null;
  for (let step = 0; step < 200; step++) {
    const mid = (lo + hi) / 2;
    if (valueAt(mid) < finalValue) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export interface LumpsumRateInput {
  principal: number;
  years: number;
  finalValue: number;
}

/** CAGR of a one-time investment, in the same annual-compounding model as `calculateLumpsum`. */
export function solveLumpsumRate({ principal, years, finalValue }: LumpsumRateInput): number | null {
  if (!(principal > 0) || !(years > 0) || !(finalValue > 0)) return null;
  return (Math.pow(finalValue / principal, 1 / years) - 1) * 100;
}
// ---------------------------------------------------------------------------
// Equity capital-gains tax estimate (for the "tax on gains" panel)
// ---------------------------------------------------------------------------

/**
 * Official basis (checked 20 Dec 2026): PIB release on Finance (No.2) Act 2024 capital-gains
 * rationalisation — STT-paid listed equity / equity-oriented mutual funds: short-term (held
 * ≤ 1 year) 20% u/s 111A; long-term (held > 1 year) 12.5% u/s 112A on gains above
 * ₹1,25,000 a year. Plus 4% health & education cess on the tax. Surcharge (capped at 15% on
 * such gains) is NOT included; the UI says so.
 * Source: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2036604&reg=3&lang=2
 */
export const EQUITY_LTCG_RATE = 0.125;
export const EQUITY_LTCG_EXEMPTION = 1_25_000;
export const EQUITY_STCG_RATE = 0.2;
export const CAPITAL_GAINS_CESS_RATE = 0.04;

export type HoldingPeriod = "long-term" | "short-term";

export interface EquityTaxEstimate {
  gains: number;
  /** Gains actually taxed after the ₹1.25 lakh LTCG exemption (0 exemption for STCG). */
  taxableGains: number;
  ratePercent: number;
  taxBeforeCess: number;
  cess: number;
  totalTax: number;
  /** Value left after this estimated tax, given the pre-tax future value. */
  afterTaxValue: number;
}

/**
 * Estimate tax if the whole gain were taxed in one year under one holding-period assumption.
 * A real SIP redeems many installments of different ages, so this is a labelled estimate, not
 * a filing figure. Losses (gains ≤ 0) estimate to zero tax.
 */
export function estimateEquityTax(futureValue: number, gains: number, holding: HoldingPeriod): EquityTaxEstimate {
  const g = Math.max(0, gains || 0);
  const taxableGains = holding === "long-term" ? Math.max(0, g - EQUITY_LTCG_EXEMPTION) : g;
  const rate = holding === "long-term" ? EQUITY_LTCG_RATE : EQUITY_STCG_RATE;
  const taxBeforeCess = taxableGains * rate;
  const cess = taxBeforeCess * CAPITAL_GAINS_CESS_RATE;
  const totalTax = Math.round(taxBeforeCess + cess);
  return {
    gains: Math.round(g),
    taxableGains: Math.round(taxableGains),
    ratePercent: rate * 100,
    taxBeforeCess: Math.round(taxBeforeCess),
    cess: Math.round(cess),
    totalTax,
    afterTaxValue: Math.round(futureValue) - totalTax,
  };
}
