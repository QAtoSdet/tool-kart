/**
 * EMI (Equated Monthly Instalment) math — pure and unit-tested.
 *
 * Standard reducing-balance formula:
 *   EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 * where P = principal, r = monthly interest rate (annual / 12 / 100),
 * n = number of monthly instalments. Handles the r = 0 edge case.
 */

export interface EmiInput {
  /** Loan principal amount. */
  principal: number;
  /** Annual interest rate as a percentage, e.g. 8.5 for 8.5%. */
  annualRatePercent: number;
  /** Tenure in months. */
  months: number;
}

export interface EmiResult {
  emi: number;
  totalPayment: number;
  totalInterest: number;
}

export function calculateEmi({ principal, annualRatePercent, months }: EmiInput): EmiResult {
  if (principal <= 0 || months <= 0) {
    return { emi: 0, totalPayment: 0, totalInterest: 0 };
  }

  const r = annualRatePercent / 12 / 100;

  let emi: number;
  if (r === 0) {
    emi = principal / months;
  } else {
    const pow = Math.pow(1 + r, months);
    emi = (principal * r * pow) / (pow - 1);
  }

  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;
  return { emi, totalPayment, totalInterest };
}

export interface AmortizationRow {
  month: number;
  principalPaid: number;
  interestPaid: number;
  /** Extra principal prepaid in the period (loanSchedule only). */
  prepaid?: number;
  balance: number;
}

/**
 * Yearly amortization summary: how much principal vs interest is paid each year,
 * and the remaining balance at year end. Useful without overwhelming the UI with
 * a per-month table.
 */
