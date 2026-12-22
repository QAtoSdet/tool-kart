"use client";

import { trackShareLinkCopy } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import {
  SIP_FREQUENCIES,
  calculateSip,
  calculateStepUpSip,
  calculateLumpsum,
  calculateReverseSip,
  formatINR,
  realValue,
  sipYearlySchedule,
  solveLumpsumRate,
  solveSipRate,
  stepUpSipYearlySchedule,
  lumpsumYearlySchedule,
  estimateEquityTax,
  type HoldingPeriod,
  type SipFrequency,
  type SipYear,
} from "@/lib/sip";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { GrowthChart } from "@/components/charts/GrowthChart";

type Mode = "regular" | "stepup" | "lumpsum" | "target" | "rate";

export interface SipLabels {
  modeRegular: string; modeStepup: string; modeLumpsum: string; modeTarget: string; modeRate: string;
  weekly: string; monthly: string; quarterly: string; yearly: string;
  investment: string; // {freq}
  expectedReturn: string; durationYears: string; howOften: string;
  corpus: string; corpusHint: string; corpusHintTarget: string;
  inflationToggle: string; inflation: string; inflationHint: string;
  investedAmount: string; totalInvested: string; estimatedReturns: string; totalValue: string;
  includingCorpus: string; todaysMoney: string; afterInflation: string; // {rate}
  growthOverTime: string; amountInvested: string;
  stepupIntro: string; startingMonthly: string; annualStepup: string; finalYearMonthly: string; afterStepups: string;
  oneTime: string;
  targetIntro: string; targetAmount: string; monthlyNeeded: string; totalYouInvest: string;
  installmentsOnly: string; corpusGrowsTo: string; gainsOnTop: string; noSipNeeded: string; // {amount}
  rateIntro: string; whatInvested: string; monthlySipOption: string; lumpsumOption: string;
  monthlyInvestment: string; amountInvestedField: string; timeInvested: string; worthNow: string;
  yourReturn: string; perYear: string; // {rate}
  gain: string; loss: string; rateNoteSip: string; rateNoteLump: string;
  errInvestment: string; // {freq}
  errMonthly: string; errDuration: string; errStepup: string; errCorpus: string; errInflation: string;
  errOneTime: string; errTarget: string; errAmountSip: string; errAmountLump: string; errWorth: string; errNoRate: string;
  yearTable: string; yearCol: string; investedCol: string; gainsCol: string; valueCol: string;
  taxHeading: string; taxLongTerm: string; taxShortTerm: string; taxGains: string; taxTaxable: string;
  taxEstimate: string; afterTaxValue: string; taxNote: string;
  sliderAmount: string; sliderRate: string; sliderYears: string;
  copyResult: string; copyLink: string; copied: string;
  chartSummary: string; chartHalfway: string; chartBackLoaded: string; // {years} {invested} {value} {halfYears} {halfValue}
  stepupChartSummary: string; lumpsumChartSummary: string;
  yr: string; mo: string;
  notAdvice: string;
}

