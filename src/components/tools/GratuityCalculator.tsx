"use client";

import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { formatINR } from "@/lib/sip";
import { enumParam, numericParam, shareUrl, copyText } from "@/lib/share-state";
import {
  calculateGratuity,
  wagesUnderCode,
  type GratuityMode,
  type GratuityReason,
} from "@/lib/gratuity";

export interface GratuityLabels {
  basicDa: string; basicDaHint: string; basicSlider: string;
  totalRemuneration: string; totalRemunerationHint: string;
  wagesAdjusted: string; // {wages}
  years: string; months: string;
  mode: string; modeCovered: string; modeNotCovered: string; modeFixedTerm: string; modeHint: string;
  reason: string; reasonNormal: string; reasonDeath: string;
  government: string; governmentHint: string;
  averageSalary: string; averageSalaryHint: string;
  gratuityPayable: string; formulaAmount: string; countedYears: string; // {years}
  cappedNote: string;
  taxExempt: string; taxable: string; taxNote: string; govtTaxNote: string;
  eligibleNote: string;
  ineligible5: string; ineligible1: string;
  formulaTitle: string; formulaBody: string;
  errBasic: string; errService: string;
  copyResult: string; copyLink: string; copied: string;
  resultLine: string; // {basic} {years} {amount} {exempt}
  notAdvice: string;
}

