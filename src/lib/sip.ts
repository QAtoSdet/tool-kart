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

export interface SipInput {
  monthlyInvestment: number;
  annualRatePercent: number;
  years: number;
}

export interface SipResult {
  investedAmount: number;
  estimatedReturns: number;
  futureValue: number;
}

export function calculateSip({
  monthlyInvestment,
  annualRatePercent,
  years,
}: SipInput): SipResult {
  const n = Math.round(years * 12);
  if (monthlyInvestment <= 0 || n <= 0) {
    return { investedAmount: 0, estimatedReturns: 0, futureValue: 0 };
  }

  const i = annualRatePercent / 12 / 100;
  const invested = monthlyInvestment * n;

  let futureValue: number;
  if (i === 0) {
    futureValue = invested;
  } else {
    futureValue = monthlyInvestment * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
  }

  return {
    investedAmount: invested,
    estimatedReturns: futureValue - invested,
    futureValue,
  };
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
}: StepUpSipInput): StepUpSipResult {
  const totalMonths = Math.round(years * 12);
  if (monthlyInvestment <= 0 || totalMonths <= 0) {
    return { investedAmount: 0, estimatedReturns: 0, futureValue: 0, finalMonthlyInvestment: monthlyInvestment };
  }

  const monthlyRate = annualRatePercent / 12 / 100;
  const stepFactor = 1 + stepUpPercent / 100;

  let corpus = 0;
  let totalInvested = 0;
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
}

export interface ReverseSipResult {
  requiredMonthlyInvestment: number;
  investedAmount: number;
  estimatedReturns: number;
}

/**
 * Reverse SIP: given a target future value, compute the monthly SIP needed.
 * Rearranges the standard SIP formula: P = FV × i / [ ((1+i)^n − 1) × (1+i) ]
 */
export function calculateReverseSip({ targetAmount, annualRatePercent, years }: ReverseSipInput): ReverseSipResult {
  const n = Math.round(years * 12);
  if (targetAmount <= 0 || n <= 0) {
    return { requiredMonthlyInvestment: 0, investedAmount: 0, estimatedReturns: 0 };
  }
  const i = annualRatePercent / 12 / 100;
  let monthly: number;
  if (i === 0) {
    monthly = targetAmount / n;
  } else {
    monthly = (targetAmount * i) / ((Math.pow(1 + i, n) - 1) * (1 + i));
  }
  const invested = monthly * n;
  return {
    requiredMonthlyInvestment: Math.ceil(monthly), // round up so the actual SIP slightly exceeds target
    investedAmount: Math.round(invested),
    estimatedReturns: Math.round(targetAmount - invested),
  };
}
