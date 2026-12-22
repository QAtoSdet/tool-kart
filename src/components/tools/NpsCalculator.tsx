"use client";

import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { GrowthChart } from "@/components/charts/GrowthChart";
import { formatINR } from "@/lib/sip";
import { enumParam, numericParam, shareUrl, copyText } from "@/lib/share-state";
import {
  annuityMonthlyPension,
  npsExitSplit,
  npsPrematureSplit,
  npsTaxDeduction,
  projectNps,
  type NpsSector,
} from "@/lib/nps";

export interface NpsLabels {
  monthly: string; monthlySlider: string;
  currentAge: string; retirementAge: string; retirementHint: string;
  returnRate: string; returnHint: string; returnSlider: string;
  stepUp: string; stepUpHint: string;
  existing: string;
  sector: string; sectorNonGovt: string; sectorGovt: string; sectorHint: string;
  lumpPercent: string; lumpHint: string; // {max} {minAnnuity}
  annuityRate: string; annuityRateHint: string;
  corpusAt: string; // {age}
  totalInvested: string; estimatedGains: string; yearsLabel: string; // {years}
  lumpSum: string; annuityAmount: string; monthlyPension: string;
  taxFreePart: string; taxablePart: string; taxGapNote: string;
  fullWithdrawalNote: string; smallCorpusNote: string; // {cap}
  prematureNote: string; // {lump} {annuity}
  prematureFullNote: string;
  taxTitle: string; taxOld: string; taxNew: string; taxEmployer: string; taxTier2: string;
  growthOverTime: string; amountInvested: string; chartSummary: string; // {invested} {value} {age}
  yearTable: string; yearCol: string; ageCol: string; contributionCol: string;
  investedCol: string; balanceCol: string;
  errMonthly: string; errAge: string; errReturn: string;
  copyResult: string; copyLink: string; copied: string;
  resultLine: string; // {monthly} {age} {corpus} {lump} {pension}
  notAdvice: string;
}

