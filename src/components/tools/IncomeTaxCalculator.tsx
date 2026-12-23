"use client";

import { trackShareLinkCopy } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  compareRegimes,
  deductionBreakdown,
  effectiveRatePercent,
  hraExemption,
  slabBreakdown,
  type AgeGroup,
  type Regime,
} from "@/lib/income-tax";
import { formatINR } from "@/lib/sip";

export interface IncomeTaxLabels {
  income: string;
  incomeHint: string;
  sliderIncome: string;
  age: string;
  ageHint: string;
  below60: string;
  age60to80: string;
  above80: string;
  salaried: string;
  deductionsHeading: string;
  deductionsNote: string;
  section80C: string;
  section80DSelf: string;
  section80DParents: string;
  seniorCoveredSelf: string;
  seniorCoveredParents: string;
  nps: string;
  homeLoan: string;
  otherDeductions: string;
  cappedAt: string; // {cap}
  hraHeading: string;
  basic: string;
  hraReceived: string;
  rentPaid: string;
  metro: string;
  nonMetro: string;
  hraExemptionIs: string; // {amount}
  totalDeductions: string;
  errorIncome: string;
  errorDeductions: string;
  verdictEqual: string;
  verdictSaves: string; // {regime} {amount}
  newRegime: string;
  oldRegime: string;
  standardDeduction: string;
  deductionsRow: string;
  taxableIncome: string;
  taxOnSlabs: string;
  rebate: string;
  surcharge: string;
  cess: string;
  totalTax: string;
  effectiveRate: string;
  slabHeading: string;
  slabCol: string;
  rateCol: string;
  incomeInSlabCol: string;
  taxCol: string;
  above: string;
  upTo: string;
  copyResult: string;
  copyLink: string;
  copied: string;
  notAdvice: string;
}

export const ENGLISH_INCOME_TAX_LABELS: IncomeTaxLabels = {
  income: "Annual income (₹)",
  incomeHint: "Gross yearly income before tax (AY 2026-27 / FY 2025-26 rules; same for FY 2026-27).",
  sliderIncome: "Annual income slider",
  age: "Age",
  ageHint: "Changes old-regime exemption only.",
  below60: "Below 60",
  age60to80: "60 to 80 (senior)",
  above80: "Above 80 (super senior)",
  salaried: "Salaried / pensioner (standard deduction)",
  deductionsHeading: "Old-regime deductions & exemptions",
  deductionsNote:
    "Only the old regime allows these. Caps are applied automatically (80C ₹1,50,000; 80D ₹25,000/₹50,000; NPS 80CCD(1B) ₹50,000; home-loan interest ₹2,00,000).",
  section80C: "80C — PF, PPF, ELSS, insurance (₹)",
  section80DSelf: "80D health premium — self/family (₹)",
  section80DParents: "80D health premium — parents (₹)",
  seniorCoveredSelf: "You / your family include a senior citizen (cap ₹50,000)",
  seniorCoveredParents: "Your parents include a senior citizen (cap ₹50,000)",
  nps: "NPS extra 80CCD(1B) (₹)",
  homeLoan: "Home-loan interest 24(b), self-occupied (₹)",
  otherDeductions: "Other deductions — 80G, 80E, 80TTA… (₹)",
  cappedAt: "Counted as {cap} (the cap).",
  hraHeading: "HRA exemption (old regime)",
  basic: "Basic + DA per year (₹)",
  hraReceived: "HRA received per year (₹)",
  rentPaid: "Rent paid per year (₹)",
  metro: "Metro city (50% of basic + DA)",
  nonMetro: "Non-metro (40% of basic + DA)",
  hraExemptionIs: "HRA exemption (least of actual HRA, rent − 10% of basic + DA, and the % of basic + DA): {amount}",
  totalDeductions: "Total old-regime deductions counted",
  errorIncome: "Enter a valid annual income.",
  errorDeductions: "Deductions can't be negative — check the amounts.",
  verdictEqual: "Both regimes give the same tax.",
  verdictSaves: "The {regime} saves you {amount} a year.",
  newRegime: "New regime",
  oldRegime: "Old regime",
  standardDeduction: "Standard deduction",
  deductionsRow: "Deductions & exemptions",
  taxableIncome: "Taxable income",
  taxOnSlabs: "Tax on slabs",
  rebate: "Rebate (Sec 87A)",
  surcharge: "Surcharge",
  cess: "Health & education cess (4%)",
  totalTax: "Total tax",
  effectiveRate: "Effective rate on gross income",
  slabHeading: "Slab-by-slab breakdown",
  slabCol: "Slab",
  rateCol: "Rate",
  incomeInSlabCol: "Income in slab",
  taxCol: "Tax",
  above: "Above {amount}",
  upTo: "Up to {amount}",
  copyResult: "Copy result",
  copyLink: "Copy shareable link",
  copied: "Copied!",
  notAdvice:
    "Estimate for resident individuals, AY 2026-27 (FY 2025-26), slabs unchanged for FY 2026-27. Excludes special-rate income (capital gains, lottery, crypto). This is general information, not tax advice — confirm on incometax.gov.in or with a CA before filing.",
};

