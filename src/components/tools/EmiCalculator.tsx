"use client";

import { trackShareLinkCopy } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  loanSchedule,
  formatINR,
  type AmortizationRow,
  type PrepaymentStrategy,
} from "@/lib/emi";
import { percentOf } from "@/lib/chart";
import { fill } from "@/lib/i18n";
import { SplitBar } from "@/components/charts/SplitBar";
import { StackedColumns } from "@/components/charts/StackedColumns";

const PRINCIPAL_COLOR = "bg-blue-600 dark:bg-blue-500";
const INTEREST_COLOR = "bg-amber-400 dark:bg-amber-500";
const FEE_COLOR = "bg-rose-400 dark:bg-rose-500";

/** Every visible string, so the Hindi page can reuse the widget. Templates use {placeholders}. */
export interface EmiLabels {
  loanAmount: string;
  rate: string;
  tenureYears: string;
  tenureMonths: string;
  yearsUnit: string;
  monthsUnit: string;
  presetsHeading: string;
  presetHome: string;
  presetCar: string;
  presetPersonal: string;
  presetNote: string;
  sliderLoan: string;
  sliderRate: string;
  sliderTenure: string;
  fee: string;
  feeHint: string;
  prepayHeading: string;
  lumpSum: string;
  lumpMonth: string;
  extraMonthly: string;
  strategy: string;
  reduceTenure: string;
  reduceEmi: string;
  strategyHint: string;
  errorAmount: string;
  errorRate: string;
  errorTenure: string;
  errorTenureHigh: string;
  errorFee: string;
  errorLump: string;
  errorLumpMonth: string;
  errorExtra: string;
  monthlyEmi: string;
  /** {emi} after a reduce-EMI prepayment. */
  newEmi: string;
  totalInterest: string;
  totalPayable: string;
  effectiveCost: string;
  /** {amount} saved versus no prepayment. */
  interestSaved: string;
  /** {n} months saved. */
  monthsSaved: string;
  /** {n} months to clear the loan. */
  payoffMonths: string;
  whereHeading: string;
  splitLabel: string;
  principal: string;
  interest: string;
  feeSegment: string;
  eachYearHeading: string;
  yearlyHeading: string;
  monthlyHeading: string;
  showMonthly: string;
  hideMonthly: string;
  year: string;
  month: string;
  emiCol: string;
  principalPaid: string;
  interestPaid: string;
  prepaidCol: string;
  balance: string;
  yearAxis: string;
  summaryOne: string;
  summaryMany: string;
  copyResult: string;
  copyLink: string;
  copied: string;
  notAdvice: string;
}

