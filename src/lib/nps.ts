/**
 * NPS (National Pension System) projection + exit-split math — pure, tested.
 *
 * Exit rules verified 21 Dec 2026 against official sources:
 * - PFRDA press release 19 Dec 2025, "Key amendments in PFRDA (Exits and
 *   Withdrawals under the NPS) Regulations, 2015" (pfrda.org.in): the
 *   Amendment Regulations, 2025 took effect 16 Dec 2025 (consolidated
 *   regulations, pfrda.org.in, footnotes "w.e.f. 16.12.2025").
 *   Non-government (All Citizen + Corporate) normal exit: up to 80% lump
 *   sum, at least 20% annuity (was 60/40). Corpus ≤ ₹8 lakh: 100% lump
 *   sum/SLW/SUR allowed. Corpus > ₹8 lakh and ≤ ₹12 lakh: up to ₹6 lakh
 *   lump sum with the balance as SUR for minimum 6 years or annuity, OR
 *   the 80/20 split. Corpus > ₹12 lakh: 80/20.
 *   All Citizen normal exit now opens after 15 years of subscription or
 *   age 60, whichever is earlier; the 5-year premature-exit lock-in was
 *   removed. Premature exit: up to 20% lump sum, at least 80% annuity;
 *   corpus ≤ ₹5 lakh may be withdrawn 100%. Entry/exit age raised to 85;
 *   automatic continuation (no 15-day intimation).
 *   Government sector normal exit is unchanged at up to 60% lump sum /
 *   at least 40% annuity, with the same ₹8 lakh / ₹8–12 lakh corpus bands
 *   (₹6 lakh + SUR/annuity, or 60/40).
 * - Tax: NPS Trust "Tax benefits under NPS" (npstrust.org.in) and Income
 *   Tax Department pages (incometaxindia.gov.in): 80CCD(1) within the
 *   ₹1.5 lakh 80CCE ceiling, 80CCD(1B) extra ₹50,000 (old regime only for
 *   self-contribution), 80CCD(2) employer contribution up to 10% of
 *   salary (old regime) / 14% (new regime) for non-government employees.
 *   The lump-sum exemption is capped at 60% of the total amount payable
 *   on closure/opting out (section 10(12A) of the 1961 Act; carried into
 *   the Income-tax Act, 2025 from 1 Apr 2026) — it was NOT raised to
 *   match PFRDA's 80%, so the 60–80% slice is taxable at slab rate as
 *   the law reads in Dec 2026. Annuity pension is taxable as income.
 *   No tax benefit on Tier II contributions (except the central-
 *   government Tier II tax-saver scheme under 80C).
 *
 * Projection: monthly contribution at the start of each month, monthly
 * compounding at annualReturn/12 (same convention as src/lib/sip.ts),
 * optional annual step-up of the contribution. NPS is market-linked:
 * the return is an assumption typed by the user, never a guarantee.
 */

export type NpsSector = "non-government" | "government";

export interface NpsInput {
  monthlyContribution: number;
  currentAge: number;
  /** Age at which the corpus is valued (60 default; continuation to 85). */
  retirementAge: number;
  /** Assumed annual return %, market-linked, not guaranteed. */
  annualReturnPercent: number;
  /** Annual increase in monthly contribution %. Default 0. */
  stepUpPercent?: number;
  /** Existing NPS balance that keeps growing. Default 0. */
  existingCorpus?: number;
}

export interface NpsYearRow {
  year: number;
  age: number;
  contribution: number;
  invested: number;
  value: number;
}

export interface NpsResult {
  years: number;
  totalInvested: number;
  estimatedGains: number;
  corpus: number;
  schedule: NpsYearRow[];
}

export function projectNps(input: NpsInput): NpsResult {
  const years = Math.max(0, Math.floor(input.retirementAge) - Math.floor(input.currentAge));
  const stepUp = (input.stepUpPercent ?? 0) / 100;
  const i = input.annualReturnPercent / 12 / 100;
  let balance = Math.max(0, input.existingCorpus ?? 0);
  let invested = balance;
  const schedule: NpsYearRow[] = [];
  for (let y = 1; y <= years; y++) {
    const monthly = input.monthlyContribution * Math.pow(1 + stepUp, y - 1);
    let yearContribution = 0;
    for (let m = 0; m < 12; m++) {
      balance = (balance + monthly) * (1 + i);
      yearContribution += monthly;
    }
    invested += yearContribution;
    schedule.push({
      year: y,
      age: Math.floor(input.currentAge) + y,
      contribution: yearContribution,
      invested,
      value: balance,
    });
  }
  return {
    years,
    totalInvested: invested,
    estimatedGains: balance - invested,
    corpus: balance,
    schedule,
  };
}