export const ENGLISH_NPS_LABELS: NpsLabels = {
  monthly: "Monthly contribution (₹)",
  monthlySlider: "Monthly contribution slider",
  currentAge: "Your current age",
  retirementAge: "Retirement / exit age",
  retirementHint: "60 is the usual normal-exit age. You may continue in NPS up to age 85; All Citizen subscribers can also take normal exit after 15 years of subscription, whichever is earlier.",
  returnRate: "Expected return (% p.a.)",
  returnHint: "NPS is market-linked — this return is your assumption, not a guarantee. Try a lower figure too and see how much the corpus changes.",
  returnSlider: "Expected return slider",
  stepUp: "Yearly step-up in contribution (%)",
  stepUpHint: "Increase your monthly contribution by this much every year (0 = same amount throughout).",
  existing: "Existing NPS balance (₹, optional)",
  sector: "Subscriber type",
  sectorNonGovt: "Non-government (All Citizen / Corporate)",
  sectorGovt: "Government",
  sectorHint: "Exit split differs: non-government up to 80% lump sum / at least 20% annuity since 16 Dec 2025; government stays 60% / 40%.",
  lumpPercent: "Lump sum at exit (% of corpus)",
  lumpHint: "PFRDA permits up to {max}% lump sum for your corpus; at least {minAnnuity}% must buy an annuity. Only 60% of the corpus is tax-free — see below.",
  annuityRate: "Annuity rate (% p.a.)",
  annuityRateHint: "Editable assumption — actual annuity rates are quoted by insurers at exit and depend on the annuity option and your age.",
  corpusAt: "Estimated corpus at age {age}",
  totalInvested: "Total invested",
  estimatedGains: "Estimated gains",
  yearsLabel: "over {years} years",
  lumpSum: "Lump sum",
  annuityAmount: "Annuity purchase",
  monthlyPension: "Estimated monthly pension",
  taxFreePart: "Tax-free part of lump sum (60% of corpus)",
  taxablePart: "Taxable part of lump sum (above 60%)",
  taxGapNote: "PFRDA lets non-government subscribers take up to 80% as lump sum since 16 Dec 2025, but the income-tax exemption still covers only 60% of the corpus. The slice above 60% is added to your income and taxed at your slab rate, as the law reads in Dec 2026. The amount used to buy the annuity in the same year is not taxed at purchase (section 80CCD(5)); annuity pension is taxable as income each year.",
  fullWithdrawalNote: "Your estimated corpus is ₹8 lakh or less, so at normal exit you may withdraw 100% as lump sum (or SLW — systematic lump-sum withdrawal in instalments — or SUR — systematic unit redemption) with no compulsory annuity. Tax exemption still covers only 60% of the corpus.",
  smallCorpusNote: "Your estimated corpus is between ₹8 lakh and ₹12 lakh: you may instead take up to {cap} as lump sum and the balance as SUR (systematic unit redemption — units redeemed in instalments) over at least 6 years or as annuity — or use the lump-sum/annuity split above.",
  prematureNote: "Premature exit (before normal-exit eligibility): at most {lump} (20%) as lump sum and at least {annuity} (80%) into an annuity, at this corpus size. The old 5-year lock-in was removed in Dec 2025.",
  prematureFullNote: "Premature exit: at a corpus of ₹5 lakh or less, 100% withdrawal is permitted. The old 5-year lock-in was removed in Dec 2025.",
  taxTitle: "Tax on contributions (Tier I)",
  taxOld: "Old regime: your contribution can claim up to ₹1.5 lakh under 80CCD(1) within the overall 80C ceiling, plus an extra ₹50,000 under 80CCD(1B) — up to ₹2 lakh in all, subject to the 10%-of-salary / 20%-of-income limits.",
  taxNew: "New regime: no deduction for your own contribution (80CCD(1)/(1B) do not apply).",
  taxEmployer: "Employer contribution under 80CCD(2) is deductible in both regimes: up to 10% of salary (basic + DA) in the old regime and 14% in the new regime for non-government employees.",
  taxTier2: "Tier II is a voluntary withdraw-anytime account with no tax benefit on contributions (except the central-government Tier II tax-saver scheme under 80C). This calculator models Tier I.",
  growthOverTime: "Growth over time",
  amountInvested: "Amount invested",
  chartSummary: "Chart of growth: {invested} invested grows to an estimated corpus of {value} at age {age}.",
  yearTable: "Year-by-year table",
  yearCol: "Year", ageCol: "Age", contributionCol: "Contribution that year",
  investedCol: "Invested so far", balanceCol: "Balance",
  errMonthly: "Enter a monthly contribution greater than 0.",
  errAge: "Retirement age must be greater than your current age (and at most 85).",
  errReturn: "Enter an expected return of 0 or more.",
  copyResult: "Copy result", copyLink: "Copy shareable link", copied: "Copied!",
  resultLine: "NPS estimate: {monthly}/month to age {age} grows to a corpus of {corpus}; lump sum {lump} and estimated pension {pension}/month. Market-linked, not guaranteed.",
  notAdvice: "Educational estimate only, not financial advice. NPS returns are market-linked and not guaranteed; the corpus, annuity rate and tax rules at your actual exit will differ. Exit rules above are PFRDA's as amended with effect from 16 Dec 2025 — verify on pfrda.org.in / npstrust.org.in before acting.",
};

const fill = (t: string, v: Record<string, string>) =>
  Object.entries(v).reduce((s, [k, val]) => s.replace(`{${k}}`, val), t);