export const ENGLISH_SIP_LABELS: SipLabels = {
  modeRegular: "Regular SIP", modeStepup: "Step-up SIP", modeLumpsum: "Lumpsum",
  modeTarget: "Target amount", modeRate: "Find my return",
  weekly: "Weekly", monthly: "Monthly", quarterly: "Quarterly", yearly: "Yearly",
  investment: "{freq} investment (₹)",
  expectedReturn: "Expected return (% p.a.)", durationYears: "Duration (years)",
  howOften: "How often do you invest?",
  corpus: "Existing corpus (₹, optional)",
  corpusHint: "Money already invested that keeps growing alongside the SIP.",
  corpusHintTarget: "Savings you already have towards this goal.",
  inflationToggle: "Adjust for inflation (show today's money)",
  inflation: "Inflation (% p.a., optional)", inflationHint: "Also shows the result in today's money.",
  investedAmount: "Invested amount", totalInvested: "Total invested",
  estimatedReturns: "Estimated returns", totalValue: "Total value",
  includingCorpus: "(including your existing corpus)", todaysMoney: "Value in today's money",
  afterInflation: "after {rate}% yearly inflation",
  growthOverTime: "Growth over time", amountInvested: "Amount invested",
  stepupIntro: "Your monthly investment increases by the step-up % every year. For example, ₹5,000/month with a 10% step-up becomes ₹5,500 in year 2, ₹6,050 in year 3, and so on.",
  startingMonthly: "Starting monthly investment (₹)", annualStepup: "Annual step-up (%)",
  finalYearMonthly: "Final year monthly", afterStepups: "(after step-ups)",
  oneTime: "One-time investment (₹)",
  targetIntro: "Enter how much you want to accumulate, your expected return, and the number of years. The calculator tells you the monthly SIP needed.",
  targetAmount: "Target amount (₹)", monthlyNeeded: "Monthly SIP needed",
  totalYouInvest: "Total you invest", installmentsOnly: "(SIP installments only)",
  corpusGrowsTo: "Your corpus grows to", gainsOnTop: "Gains on top",
  noSipNeeded: "Your existing corpus alone is projected to grow to {amount}, which is at least your target, so no SIP is needed.",
  rateIntro: "Already invested? Enter what you put in and what it is worth now, and this works out the yearly return you actually earned (the SIP return rate, or CAGR for a one-time investment).",
  whatInvested: "What did you invest?", monthlySipOption: "A monthly SIP",
  lumpsumOption: "A one-time (lumpsum) investment",
  monthlyInvestment: "Monthly investment (₹)", amountInvestedField: "Amount invested (₹)",
  timeInvested: "Time invested (years)", worthNow: "Worth now (₹)",
  yourReturn: "Your return", perYear: "{rate}% a year", gain: "Gain", loss: "Loss",
  rateNoteSip: "Assumes an equal installment at the start of every month, compounded monthly, the same as the Regular SIP tab, so typing this rate there gives back your value.",
  rateNoteLump: "Assumes the money compounds once a year, the same as the Lumpsum tab. Doesn't include tax or fees.",
  errInvestment: "Enter a {freq} investment greater than 0.",
  errMonthly: "Enter a monthly investment greater than 0.",
  errDuration: "Enter a duration greater than 0.",
  errStepup: "Step-up percentage must be 0 or more.",
  errCorpus: "Existing corpus can't be negative.",
  errInflation: "Inflation can't be negative.",
  errOneTime: "Enter an investment amount greater than 0.",
  errTarget: "Enter a target amount greater than 0.",
  errAmountSip: "Enter a monthly investment greater than 0.",
  errAmountLump: "Enter an amount invested greater than 0.",
  errWorth: "Enter what it is worth now, greater than 0.",
  errNoRate: "We couldn't work out a return for these numbers. Check the amounts and the number of years.",
  yearTable: "Year-by-year table", yearCol: "After", investedCol: "Invested",
  gainsCol: "Gains", valueCol: "Value",
  taxHeading: "Estimated tax on gains (equity mutual funds)",
  taxLongTerm: "LTCG — Long-term (units held over 1 year): 12.5% above ₹1.25 lakh a year",
  taxShortTerm: "STCG — Short-term (units held 1 year or less): 20%",
  taxGains: "Gains", taxTaxable: "Taxable gains", taxEstimate: "Estimated tax (incl. 4% cess)",
  afterTaxValue: "Value after estimated tax",
  taxNote: "Estimate only, as if all gains were sold in one year and taxed entirely at the rate for the holding period you pick — LTCG (long-term) or STCG (short-term) (Sec 112A/111A rates, Finance (No.2) Act 2024, via PIB). In a real SIP each installment's units have been held for a different length of time, so some units may be LTCG and others STCG. Surcharge is not included. Not tax advice.",
  sliderAmount: "Amount slider", sliderRate: "Expected return slider", sliderYears: "Duration slider",
  copyResult: "Copy result", copyLink: "Copy shareable link", copied: "Copied!",
  chartSummary: "Chart of SIP growth: after {years}, {invested} invested grows to an estimated {value}.",
  chartHalfway: " Halfway, after {halfYears}, it is {halfValue}",
  chartBackLoaded: ", so most of the growth comes in the later years.",
  stepupChartSummary: "Step-up SIP: total value after {years} is {value}.",
  lumpsumChartSummary: "Lumpsum: {invested} grows to {value} after {years}.",
  yr: "yr", mo: "mo",
  notAdvice: "Estimates assume a constant annual return. Actual mutual-fund returns vary and are not guaranteed. This is general information, not financial advice; results are before fund charges, and tax is estimated separately above where shown.",
};

const fill = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce((text, [k, v]) => text.replace(`{${k}}`, v), template);


const modes = (labels: SipLabels): { id: Mode; label: string }[] => [
  { id: "regular", label: labels.modeRegular },
  { id: "stepup", label: labels.modeStepup },
  { id: "lumpsum", label: labels.modeLumpsum },
  { id: "target", label: labels.modeTarget },
  { id: "rate", label: labels.modeRate },
];

