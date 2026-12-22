"use client";

import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { GrowthChart } from "@/components/charts/GrowthChart";
import { formatINR } from "@/lib/sip";
import { enumParam, numericParam, shareUrl, copyText } from "@/lib/share-state";
import {
  SCHEMES,
  calculateSmallSavings,
  type DepositFrequency,
  type DepositTiming,
  type SmallSavingsScheme,
} from "@/lib/small-savings";

export interface SmallSavingsLabels {
  amountMonthly: string; amountYearly: string; amountOneTime: string;
  frequency: string; freqMonthly: string; freqYearly: string; freqOneTime: string;
  rate: string; rateHint: string; // {rate} {quarter}
  quarterName?: string; // localised quarter for rateHint; defaults to English
  timing: string; timingBy5th: string; timingAfter5th: string; timingHint: string;
  totalYears: string; // PPF extension select label
  years15: string; yearsExtension: string; // {years}
  extensionDeposits: string;
  depositYears: string; depositYearsHint: string;
  maturityValue: string; totalInvested: string; interestEarned: string;
  maturityAt: string; // {years}
  growthOverTime: string; amountInvested: string;
  yearTable: string; yearCol: string; depositCol: string; investedCol: string;
  interestCol: string; balanceCol: string;
  errAmount: string; errRate: string;
  errOverLimit: string; // {max} {annual}
  errUnderMin: string; // {min}
  copyResult: string; copyLink: string; copied: string; sliderAmount: string;
  chartSummary: string; // {invested} {value} {years}
  resultLine: string; // {scheme} {invested} {value} {interest} {rate}
  notAdvice: string;
}

export const ENGLISH_SMALL_SAVINGS_LABELS: SmallSavingsLabels = {
  amountMonthly: "Monthly deposit (₹)",
  amountYearly: "Yearly deposit (₹)",
  amountOneTime: "One-time deposit (₹)",
  frequency: "How often do you deposit?",
  freqMonthly: "Monthly",
  freqYearly: "Yearly",
  freqOneTime: "One-time",
  rate: "Interest rate (% p.a.)",
  rateHint: "Rate as notified for {quarter}: {rate}% a year. Rates are reviewed every quarter — edit this if a new rate is notified.",
  timing: "When do you deposit?",
  timingBy5th: "On or before the 5th",
  timingAfter5th: "After the 5th",
  timingHint: "Interest is worked out each month on the lowest balance between the close of the 5th and month-end, so depositing by the 5th earns interest for that month. For a yearly deposit, read this as by 5 April.",
  totalYears: "Term (with 5-year extensions)",
  years15: "15 years (maturity)",
  yearsExtension: "{years} years (extended)",
  extensionDeposits: "Keep depositing during the extension",
  depositYears: "Years you deposit (max 15)",
  depositYearsHint: "Deposits run for 15 years from opening; the account then keeps earning interest until maturity at 21 years.",
  maturityValue: "Maturity value",
  totalInvested: "Total invested",
  interestEarned: "Interest earned",
  maturityAt: "at {years} years",
  growthOverTime: "Growth over time",
  amountInvested: "Amount invested",
  yearTable: "Year-by-year table",
  yearCol: "Year",
  depositCol: "Deposit",
  investedCol: "Invested so far",
  interestCol: "Interest that year",
  balanceCol: "Balance",
  errAmount: "Enter a deposit amount greater than 0.",
  errRate: "Enter an interest rate of 0 or more.",
  errOverLimit: "That is {annual} a year — above the {max} yearly limit. Deposits above the limit do not earn interest, so lower the amount.",
  errUnderMin: "The minimum deposit is {min} in a financial year to keep the account active.",
  copyResult: "Copy result",
  copyLink: "Copy shareable link",
  copied: "Copied!",
  sliderAmount: "Deposit amount slider",
  chartSummary: "Chart of growth: {invested} invested grows to an estimated {value} at {years} years.",
  resultLine: "{scheme} estimate: {invested} invested grows to {value} ({interest} interest) at {rate}% a year, if the rate stays unchanged.",
  notAdvice: "Educational estimate only, not financial advice. It assumes the interest rate you enter stays the same for the whole term; small-savings rates are notified every quarter and can change. Actual maturity depends on the rates notified each quarter and your exact deposit dates.",
};

const fill = (t: string, v: Record<string, string>) =>
  Object.entries(v).reduce((s, [k, val]) => s.replace(`{${k}}`, val), t);