export const ENGLISH_EMI_LABELS: EmiLabels = {
  loanAmount: "Loan amount (₹)",
  rate: "Interest rate (% p.a.)",
  tenureYears: "Tenure (years)",
  tenureMonths: "Tenure (months)",
  yearsUnit: "Years",
  monthsUnit: "Months",
  presetsHeading: "Start from an example",
  presetHome: "Home loan example",
  presetCar: "Car loan example",
  presetPersonal: "Personal loan example",
  presetNote: "Examples set the amount and tenure only — enter your own rate; no lender rate is implied.",
  sliderLoan: "Loan amount slider",
  sliderRate: "Interest rate slider",
  sliderTenure: "Tenure slider (months)",
  fee: "Processing fee (₹, optional)",
  feeHint: "One-time fee paid upfront. Added to the effective cost, not to the EMI.",
  prepayHeading: "Prepayment (optional)",
  lumpSum: "One-time prepayment (₹)",
  lumpMonth: "Paid in month",
  extraMonthly: "Extra payment every month (₹)",
  strategy: "Prepayment should",
  reduceTenure: "Reduce tenure (same EMI)",
  reduceEmi: "Reduce EMI (same end date)",
  strategyHint:
    "Reduce tenure keeps the EMI and finishes sooner — usually saves more interest. Reduce EMI recomputes a lower EMI after each prepayment and keeps the original end date. Check your lender's prepayment charges first.",
  errorAmount: "Enter a loan amount greater than 0.",
  errorRate: "Enter an interest rate between 0 and 100.",
  errorTenure: "Enter a tenure greater than 0.",
  errorTenureHigh: "Tenure is capped at 50 years (600 months) here.",
  errorFee: "Processing fee can't be negative.",
  errorLump: "One-time prepayment can't be negative.",
  errorLumpMonth: "Prepayment month must be within the loan tenure.",
  errorExtra: "Extra monthly payment can't be negative.",
  monthlyEmi: "Monthly EMI",
  newEmi: "EMI after prepayment: {emi}",
  totalInterest: "Total interest",
  totalPayable: "Total payable",
  effectiveCost: "Effective cost incl. fee",
  interestSaved: "Interest saved by prepaying: {amount}",
  monthsSaved: "Loan finishes {n} months early",
  payoffMonths: "Loan cleared in {n} months",
  whereHeading: "Where your money goes",
  splitLabel: "Total payable split into principal, interest and processing fee",
  principal: "Principal",
  interest: "Interest",
  feeSegment: "Processing fee",
  eachYearHeading: "Each year's payments",
  yearlyHeading: "Yearly breakdown",
  monthlyHeading: "Monthly schedule",
  showMonthly: "Show monthly schedule",
  hideMonthly: "Hide monthly schedule",
  year: "Year",
  month: "Month",
  emiCol: "EMI",
  principalPaid: "Principal paid",
  interestPaid: "Interest paid",
  prepaidCol: "Prepaid",
  balance: "Balance",
  yearAxis: "Y{n}",
  summaryOne: "Chart of yearly payments: {share}% of what you pay goes to interest.",
  summaryMany:
    "Chart of yearly payments split into principal and interest over {years} years. In year 1, {first}% of what you pay goes to interest; by the final year it is {last}%.",
  copyResult: "Copy result",
  copyLink: "Copy shareable link",
  copied: "Copied!",
  notAdvice:
    "Estimate only, not financial advice. Your lender's exact EMI, fees and prepayment rules decide the real figures.",
};

/** Screen-reader summary of the yearly chart: how the interest share falls over the loan. */
export function emiChartSummary(rows: AmortizationRow[], labels: EmiLabels = ENGLISH_EMI_LABELS): string {
  const share = (r: AmortizationRow) =>
    percentOf(r.interestPaid, r.interestPaid + r.principalPaid + (r.prepaid ?? 0));
  const first = rows[0];
  const last = rows[rows.length - 1];
  if (rows.length === 1) return fill(labels.summaryOne, { share: share(first) });
  return fill(labels.summaryMany, { years: rows.length, first: share(first), last: share(last) });
}

