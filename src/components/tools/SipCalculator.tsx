"use client";

import { useMemo, useState } from "react";
import { Field, Input } from "@/components/ui/Input";
import {
  calculateSip,
  calculateStepUpSip,
  calculateLumpsum,
  calculateReverseSip,
  formatINR,
  sipYearlySchedule,
  stepUpSipYearlySchedule,
  lumpsumYearlySchedule,
  type SipYear,
} from "@/lib/sip";
import { Card } from "@/components/ui/Card";
import { GrowthChart } from "@/components/charts/GrowthChart";

type Mode = "regular" | "stepup" | "lumpsum" | "target";

const MODES: { id: Mode; label: string }[] = [
  { id: "regular", label: "Regular SIP" },
  { id: "stepup", label: "Step-up SIP" },
  { id: "lumpsum", label: "Lumpsum" },
  { id: "target", label: "Target amount" },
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

// ─── Regular SIP ────────────────────────────────────────────────────────────

function RegularSipPanel() {
  const [monthly, setMonthly] = useState("5000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("10");

  const { result, error } = useMemo(() => {
    const m = Number(monthly);
    const r = Number(rate);
    const y = Number(years);
    if (!monthly || !rate || !years) return { result: null, error: null };
    if (m <= 0) return { result: null, error: "Enter a monthly investment greater than 0." };
    if (y <= 0) return { result: null, error: "Enter a duration greater than 0." };
    return { result: calculateSip({ monthlyInvestment: m, annualRatePercent: r, years: y }), error: null };
  }, [monthly, rate, years]);

  const schedule = useMemo(
    () =>
      result
        ? sipYearlySchedule({ monthlyInvestment: Number(monthly), annualRatePercent: Number(rate), years: Number(years) })
        : [],
    [result, monthly, rate, years],
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Monthly investment (₹)" htmlFor="sip-monthly">
          <Input id="sip-monthly" type="number" min={0} inputMode="numeric" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        </Field>
        <Field label="Expected return (% p.a.)" htmlFor="sip-rate">
          <Input id="sip-rate" type="number" min={0} step="0.5" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
        <Field label="Duration (years)" htmlFor="sip-years">
          <Input id="sip-years" type="number" min={0} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
        </Field>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {result && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat value={formatINR(result.investedAmount)} label="Invested amount" />
          <Stat value={formatINR(result.estimatedReturns)} label="Estimated returns" />
          <Stat value={formatINR(result.futureValue)} label="Total value" highlight />
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Growth over time</h2>
          <GrowthChart
            summary={sipChartSummary(schedule)}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x))}
            series={[
              { name: "Total value", strokeClass: "stroke-blue-600 dark:stroke-blue-400", fillClass: "fill-blue-500/15 dark:fill-blue-400/15", swatchClass: "bg-blue-600 dark:bg-blue-400" },
              { name: "Amount invested", strokeClass: "stroke-slate-500 dark:stroke-slate-400", swatchClass: "bg-slate-500 dark:bg-slate-400", dashed: true },
            ]}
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

  const { result, error } = useMemo(() => {
    const m = Number(monthly);
    const s = Number(stepUp);
    const r = Number(rate);
    const y = Number(years);
    if (!monthly || !rate || !years) return { result: null, error: null };
    if (m <= 0) return { result: null, error: "Enter a monthly investment greater than 0." };
    if (y <= 0) return { result: null, error: "Enter a duration greater than 0." };
    if (s < 0) return { result: null, error: "Step-up percentage must be 0 or more." };
    return {
      result: calculateStepUpSip({ monthlyInvestment: m, stepUpPercent: s, annualRatePercent: r, years: y }),
      error: null,
    };
  }, [monthly, stepUp, rate, years]);

  const schedule = useMemo(
    () =>
      result
        ? stepUpSipYearlySchedule({
            monthlyInvestment: Number(monthly),
            stepUpPercent: Number(stepUp),
            annualRatePercent: Number(rate),
            years: Number(years),
          })
        : [],
    [result, monthly, stepUp, rate, years],
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Your monthly investment increases by the step-up % every year. For example, ₹5,000/month
        with a 10% step-up becomes ₹5,500 in year 2, ₹6,050 in year 3, and so on.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Starting monthly investment (₹)" htmlFor="su-monthly">
          <Input id="su-monthly" type="number" min={0} inputMode="numeric" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        </Field>
        <Field label="Annual step-up (%)" htmlFor="su-stepup">
          <Input id="su-stepup" type="number" min={0} step="1" inputMode="decimal" value={stepUp} onChange={(e) => setStepUp(e.target.value)} />
        </Field>
        <Field label="Expected return (% p.a.)" htmlFor="su-rate">
          <Input id="su-rate" type="number" min={0} step="0.5" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
        <Field label="Duration (years)" htmlFor="su-years">
          <Input id="su-years" type="number" min={0} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
        </Field>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {result && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat value={formatINR(result.investedAmount)} label="Total invested" />
          <Stat value={formatINR(result.estimatedReturns)} label="Estimated returns" />
          <Stat value={formatINR(result.futureValue)} label="Total value" highlight />
          <Stat
            value={formatINR(result.finalMonthlyInvestment)}
            label="Final year monthly"
            sub="(after step-ups)"
          />
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Growth over time</h2>
          <GrowthChart
            summary={`Step-up SIP: total value after ${yearsLabel(Number(years))} is ${result ? formatINR(result.futureValue) : "—"}.`}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x))}
            series={[
              { name: "Total value", strokeClass: "stroke-blue-600 dark:stroke-blue-400", fillClass: "fill-blue-500/15 dark:fill-blue-400/15", swatchClass: "bg-blue-600 dark:bg-blue-400" },
              { name: "Total invested", strokeClass: "stroke-slate-500 dark:stroke-slate-400", swatchClass: "bg-slate-500 dark:bg-slate-400", dashed: true },
            ]}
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

  const { result, error } = useMemo(() => {
    const p = Number(principal);
    const r = Number(rate);
    const y = Number(years);
    if (!principal || !rate || !years) return { result: null, error: null };
    if (p <= 0) return { result: null, error: "Enter an investment amount greater than 0." };
    if (y <= 0) return { result: null, error: "Enter a duration greater than 0." };
    return { result: calculateLumpsum({ principal: p, annualRatePercent: r, years: y }), error: null };
  }, [principal, rate, years]);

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
        <Field label="One-time investment (₹)" htmlFor="ls-principal">
          <Input id="ls-principal" type="number" min={0} inputMode="numeric" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
        </Field>
        <Field label="Expected return (% p.a.)" htmlFor="ls-rate">
          <Input id="ls-rate" type="number" min={0} step="0.5" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
        <Field label="Duration (years)" htmlFor="ls-years">
          <Input id="ls-years" type="number" min={0} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
        </Field>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {result && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat value={formatINR(result.principal)} label="Invested amount" />
          <Stat value={formatINR(result.estimatedReturns)} label="Estimated returns" />
          <Stat value={formatINR(result.futureValue)} label="Total value" highlight />
        </div>
      )}
      {result && schedule.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Growth over time</h2>
          <GrowthChart
            summary={`Lumpsum: ${formatINR(result.principal)} grows to ${formatINR(result.futureValue)} after ${yearsLabel(Number(years))}.`}
            formatX={(x) => (x === 0 ? "0" : yearsLabel(x))}
            series={[
              { name: "Total value", strokeClass: "stroke-blue-600 dark:stroke-blue-400", fillClass: "fill-blue-500/15 dark:fill-blue-400/15", swatchClass: "bg-blue-600 dark:bg-blue-400" },
              { name: "Invested amount", strokeClass: "stroke-slate-500 dark:stroke-slate-400", swatchClass: "bg-slate-500 dark:bg-slate-400", dashed: true },
            ]}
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

  const { result, error } = useMemo(() => {
    const t = Number(target);
    const r = Number(rate);
    const y = Number(years);
    if (!target || !rate || !years) return { result: null, error: null };
    if (t <= 0) return { result: null, error: "Enter a target amount greater than 0." };
    if (y <= 0) return { result: null, error: "Enter a duration greater than 0." };
    return { result: calculateReverseSip({ targetAmount: t, annualRatePercent: r, years: y }), error: null };
  }, [target, rate, years]);

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Enter how much you want to accumulate, your expected return, and the number of years. The
        calculator tells you the monthly SIP needed.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Target amount (₹)" htmlFor="rev-target">
          <Input id="rev-target" type="number" min={0} inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value)} />
        </Field>
        <Field label="Expected return (% p.a.)" htmlFor="rev-rate">
          <Input id="rev-rate" type="number" min={0} step="0.5" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
        <Field label="Duration (years)" htmlFor="rev-years">
          <Input id="rev-years" type="number" min={0} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
        </Field>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {result && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat
            value={formatINR(result.requiredMonthlyInvestment)}
            label="Monthly SIP needed"
            highlight
          />
          <Stat value={formatINR(result.investedAmount)} label="Total you invest" />
          <Stat
            value={formatINR(Number(target) - result.investedAmount)}
            label="Gains on top"
          />
        </div>
      )}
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

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Estimates assume a constant annual return. Actual mutual-fund returns vary and are not
        guaranteed.
      </p>
    </div>
  );
}
