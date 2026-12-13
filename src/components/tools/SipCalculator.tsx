"use client";

import { useMemo, useState } from "react";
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
  type SipFrequency,
  type SipYear,
} from "@/lib/sip";
import { Card } from "@/components/ui/Card";
import { GrowthChart } from "@/components/charts/GrowthChart";

type Mode = "regular" | "stepup" | "lumpsum" | "target" | "rate";

const MODES: { id: Mode; label: string }[] = [
  { id: "regular", label: "Regular SIP" },
  { id: "stepup", label: "Step-up SIP" },
  { id: "lumpsum", label: "Lumpsum" },
  { id: "target", label: "Target amount" },
  { id: "rate", label: "Find my return" },
];

const yearsLabel = (y: number) => {
  const whole = Math.floor(y);
  const months = Math.round((y - whole) * 12);
  if (months === 0) return `${whole} yr`;
  return whole === 0 ? `${months} mo` : `${whole} yr ${months} mo`;
};

/** Screen-reader summary of the growth chart. */
export function sipChartSummary(schedule: SipYear[]): string {
  const last = schedule[schedule.length - 1];
  const half = schedule[Math.floor((schedule.length - 1) / 2)];
  const base = `Chart of SIP growth: after ${yearsLabel(last.years)}, ${formatINR(last.invested)} invested grows to an estimated ${formatINR(last.value)}.`;
  if (schedule.length <= 2) return base;
  const halfway = `${base} Halfway, after ${yearsLabel(half.years)}, it is ${formatINR(half.value)}`;
  return half.value < last.value * 0.45
    ? `${halfway}, so most of the growth comes in the later years.`
    : `${halfway}.`;
}

/** An empty optional field counts as 0. */
const optional = (s: string): number => (s.trim() === "" ? 0 : Number(s));

