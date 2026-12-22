"use client";

import { trackShareLinkCopy } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  compoundInterest,
  fdMaturity,
  growthSchedule,
  rdMaturity,
  rdYearlySchedule,
  simpleInterest,
  validateInterestInput,
  type Compounding,
} from "@/lib/interest";
import { formatINR } from "@/lib/sip";

export interface InterestLabels {
  modeFd: string;
  modeRd: string;
  modeCompare: string;
  principal: string;
  monthlyDeposit: string;
  rate: string;
  years: string;
  months: string;
  compounding: string;
  compoundingHint: string;
  yearly: string;
  halfYearly: string;
  quarterlyFd: string;
  monthly: string;
  sliderPrincipal: string;
  sliderRate: string;
  fdNote: string;
  rdNote: string;
  deposited: string;
  interestEarned: string;
  maturity: string;
  totalAmount: string;
  simpleTitle: string;
  compoundTitle: string;
  interest: string;
  extraCompound: string; // {amount} {period}
  sameHere: string;
  vsSimple: string; // {amount}
  after: string;
  simpleCol: string;
  compoundCol: string;
  depositedCol: string;
  valueCol: string;
  yearByYear: string;
  yr: string;
  mo: string;
  copyResult: string;
  copyLink: string;
  copied: string;
  tdsNote: string;
  stubNote: string;
}

export const ENGLISH_INTEREST_LABELS: InterestLabels = {
  modeFd: "Fixed deposit (FD)",
  modeRd: "Recurring deposit (RD)",
  modeCompare: "Simple vs compound",
  principal: "Principal amount (₹)",
  monthlyDeposit: "Monthly deposit (₹)",
  rate: "Interest rate (% per year)",
  years: "Years",
  months: "Months",
  compounding: "Compounding",
  compoundingHint: "Applies to compound interest only.",
  yearly: "Yearly",
  halfYearly: "Half-yearly",
  quarterlyFd: "Quarterly (most bank FDs)",
  monthly: "Monthly",
  sliderPrincipal: "Amount slider",
  sliderRate: "Interest rate slider",
  fdNote: "FD interest is compounded quarterly, as in most Indian bank FDs. Enter the rate your bank offers — no bank rate is built in.",
  rdNote: "You deposit the same amount every month; interest is compounded quarterly. Enter the rate your bank offers — no bank rate is built in.",
  deposited: "Total deposited",
  interestEarned: "Interest earned",
  maturity: "Maturity amount",
  totalAmount: "Total amount",
  simpleTitle: "Simple interest",
  compoundTitle: "Compound interest",
  interest: "Interest",
  extraCompound: "Compounding earns {amount} more than simple interest over {period}.",
  sameHere: "Simple and compound interest come out the same here.",
  vsSimple: "That is {amount} more than simple interest at the same rate.",
  after: "After",
  simpleCol: "Simple",
  compoundCol: "Compound",
  depositedCol: "Deposited",
  valueCol: "Value",
  yearByYear: "Year-by-year balance",
  yr: "yr",
  mo: "mo",
  copyResult: "Copy result",
  copyLink: "Copy shareable link",
  copied: "Copied!",
  tdsNote:
    "Before tax: bank FD/RD interest is taxable as income, and banks may deduct TDS on interest above the applicable threshold. Check your bank's TDS rules and Form 15G/15H eligibility — this is general information, not tax advice.",
  stubNote:
    "For tenures that aren't a whole number of compounding periods, banks may calculate the last part-period differently, so treat the figure as a close estimate.",
};

const fill = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce((text, [k, v]) => text.replace(`{${k}}`, v), template);

type Mode = "fd" | "rd" | "compare";