const fill = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce((text, [k, v]) => text.replace(`{${k}}`, v), template);

const opt = (s: string) => (s.trim() === "" ? 0 : Number(s));

export function IncomeTaxCalculator({ labels = ENGLISH_INCOME_TAX_LABELS }: { labels?: IncomeTaxLabels }) {
  const [income, setIncome] = useState("1500000");
  const [salaried, setSalaried] = useState(true);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("below60");
  const [c80, setC80] = useState("150000");
  const [dSelf, setDSelf] = useState("");
  const [dSelfSenior, setDSelfSenior] = useState(false);
  const [dParents, setDParents] = useState("");
  const [dParentsSenior, setDParentsSenior] = useState(false);
  const [nps, setNps] = useState("");
  const [homeLoan, setHomeLoan] = useState("");
  const [other, setOther] = useState("");
  const [basic, setBasic] = useState("");
  const [hraReceived, setHraReceived] = useState("");
  const [rentPaid, setRentPaid] = useState("");
  const [metro, setMetro] = useState(true);
  const [linkCopied, setLinkCopied] = useState(false);

  // Shareable state, read once on load.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const set = (k: string, fn: (v: string) => void) => {
      const v = q.get(k);
      if (v !== null && v !== "" && Number.isFinite(Number(v))) fn(v);
    };
    set("inc", setIncome);
    set("c", setC80);
    set("d", setDSelf);
    set("dp", setDParents);
    set("nps", setNps);
    set("hl", setHomeLoan);
    set("oth", setOther);
    set("basic", setBasic);
    set("hra", setHraReceived);
    set("rent", setRentPaid);
    if (q.get("age") === "60to80" || q.get("age") === "above80") setAgeGroup(q.get("age") as AgeGroup);
    if (q.get("sal") === "0") setSalaried(false);
    if (q.get("metro") === "0") setMetro(false);
  }, []);

  const hra = useMemo(
    () =>
      hraExemption({
        basicPlusDa: opt(basic),
        hraReceived: opt(hraReceived),
        rentPaid: opt(rentPaid),
        metro,
      }),
    [basic, hraReceived, rentPaid, metro],
  );

  const breakdown = useMemo(
    () =>
      deductionBreakdown({
        section80C: opt(c80),
        section80DSelf: opt(dSelf),
        selfSeniorCitizen: dSelfSenior,
        section80DParents: opt(dParents),
        parentsSeniorCitizen: dParentsSenior,
        nps80CCD1B: opt(nps),
        hraExemption: hra.exemption,
        homeLoanInterest: opt(homeLoan),
        other: opt(other),
      }),
    [c80, dSelf, dSelfSenior, dParents, dParentsSenior, nps, hra.exemption, homeLoan, other],
  );

  const { result, error } = useMemo(() => {
    const gross = Number(income);
    if (!income) return { result: null, error: null };
    if (Number.isNaN(gross) || gross < 0) return { result: null, error: labels.errorIncome };
    if (breakdown.lines.some((l) => Number.isNaN(l.entered) || l.entered < 0)) {
      return { result: null, error: labels.errorDeductions };
    }
    return {
      result: compareRegimes({ grossIncome: gross, salaried, ageGroup, oldRegimeDeductions: breakdown.total }),
      error: null,
    };
  }, [income, salaried, ageGroup, breakdown, labels]);

  const cappedNote = (key: string) => {
    const line = breakdown.lines.find((l) => l.key === key);
    if (!line || line.cap === null || line.entered <= line.cap) return undefined;
    return fill(labels.cappedAt, { cap: formatINR(line.cap) });
  };

  const copyLink = async () => {
    const q = new URLSearchParams({ inc: income, age: ageGroup, sal: salaried ? "1" : "0", metro: metro ? "1" : "0" });
    const add = (k: string, v: string) => {
      if (v) q.set(k, v);
    };
    add("c", c80);
    add("d", dSelf);
    add("dp", dParents);
    add("nps", nps);
    add("hl", homeLoan);
    add("oth", other);
    add("basic", basic);
    add("hra", hraReceived);
    add("rent", rentPaid);
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q}`);
      trackShareLinkCopy();
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch {
      // Clipboard may be blocked; ignore silently like CopyButton.
    }
  };

  const gross = Number(income) || 0;
  const copyText = result
    ? [
        `${labels.income}: ${formatINR(gross)}`,
        `${labels.newRegime}: ${labels.totalTax} ${formatINR(result.newRegime.totalTax)} (${labels.taxableIncome} ${formatINR(result.newRegime.taxableIncome)})`,
        `${labels.oldRegime}: ${labels.totalTax} ${formatINR(result.oldRegime.totalTax)} (${labels.taxableIncome} ${formatINR(result.oldRegime.taxableIncome)})`,
        result.better === "equal"
          ? labels.verdictEqual
          : fill(labels.verdictSaves, {
              regime: result.better === "new" ? labels.newRegime : labels.oldRegime,
              amount: formatINR(result.savings),
            }),
      ].join("\n")
    : "";

  const rows: { label: string; get: (r: Regime) => string }[] = result
    ? [
        { label: labels.standardDeduction, get: (r) => formatINR(result[r === "new" ? "newRegime" : "oldRegime"].standardDeduction) },
        { label: labels.deductionsRow, get: (r) => formatINR(result[r === "new" ? "newRegime" : "oldRegime"].deductionsApplied) },
        { label: labels.taxableIncome, get: (r) => formatINR(result[r === "new" ? "newRegime" : "oldRegime"].taxableIncome) },
        { label: labels.taxOnSlabs, get: (r) => formatINR(result[r === "new" ? "newRegime" : "oldRegime"].taxBeforeRebate) },
        { label: labels.rebate, get: (r) => formatINR(result[r === "new" ? "newRegime" : "oldRegime"].rebate) },
        { label: labels.surcharge, get: (r) => formatINR(result[r === "new" ? "newRegime" : "oldRegime"].surcharge) },
        { label: labels.cess, get: (r) => formatINR(result[r === "new" ? "newRegime" : "oldRegime"].cess) },
        {
          label: labels.effectiveRate,
          get: (r) => `${effectiveRatePercent(result[r === "new" ? "newRegime" : "oldRegime"].totalTax, gross).toFixed(2)}%`,
        },
      ]
    : [];

  const numField = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    hint?: string,
  ) => (
    <Field label={label} htmlFor={id} hint={hint}>
      <Input money id={id} min={0} inputMode="numeric" placeholder="0" value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );

  const slabTable = (regime: Regime, taxable: number) => (
    <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
      <table className="w-full text-sm">
        <caption className="py-1 text-left font-semibold text-slate-900 dark:text-white">
          {regime === "new" ? labels.newRegime : labels.oldRegime} — {labels.taxableIncome}: {formatINR(taxable)}
        </caption>
        <thead>
          <tr className="border-b border-slate-200 text-left dark:border-slate-700">
            <th scope="col" className="py-1.5 pr-2 font-medium text-slate-500 dark:text-slate-400">{labels.slabCol}</th>
            <th scope="col" className="py-1.5 px-2 text-right font-medium text-slate-500 dark:text-slate-400">{labels.rateCol}</th>
            <th scope="col" className="py-1.5 px-2 text-right font-medium text-slate-500 dark:text-slate-400">{labels.incomeInSlabCol}</th>
            <th scope="col" className="py-1.5 pl-2 text-right font-medium text-slate-500 dark:text-slate-400">{labels.taxCol}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {slabBreakdown(regime, ageGroup, taxable).map((row) => (
            <tr key={`${regime}-${row.from}`}>
              <th scope="row" className="py-1.5 pr-2 text-left font-normal text-slate-600 dark:text-slate-400">
                {row.from === 0
                  ? fill(labels.upTo, { amount: formatINR(row.to ?? 0) })
                  : row.to === null
                    ? fill(labels.above, { amount: formatINR(row.from) })
                    : `${formatINR(row.from)} – ${formatINR(row.to)}`}
              </th>
              <td className="py-1.5 px-2 text-right text-slate-900 dark:text-white">{row.ratePercent}%</td>
              <td className="py-1.5 px-2 text-right text-slate-900 dark:text-white">{formatINR(row.incomeInSlab)}</td>
              <td className="py-1.5 pl-2 text-right text-slate-900 dark:text-white">{formatINR(row.tax)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labels.income} htmlFor="it-income" hint={labels.incomeHint}>
          <Input money id="it-income" type="number" min={0} inputMode="numeric" value={income} onChange={(e) => setIncome(e.target.value)} />
          <input
            type="range"
            min={0}
            max={5000000}
            step={25000}
            aria-label={labels.sliderIncome}
            value={Math.min(5000000, Math.max(0, gross))}
            onChange={(e) => setIncome(e.target.value)}
            className="mt-2 w-full accent-blue-600"
          />
        </Field>
        <Field label={labels.age} htmlFor="it-age" hint={labels.ageHint}>
          <Select id="it-age" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}>
            <option value="below60">{labels.below60}</option>
            <option value="60to80">{labels.age60to80}</option>
            <option value="above80">{labels.above80}</option>
          </Select>
        </Field>
        <div className="flex items-center gap-2">
          <input id="it-salaried" type="checkbox" checked={salaried} onChange={(e) => setSalaried(e.target.checked)} className="h-4 w-4 accent-blue-600" />
          <label htmlFor="it-salaried" className="text-sm text-slate-700 dark:text-slate-200">{labels.salaried}</label>
        </div>
      </div>

      <fieldset className="space-y-4 rounded-lg border border-slate-200 p-4 dark:border-slate-700">
        <legend className="px-1 text-sm font-semibold text-slate-900 dark:text-white">{labels.deductionsHeading}</legend>
        <p className="text-xs text-slate-500 dark:text-slate-400">{labels.deductionsNote}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {numField("it-80c", labels.section80C, c80, setC80, cappedNote("section80C"))}
          {numField("it-nps", labels.nps, nps, setNps, cappedNote("nps80CCD1B"))}
          <div className="space-y-2">
            {numField("it-80d-self", labels.section80DSelf, dSelf, setDSelf, cappedNote("section80DSelf"))}
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" checked={dSelfSenior} onChange={(e) => setDSelfSenior(e.target.checked)} className="h-4 w-4 accent-blue-600" />
              {labels.seniorCoveredSelf}
            </label>
          </div>
          <div className="space-y-2">
            {numField("it-80d-parents", labels.section80DParents, dParents, setDParents, cappedNote("section80DParents"))}
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" checked={dParentsSenior} onChange={(e) => setDParentsSenior(e.target.checked)} className="h-4 w-4 accent-blue-600" />
              {labels.seniorCoveredParents}
            </label>
          </div>
          {numField("it-homeloan", labels.homeLoan, homeLoan, setHomeLoan, cappedNote("homeLoanInterest"))}
          {numField("it-other", labels.otherDeductions, other, setOther)}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{labels.hraHeading}</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {numField("it-basic", labels.basic, basic, setBasic)}
            {numField("it-hra-received", labels.hraReceived, hraReceived, setHraReceived)}
            {numField("it-rent", labels.rentPaid, rentPaid, setRentPaid)}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={labels.hraHeading}>
            {[
              { v: true, label: labels.metro },
              { v: false, label: labels.nonMetro },
            ].map((o) => (
              <button
                key={String(o.v)}
                type="button"
                aria-pressed={metro === o.v}
                onClick={() => setMetro(o.v)}
                className={
                  "inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
                  (metro === o.v
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800")
                }
              >
                {o.label}
              </button>
            ))}
          </div>
          <p role="status" className="text-sm text-slate-700 dark:text-slate-200">
            {fill(labels.hraExemptionIs, { amount: formatINR(hra.exemption) })}
          </p>
        </div>

        <p className="text-sm font-medium text-slate-900 dark:text-white">
          {labels.totalDeductions}: {formatINR(breakdown.total)}
        </p>
      </fieldset>

      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}

      {result ? (
        <>
          <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-center text-slate-800 dark:border-green-900/50 dark:bg-green-950/40 dark:text-slate-100">
            {result.better === "equal"
              ? labels.verdictEqual
              : fill(labels.verdictSaves, {
                  regime: result.better === "new" ? labels.newRegime : labels.oldRegime,
                  amount: formatINR(result.savings),
                })}
          </p>

          <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
            <table className="w-full text-sm">
              <caption className="sr-only">{labels.newRegime} / {labels.oldRegime}</caption>
              <thead>
                <tr className="border-b border-slate-200 text-left dark:border-slate-700">
                  <th scope="col" className="py-2 pr-2 font-medium text-slate-500 dark:text-slate-400"><span className="sr-only">Item</span></th>
                  <th scope="col" className="py-2 px-2 text-right font-semibold text-slate-900 dark:text-white">{labels.newRegime}</th>
                  <th scope="col" className="py-2 pl-2 text-right font-semibold text-slate-900 dark:text-white">{labels.oldRegime}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="py-2 pr-2 text-left font-normal text-slate-600 dark:text-slate-400">{row.label}</th>
                    <td className="py-2 px-2 text-right text-slate-900 dark:text-white">{row.get("new")}</td>
                    <td className="py-2 pl-2 text-right text-slate-900 dark:text-white">{row.get("old")}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-slate-200 dark:border-slate-700">
                  <th scope="row" className="py-2 pr-2 text-left font-semibold text-slate-900 dark:text-white">{labels.totalTax}</th>
                  <td className="py-2 px-2 text-right text-lg font-bold text-blue-600 dark:text-blue-400">{formatINR(result.newRegime.totalTax)}</td>
                  <td className="py-2 pl-2 text-right text-lg font-bold text-blue-600 dark:text-blue-400">{formatINR(result.oldRegime.totalTax)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <details className="space-y-4">
            <summary className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400">{labels.slabHeading}</summary>
            <div className="mt-3 grid gap-6 lg:grid-cols-2">
              {slabTable("new", result.newRegime.taxableIncome)}
              {slabTable("old", result.oldRegime.taxableIncome)}
            </div>
          </details>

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

      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.notAdvice}</p>
    </div>
  );
}