export function yearlyAmortization(input: EmiInput): AmortizationRow[] {
  const { principal, annualRatePercent, months } = input;
  if (principal <= 0 || months <= 0) return [];

  const r = annualRatePercent / 12 / 100;
  const { emi } = calculateEmi(input);

  const rows: AmortizationRow[] = [];
  let balance = principal;
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    let principalComponent = emi - interest;
    // Final instalment: clamp to remaining balance to avoid tiny rounding drift.
    if (m === months || principalComponent > balance) {
      principalComponent = balance;
    }
    balance -= principalComponent;
    yearPrincipal += principalComponent;
    yearInterest += interest;

    if (m % 12 === 0 || m === months) {
      rows.push({
        month: m,
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        balance: Math.max(0, balance),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }
  return rows;
}

/** Format a number as Indian Rupees with grouping (e.g. ₹1,23,456). */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export type PrepaymentStrategy = "reduce-tenure" | "reduce-emi";

export interface PrepaymentInput {
  /** One-time extra principal payment (₹), paid with the EMI of `lumpSumMonth`. */
  lumpSum?: number;
  /** Month (1-based) in which the lump sum is paid. */
  lumpSumMonth?: number;
  /** Extra principal paid every month on top of the EMI (₹). */
  extraMonthly?: number;
  /**
   * What a prepayment does: keep the EMI and finish sooner ("reduce-tenure"),
   * or keep the original end date and recompute a lower EMI ("reduce-emi").
   */
  strategy?: PrepaymentStrategy;
}

export interface LoanScheduleInput extends EmiInput {
  prepayment?: PrepaymentInput;
  /** One-time processing fee (₹), paid upfront — not financed, added to effective cost. */
  processingFee?: number;
}

export interface MonthlyRow {
  month: number;
  /** EMI charged that month (falls after a reduce-EMI prepayment). */
  emi: number;
  principalPaid: number;
  interestPaid: number;
  /** Extra principal prepaid that month (lump sum + extra monthly, capped at balance). */
  prepaid: number;
  balance: number;
}

export interface LoanSchedule {
  /** EMI before any prepayment. */
  initialEmi: number;
  /** EMI in the final month charged (lower under reduce-EMI). */
  finalEmi: number;
  /** Months actually taken to clear the loan. */
  monthsTaken: number;
  totalInterest: number;
  /** EMI payments + all prepayments actually made. */
  totalPayment: number;
  /** Prepayments actually made (capped when they clear the loan). */
  totalPrepaid: number;
  processingFee: number;
  /** totalPayment + processingFee: the full cost of the loan. */
  effectiveCost: number;
  /** Interest saved versus the same loan with no prepayment (>= 0). */
  interestSaved: number;
  /** Months saved versus the original tenure (>= 0). */
  monthsSaved: number;
  monthly: MonthlyRow[];
  yearly: AmortizationRow[];
}

/**
 * Month-by-month simulation with optional prepayment.
 *
 * Order within a month: interest accrues on the opening balance, the EMI's
 * principal component is paid, then any prepayment (extra monthly, plus the
 * lump sum in its month) is applied to the remaining balance, capped so the
 * balance never goes negative. Under "reduce-emi" the EMI is then recomputed
 * over the months left in the original tenure; under "reduce-tenure" the EMI
 * is unchanged and the loan simply ends earlier. The final EMI is trimmed to
 * balance + interest so totals reconcile exactly.
 */
export function loanSchedule(input: LoanScheduleInput): LoanSchedule {
  const { principal, annualRatePercent, months } = input;
  const fee = Math.max(0, input.processingFee ?? 0);
  const empty: LoanSchedule = {
    initialEmi: 0,
    finalEmi: 0,
    monthsTaken: 0,
    totalInterest: 0,
    totalPayment: 0,
    totalPrepaid: 0,
    processingFee: fee,
    effectiveCost: fee,
    interestSaved: 0,
    monthsSaved: 0,
    monthly: [],
    yearly: [],
  };
  if (principal <= 0 || months <= 0 || annualRatePercent < 0) return empty;

  const r = annualRatePercent / 12 / 100;
  const baseline = calculateEmi(input);
  let emi = baseline.emi;
  const lumpSum = Math.max(0, input.prepayment?.lumpSum ?? 0);
  const lumpSumMonth = Math.max(1, Math.round(input.prepayment?.lumpSumMonth ?? 12));
  const extraMonthly = Math.max(0, input.prepayment?.extraMonthly ?? 0);
  const strategy = input.prepayment?.strategy ?? "reduce-tenure";

  const monthly: MonthlyRow[] = [];
  let balance = principal;
  let totalInterest = 0;
  let totalPayment = 0;
  let totalPrepaid = 0;

  // Hard cap: prepayment can only shorten the loan, never extend it.
  for (let m = 1; m <= months && balance > 0.005; m++) {
    const interest = balance * r;
    // Final instalment (or balance smaller than the EMI's principal part):
    // pay exactly what is owed.
    let principalComponent = emi - interest;
    let chargedEmi = emi;
    if (principalComponent >= balance || m === months) {
      principalComponent = balance;
      chargedEmi = balance + interest;
    }
    balance -= principalComponent;

    let prepaid = 0;
    if (balance > 0) {
      const wanted = extraMonthly + (m === lumpSumMonth ? lumpSum : 0);
      prepaid = Math.min(wanted, balance);
      balance -= prepaid;
    }

    totalInterest += interest;
    totalPayment += chargedEmi + prepaid;
    totalPrepaid += prepaid;
    monthly.push({
      month: m,
      emi: chargedEmi,
      principalPaid: principalComponent,
      interestPaid: interest,
      prepaid,
      balance: Math.max(0, balance),
    });

    if (prepaid > 0 && balance > 0.005 && strategy === "reduce-emi" && m < months) {
      emi = calculateEmi({
        principal: balance,
        annualRatePercent,
        months: months - m,
      }).emi;
    }
  }

  const yearly: AmortizationRow[] = [];
  let yPrincipal = 0;
  let yInterest = 0;
  let yPrepaid = 0;
  monthly.forEach((row, i) => {
    yPrincipal += row.principalPaid;
    yInterest += row.interestPaid;
    yPrepaid += row.prepaid;
    if (row.month % 12 === 0 || i === monthly.length - 1) {
      yearly.push({
        month: row.month,
        principalPaid: yPrincipal,
        interestPaid: yInterest,
        prepaid: yPrepaid,
        balance: row.balance,
      });
      yPrincipal = 0;
      yInterest = 0;
      yPrepaid = 0;
    }
  });

  return {
    initialEmi: baseline.emi,
    finalEmi: monthly.length ? monthly[monthly.length - 1].emi : 0,
    monthsTaken: monthly.length,
    totalInterest,
    totalPayment,
    totalPrepaid,
    processingFee: fee,
    effectiveCost: totalPayment + fee,
    interestSaved: Math.max(0, baseline.totalInterest - totalInterest),
    monthsSaved: Math.max(0, months - monthly.length),
    monthly,
    yearly,
  };
}