export type NpsExitBand = "full-withdrawal" | "small-corpus" | "standard";

export interface NpsExitSplit {
  band: NpsExitBand;
  /** Highest lump-sum % PFRDA permits for this corpus/sector. */
  maxLumpPercent: number;
  /** Lowest annuity % PFRDA requires (0 when full withdrawal allowed). */
  minAnnuityPercent: number;
  lumpSum: number;
  annuityAmount: number;
  /** Part of the lump sum exempt from tax: capped at 60% of corpus. */
  taxFreeLumpSum: number;
  /** Lump-sum slice above 60% of corpus — taxable at slab rate. */
  taxableLumpSum: number;
  /** For the ₹8–12 lakh band: the ₹6 lakh + SUR/annuity alternative. */
  smallCorpusLumpCap: number | null;
}

/**
 * Normal-exit split under the Dec 2025 PFRDA rules. `lumpPercent` is the
 * subscriber's chosen lump-sum share, clamped to what PFRDA permits.
 */
export function npsExitSplit(
  corpus: number,
  sector: NpsSector,
  lumpPercent?: number,
): NpsExitSplit {
  const c = Math.max(0, corpus);
  const standardMax = sector === "government" ? 60 : 80;
  let band: NpsExitBand;
  let maxLumpPercent: number;
  let smallCorpusLumpCap: number | null = null;
  if (c <= 800_000) {
    band = "full-withdrawal";
    maxLumpPercent = 100;
  } else if (c <= 1_200_000) {
    band = "small-corpus";
    maxLumpPercent = standardMax;
    smallCorpusLumpCap = 600_000;
  } else {
    band = "standard";
    maxLumpPercent = standardMax;
  }
  const chosen = Math.min(maxLumpPercent, Math.max(0, lumpPercent ?? maxLumpPercent));
  const lumpSum = (c * chosen) / 100;
  const taxFreeLumpSum = Math.min(lumpSum, c * 0.6);
  return {
    band,
    maxLumpPercent,
    minAnnuityPercent: band === "full-withdrawal" ? 0 : 100 - standardMax,
    lumpSum,
    annuityAmount: c - lumpSum,
    taxFreeLumpSum,
    taxableLumpSum: lumpSum - taxFreeLumpSum,
    smallCorpusLumpCap,
  };
}

/** Premature exit (before normal-exit eligibility): 20/80, full exit ≤ ₹5L. */
export function npsPrematureSplit(corpus: number): {
  fullWithdrawalAllowed: boolean;
  maxLumpSum: number;
  minAnnuity: number;
} {
  const c = Math.max(0, corpus);
  if (c <= 500_000) return { fullWithdrawalAllowed: true, maxLumpSum: c, minAnnuity: 0 };
  return { fullWithdrawalAllowed: false, maxLumpSum: c * 0.2, minAnnuity: c * 0.8 };
}

/** Estimated monthly pension from an annuity purchase at a stated rate. */
export function annuityMonthlyPension(annuityAmount: number, annuityRatePercent: number): number {
  return (Math.max(0, annuityAmount) * Math.max(0, annuityRatePercent)) / 100 / 12;
}

export interface NpsTaxDeduction {
  /** 80CCD(1): within the overall ₹1.5 lakh 80CCE ceiling (old regime). */
  under80ccd1: number;
  /** 80CCD(1B): extra ₹50,000 over the 80CCE ceiling (old regime). */
  under80ccd1b: number;
  /** Total self-contribution deduction in the old regime (max ₹2 lakh). */
  oldRegimeSelfTotal: number;
  /** Self-contribution deduction in the new regime: nil. */
  newRegimeSelfTotal: number;
}

/**
 * Ceiling view of the self-contribution deduction. The 80CCD(1) part is
 * also limited to 10% of salary (employees) / 20% of gross total income
 * (others) and shares the ₹1.5 lakh ceiling with 80C/80CCC — the UI
 * states this; the helper shows the NPS-only maximum.
 */
export function npsTaxDeduction(annualSelfContribution: number): NpsTaxDeduction {
  const self = Math.max(0, annualSelfContribution);
  const under80ccd1 = Math.min(self, 150_000);
  const under80ccd1b = Math.min(Math.max(0, self - under80ccd1), 50_000);
  return {
    under80ccd1,
    under80ccd1b,
    oldRegimeSelfTotal: under80ccd1 + under80ccd1b,
    newRegimeSelfTotal: 0,
  };
}