export const ENGLISH_GRATUITY_LABELS: GratuityLabels = {
  basicDa: "Last drawn basic + DA (₹/month)",
  basicDaHint: "Basic pay plus dearness allowance (and retaining allowance) — not your full CTC or gross salary. Check your last payslip.",
  basicSlider: "Basic plus DA slider",
  totalRemuneration: "Total monthly remuneration (₹, optional)",
  totalRemunerationHint: "Under the Codes' wage definition, wages are at least 50% of total remuneration: HRA, bonus and overtime are excluded, but if those exclusions exceed 50% of total remuneration, the excess is added back to wages. Enter total monthly remuneration to apply this rule.",
  wagesAdjusted: "Wages used: {wages}/month (50%-of-remuneration rule applied).",
  years: "Years of service",
  months: "Extra months",
  mode: "Employment type",
  modeCovered: "Covered by the gratuity law (15/26 formula)",
  modeNotCovered: "Not covered by the gratuity law (15/30 formula)",
  modeFixedTerm: "Fixed-term employee (eligible from 1 year, in proportion to service)",
  modeHint: "Establishments with 10+ employees are generally covered by the gratuity law, so most private-sector employees fall in that category; if yours is not covered, the 15/30 formula applies. Fixed-term employees became eligible after 1 year of service under the Code on Social Security, in force 21 Nov 2025.",
  reason: "Why is employment ending?",
  reasonNormal: "Retirement / resignation / superannuation",
  reasonDeath: "Death or disablement",
  government: "Government employee",
  governmentHint: "Government gratuity is fully tax-exempt; the amount itself follows government pension rules, so treat the figure as an estimate.",
  averageSalary: "Average salary, last 10 months (₹/month)",
  averageSalaryHint: "Used only for the tax exemption where the establishment is not covered by the gratuity law: half a month's average salary per completed year.",
  gratuityPayable: "Gratuity payable",
  formulaAmount: "Formula amount (before ₹20 lakh ceiling)",
  countedYears: "counted service: {years} years",
  cappedNote: "The formula amount exceeds the statutory ceiling, so payable gratuity is capped at ₹20,00,000. Better terms under your contract or an award/settlement (e.g. a union settlement or tribunal award) can still pay more.",
  taxExempt: "Tax-exempt part",
  taxable: "Taxable part",
  taxNote: "Non-government: exemption under section 10(10) is the least of the formula amount, ₹20 lakh, and the gratuity received (not covered by the gratuity law: half a month's average salary × completed years instead of the formula). The balance is taxed as salary income.",
  govtTaxNote: "Government employees: gratuity is fully exempt from income tax under section 10(10)(i).",
  eligibleNote: "Eligible on these inputs.",
  ineligible5: "Not eligible yet: gratuity on retirement/resignation needs at least 5 years of continuous service (the condition does not apply on death or disablement). Continuous-service rules can matter near the boundary — check with your employer/HR.",
  ineligible1: "Not eligible yet: fixed-term gratuity needs at least 1 year of service under the contract.",
  formulaTitle: "How it is calculated",
  formulaBody: "Covered by the gratuity law: (last basic + DA) × 15/26 × years, where a part-year over 6 months counts as a full year. Not covered by the law: × 15/30. Fixed-term employees qualify after 1 year of service, with gratuity in proportion to how long they served — the longer the service, the larger the amount. Since 21 Nov 2025 gratuity is governed by section 53 of the Code on Social Security, 2020 (the Payment of Gratuity Act, 1972 was repealed); central rules were notified 8 May 2026 and state rules apply in the state sphere.",
  errBasic: "Enter last drawn basic + DA greater than 0.",
  errService: "Enter your service as years and months (months 0–11).",
  copyResult: "Copy result", copyLink: "Copy shareable link", copied: "Copied!",
  resultLine: "Gratuity estimate: basic + DA {basic}/month, {years} years counted — gratuity {amount}, tax-exempt {exempt}.",
  notAdvice: "Educational estimate only, not legal or tax advice. Eligibility depends on continuous service, coverage of your establishment, your contract's terms and the rules of the appropriate government (Centre or state). Confirm with your employer, HR or a professional before relying on this figure.",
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

export function GratuityCalculator({ labels = ENGLISH_GRATUITY_LABELS }: { labels?: GratuityLabels }) {
  const [basic, setBasic] = useState("50000");
  const [totalRem, setTotalRem] = useState("");
  const [years, setYears] = useState("10");
  const [months, setMonths] = useState("0");
  const [mode, setMode] = useState<GratuityMode>("covered");
  const [reason, setReason] = useState<GratuityReason>("normal");
  const [govt, setGovt] = useState(false);
  const [avgSalary, setAvgSalary] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const b = numericParam(q, "basic"); if (b) setBasic(b);
    const t = numericParam(q, "total"); if (t) setTotalRem(t);
    const y = numericParam(q, "years"); if (y) setYears(y);
    const m = numericParam(q, "months"); if (m) setMonths(m);
    const md = enumParam(q, "mode", ["covered", "not-covered", "fixed-term"] as const); if (md) setMode(md);
    const r = enumParam(q, "reason", ["normal", "death-disablement"] as const); if (r) setReason(r);
    const g = enumParam(q, "govt", ["0", "1"] as const); if (g) setGovt(g === "1");
    const a = numericParam(q, "avg"); if (a) setAvgSalary(a);
  }, []);

  const basicNum = Number(basic);
  const yearsNum = Number(years), monthsNum = Number(months);
  const wages = totalRem && Number(totalRem) > 0 ? wagesUnderCode(basicNum, Number(totalRem)) : basicNum;
  const error =
    !(basicNum > 0) ? labels.errBasic
    : !(yearsNum >= 0) || !(monthsNum >= 0 && monthsNum <= 11) ? labels.errService
    : null;

  const result = useMemo(
    () => error ? null : calculateGratuity({
      monthlyBasicPlusDa: wages, years: yearsNum, months: monthsNum, mode, reason,
      government: govt,
      averageMonthlySalary: avgSalary ? Number(avgSalary) : undefined,
    }),
    [error, wages, yearsNum, monthsNum, mode, reason, govt, avgSalary],
  );

  const params = { basic, total: totalRem, years, months, mode, reason, govt: govt ? "1" : "0", avg: avgSalary };

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={labels.basicDa} htmlFor="grat-basic" hint={labels.basicDaHint}>
            <Input money id="grat-basic" type="number" min={0} inputMode="decimal" value={basic} onChange={(e) => setBasic(e.target.value)} />
            <input type="range" min={10000} max={300000} step={1000} aria-label={labels.basicSlider}
              value={Math.min(300000, Math.max(10000, basicNum || 10000))}
              onChange={(e) => setBasic(e.target.value)} className="mt-2 w-full accent-blue-600" />
          </Field>
          <Field label={labels.totalRemuneration} htmlFor="grat-total" hint={labels.totalRemunerationHint}>
            <Input money id="grat-total" type="number" min={0} inputMode="decimal" value={totalRem} onChange={(e) => setTotalRem(e.target.value)} />
            {wages > basicNum ? (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {fill(labels.wagesAdjusted, { wages: formatINR(wages) })}
              </p>
            ) : null}
          </Field>
          <Field label={labels.years} htmlFor="grat-years">
            <Input id="grat-years" type="number" min={0} max={50} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
            <input type="range" min={0} max={40} step={1} aria-label={labels.years}
              value={Math.min(40, Math.max(0, yearsNum || 0))}
              onChange={(e) => setYears(e.target.value)} className="mt-2 w-full accent-blue-600" />
          </Field>
          <Field label={labels.months} htmlFor="grat-months">
            <Input id="grat-months" type="number" min={0} max={11} inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} />
          </Field>
          <Field label={labels.mode} htmlFor="grat-mode" hint={labels.modeHint}>
            <Select id="grat-mode" value={mode} onChange={(e) => setMode(e.target.value as GratuityMode)}>
              <option value="covered">{labels.modeCovered}</option>
              <option value="not-covered">{labels.modeNotCovered}</option>
              <option value="fixed-term">{labels.modeFixedTerm}</option>
            </Select>
          </Field>
          <Field label={labels.reason} htmlFor="grat-reason">
            <Select id="grat-reason" value={reason} onChange={(e) => setReason(e.target.value as GratuityReason)}>
              <option value="normal">{labels.reasonNormal}</option>
              <option value="death-disablement">{labels.reasonDeath}</option>
            </Select>
          </Field>
          {mode === "not-covered" ? (
            <Field label={labels.averageSalary} htmlFor="grat-avg" hint={labels.averageSalaryHint}>
              <Input money id="grat-avg" type="number" min={0} inputMode="decimal" value={avgSalary} onChange={(e) => setAvgSalary(e.target.value)} />
            </Field>
          ) : null}
          <label className="flex items-start gap-2 self-end pb-2 text-sm text-slate-700 dark:text-slate-200">
            <input type="checkbox" checked={govt} onChange={(e) => setGovt(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-blue-600" />
            <span>{labels.government}
              <span className="block text-xs text-slate-500 dark:text-slate-400">{labels.governmentHint}</span>
            </span>
          </label>
        </div>
        {error ? <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      </Card>

      {result ? (
        <>
          {result.eligible ? (
            <p className="text-sm font-medium text-green-700 dark:text-green-400">{labels.eligibleNote}</p>
          ) : (
            <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
              {result.ineligibleReason === "under-1-year" ? labels.ineligible1 : labels.ineligible5}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={formatINR(result.formulaAmount)} label={labels.formulaAmount} />
            <Stat value={formatINR(result.payable)} label={labels.gratuityPayable} highlight
              sub={fill(labels.countedYears, { years: String(Math.round(result.countedYears * 100) / 100) })} />
            <Stat value={formatINR(result.taxExempt)} label={labels.taxExempt} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-1">
            <Stat value={formatINR(result.taxable)} label={labels.taxable} />
          </div>
          {result.cappedAt20Lakh ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">{labels.cappedNote}</p>
          ) : null}
          <p className="text-sm text-slate-600 dark:text-slate-300">{govt ? labels.govtTaxNote : labels.taxNote}</p>
          <Card>
            <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{labels.formulaTitle}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{labels.formulaBody}</p>
          </Card>
          <div className="flex flex-wrap gap-2">
            <CopyButton
              value={fill(labels.resultLine, {
                basic: formatINR(wages),
                years: String(Math.round(result.countedYears * 100) / 100),
                amount: formatINR(result.payable), exempt: formatINR(result.taxExempt),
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