function Stat({ value, label, highlight, sub }: { value: string; label: string; highlight?: boolean; sub?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div
        className={
          "text-xl font-bold " +
          (highlight ? "text-blue-600 dark:text-blue-400" : "text-slate-900 dark:text-white")
        }
      >
        {value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      {sub ? <div className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{sub}</div> : null}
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
        "rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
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
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <Input
        id={id}
        type="number"
        min={0}
        step={step}
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

const ALERT = "text-sm text-red-600 dark:text-red-400";
const SERIES_VALUE = {
  name: "Total value",
  strokeClass: "stroke-blue-600 dark:stroke-blue-400",
  fillClass: "fill-blue-500/15 dark:fill-blue-400/15",
  swatchClass: "bg-blue-600 dark:bg-blue-400",
};
const seriesInvested = (name: string) => ({
  name,
  strokeClass: "stroke-slate-500 dark:stroke-slate-400",
  swatchClass: "bg-slate-500 dark:bg-slate-400",
  dashed: true,
});

const CORPUS_LABEL = "Existing corpus (₹, optional)";
const CORPUS_HINT = "Money already invested that keeps growing alongside the SIP.";
const INFLATION_LABEL = "Inflation (% p.a., optional)";
const INFLATION_HINT = "Also shows the result in today's money.";

// ─── Regular SIP ────────────────────────────────────────────────────────────

function RegularSipPanel() {
  const [monthly, setMonthly] = useState("5000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("10");
  const [frequency, setFrequency] = useState<SipFrequency>("monthly");
  const [corpus, setCorpus] = useState("");
  const [inflation, setInflation] = useState("");

  const freq = SIP_FREQUENCIES.find((f) => f.value === frequency)!;

  const { result, error, real } = useMemo(() => {
    const m = Number(monthly);
    const r = Number(rate);
    const y = Number(years);
    const c = optional(corpus);
    const infl = optional(inflation);
    const none = { result: null, real: null as number | null };
    if (!monthly || !rate || !years) return { ...none, error: null };
    if (m <= 0) return { ...none, error: `Enter a ${freq.label.toLowerCase()} investment greater than 0.` };
    if (y <= 0) return { ...none, error: "Enter a duration greater than 0." };
    if (c < 0) return { ...none, error: "Existing corpus can't be negative." };
    if (infl < 0) return { ...none, error: "Inflation can't be negative." };
    const res = calculateSip({ monthlyInvestment: m, annualRatePercent: r, years: y, frequency, existingCorpus: c });
    return { result: res, error: null, real: infl > 0 ? realValue(res.futureValue, infl, y) : null };
  }, [monthly, rate, years, frequency, corpus, inflation, freq.label]);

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
        <NumField id="sip-monthly" label={`${freq.label} investment (₹)`} value={monthly} onChange={setMonthly} />
        <NumField id="sip-rate" label="Expected return (% p.a.)" value={rate} onChange={setRate} step="0.5" />
        <NumField id="sip-years" label="Duration (years)" value={years} onChange={setYears} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="How often do you invest?" htmlFor="sip-frequency">
          <Select id="sip-frequency" value={frequency} onChange={(e) => setFrequency(e.target.value as SipFrequency)}>
            {SIP_FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </Select>
        </Field>
        <NumField id="sip-corpus" label={CORPUS_LABEL} value={corpus} onChange={setCorpus} hint={CORPUS_HINT} placeholder="0" />
        <NumField id="sip-inflation" label={INFLATION_LABEL} value={inflation} onChange={setInflation} step="0.5" hint={INFLATION_HINT} placeholder="0" />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className={"grid grid-cols-1 gap-3 " + (real !== null ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>
          <Stat
            value={formatINR(result.investedAmount)}
            label="Invested amount"
            sub={optional(corpus) > 0 ? "(including your existing corpus)" : undefined}
          />
          <Stat value={formatINR(result.estimatedReturns)} label="Estimated returns" />
          <Stat value={formatINR(result.futureValue)} label="Total value" highlight />
          {real !== null && <Stat value={formatINR(real)} label="Value in today's money" sub={`after ${optional(inflation)}% yearly inflation`} />}
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Growth over time</h2>
          <GrowthChart
            summary={sipChartSummary(schedule)}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x))}
            series={[SERIES_VALUE, seriesInvested("Amount invested")]}
            points={schedule.map((p) => ({ x: p.years, values: [p.value, p.invested] }))}
          />
        </Card>
      )}
    </div>
  );
}

// ─── Step-up SIP ────────────────────────────────────────────────────────────

function StepUpSipPanel() {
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
    if (m <= 0) return { ...none, error: "Enter a monthly investment greater than 0." };
    if (y <= 0) return { ...none, error: "Enter a duration greater than 0." };
    if (s < 0) return { ...none, error: "Step-up percentage must be 0 or more." };
    if (c < 0) return { ...none, error: "Existing corpus can't be negative." };
    if (infl < 0) return { ...none, error: "Inflation can't be negative." };
    const res = calculateStepUpSip({ monthlyInvestment: m, stepUpPercent: s, annualRatePercent: r, years: y, existingCorpus: c });
    return { result: res, error: null, real: infl > 0 ? realValue(res.futureValue, infl, y) : null };
  }, [monthly, stepUp, rate, years, corpus, inflation]);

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
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Your monthly investment increases by the step-up % every year. For example, ₹5,000/month
        with a 10% step-up becomes ₹5,500 in year 2, ₹6,050 in year 3, and so on.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NumField id="su-monthly" label="Starting monthly investment (₹)" value={monthly} onChange={setMonthly} />
        <NumField id="su-stepup" label="Annual step-up (%)" value={stepUp} onChange={setStepUp} step="1" />
        <NumField id="su-rate" label="Expected return (% p.a.)" value={rate} onChange={setRate} step="0.5" />
        <NumField id="su-years" label="Duration (years)" value={years} onChange={setYears} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField id="su-corpus" label={CORPUS_LABEL} value={corpus} onChange={setCorpus} hint={CORPUS_HINT} placeholder="0" />
        <NumField id="su-inflation" label={INFLATION_LABEL} value={inflation} onChange={setInflation} step="0.5" hint={INFLATION_HINT} placeholder="0" />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className={"grid grid-cols-1 gap-3 sm:grid-cols-2 " + (real !== null ? "lg:grid-cols-5" : "lg:grid-cols-4")}>
          <Stat
            value={formatINR(result.investedAmount)}
            label="Total invested"
            sub={optional(corpus) > 0 ? "(including your existing corpus)" : undefined}
          />
          <Stat value={formatINR(result.estimatedReturns)} label="Estimated returns" />
          <Stat value={formatINR(result.futureValue)} label="Total value" highlight />
          <Stat value={formatINR(result.finalMonthlyInvestment)} label="Final year monthly" sub="(after step-ups)" />
          {real !== null && <Stat value={formatINR(real)} label="Value in today's money" sub={`after ${optional(inflation)}% yearly inflation`} />}
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Growth over time</h2>
          <GrowthChart
            summary={`Step-up SIP: total value after ${yearsLabel(Number(years))} is ${result ? formatINR(result.futureValue) : "—"}.`}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x))}
            series={[SERIES_VALUE, seriesInvested("Total invested")]}
            points={schedule.map((p) => ({ x: p.years, values: [p.value, p.invested] }))}
          />
        </Card>
      )}
    </div>
  );
}