function Stat({ value, label, highlight, sub }: { value: string; label: string; highlight?: boolean; sub?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div className={"text-2xl font-bold tabular-nums " + (highlight ? "text-blue-600 dark:text-blue-400" : "text-slate-900 dark:text-white")}>{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      {sub ? <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</div> : null}
    </div>
  );
}

export function NpsCalculator({ labels = ENGLISH_NPS_LABELS }: { labels?: NpsLabels }) {
  const [monthly, setMonthly] = useState("10000");
  const [age, setAge] = useState("30");
  const [retAge, setRetAge] = useState("60");
  const [ret, setRet] = useState("10");
  const [stepUp, setStepUp] = useState("0");
  const [existing, setExisting] = useState("0");
  const [sector, setSector] = useState<NpsSector>("non-government");
  const [lumpPct, setLumpPct] = useState("80");
  const [annuityRate, setAnnuityRate] = useState("7.5");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const m = numericParam(q, "amt"); if (m) setMonthly(m);
    const a = numericParam(q, "age"); if (a) setAge(a);
    const r = numericParam(q, "ret"); if (r) setRetAge(r);
    const rt = numericParam(q, "rate"); if (rt) setRet(rt);
    const s = numericParam(q, "step"); if (s) setStepUp(s);
    const e = numericParam(q, "existing"); if (e) setExisting(e);
    const sec = enumParam(q, "sector", ["non-government", "government"] as const); if (sec) setSector(sec);
    const l = numericParam(q, "lump"); if (l) setLumpPct(l);
    const ar = numericParam(q, "annuity"); if (ar) setAnnuityRate(ar);
  }, []);

  const monthlyNum = Number(monthly), ageNum = Number(age), retAgeNum = Number(retAge);
  const retNum = Number(ret);
  const error =
    !(monthlyNum > 0) ? labels.errMonthly
    : !(retAgeNum > ageNum) || retAgeNum > 85 || !(ageNum >= 0) ? labels.errAge
    : !(retNum >= 0) ? labels.errReturn
    : null;

  const result = useMemo(
    () => error ? null : projectNps({
      monthlyContribution: monthlyNum, currentAge: ageNum, retirementAge: retAgeNum,
      annualReturnPercent: retNum, stepUpPercent: Math.max(0, Number(stepUp) || 0),
      existingCorpus: Math.max(0, Number(existing) || 0),
    }),
    [error, monthlyNum, ageNum, retAgeNum, retNum, stepUp, existing],
  );
  const split = result ? npsExitSplit(result.corpus, sector, Number(lumpPct)) : null;
  const premature = result ? npsPrematureSplit(result.corpus) : null;
  const pension = split ? annuityMonthlyPension(split.annuityAmount, Number(annuityRate) || 0) : 0;
  const tax = npsTaxDeduction(monthlyNum * 12);

  const params = { amt: monthly, age, ret: retAge, rate: ret, step: stepUp, existing, sector, lump: lumpPct, annuity: annuityRate };

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={labels.monthly} htmlFor="nps-amt">
            <Input money id="nps-amt" type="number" min={0} inputMode="decimal" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
            <input type="range" min={500} max={100000} step={500} aria-label={labels.monthlySlider}
              value={Math.min(100000, Math.max(500, monthlyNum || 500))}
              onChange={(e) => setMonthly(e.target.value)} className="mt-2 w-full accent-blue-600" />
          </Field>
          <Field label={labels.existing} htmlFor="nps-existing">
            <Input money id="nps-existing" type="number" min={0} inputMode="decimal" value={existing} onChange={(e) => setExisting(e.target.value)} />
          </Field>
          <Field label={labels.currentAge} htmlFor="nps-age">
            <Input id="nps-age" type="number" min={0} max={84} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          <Field label={labels.retirementAge} htmlFor="nps-ret" hint={labels.retirementHint}>
            <Input id="nps-ret" type="number" min={1} max={85} inputMode="numeric" value={retAge} onChange={(e) => setRetAge(e.target.value)} />
          </Field>
          <Field label={labels.returnRate} htmlFor="nps-rate" hint={labels.returnHint}>
            <Input id="nps-rate" type="number" min={0} step="0.5" inputMode="decimal" value={ret} onChange={(e) => setRet(e.target.value)} />
            <input type="range" min={4} max={14} step={0.5} aria-label={labels.returnSlider}
              value={Math.min(14, Math.max(4, retNum || 4))}
              onChange={(e) => setRet(e.target.value)} className="mt-2 w-full accent-blue-600" />
          </Field>
          <Field label={labels.stepUp} htmlFor="nps-step" hint={labels.stepUpHint}>
            <Input id="nps-step" type="number" min={0} step="1" inputMode="decimal" value={stepUp} onChange={(e) => setStepUp(e.target.value)} />
          </Field>
          <Field label={labels.sector} htmlFor="nps-sector" hint={labels.sectorHint}>
            <Select id="nps-sector" value={sector} onChange={(e) => setSector(e.target.value as NpsSector)}>
              <option value="non-government">{labels.sectorNonGovt}</option>
              <option value="government">{labels.sectorGovt}</option>
            </Select>
          </Field>
          <Field label={labels.annuityRate} htmlFor="nps-annuity" hint={labels.annuityRateHint}>
            <Input id="nps-annuity" type="number" min={0} step="0.1" inputMode="decimal" value={annuityRate} onChange={(e) => setAnnuityRate(e.target.value)} />
          </Field>
          {split ? (
            <Field label={labels.lumpPercent} htmlFor="nps-lump"
              hint={fill(labels.lumpHint, { max: String(split.maxLumpPercent), minAnnuity: String(split.minAnnuityPercent) })}>
              <Input id="nps-lump" type="number" min={0} max={split.maxLumpPercent} inputMode="decimal" value={lumpPct} onChange={(e) => setLumpPct(e.target.value)} />
              <input type="range" min={0} max={split.maxLumpPercent} step={5} aria-label={labels.lumpPercent}
                value={Math.min(split.maxLumpPercent, Math.max(0, Number(lumpPct) || 0))}
                onChange={(e) => setLumpPct(e.target.value)} className="mt-2 w-full accent-blue-600" />
            </Field>
          ) : null}
        </div>
        {error ? <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      </Card>

      {result && split && premature ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={formatINR(result.totalInvested)} label={labels.totalInvested} />
            <Stat value={formatINR(result.estimatedGains)} label={labels.estimatedGains} />
            <Stat value={formatINR(result.corpus)} highlight
              label={fill(labels.corpusAt, { age: String(retAgeNum) })}
              sub={fill(labels.yearsLabel, { years: String(result.years) })} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={formatINR(split.lumpSum)} label={labels.lumpSum} />
            <Stat value={formatINR(split.annuityAmount)} label={labels.annuityAmount} />
            <Stat value={formatINR(pension)} label={labels.monthlyPension} highlight />
          </div>
          <Card>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Stat value={formatINR(split.taxFreeLumpSum)} label={labels.taxFreePart} />
              <Stat value={formatINR(split.taxableLumpSum)} label={labels.taxablePart} />
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{labels.taxGapNote}</p>
            {split.band === "full-withdrawal" ? (
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{labels.fullWithdrawalNote}</p>
            ) : null}
            {split.band === "small-corpus" && split.smallCorpusLumpCap ? (
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {fill(labels.smallCorpusNote, { cap: formatINR(split.smallCorpusLumpCap) })}
              </p>
            ) : null}
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {premature.fullWithdrawalAllowed
                ? labels.prematureFullNote
                : fill(labels.prematureNote, { lump: formatINR(premature.maxLumpSum), annuity: formatINR(premature.minAnnuity) })}
            </p>
          </Card>
          <Card>
            <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{labels.taxTitle}</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
              <li>{labels.taxOld} ({formatINR(tax.oldRegimeSelfTotal)})</li>
              <li>{labels.taxNew}</li>
              <li>{labels.taxEmployer}</li>
              <li>{labels.taxTier2}</li>
            </ul>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.growthOverTime}</h2>
            <GrowthChart
              points={result.schedule.map((r) => ({ x: r.age, values: [r.value, r.invested] }))}
              series={[
                { name: fill(labels.corpusAt, { age: String(retAgeNum) }), strokeClass: "stroke-blue-600 dark:stroke-blue-400", fillClass: "fill-blue-500/15 dark:fill-blue-400/15", swatchClass: "bg-blue-600 dark:bg-blue-400" },
                { name: labels.amountInvested, strokeClass: "stroke-slate-500 dark:stroke-slate-400", swatchClass: "bg-slate-500 dark:bg-slate-400", dashed: true },
              ]}
              summary={fill(labels.chartSummary, { invested: formatINR(result.totalInvested), value: formatINR(result.corpus), age: String(retAgeNum) })}
              formatX={(x) => `${x}`}
            />
          </Card>
          <details>
            <summary className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400">{labels.yearTable}</summary>
            <div role="region" aria-label={labels.yearTable} tabIndex={0}
              className="mt-3 max-h-80 overflow-auto rounded-lg border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700">
              <table className="w-full text-sm">
                <caption className="sr-only">{labels.yearTable}</caption>
                <thead className="sticky top-0 bg-white dark:bg-slate-900">
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{labels.yearCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.ageCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.contributionCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.investedCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.balanceCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.schedule.map((r) => (
                    <tr key={r.year}>
                      <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">{r.year}</th>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{r.age}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.contribution)}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.invested)}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <div className="flex flex-wrap gap-2">
            <CopyButton
              value={fill(labels.resultLine, {
                monthly: formatINR(monthlyNum), age: String(retAgeNum),
                corpus: formatINR(result.corpus), lump: formatINR(split.lumpSum),
                pension: formatINR(pension),
              })}
              label={labels.copyResult} copiedLabel={labels.copied}
            />
            <button type="button"
              onClick={async () => { if (await copyText(shareUrl(params))) { setLinkCopied(true); setTimeout(() => setLinkCopied(false), 1500); } }}
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
              {linkCopied ? labels.copied : labels.copyLink}
            </button>
          </div>
        </>
      ) : null}
      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.notAdvice}</p>
    </div>
  );
}