function Stat({ value, label, highlight, sub }: { value: string; label: string; highlight?: boolean; sub?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div className={"text-2xl font-bold tabular-nums " + (highlight ? "text-blue-600 dark:text-blue-400" : "text-slate-900 dark:text-white")}>
        {value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      {sub ? <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</div> : null}
    </div>
  );
}

const PPF_TERMS = [15, 20, 25, 30, 35, 40];

export function SmallSavingsCalculator({
  scheme,
  schemeName,
  labels = ENGLISH_SMALL_SAVINGS_LABELS,
}: {
  scheme: SmallSavingsScheme;
  schemeName: string;
  labels?: SmallSavingsLabels;
}) {
  const config = SCHEMES[scheme];
  const id = (n: string) => `${scheme}-${n}`;
  const [amount, setAmount] = useState("12500");
  const [frequency, setFrequency] = useState<DepositFrequency>("monthly");
  const [rate, setRate] = useState(String(config.notifiedRatePercent));
  const [timing, setTiming] = useState<DepositTiming>("by-5th");
  const [totalYears, setTotalYears] = useState("15"); // PPF
  const [extensionDeposits, setExtensionDeposits] = useState(true);
  const [depositYears, setDepositYears] = useState("15"); // SSY
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const amt = numericParam(q, "amt"); if (amt) setAmount(amt);
    const r = numericParam(q, "rate"); if (r) setRate(r);
    const f = enumParam(q, "freq", ["monthly", "yearly", "one-time"] as const); if (f) setFrequency(f);
    const t = enumParam(q, "timing", ["by-5th", "after-5th"] as const); if (t) setTiming(t);
    const y = numericParam(q, "years"); if (y && PPF_TERMS.includes(Number(y))) setTotalYears(y);
    const d = numericParam(q, "dep"); if (d) setDepositYears(d);
    const e = enumParam(q, "ext", ["0", "1"] as const); if (e) setExtensionDeposits(e === "1");
  }, []);

  const amountNum = Number(amount);
  const rateNum = Number(rate);
  const years = scheme === "ppf" ? Number(totalYears) : config.maturityYears;
  const depYears =
    frequency === "one-time"
      ? 1
      : scheme === "ppf"
        ? extensionDeposits ? years : 15
        : Math.min(15, Math.max(1, Number(depositYears) || 15));

  const annual = frequency === "monthly" ? amountNum * 12 : amountNum;
  const error =
    !(amountNum > 0) ? labels.errAmount
    : !(rateNum >= 0) ? labels.errRate
    : annual > config.maxAnnualDeposit
      ? fill(labels.errOverLimit, { max: formatINR(config.maxAnnualDeposit), annual: formatINR(annual) })
    : frequency !== "one-time" && annual < config.minAnnualDeposit
      ? fill(labels.errUnderMin, { min: formatINR(config.minAnnualDeposit) })
    : null;

  const result = useMemo(
    () =>
      error
        ? null
        : calculateSmallSavings({
            scheme, amount: amountNum, frequency,
            annualRatePercent: rateNum, totalYears: years,
            depositYears: depYears, timing,
          }),
    [error, scheme, amountNum, frequency, rateNum, years, depYears, timing],
  );

  const params: Record<string, string> = {
    amt: amount, freq: frequency, rate, timing,
    ...(scheme === "ppf" ? { years: totalYears, ext: extensionDeposits ? "1" : "0" } : { dep: depositYears }),
  };

  const amountLabel =
    frequency === "monthly" ? labels.amountMonthly
    : frequency === "yearly" ? labels.amountYearly
    : labels.amountOneTime;

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={labels.frequency} htmlFor={id("freq")}>
            <Select id={id("freq")} value={frequency} onChange={(e) => setFrequency(e.target.value as DepositFrequency)}>
              <option value="monthly">{labels.freqMonthly}</option>
              <option value="yearly">{labels.freqYearly}</option>
              <option value="one-time">{labels.freqOneTime}</option>
            </Select>
          </Field>
          <Field label={amountLabel} htmlFor={id("amt")}>
            <Input money id={id("amt")} type="number" min={0} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <input
              type="range" min={250} max={frequency === "monthly" ? 12500 : 150000}
              step={250} aria-label={labels.sliderAmount}
              value={Math.min(frequency === "monthly" ? 12500 : 150000, Math.max(250, amountNum || 250))}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-2 w-full accent-blue-600"
            />
          </Field>
          <Field
            label={labels.rate} htmlFor={id("rate")}
            hint={fill(labels.rateHint, { rate: String(config.notifiedRatePercent), quarter: labels.quarterName ?? "Oct–Dec 2026" })}
          >
            <Input id={id("rate")} type="number" min={0} step="0.1" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
          <Field label={labels.timing} htmlFor={id("timing")} hint={labels.timingHint}>
            <Select id={id("timing")} value={timing} onChange={(e) => setTiming(e.target.value as DepositTiming)}>
              <option value="by-5th">{labels.timingBy5th}</option>
              <option value="after-5th">{labels.timingAfter5th}</option>
            </Select>
          </Field>
          {scheme === "ppf" ? (
            <>
              <Field label={labels.totalYears} htmlFor={id("years")}>
                <Select id={id("years")} value={totalYears} onChange={(e) => setTotalYears(e.target.value)}>
                  {PPF_TERMS.map((y) => (
                    <option key={y} value={y}>
                      {y === 15 ? labels.years15 : fill(labels.yearsExtension, { years: String(y) })}
                    </option>
                  ))}
                </Select>
              </Field>
              {years > 15 ? (
                <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox" checked={extensionDeposits}
                    onChange={(e) => setExtensionDeposits(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  {labels.extensionDeposits}
                </label>
              ) : null}
            </>
          ) : (
            <Field label={labels.depositYears} htmlFor={id("dep")} hint={labels.depositYearsHint}>
              <Input id={id("dep")} type="number" min={1} max={15} inputMode="numeric" value={depositYears} onChange={(e) => setDepositYears(e.target.value)} />
            </Field>
          )}
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
      </Card>

      {result ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={formatINR(result.totalInvested)} label={labels.totalInvested} />
            <Stat value={formatINR(result.interestEarned)} label={labels.interestEarned} />
            <Stat
              value={formatINR(result.maturityValue)} label={labels.maturityValue} highlight
              sub={fill(labels.maturityAt, { years: String(years) })}
            />
          </div>

          <Card>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.growthOverTime}</h2>
            <GrowthChart
              points={result.schedule.map((r) => ({ x: r.year, values: [r.balance, r.invested] }))}
              series={[
                { name: labels.maturityValue, strokeClass: "stroke-blue-600 dark:stroke-blue-400", fillClass: "fill-blue-500/15 dark:fill-blue-400/15", swatchClass: "bg-blue-600 dark:bg-blue-400" },
                { name: labels.amountInvested, strokeClass: "stroke-slate-500 dark:stroke-slate-400", swatchClass: "bg-slate-500 dark:bg-slate-400", dashed: true },
              ]}
              summary={fill(labels.chartSummary, {
                invested: formatINR(result.totalInvested),
                value: formatINR(result.maturityValue),
                years: String(years),
              })}
              formatX={(x) => `${x}`}
            />
          </Card>

          <details>
            <summary className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400">{labels.yearTable}</summary>
            <div
              role="region" aria-label={labels.yearTable} tabIndex={0}
              className="mt-3 max-h-80 overflow-auto rounded-lg border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700"
            >
              <table className="w-full text-sm">
                <caption className="sr-only">{labels.yearTable}</caption>
                <thead className="sticky top-0 bg-white dark:bg-slate-900">
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{labels.yearCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.depositCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.investedCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.interestCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.balanceCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.schedule.map((r) => (
                    <tr key={r.year}>
                      <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">{r.year}</th>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{r.deposit ? formatINR(r.deposit) : "—"}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.invested)}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.interest)}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <div className="flex flex-wrap gap-2">
            <CopyButton
              value={fill(labels.resultLine, {
                scheme: schemeName,
                invested: formatINR(result.totalInvested),
                value: formatINR(result.maturityValue),
                interest: formatINR(result.interestEarned),
                rate: String(rateNum),
              })}
              label={labels.copyResult} copiedLabel={labels.copied}
            />
            <button
              type="button"
              onClick={async () => {
                if (await copyText(shareUrl(params))) {
                  setLinkCopied(true);
                  setTimeout(() => setLinkCopied(false), 1500);
                }
              }}
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {linkCopied ? labels.copied : labels.copyLink}
            </button>
          </div>
        </>
      ) : null}

      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.notAdvice}</p>
    </div>
  );
}
