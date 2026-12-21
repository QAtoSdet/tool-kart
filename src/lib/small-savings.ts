/**
 * PPF + Sukanya Samriddhi (SSY) small-savings math — pure, tested.
 *
 * Rules modelled (Public Provident Fund Scheme 2019 / Sukanya Samriddhi
 * Account Scheme 2019, via India Post; rates notified quarterly by the
 * Ministry of Finance, Department of Economic Affairs):
 * - Interest is calculated monthly on the lowest balance between the close
 *   of the 5th day and the end of the month, and credited once a year.
 *   So a deposit made on or before the 5th earns interest for that month;
 *   a deposit after the 5th starts earning from the next month. The
 *   `timing` input models exactly that choice, honestly.
 * - PPF: ₹500–₹1,50,000 per financial year, 15-year term from the end of
 *   the opening financial year, extendable in 5-year blocks.
 * - SSY: girl child (opened before age 10), ₹250–₹1,50,000 per financial
 *   year, deposits for 15 years from opening, maturity at 21 years.
 * - Rates are reviewed every quarter; the defaults below are the rates
 *   notified for Oct–Dec 2026 (DEA office memorandum F.No.1/4/2019-NS
 *   dated 30 Sep 2026, rates unchanged from Jul–Sep 2026). The calculator
 *   assumes the chosen rate stays constant — an estimate, not a promise.
 */

export type SmallSavingsScheme = "ppf" | "ssy";
export type DepositFrequency = "monthly" | "yearly" | "one-time";
/** Deposit on/before the 5th of the month, or after the 5th. */
export type DepositTiming = "by-5th" | "after-5th";

export interface SchemeConfig {
  scheme: SmallSavingsScheme;
  /** Rate notified for Oct–Dec 2026 (% p.a.), DEA memo 30 Sep 2026. */
  notifiedRatePercent: number;
  minAnnualDeposit: number;
  maxAnnualDeposit: number;
  /** Years over which deposits may be made in the base term. */
  depositYears: number;
  /** Base maturity in years from opening. */
  maturityYears: number;
}

export const SCHEMES: Record<SmallSavingsScheme, SchemeConfig> = {
  ppf: {
    scheme: "ppf",
    notifiedRatePercent: 7.1,
    minAnnualDeposit: 500,
    maxAnnualDeposit: 150000,
    depositYears: 15,
    maturityYears: 15,
  },
  ssy: {
    scheme: "ssy",
    notifiedRatePercent: 8.2,
    minAnnualDeposit: 250,
    maxAnnualDeposit: 150000,
    depositYears: 15,
    maturityYears: 21,
  },
};

/** Quarter the default rates were notified for — shown on-page, date-stamped. */
export const RATE_QUARTER = "Oct–Dec 2026";

export interface SmallSavingsInput {
  scheme: SmallSavingsScheme;
  /** Amount per deposit (per month / per year / one-time). */
  amount: number;
  frequency: DepositFrequency;
  annualRatePercent: number;
  /**
   * Total years to maturity. PPF: 15, or 20/25/30… with 5-year extension
   * blocks. SSY: fixed 21 (input ignored beyond validation).
   */
  totalYears: number;
  /** Years deposits continue. SSY: 1–15. PPF extension: totalYears when
   *  extending with deposits, 15 when extending without. One-time: 1. */
  depositYears: number;
  timing: DepositTiming;
}

export interface SmallSavingsYear {
  year: number;
  /** Deposited during this year. */
  deposit: number;
  /** Cumulative deposits up to and including this year. */
  invested: number;
  /** Interest credited at the end of this year. */
  interest: number;
  /** Balance at the end of this year. */
  balance: number;
}

export interface SmallSavingsResult {
  totalInvested: number;
  interestEarned: number;
  maturityValue: number;
  /** Deposit total in a full deposit year (for limit checks). */
  annualDeposit: number;
  schedule: SmallSavingsYear[];
}

export function annualDepositOf(amount: number, frequency: DepositFrequency): number {
  return frequency === "monthly" ? amount * 12 : amount;
}

/**
 * Year-by-year projection. Monthly interest uses the lowest-balance rule:
 * with deposits by the 5th, month m's eligible balance includes that
 * month's deposit; after the 5th it does not. A yearly deposit by 5 April
 * earns a full year; after 5 April it misses April (11 months). A one-time
 * deposit follows the same April rule in year 1.
 */
export function calculateSmallSavings(input: SmallSavingsInput): SmallSavingsResult {
  const rate = input.annualRatePercent / 100;
  const totalYears = Math.max(1, Math.round(input.totalYears));
  const depositYears = Math.min(totalYears, Math.max(0, Math.round(input.depositYears)));
  const by5th = input.timing === "by-5th";

  let balance = 0;
  let invested = 0;
  const schedule: SmallSavingsYear[] = [];

  for (let year = 1; year <= totalYears; year++) {
    const depositing =
      input.frequency === "one-time" ? year === 1 : year <= depositYears;
    let deposit = 0;
    let eligibleMonths = 0; // sum of monthly eligible balances

    if (depositing && input.frequency === "monthly") {
      deposit = input.amount * 12;
      for (let month = 0; month < 12; month++) {
        eligibleMonths += balance + input.amount * (by5th ? month + 1 : month);
      }
    } else if (depositing) {
      // Yearly or one-time lump: by 5 April earns 12 months, later earns 11.
      deposit = input.amount;
      eligibleMonths = balance * 12 + input.amount * (by5th ? 12 : 11);
    } else {
      eligibleMonths = balance * 12;
    }

    const interest = (eligibleMonths * rate) / 12;
    balance = balance + deposit + interest;
    invested += deposit;
    schedule.push({ year, deposit, invested, interest, balance });
  }

  return {
    totalInvested: invested,
    interestEarned: balance - invested,
    maturityValue: balance,
    annualDeposit: annualDepositOf(input.amount, input.frequency),
    schedule,
  };
}