function Stat({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div
        className={
          "text-2xl font-bold tabular-nums " +
          (highlight ? "text-blue-600 dark:text-blue-400" : "text-slate-900 dark:text-white")
        }
      >
        {value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

const PRESETS = [
  { key: "presetHome" as const, principal: "5000000", years: "20" },
  { key: "presetCar" as const, principal: "800000", years: "7" },
  { key: "presetPersonal" as const, principal: "500000", years: "5" },
];

export function EmiCalculator({ labels = ENGLISH_EMI_LABELS }: { labels?: EmiLabels }) {
  const [principal, setPrincipal] = useState("1000000");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("10");
  const [tenureUnit, setTenureUnit] = useState<"years" | "months">("years");
  const [fee, setFee] = useState("");
  const [lump, setLump] = useState("");
  const [lumpMonth, setLumpMonth] = useState("12");
  const [extra, setExtra] = useState("");
  const [strategy, setStrategy] = useState<PrepaymentStrategy>("reduce-tenure");
  const [showMonthly, setShowMonthly] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Shareable state: ?p=&r=&m=&fee=&lump=&lm=&extra=&s=tenure|emi (read once, never written).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const num = (k: string) => {
      const v = q.get(k);
      return v !== null && v !== "" && Number.isFinite(Number(v)) ? v : null;
    };
    const p = num("p");
    if (p) setPrincipal(p);
    const r = num("r");
    if (r) setRate(r);
    const m = num("m");
    if (m) {
      setTenure(m);
      setTenureUnit("months");
    }
    const f = num("fee");
    if (f) setFee(f);
    const l = num("lump");
    if (l) setLump(l);
    const lm = num("lm");
    if (lm) setLumpMonth(lm);
    const e = num("extra");
    if (e) setExtra(e);
    if (q.get("s") === "emi") setStrategy("reduce-emi");
  }, []);

  const months = Math.round(Number(tenure) * (tenureUnit === "years" ? 12 : 1));

  const { schedule, error } = useMemo(() => {
    if (!principal || !rate || !tenure) return { schedule: null, error: null };
    const p = Number(principal);
    const r = Number(rate);
    const f = fee === "" ? 0 : Number(fee);
    const l = lump === "" ? 0 : Number(lump);
    const lm = Number(lumpMonth);
    const e = extra === "" ? 0 : Number(extra);
    if (!(p > 0)) return { schedule: null, error: labels.errorAmount };
    if (!(r >= 0) || r > 100) return { schedule: null, error: labels.errorRate };
    if (!(months >= 1)) return { schedule: null, error: labels.errorTenure };
    if (months > 600) return { schedule: null, error: labels.errorTenureHigh };
    if (!(f >= 0)) return { schedule: null, error: labels.errorFee };
    if (!(l >= 0)) return { schedule: null, error: labels.errorLump };
    if (l > 0 && (!(lm >= 1) || lm > months)) return { schedule: null, error: labels.errorLumpMonth };
    if (!(e >= 0)) return { schedule: null, error: labels.errorExtra };
    return {
      schedule: loanSchedule({
        principal: p,
        annualRatePercent: r,
        months,
        processingFee: f,
        prepayment: { lumpSum: l, lumpSumMonth: lm || 12, extraMonthly: e, strategy },
      }),
      error: null,
    };
  }, [principal, rate, tenure, months, fee, lump, lumpMonth, extra, strategy, labels]);

  const switchUnit = (unit: "years" | "months") => {
    if (unit === tenureUnit) return;
    const v = Number(tenure);
    if (Number.isFinite(v) && v > 0) {
      setTenure(unit === "months" ? String(Math.round(v * 12)) : String(Math.round((v / 12) * 100) / 100));
    }
    setTenureUnit(unit);
  };

  const copyLink = async () => {
    const q = new URLSearchParams({ p: principal, r: rate, m: String(months) });
    if (fee) q.set("fee", fee);
    if (lump) {
      q.set("lump", lump);
      q.set("lm", lumpMonth);
    }
    if (extra) q.set("extra", extra);
    if (strategy === "reduce-emi") q.set("s", "emi");
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q}`);
      trackShareLinkCopy();
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch {
      // Clipboard may be blocked; ignore silently like CopyButton.
    }
  };

  const rows = schedule?.yearly ?? [];
  const hasPrepaid = (schedule?.totalPrepaid ?? 0) > 0;
  const copyText = schedule
    ? [
        `${labels.loanAmount}: ${formatINR(Number(principal))}`,
        `${labels.rate}: ${rate}%`,
        `${labels.tenureMonths}: ${months}`,
        `${labels.monthlyEmi}: ${formatINR(schedule.initialEmi)}`,
        `${labels.totalInterest}: ${formatINR(schedule.totalInterest)}`,
        `${labels.totalPayable}: ${formatINR(schedule.totalPayment)}`,
        ...(schedule.processingFee > 0
          ? [`${labels.effectiveCost}: ${formatINR(schedule.effectiveCost)}`]
          : []),
        ...(hasPrepaid
          ? [fill(labels.interestSaved, { amount: formatINR(schedule.interestSaved) })]
          : []),
      ].join("\n")
    : "";

  const toggleBtn = (active: boolean) =>
    "inline-flex min-h-11 items-center rounded-full px-3 py-1 text-sm font-medium " +
    (active
      ? "bg-blue-600 text-white dark:bg-blue-500"
      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200");

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{labels.presetsHeading}</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              className={toggleBtn(false)}
              onClick={() => {
                setPrincipal(preset.principal);
                setTenure(preset.years);
                setTenureUnit("years");
              }}
            >
              {labels[preset.key]}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{labels.presetNote}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={labels.loanAmount} htmlFor="principal">
          <Input
            id="principal"
            money
            min={0}
            inputMode="numeric"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
          />
          <input
            type="range"
            aria-label={labels.sliderLoan}
            className="w-full accent-blue-600"
            min={10000}
            max={10000000}
            step={10000}
            value={Math.min(10000000, Math.max(10000, Number(principal) || 10000))}
            onChange={(e) => setPrincipal(e.target.value)}
          />
        </Field>
        <Field label={labels.rate} htmlFor="rate">
          <Input
            id="rate"
            type="number"
            min={0}
            step="0.1"
            inputMode="decimal"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
          />
          <input
            type="range"
            aria-label={labels.sliderRate}
            className="w-full accent-blue-600"
            min={0}
            max={20}
            step={0.1}
            value={Math.min(20, Math.max(0, Number(rate) || 0))}
            onChange={(e) => setRate(e.target.value)}
          />
        </Field>
        <Field label={tenureUnit === "years" ? labels.tenureYears : labels.tenureMonths} htmlFor="tenure">
          <Input
            id="tenure"
            type="number"
            min={0}
            step={tenureUnit === "years" ? "0.5" : "1"}
            inputMode="decimal"
            value={tenure}
            onChange={(e) => setTenure(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={tenureUnit === "years"}
              className={toggleBtn(tenureUnit === "years")}
              onClick={() => switchUnit("years")}
            >
              {labels.yearsUnit}
            </button>
            <button
              type="button"
              aria-pressed={tenureUnit === "months"}
              className={toggleBtn(tenureUnit === "months")}
              onClick={() => switchUnit("months")}
            >
              {labels.monthsUnit}
            </button>
          </div>
          <input
            type="range"
            aria-label={labels.sliderTenure}
            className="w-full accent-blue-600"
            min={6}
            max={360}
            step={6}
            value={Math.min(360, Math.max(6, months || 6))}
            onChange={(e) => {
              setTenure(e.target.value);
              setTenureUnit("months");
            }}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={labels.fee} htmlFor="fee" hint={labels.feeHint}>
          <Input money id="fee" type="number" min={0} inputMode="numeric" value={fee} onChange={(e) => setFee(e.target.value)} />
        </Field>
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.prepayHeading}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={labels.lumpSum} htmlFor="lump">
            <Input money id="lump" type="number" min={0} inputMode="numeric" value={lump} onChange={(e) => setLump(e.target.value)} />
          </Field>
          <Field label={labels.lumpMonth} htmlFor="lump-month">
            <Input
              id="lump-month"
              type="number"
              min={1}
              inputMode="numeric"
              value={lumpMonth}
              onChange={(e) => setLumpMonth(e.target.value)}
            />
          </Field>
          <Field label={labels.extraMonthly} htmlFor="extra">
            <Input money id="extra" type="number" min={0} inputMode="numeric" value={extra} onChange={(e) => setExtra(e.target.value)} />
          </Field>
        </div>
        <p className="mb-2 mt-4 text-sm font-medium text-slate-700 dark:text-slate-200">{labels.strategy}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={strategy === "reduce-tenure"}
            className={toggleBtn(strategy === "reduce-tenure")}
            onClick={() => setStrategy("reduce-tenure")}
          >
            {labels.reduceTenure}
          </button>
          <button
            type="button"
            aria-pressed={strategy === "reduce-emi"}
            className={toggleBtn(strategy === "reduce-emi")}
            onClick={() => setStrategy("reduce-emi")}
          >
            {labels.reduceEmi}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{labels.strategyHint}</p>
      </Card>

      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}

      {schedule ? (
        <div aria-live="polite" className="space-y-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={formatINR(schedule.initialEmi)} label={labels.monthlyEmi} highlight />
            <Stat value={formatINR(schedule.totalInterest)} label={labels.totalInterest} />
            <Stat
              value={formatINR(schedule.processingFee > 0 ? schedule.effectiveCost : schedule.totalPayment)}
              label={schedule.processingFee > 0 ? labels.effectiveCost : labels.totalPayable}
            />
          </div>
          <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-200">
            <li>{fill(labels.payoffMonths, { n: schedule.monthsTaken })}</li>
            {hasPrepaid ? <li>{fill(labels.interestSaved, { amount: formatINR(schedule.interestSaved) })}</li> : null}
            {hasPrepaid && schedule.monthsSaved > 0 ? (
              <li>{fill(labels.monthsSaved, { n: schedule.monthsSaved })}</li>
            ) : null}
            {hasPrepaid && strategy === "reduce-emi" && schedule.finalEmi < schedule.initialEmi ? (
              <li>{fill(labels.newEmi, { emi: formatINR(schedule.finalEmi) })}</li>
            ) : null}
          </ul>
          <div className="flex flex-wrap justify-end gap-2">
            <CopyButton value={copyText} label={labels.copyResult} copiedLabel={labels.copied} />
            <button
              type="button"
              onClick={copyLink}
              aria-live="polite"
              className="inline-flex min-h-11 items-center rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {linkCopied ? labels.copied : labels.copyLink}
            </button>
          </div>

          {rows.length > 0 ? (
            <Card>
              <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.whereHeading}</h2>
              <SplitBar
                label={labels.splitLabel}
                segments={[
                  { label: labels.principal, value: Number(principal), colorClass: PRINCIPAL_COLOR },
                  { label: labels.interest, value: schedule.totalInterest, colorClass: INTEREST_COLOR },
                  ...(schedule.processingFee > 0
                    ? [{ label: labels.feeSegment, value: schedule.processingFee, colorClass: FEE_COLOR }]
                    : []),
                ]}
              />
              <h3 className="mb-2 mt-6 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {labels.eachYearHeading}
              </h3>
              <StackedColumns
                summary={emiChartSummary(rows, labels)}
                series={[
                  { name: labels.principal, colorClass: PRINCIPAL_COLOR },
                  { name: labels.interest, colorClass: INTEREST_COLOR },
                ]}
                columns={rows.map((row, i) => ({
                  label: fill(labels.yearAxis, { n: i + 1 }),
                  values: [row.principalPaid + (row.prepaid ?? 0), row.interestPaid],
                }))}
              />
            </Card>
          ) : null}

          {rows.length > 0 ? (
            <Card>
              <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.yearlyHeading}</h2>
              <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                <table className="w-full text-sm">
                  <caption className="sr-only">{labels.yearlyHeading}</caption>
                  <thead>
                    <tr className="text-left text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-4">{labels.year}</th>
                      <th className="py-2 pr-4">{labels.principalPaid}</th>
                      {hasPrepaid ? <th className="py-2 pr-4">{labels.prepaidCol}</th> : null}
                      <th className="py-2 pr-4">{labels.interestPaid}</th>
                      <th className="py-2">{labels.balance}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={row.month} className="border-t border-slate-100 dark:border-slate-700">
                        <td className="py-2 pr-4">{i + 1}</td>
                        <td className="py-2 pr-4">{formatINR(row.principalPaid)}</td>
                        {hasPrepaid ? <td className="py-2 pr-4">{formatINR(row.prepaid ?? 0)}</td> : null}
                        <td className="py-2 pr-4">{formatINR(row.interestPaid)}</td>
                        <td className="py-2">{formatINR(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                aria-expanded={showMonthly}
                className={toggleBtn(false) + " mt-4"}
                onClick={() => setShowMonthly((v) => !v)}
              >
                {showMonthly ? labels.hideMonthly : labels.showMonthly}
              </button>
              {showMonthly ? (
                <div className="mt-4 max-h-96 overflow-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">{labels.monthlyHeading}</caption>
                    <thead>
                      <tr className="text-left text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-4">{labels.month}</th>
                        <th className="py-2 pr-4">{labels.emiCol}</th>
                        <th className="py-2 pr-4">{labels.principalPaid}</th>
                        {hasPrepaid ? <th className="py-2 pr-4">{labels.prepaidCol}</th> : null}
                        <th className="py-2 pr-4">{labels.interestPaid}</th>
                        <th className="py-2">{labels.balance}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedule.monthly.map((row) => (
                        <tr key={row.month} className="border-t border-slate-100 dark:border-slate-700">
                          <td className="py-1.5 pr-4">{row.month}</td>
                          <td className="py-1.5 pr-4">{formatINR(row.emi)}</td>
                          <td className="py-1.5 pr-4">{formatINR(row.principalPaid)}</td>
                          {hasPrepaid ? <td className="py-1.5 pr-4">{formatINR(row.prepaid)}</td> : null}
                          <td className="py-1.5 pr-4">{formatINR(row.interestPaid)}</td>
                          <td className="py-1.5">{formatINR(row.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </Card>
          ) : null}
          <p className="text-xs text-slate-500 dark:text-slate-400">{labels.notAdvice}</p>
        </div>
      ) : null}
    </div>
  );
}