// ─── Lumpsum ────────────────────────────────────────────────────────────────

function LumpsumPanel() {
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
    if (p <= 0) return { ...none, error: "Enter an investment amount greater than 0." };
    if (y <= 0) return { ...none, error: "Enter a duration greater than 0." };
    if (infl < 0) return { ...none, error: "Inflation can't be negative." };
    const res = calculateLumpsum({ principal: p, annualRatePercent: r, years: y });
    return { result: res, error: null, real: infl > 0 ? realValue(res.futureValue, infl, y) : null };
  }, [principal, rate, years, inflation]);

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
        <NumField id="ls-principal" label="One-time investment (₹)" value={principal} onChange={setPrincipal} />
        <NumField id="ls-rate" label="Expected return (% p.a.)" value={rate} onChange={setRate} step="0.5" />
        <NumField id="ls-years" label="Duration (years)" value={years} onChange={setYears} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField id="ls-inflation" label={INFLATION_LABEL} value={inflation} onChange={setInflation} step="0.5" hint={INFLATION_HINT} placeholder="0" />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className={"grid grid-cols-1 gap-3 " + (real !== null ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>
          <Stat value={formatINR(result.principal)} label="Invested amount" />
          <Stat value={formatINR(result.estimatedReturns)} label="Estimated returns" />
          <Stat value={formatINR(result.futureValue)} label="Total value" highlight />
          {real !== null && <Stat value={formatINR(real)} label="Value in today's money" sub={`after ${optional(inflation)}% yearly inflation`} />}
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Growth over time</h2>
          <GrowthChart
            summary={`Lumpsum: ${formatINR(result.principal)} grows to ${formatINR(result.futureValue)} after ${yearsLabel(Number(years))}.`}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x))}
            series={[SERIES_VALUE, seriesInvested("Invested amount")]}
            points={schedule.map((p) => ({ x: p.years, values: [p.value, p.principal] }))}
          />
        </Card>
      )}
    </div>
  );
}

// ─── Target Amount (Reverse SIP) ─────────────────────────────────────────────