const freqLabel = (labels: SipLabels, f: SipFrequency) =>
  f === "weekly" ? labels.weekly : f === "monthly" ? labels.monthly : f === "quarterly" ? labels.quarterly : labels.yearly;

const yearsLabel = (y: number, labels: SipLabels = ENGLISH_SIP_LABELS) => {
  const whole = Math.floor(y);
  const months = Math.round((y - whole) * 12);
  if (months === 0) return `${whole} ${labels.yr}`;
  return whole === 0 ? `${months} ${labels.mo}` : `${whole} ${labels.yr} ${months} ${labels.mo}`;
};

/** Screen-reader summary of the growth chart. */
export function sipChartSummary(schedule: SipYear[], labels: SipLabels = ENGLISH_SIP_LABELS): string {
  const last = schedule[schedule.length - 1];
  const half = schedule[Math.floor((schedule.length - 1) / 2)];
  const base = fill(labels.chartSummary, {
    years: yearsLabel(last.years, labels),
    invested: formatINR(last.invested),
    value: formatINR(last.value),
  });
  if (schedule.length <= 2) return base;
  const halfway = base + fill(labels.chartHalfway, { halfYears: yearsLabel(half.years, labels), halfValue: formatINR(half.value) });
  return half.value < last.value * 0.45 ? halfway + labels.chartBackLoaded : `${halfway}.`;
}

/** An empty optional field counts as 0. */
const optional = (s: string): number => (s.trim() === "" ? 0 : Number(s));

function Stat({ value, label, highlight, sub }: { value: string; label: string; highlight?: boolean; sub?: string }) {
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
      {sub ? <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</div> : null}
    </div>
  );
}

function ModeTab({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={
        "inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
        (active
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800")
      }
    >
      {label}
    </button>
  );
}

function NumField({
  id,
  label,
  value,
  onChange,
  step,
  hint,
  placeholder,
  slider,
  money,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
  hint?: string;
  placeholder?: string;
  slider?: { min: number; max: number; step: number; ariaLabel: string };
  money?: boolean;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <Input
        money={money}
        id={id}
        type="number"
        min={0}
        step={step}
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {slider ? (
        <input
          type="range"
          min={slider.min}
          max={slider.max}
          step={slider.step}
          aria-label={slider.ariaLabel}
          value={Math.min(slider.max, Math.max(slider.min, Number(value) || slider.min))}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 w-full accent-blue-600"
        />
      ) : null}
    </Field>
  );
}

const amountSlider = (labels: SipLabels, max = 100000) => ({ min: 500, max, step: 500, ariaLabel: labels.sliderAmount });
const rateSlider = (labels: SipLabels) => ({ min: 0, max: 20, step: 0.5, ariaLabel: labels.sliderRate });
const yearsSlider = (labels: SipLabels) => ({ min: 1, max: 40, step: 1, ariaLabel: labels.sliderYears });

/** Inflation toggle + field: checking it reveals the rate field (prefilled 6% as an editable example). */
function InflationField({
  id,
  labels,
  value,
  onChange,
}: {
  id: string;
  labels: SipLabels;
  value: string;
  onChange: (v: string) => void;
}) {
  const on = value.trim() !== "";
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
        <input
          type="checkbox"
          checked={on}
          onChange={(e) => onChange(e.target.checked ? "6" : "")}
          className="h-4 w-4 accent-blue-600"
        />
        {labels.inflationToggle}
      </label>
      {on ? (
        <NumField id={id} label={labels.inflation} value={value} onChange={onChange} step="0.5" hint={labels.inflationHint} placeholder="0" />
      ) : null}
    </div>
  );
}

/** Year-by-year invested / gains / value table. */
function YearTable({ labels, rows }: { labels: SipLabels; rows: { years: number; invested: number; value: number }[] }) {
  if (rows.length === 0) return null;
  return (
    <details>
      <summary className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400">{labels.yearTable}</summary>
      <div
        role="region"
        aria-label={labels.yearTable}
        tabIndex={0}
        className="mt-3 max-h-80 overflow-auto rounded-lg border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700"
      >
        <table className="w-full text-sm">
          <caption className="sr-only">{labels.yearTable}</caption>
          <thead className="sticky top-0 bg-white dark:bg-slate-900">
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{labels.yearCol}</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.investedCol}</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.gainsCol}</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.valueCol}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((row) => (
              <tr key={row.years}>
                <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">{yearsLabel(row.years, labels)}</th>
                <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.invested)}</td>
                <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.value - row.invested)}</td>
                <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** Equity capital-gains tax estimate with a long/short-term holding toggle. */