function ResultCard({ title, rows, highlight }: { title: string; rows: [string, string][]; highlight?: boolean }) {
  return (
    <div
      className={
        "rounded-lg p-4 " +
        (highlight ? "border border-blue-200 bg-blue-50 dark:border-blue-900/50 dark:bg-blue-950/30" : "bg-slate-50 dark:bg-slate-800/60")
      }
    >
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
      <dl className="mt-2 space-y-1 text-sm">
        {rows.map(([label, value], i) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
            <dd className={i === rows.length - 1 ? "text-lg font-bold text-blue-600 dark:text-blue-400" : "font-medium text-slate-900 dark:text-white"}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function InterestCalculator({ labels = ENGLISH_INTEREST_LABELS }: { labels?: InterestLabels }) {
  const [mode, setMode] = useState<Mode>("fd");
  const [principal, setPrincipal] = useState("100000");
  const [monthlyDeposit, setMonthlyDeposit] = useState("5000");
  const [rate, setRate] = useState("7");
  const [years, setYears] = useState("5");
  const [months, setMonths] = useState("0");
  const [compounding, setCompounding] = useState<Compounding>("quarterly");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("mode") === "rd" || q.get("mode") === "compare") setMode(q.get("mode") as Mode);
    const set = (k: string, fn: (v: string) => void) => {
      const v = q.get(k);
      if (v !== null && v !== "" && Number.isFinite(Number(v))) fn(v);
    };
    set("p", setPrincipal);
    set("dep", setMonthlyDeposit);
    set("r", setRate);
    set("y", setYears);
    set("m", setMonths);
  }, []);

  const formatYears = (t: number) => {
    const y = Math.floor(t);
    const m = Math.round((t - y) * 12);
    if (m === 0) return `${y} ${labels.yr}`;
    return y === 0 ? `${m} ${labels.mo}` : `${y} ${labels.yr} ${m} ${labels.mo}`;
  };

  const { data, error } = useMemo(() => {
    const amount = mode === "rd" ? Number(monthlyDeposit) : Number(principal);
    const input = { principal: amount, ratePercent: Number(rate), years: Number(years || 0), months: Number(months || 0) };
    if (!(mode === "rd" ? monthlyDeposit : principal) || !rate) return { data: null, error: null };
    const err = validateInterestInput(input);
    if (err) return { data: null, error: err };
    const t = input.years + input.months / 12;
    const totalMonths = input.years * 12 + input.months;
    return {
      data: {
        t,
        totalMonths,
        si: simpleInterest(input.principal, input.ratePercent, t),
        ci: compoundInterest(input.principal, input.ratePercent, t, compounding),
        fd: fdMaturity(input.principal, input.ratePercent, t),
        rd: rdMaturity(input.principal, input.ratePercent, totalMonths),
        schedule: growthSchedule(input.principal, input.ratePercent, t, compounding),
        rdSchedule: rdYearlySchedule(input.principal, input.ratePercent, totalMonths),
      },
      error: null,
    };
  }, [mode, principal, monthlyDeposit, rate, years, months, compounding]);

  const copyLink = async () => {
    const q = new URLSearchParams({ mode, p: principal, dep: monthlyDeposit, r: rate, y: years, m: months });
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q}`);
      trackShareLinkCopy();
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch {
      // Clipboard may be blocked; ignore silently.
    }
  };

  const copyText = !data
    ? ""
    : mode === "fd"
      ? [
          `${labels.principal}: ${formatINR(Number(principal))}`,
          `${labels.rate}: ${rate}%`,
          `${labels.interestEarned}: ${formatINR(data.fd.interest)}`,
          `${labels.maturity}: ${formatINR(data.fd.total)}`,
        ].join("\n")
      : mode === "rd"
        ? [
            `${labels.monthlyDeposit}: ${formatINR(Number(monthlyDeposit))}`,
            `${labels.rate}: ${rate}%`,
            `${labels.deposited}: ${formatINR(data.rd.deposited)}`,
            `${labels.interestEarned}: ${formatINR(data.rd.interest)}`,
            `${labels.maturity}: ${formatINR(data.rd.maturity)}`,
          ].join("\n")
        : [
            `${labels.principal}: ${formatINR(Number(principal))}`,
            `${labels.rate}: ${rate}%`,
            `${labels.simpleTitle}: ${formatINR(data.si.total)}`,
            `${labels.compoundTitle}: ${formatINR(data.ci.total)}`,
          ].join("\n");

  const amountValue = mode === "rd" ? monthlyDeposit : principal;
  const setAmount = mode === "rd" ? setMonthlyDeposit : setPrincipal;
  const extra = data ? Math.round(data.ci.interest) - Math.round(data.si.interest) : 0;
  const fdExtra = data ? Math.round(data.fd.interest) - Math.round(data.si.interest) : 0;

  const splitBar = (base: number, interest: number) => {
    const total = base + interest;
    const basePct = total > 0 ? Math.round((base / total) * 100) : 100;
    return (
      <div>
        <div className="flex h-4 overflow-hidden rounded-full" role="img" aria-label={`${labels.deposited} ${formatINR(base)} (${basePct}%), ${labels.interestEarned} ${formatINR(interest)} (${100 - basePct}%)`}>
          <div className="bg-slate-400 dark:bg-slate-500" style={{ width: `${basePct}%` }} />
          <div className="bg-blue-600 dark:bg-blue-400" style={{ width: `${100 - basePct}%` }} />
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {labels.deposited}: {formatINR(base)} ({basePct}%) · {labels.interestEarned}: {formatINR(interest)} ({100 - basePct}%)
        </p>
      </div>
    );
  };

  const yearTable = (rows: { years: number; a: number; b: number }[], colA: string, colB: string) => (
    <div
      role="region"
      aria-label={labels.yearByYear}
      tabIndex={0}
      className="max-h-80 overflow-auto rounded-lg border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700"
    >
      <table className="w-full text-sm">
        <caption className="sr-only">{labels.yearByYear}</caption>
        <thead className="sticky top-0 bg-white dark:bg-slate-900">
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{labels.after}</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{colA}</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{colB}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row) => (
            <tr key={row.years}>
              <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">{formatYears(row.years)}</th>
              <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.a)}</td>
              <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Calculator mode" className="flex flex-wrap gap-2">
        {(
          [
            ["fd", labels.modeFd],
            ["rd", labels.modeRd],
            ["compare", labels.modeCompare],
          ] as [Mode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={
              "inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
              (mode === id
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800")
            }
          >
            {label}
          </button>
        ))}
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        {mode === "fd" ? labels.fdNote : mode === "rd" ? labels.rdNote : labels.compoundingHint}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={mode === "rd" ? labels.monthlyDeposit : labels.principal} htmlFor="int-principal">
          <Input money id="int-principal" type="number" min={0} inputMode="numeric" value={amountValue} onChange={(e) => setAmount(e.target.value)} />
          <input
            type="range"
            min={mode === "rd" ? 500 : 10000}
            max={mode === "rd" ? 100000 : 2000000}
            step={mode === "rd" ? 500 : 10000}
            aria-label={labels.sliderPrincipal}
            value={Math.min(mode === "rd" ? 100000 : 2000000, Math.max(0, Number(amountValue) || 0))}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-2 w-full accent-blue-600"
          />
        </Field>
        <Field label={labels.rate} htmlFor="int-rate">
          <Input id="int-rate" type="number" min={0} step="0.1" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
          <input
            type="range"
            min={0}
            max={15}
            step={0.1}
            aria-label={labels.sliderRate}
            value={Math.min(15, Math.max(0, Number(rate) || 0))}
            onChange={(e) => setRate(e.target.value)}
            className="mt-2 w-full accent-blue-600"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={labels.years} htmlFor="int-years">
            <Input id="int-years" type="number" min={0} max={50} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
          </Field>
          <Field label={labels.months} htmlFor="int-months">
            <Input id="int-months" type="number" min={0} max={11} inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} />
          </Field>
        </div>
        {mode === "compare" ? (
          <Field label={labels.compounding} htmlFor="int-compounding" hint={labels.compoundingHint}>
            <Select id="int-compounding" value={compounding} onChange={(e) => setCompounding(e.target.value as Compounding)}>
              <option value="yearly">{labels.yearly}</option>
              <option value="half-yearly">{labels.halfYearly}</option>
              <option value="quarterly">{labels.quarterlyFd}</option>
              <option value="monthly">{labels.monthly}</option>
            </Select>
          </Field>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}

      {data ? (
        <>
          {mode === "fd" ? (
            <>
              <ResultCard
                title={labels.modeFd}
                highlight
                rows={[
                  [labels.deposited, formatINR(Number(principal))],
                  [labels.interestEarned, formatINR(data.fd.interest)],
                  [labels.maturity, formatINR(data.fd.total)],
                ]}
              />
              {splitBar(Number(principal), data.fd.interest)}
              {fdExtra > 0 ? (
                <p role="status" className="text-center text-sm text-slate-700 dark:text-slate-200">
                  {fill(labels.vsSimple, { amount: formatINR(fdExtra) })}
                </p>
              ) : null}
              {yearTable(
                growthSchedule(Number(principal), Number(rate), data.t, "quarterly").map((r) => ({ years: r.years, a: r.simpleTotal, b: r.compoundTotal })),
                labels.simpleCol,
                labels.compoundCol,
              )}
            </>
          ) : mode === "rd" ? (
            <>
              <ResultCard
                title={labels.modeRd}
                highlight
                rows={[
                  [labels.deposited, formatINR(data.rd.deposited)],
                  [labels.interestEarned, formatINR(data.rd.interest)],
                  [labels.maturity, formatINR(data.rd.maturity)],
                ]}
              />
              {splitBar(data.rd.deposited, data.rd.interest)}
              {yearTable(
                data.rdSchedule.map((r) => ({ years: r.years, a: r.deposited, b: r.maturity })),
                labels.depositedCol,
                labels.valueCol,
              )}
            </>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard title={labels.simpleTitle} rows={[[labels.interest, formatINR(data.si.interest)], [labels.totalAmount, formatINR(data.si.total)]]} />
                <ResultCard title={labels.compoundTitle} highlight rows={[[labels.interest, formatINR(data.ci.interest)], [labels.totalAmount, formatINR(data.ci.total)]]} />
              </div>
              <p role="status" className="text-center text-sm text-slate-700 dark:text-slate-200">
                {extra > 0 ? fill(labels.extraCompound, { amount: formatINR(extra), period: formatYears(data.t) }) : labels.sameHere}
              </p>
              {yearTable(data.schedule.map((r) => ({ years: r.years, a: r.simpleTotal, b: r.compoundTotal })), labels.simpleCol, labels.compoundCol)}
            </>
          )}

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
        </>
      ) : null}

      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.tdsNote}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.stubNote}</p>
    </div>
  );
}