function TargetAmountPanel() {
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
    if (t <= 0) return { result: null, error: "Enter a target amount greater than 0." };
    if (y <= 0) return { result: null, error: "Enter a duration greater than 0." };
    if (c < 0) return { result: null, error: "Existing corpus can't be negative." };
    return { result: calculateReverseSip({ targetAmount: t, annualRatePercent: r, years: y, existingCorpus: c }), error: null };
  }, [target, rate, years, corpus]);

  const hasCorpus = optional(corpus) > 0;

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Enter how much you want to accumulate, your expected return, and the number of years. The
        calculator tells you the monthly SIP needed.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NumField id="rev-target" label="Target amount (₹)" value={target} onChange={setTarget} />
        <NumField id="rev-rate" label="Expected return (% p.a.)" value={rate} onChange={setRate} step="0.5" />
        <NumField id="rev-years" label="Duration (years)" value={years} onChange={setYears} />
        <NumField id="rev-corpus" label={CORPUS_LABEL} value={corpus} onChange={setCorpus} hint="Savings you already have towards this goal." placeholder="0" />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && result.requiredMonthlyInvestment === 0 && hasCorpus ? (
        <p role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-900 dark:bg-green-950/30 dark:text-green-200">
          Your existing corpus alone is projected to grow to {formatINR(result.existingCorpusGrowsTo)}, which is at
          least your target, so no SIP is needed.
        </p>
      ) : null}
      {result && !(result.requiredMonthlyInvestment === 0 && hasCorpus) && (
        <div className={"grid grid-cols-1 gap-3 " + (hasCorpus ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>
          <Stat value={formatINR(result.requiredMonthlyInvestment)} label="Monthly SIP needed" highlight />
          <Stat value={formatINR(result.investedAmount)} label="Total you invest" sub={hasCorpus ? "(SIP installments only)" : undefined} />
          {hasCorpus && <Stat value={formatINR(result.existingCorpusGrowsTo)} label="Your corpus grows to" />}
          <Stat value={formatINR(result.estimatedReturns)} label="Gains on top" />
        </div>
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

function FindReturnPanel() {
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
    if (a <= 0) return { result: null, error: kind === "sip" ? "Enter a monthly investment greater than 0." : "Enter an amount invested greater than 0." };
    if (y <= 0) return { result: null, error: "Enter a duration greater than 0." };
    if (v <= 0) return { result: null, error: "Enter what it is worth now, greater than 0." };
    const rate =
      kind === "sip"
        ? solveSipRate({ monthlyInvestment: a, years: y, finalValue: v })
        : solveLumpsumRate({ principal: a, years: y, finalValue: v });
    if (rate === null) {
      return { result: null, error: "We couldn't work out a return for these numbers. Check the amounts and the number of years." };
    }
    const invested = kind === "sip" ? a * Math.round(y * 12) : a;
    return { result: { rate, invested, gain: v - invested }, error: null };
  }, [kind, amount, years, finalValue]);

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Already invested? Enter what you put in and what it is worth now, and this works out the yearly
        return you actually earned (the SIP return rate, or CAGR for a one-time investment).
      </p>
      <Field label="What did you invest?" htmlFor="rate-kind">
        <Select id="rate-kind" value={kind} onChange={(e) => changeKind(e.target.value as RateKind)}>
          <option value="sip">A monthly SIP</option>
          <option value="lump">A one-time (lumpsum) investment</option>
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField
          id="rate-amount"
          label={kind === "sip" ? "Monthly investment (₹)" : "Amount invested (₹)"}
          value={amount}
          onChange={setAmount}
        />
        <NumField id="rate-years" label="Time invested (years)" value={years} onChange={setYears} />
        <NumField id="rate-value" label="Worth now (₹)" value={finalValue} onChange={setFinalValue} />
      </div>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {result && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat value={`${result.rate.toFixed(2)}% a year`} label="Your return" highlight />
          <Stat value={formatINR(result.invested)} label="Total invested" />
          <Stat value={formatINR(Math.abs(result.gain))} label={result.gain >= 0 ? "Gain" : "Loss"} />
        </div>
      )}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {kind === "sip"
          ? "Assumes an equal installment at the start of every month, compounded monthly, the same as the Regular SIP tab, so typing this rate there gives back your value."
          : "Assumes the money compounds once a year, the same as the Lumpsum tab. Doesn't include tax or fees."}
      </p>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export function SipCalculator() {
  const [mode, setMode] = useState<Mode>("regular");

  return (
    <div className="space-y-6">
      {/* Mode tabs */}
      <div role="tablist" aria-label="Calculator mode" className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <ModeTab key={m.id} label={m.label} active={mode === m.id} onClick={() => setMode(m.id)} />
        ))}
      </div>

      {/* Panel for the active mode */}
      {mode === "regular" && <RegularSipPanel />}
      {mode === "stepup" && <StepUpSipPanel />}
      {mode === "lumpsum" && <LumpsumPanel />}
      {mode === "target" && <TargetAmountPanel />}
      {mode === "rate" && <FindReturnPanel />}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Estimates assume a constant annual return. Actual mutual-fund returns vary and are not
        guaranteed. Results are before tax and fund charges.
      </p>
    </div>
  );
}