function TaxPanel({ labels, futureValue, gains }: { labels: SipLabels; futureValue: number; gains: number }) {
  const [holding, setHolding] = useState<HoldingPeriod>("long-term");
  const tax = estimateEquityTax(futureValue, gains, holding);
  return (
    <Card>
      <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.taxHeading}</h2>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={labels.taxHeading}>
        {(
          [
            ["long-term", labels.taxLongTerm],
            ["short-term", labels.taxShortTerm],
          ] as [HoldingPeriod, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={holding === id}
            onClick={() => setHolding(id)}
            className={
              "inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
              (holding === id
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800")
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={formatINR(tax.gains)} label={labels.taxGains} />
        <Stat value={formatINR(tax.taxableGains)} label={labels.taxTaxable} />
        <Stat value={formatINR(tax.totalTax)} label={labels.taxEstimate} />
        <Stat value={formatINR(tax.afterTaxValue)} label={labels.afterTaxValue} highlight />
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{labels.taxNote}</p>
    </Card>
  );
}

/** Copy-result + copy-shareable-link buttons. */
function CopyShare({ labels, copyText, params }: { labels: SipLabels; copyText: string; params: Record<string, string> }) {
  const [linkCopied, setLinkCopied] = useState(false);
  const copyLink = async () => {
    const q = new URLSearchParams(params);
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q}`);
      trackShareLinkCopy();
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch {
      // Clipboard may be blocked; ignore silently.
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      <CopyButton value={copyText} label={labels.copyResult} copiedLabel={labels.copied} />
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        {linkCopied ? labels.copied : labels.copyLink}
      </button>
    </div>
  );
}

const ALERT = "text-sm text-red-600 dark:text-red-400";
const seriesValue = (labels: SipLabels) => ({
  name: labels.totalValue,
  strokeClass: "stroke-blue-600 dark:stroke-blue-400",
  fillClass: "fill-blue-500/15 dark:fill-blue-400/15",
  swatchClass: "bg-blue-600 dark:bg-blue-400",
});
const seriesInvested = (name: string) => ({
  name,
  strokeClass: "stroke-slate-500 dark:stroke-slate-400",
  swatchClass: "bg-slate-500 dark:bg-slate-400",
  dashed: true,
});


// ─── Regular SIP ────────────────────────────────────────────────────────────

function RegularSipPanel({ labels }: { labels: SipLabels }) {
  const [monthly, setMonthly] = useState("5000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("10");
  const [frequency, setFrequency] = useState<SipFrequency>("monthly");
  const [corpus, setCorpus] = useState("");
  const [inflation, setInflation] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const set = (k: string, fn: (v: string) => void) => {
      const v = q.get(k);
      if (v !== null && v !== "" && Number.isFinite(Number(v))) fn(v);
    };
    set("amt", setMonthly);
    set("r", setRate);
    set("y", setYears);
    set("corpus", setCorpus);
    set("infl", setInflation);
    const f = q.get("freq");
    if (f === "weekly" || f === "quarterly" || f === "yearly") setFrequency(f);
  }, []);

  const { result, error, real } = useMemo(() => {
    const m = Number(monthly);
    const r = Number(rate);
    const y = Number(years);
    const c = optional(corpus);
    const infl = optional(inflation);
    const none = { result: null, real: null as number | null };
    if (!monthly || !rate || !years) return { ...none, error: null };
    if (m <= 0) return { ...none, error: fill(labels.errInvestment, { freq: freqLabel(labels, frequency).toLowerCase() }) };
    if (y <= 0) return { ...none, error: labels.errDuration };
    if (c < 0) return { ...none, error: labels.errCorpus };
    if (infl < 0) return { ...none, error: labels.errInflation };
    const res = calculateSip({ monthlyInvestment: m, annualRatePercent: r, years: y, frequency, existingCorpus: c });
    return { result: res, error: null, real: infl > 0 ? realValue(res.futureValue, infl, y) : null };
  }, [monthly, rate, years, frequency, corpus, inflation, labels]);

  const schedule = useMemo(
    () =>
      result
        ? sipYearlySchedule({
            monthlyInvestment: Number(monthly),
            annualRatePercent: Number(rate),
            years: Number(years),
            frequency,
            existingCorpus: optional(corpus),
          })
        : [],
    [result, monthly, rate, years, frequency, corpus],
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField money id="sip-monthly" label={fill(labels.investment, { freq: freqLabel(labels, frequency) })} value={monthly} onChange={setMonthly} slider={amountSlider(labels)} />
        <NumField id="sip-rate" label={labels.expectedReturn} value={rate} onChange={setRate} step="0.5" slider={rateSlider(labels)} />
        <NumField id="sip-years" label={labels.durationYears} value={years} onChange={setYears} slider={yearsSlider(labels)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={labels.howOften} htmlFor="sip-frequency">
          <Select id="sip-frequency" value={frequency} onChange={(e) => setFrequency(e.target.value as SipFrequency)}>
            {SIP_FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>
                {freqLabel(labels, f.value)}
              </option>
            ))}
          </Select>
        </Field>
        <NumField money id="sip-corpus" label={labels.corpus} value={corpus} onChange={setCorpus} hint={labels.corpusHint} placeholder="0" />
        <InflationField id="sip-inflation" labels={labels} value={inflation} onChange={setInflation} />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className={"grid grid-cols-1 gap-3 " + (real !== null ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>
          <Stat
            value={formatINR(result.investedAmount)}
            label={labels.investedAmount}
            sub={optional(corpus) > 0 ? labels.includingCorpus : undefined}
          />
          <Stat value={formatINR(result.estimatedReturns)} label={labels.estimatedReturns} />
          <Stat value={formatINR(result.futureValue)} label={labels.totalValue} highlight />
          {real !== null && <Stat value={formatINR(real)} label={labels.todaysMoney} sub={fill(labels.afterInflation, { rate: String(optional(inflation)) })} />}
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.growthOverTime}</h2>
          <GrowthChart
            summary={sipChartSummary(schedule, labels)}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x, labels))}
            series={[seriesValue(labels), seriesInvested(labels.amountInvested)]}
            points={schedule.map((p) => ({ x: p.years, values: [p.value, p.invested] }))}
          />
        </Card>
      )}
      {result && <YearTable labels={labels} rows={schedule} />}
      {result && <TaxPanel labels={labels} futureValue={result.futureValue} gains={result.estimatedReturns} />}
      {result && (
        <CopyShare
          labels={labels}
          copyText={[
            `${fill(labels.investment, { freq: freqLabel(labels, frequency) })}: ${formatINR(Number(monthly))}`,
            `${labels.expectedReturn}: ${rate}%`,
            `${labels.durationYears}: ${years}`,
            `${labels.investedAmount}: ${formatINR(result.investedAmount)}`,
            `${labels.totalValue}: ${formatINR(result.futureValue)}`,
          ].join("\n")}
          params={{ amt: monthly, r: rate, y: years, freq: frequency, ...(corpus ? { corpus } : {}), ...(inflation ? { infl: inflation } : {}) }}
        />
      )}
    </div>
  );
}

// ─── Step-up SIP ────────────────────────────────────────────────────────────

function StepUpSipPanel({ labels }: { labels: SipLabels }) {
  const [monthly, setMonthly] = useState("5000");
  const [stepUp, setStepUp] = useState("10");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("10");
  const [corpus, setCorpus] = useState("");
  const [inflation, setInflation] = useState("");

  const { result, error, real } = useMemo(() => {
    const m = Number(monthly);
    const s = Number(stepUp);
    const r = Number(rate);
    const y = Number(years);
    const c = optional(corpus);
    const infl = optional(inflation);
    const none = { result: null, real: null as number | null };
    if (!monthly || !rate || !years) return { ...none, error: null };
    if (m <= 0) return { ...none, error: labels.errMonthly };
    if (y <= 0) return { ...none, error: labels.errDuration };
    if (s < 0) return { ...none, error: labels.errStepup };
    if (c < 0) return { ...none, error: labels.errCorpus };
    if (infl < 0) return { ...none, error: labels.errInflation };
    const res = calculateStepUpSip({ monthlyInvestment: m, stepUpPercent: s, annualRatePercent: r, years: y, existingCorpus: c });
    return { result: res, error: null, real: infl > 0 ? realValue(res.futureValue, infl, y) : null };
  }, [monthly, stepUp, rate, years, corpus, inflation, labels]);

  const schedule = useMemo(
    () =>
      result
        ? stepUpSipYearlySchedule({
            monthlyInvestment: Number(monthly),
            stepUpPercent: Number(stepUp),
            annualRatePercent: Number(rate),
            years: Number(years),
            existingCorpus: optional(corpus),
          })
        : [],
    [result, monthly, stepUp, rate, years, corpus],
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">{labels.stepupIntro}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NumField money id="su-monthly" label={labels.startingMonthly} value={monthly} onChange={setMonthly} slider={amountSlider(labels)} />
        <NumField id="su-stepup" label={labels.annualStepup} value={stepUp} onChange={setStepUp} step="1" />
        <NumField id="su-rate" label={labels.expectedReturn} value={rate} onChange={setRate} step="0.5" slider={rateSlider(labels)} />
        <NumField id="su-years" label={labels.durationYears} value={years} onChange={setYears} slider={yearsSlider(labels)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField money id="su-corpus" label={labels.corpus} value={corpus} onChange={setCorpus} hint={labels.corpusHint} placeholder="0" />
        <InflationField id="su-inflation" labels={labels} value={inflation} onChange={setInflation} />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className={"grid grid-cols-1 gap-3 sm:grid-cols-2 " + (real !== null ? "lg:grid-cols-5" : "lg:grid-cols-4")}>
          <Stat
            value={formatINR(result.investedAmount)}
            label={labels.totalInvested}
            sub={optional(corpus) > 0 ? labels.includingCorpus : undefined}
          />
          <Stat value={formatINR(result.estimatedReturns)} label={labels.estimatedReturns} />
          <Stat value={formatINR(result.futureValue)} label={labels.totalValue} highlight />
          <Stat value={formatINR(result.finalMonthlyInvestment)} label={labels.finalYearMonthly} sub={labels.afterStepups} />
          {real !== null && <Stat value={formatINR(real)} label={labels.todaysMoney} sub={fill(labels.afterInflation, { rate: String(optional(inflation)) })} />}
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.growthOverTime}</h2>
          <GrowthChart
            summary={fill(labels.stepupChartSummary, { years: yearsLabel(Number(years), labels), value: result ? formatINR(result.futureValue) : "—" })}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x, labels))}
            series={[seriesValue(labels), seriesInvested(labels.totalInvested)]}
            points={schedule.map((p) => ({ x: p.years, values: [p.value, p.invested] }))}
          />
        </Card>
      )}
      {result && <YearTable labels={labels} rows={schedule} />}
      {result && <TaxPanel labels={labels} futureValue={result.futureValue} gains={result.estimatedReturns} />}
      {result && (
        <CopyShare
          labels={labels}
          copyText={[
            `${labels.startingMonthly}: ${formatINR(Number(monthly))}`,
            `${labels.annualStepup}: ${stepUp}%`,
            `${labels.totalInvested}: ${formatINR(result.investedAmount)}`,
            `${labels.totalValue}: ${formatINR(result.futureValue)}`,
          ].join("\n")}
          params={{ mode: "stepup" }}
        />
      )}
    </div>
  );
}

// ─── Lumpsum ────────────────────────────────────────────────────────────────

function LumpsumPanel({ labels }: { labels: SipLabels }) {
  const [principal, setPrincipal] = useState("100000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("10");
  const [inflation, setInflation] = useState("");

  const { result, error, real } = useMemo(() => {
    const p = Number(principal);
    const r = Number(rate);
    const y = Number(years);
    const infl = optional(inflation);
    const none = { result: null, real: null as number | null };
    if (!principal || !rate || !years) return { ...none, error: null };
    if (p <= 0) return { ...none, error: labels.errOneTime };
    if (y <= 0) return { ...none, error: labels.errDuration };
    if (infl < 0) return { ...none, error: labels.errInflation };
    const res = calculateLumpsum({ principal: p, annualRatePercent: r, years: y });
    return { result: res, error: null, real: infl > 0 ? realValue(res.futureValue, infl, y) : null };
  }, [principal, rate, years, inflation, labels]);

  const schedule = useMemo(
    () =>
      result
        ? lumpsumYearlySchedule({ principal: Number(principal), annualRatePercent: Number(rate), years: Number(years) })
        : [],
    [result, principal, rate, years],
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField money id="ls-principal" label={labels.oneTime} value={principal} onChange={setPrincipal} slider={amountSlider(labels, 1000000)} />
        <NumField id="ls-rate" label={labels.expectedReturn} value={rate} onChange={setRate} step="0.5" slider={rateSlider(labels)} />
        <NumField id="ls-years" label={labels.durationYears} value={years} onChange={setYears} slider={yearsSlider(labels)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <InflationField id="ls-inflation" labels={labels} value={inflation} onChange={setInflation} />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className={"grid grid-cols-1 gap-3 " + (real !== null ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>
          <Stat value={formatINR(result.principal)} label={labels.investedAmount} />
          <Stat value={formatINR(result.estimatedReturns)} label={labels.estimatedReturns} />
          <Stat value={formatINR(result.futureValue)} label={labels.totalValue} highlight />
          {real !== null && <Stat value={formatINR(real)} label={labels.todaysMoney} sub={fill(labels.afterInflation, { rate: String(optional(inflation)) })} />}
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.growthOverTime}</h2>
          <GrowthChart
            summary={fill(labels.lumpsumChartSummary, { invested: formatINR(result.principal), value: formatINR(result.futureValue), years: yearsLabel(Number(years), labels) })}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x, labels))}
            series={[seriesValue(labels), seriesInvested(labels.investedAmount)]}
            points={schedule.map((p) => ({ x: p.years, values: [p.value, p.principal] }))}
          />
        </Card>
      )}
      {result && <YearTable labels={labels} rows={schedule.map((p) => ({ years: p.years, invested: p.principal, value: p.value }))} />}
      {result && <TaxPanel labels={labels} futureValue={result.futureValue} gains={result.estimatedReturns} />}
      {result && (
        <CopyShare
          labels={labels}
          copyText={[
            `${labels.oneTime}: ${formatINR(result.principal)}`,
            `${labels.totalValue}: ${formatINR(result.futureValue)}`,
          ].join("\n")}
          params={{ mode: "lumpsum" }}
        />
      )}
    </div>
  );
}

// ─── Target Amount (Reverse SIP) ─────────────────────────────────────────────

function TargetAmountPanel({ labels }: { labels: SipLabels }) {
  const [target, setTarget] = useState("5000000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("15");
  const [corpus, setCorpus] = useState("");

  const { result, error } = useMemo(() => {
    const t = Number(target);
    const r = Number(rate);
    const y = Number(years);
    const c = optional(corpus);
    if (!target || !rate || !years) return { result: null, error: null };
    if (t <= 0) return { result: null, error: labels.errTarget };
    if (y <= 0) return { result: null, error: labels.errDuration };
    if (c < 0) return { result: null, error: labels.errCorpus };
    return { result: calculateReverseSip({ targetAmount: t, annualRatePercent: r, years: y, existingCorpus: c }), error: null };
  }, [target, rate, years, corpus, labels]);

  const hasCorpus = optional(corpus) > 0;

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">{labels.targetIntro}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NumField money id="rev-target" label={labels.targetAmount} value={target} onChange={setTarget} slider={amountSlider(labels, 10000000)} />
        <NumField id="rev-rate" label={labels.expectedReturn} value={rate} onChange={setRate} step="0.5" slider={rateSlider(labels)} />
        <NumField id="rev-years" label={labels.durationYears} value={years} onChange={setYears} slider={yearsSlider(labels)} />
        <NumField money id="rev-corpus" label={labels.corpus} value={corpus} onChange={setCorpus} hint={labels.corpusHintTarget} placeholder="0" />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && result.requiredMonthlyInvestment === 0 && hasCorpus ? (
        <p role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-900 dark:bg-green-950/30 dark:text-green-200">
          {fill(labels.noSipNeeded, { amount: formatINR(result.existingCorpusGrowsTo) })}
        </p>
      ) : null}
      {result && !(result.requiredMonthlyInvestment === 0 && hasCorpus) && (
        <div className={"grid grid-cols-1 gap-3 " + (hasCorpus ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>
          <Stat value={formatINR(result.requiredMonthlyInvestment)} label={labels.monthlyNeeded} highlight />
          <Stat value={formatINR(result.investedAmount)} label={labels.totalYouInvest} sub={hasCorpus ? labels.installmentsOnly : undefined} />
          {hasCorpus && <Stat value={formatINR(result.existingCorpusGrowsTo)} label={labels.corpusGrowsTo} />}
          <Stat value={formatINR(result.estimatedReturns)} label={labels.gainsOnTop} />
        </div>
      )}
      {result && result.requiredMonthlyInvestment > 0 && (
        <TaxPanel labels={labels} futureValue={Number(target) || 0} gains={result.estimatedReturns} />
      )}
      {result && (
        <CopyShare
          labels={labels}
          copyText={[
            `${labels.targetAmount}: ${formatINR(Number(target) || 0)}`,
            `${labels.monthlyNeeded}: ${formatINR(result.requiredMonthlyInvestment)}`,
            `${labels.totalYouInvest}: ${formatINR(result.investedAmount)}`,
          ].join("\n")}
          params={{ mode: "target" }}
        />
      )}
    </div>
  );
}

// ─── Find my return (SIP rate and CAGR) ──────────────────────────────────────

type RateKind = "sip" | "lump";
const RATE_DEFAULTS: Record<RateKind, { amount: string; years: string; value: string }> = {
  sip: { amount: "5000", years: "10", value: "1000000" },
  lump: { amount: "100000", years: "6", value: "200000" },
};

function FindReturnPanel({ labels }: { labels: SipLabels }) {
  const [kind, setKind] = useState<RateKind>("sip");
  const [amount, setAmount] = useState(RATE_DEFAULTS.sip.amount);
  const [years, setYears] = useState(RATE_DEFAULTS.sip.years);
  const [finalValue, setFinalValue] = useState(RATE_DEFAULTS.sip.value);

  const changeKind = (next: RateKind) => {
    setKind(next);
    setAmount(RATE_DEFAULTS[next].amount);
    setYears(RATE_DEFAULTS[next].years);
    setFinalValue(RATE_DEFAULTS[next].value);
  };

  const { result, error } = useMemo(() => {
    const a = Number(amount);
    const y = Number(years);
    const v = Number(finalValue);
    if (!amount || !years || !finalValue) return { result: null, error: null };
    if (a <= 0) return { result: null, error: kind === "sip" ? labels.errAmountSip : labels.errAmountLump };
    if (y <= 0) return { result: null, error: labels.errDuration };
    if (v <= 0) return { result: null, error: labels.errWorth };
    const rate =
      kind === "sip"
        ? solveSipRate({ monthlyInvestment: a, years: y, finalValue: v })
        : solveLumpsumRate({ principal: a, years: y, finalValue: v });
    if (rate === null) {
      return { result: null, error: labels.errNoRate };
    }
    const invested = kind === "sip" ? a * Math.round(y * 12) : a;
    return { result: { rate, invested, gain: v - invested }, error: null };
  }, [kind, amount, years, finalValue, labels]);

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">{labels.rateIntro}</p>
      <Field label={labels.whatInvested} htmlFor="rate-kind">
        <Select id="rate-kind" value={kind} onChange={(e) => changeKind(e.target.value as RateKind)}>
          <option value="sip">{labels.monthlySipOption}</option>
          <option value="lump">{labels.lumpsumOption}</option>
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField money
          id="rate-amount"
          label={kind === "sip" ? labels.monthlyInvestment : labels.amountInvestedField}
          value={amount}
          onChange={setAmount}
        />
        <NumField id="rate-years" label={labels.timeInvested} value={years} onChange={setYears} />
        <NumField money id="rate-value" label={labels.worthNow} value={finalValue} onChange={setFinalValue} />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat value={fill(labels.perYear, { rate: result.rate.toFixed(2) })} label={labels.yourReturn} highlight />
          <Stat value={formatINR(result.invested)} label={labels.totalInvested} />
          <Stat value={formatINR(Math.abs(result.gain))} label={result.gain >= 0 ? labels.gain : labels.loss} />
        </div>
      )}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {kind === "sip" ? labels.rateNoteSip : labels.rateNoteLump}
      </p>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export function SipCalculator({ labels = ENGLISH_SIP_LABELS }: { labels?: SipLabels }) {
  const [mode, setMode] = useState<Mode>("regular");

  // Shareable state for the regular SIP: ?amt=&r=&y=&freq=&corpus=&infl= (read once).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("mode") === "stepup" || q.get("mode") === "lumpsum" || q.get("mode") === "target" || q.get("mode") === "rate") {
      setMode(q.get("mode") as Mode);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Mode tabs */}
      <div role="tablist" aria-label="Calculator mode" className="flex flex-wrap gap-2">
        {modes(labels).map((m) => (
          <ModeTab key={m.id} label={m.label} active={mode === m.id} onClick={() => setMode(m.id)} />
        ))}
      </div>

      {/* Panel for the active mode */}
      {mode === "regular" && <RegularSipPanel labels={labels} />}
      {mode === "stepup" && <StepUpSipPanel labels={labels} />}
      {mode === "lumpsum" && <LumpsumPanel labels={labels} />}
      {mode === "target" && <TargetAmountPanel labels={labels} />}
      {mode === "rate" && <FindReturnPanel labels={labels} />}

      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.notAdvice}</p>
    </div>
  );
}
