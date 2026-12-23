"use client";

import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { formatINR } from "@/lib/sip";
import { enumParam, numericParam, shareUrl, copyText } from "@/lib/share-state";
import { calculateSalary, HRA_CITY_OPTIONS } from "@/lib/salary";

export interface SalaryLabels {
  ctc: string; basicPercent: string; basicHint: string;
  hraPercent: string; hraHint: string;
  pfCeiling: string; pfCeilingHint: string;
  gratuity: string; gratuityHint: string;
  professionalTax: string; professionalTaxHint: string;
  rent: string; rentHint: string; city: string; cityOther: string;
  cityNames: Record<string, string>;
  other80C: string; otherDeductions: string; otherDeductionsHint: string;
  errCtc: string; errPercent: string; errNegativeSpecial: string;
  monthlyInHand: string; annualInHand: string; // {regime}
  newRegime: string; oldRegime: string; betterBadge: string; equalNote: string;
  breakup: string; component: string; monthly: string; annual: string;
  basic: string; hra: string; special: string; grossCash: string;
  employerPf: string; gratuityProvision: string; ctcRow: string;
  employeePf: string; professionalTaxRow: string; incomeTaxRow: string; // {regime}
  takeHomeRow: string;
  honesty: string; // {ctc} {takeHome} {percent} {gap}
  oldDeductionsNote: string; // {hra} {c80} {total}
  copyResult: string; copyLink: string; copied: string;
  resultLine: string; // {ctc} {monthly} {annual} {regime}
  notAdvice: string;
}

export const ENGLISH_SALARY_LABELS: SalaryLabels = {
  ctc: "Annual CTC (₹)",
  basicPercent: "Basic salary (% of CTC)",
  basicHint: "An editable assumption — many employers set basic at 40–50% of CTC. Match your offer letter.",
  hraPercent: "HRA (% of basic)",
  hraHint: "Commonly 50% of basic in 50%-cap cities, 40% elsewhere. Special allowance is whatever CTC is left after basic, HRA, employer PF and gratuity.",
  pfCeiling: "PF on ₹25,000/month wage ceiling",
  pfCeilingHint: "By law PF is 12% of basic + DA; this tool has no separate DA input and works on basic. On: 12% of basic up to the ₹25,000 ceiling — ₹3,000/month each once basic reaches ₹25,000, less below it (ceiling raised from ₹15,000 on 17 Sep 2026). Off: 12% of full basic each. Check your payslip — employers differ.",
  gratuity: "Gratuity provision inside CTC",
  gratuityHint: "About 4.81% of basic (15 days' wages per year of service), the usual CTC provision. It is not monthly cash.",
  professionalTax: "Professional tax (₹/month)",
  professionalTaxHint: "Type the amount from your payslip. It varies by state and salary — some states levy none — so this calculator deliberately has no state table. Default ₹200 is only an example.",
  rent: "Rent you pay (₹/month)",
  rentHint: "Only used for the old-regime HRA exemption. Enter 0 if you pay no rent or live in your own house.",
  city: "City of the rented house",
  cityOther: "Other city (40% HRA cap)",
  cityNames: {},
  other80C: "Other 80C investments (₹/year)",
  otherDeductions: "Other old-regime deductions (₹/year)",
  otherDeductionsHint: "80D health premium, home-loan interest, NPS 80CCD(1B) etc., as one figure. Employee PF is added to 80C automatically (₹1.5 lakh cap).",
  errCtc: "Enter an annual CTC greater than 0.",
  errPercent: "Basic and HRA percentages must be between 0 and 100.",
  errNegativeSpecial:
    "These assumptions exceed the CTC: basic + HRA + employer PF + gratuity is more than the CTC, leaving a negative special allowance. Lower the basic or HRA percentage.",
  monthlyInHand: "Monthly in-hand ({regime})",
  annualInHand: "Annual in-hand ({regime})",
  newRegime: "new regime",
  oldRegime: "old regime",
  betterBadge: "Lower tax",
  equalNote: "Both regimes give the same tax on these numbers.",
  breakup: "Salary breakup and deductions",
  component: "Component",
  monthly: "Monthly",
  annual: "Annual",
  basic: "Basic salary",
  hra: "HRA",
  special: "Special allowance (balancing figure)",
  grossCash: "Gross cash salary",
  employerPf: "Employer PF (in CTC, not in hand)",
  gratuityProvision: "Gratuity provision (in CTC, not in hand)",
  ctcRow: "CTC (employer cost)",
  employeePf: "Less: employee PF",
  professionalTaxRow: "Less: professional tax",
  incomeTaxRow: "Less: income tax ({regime})",
  takeHomeRow: "Take-home (in-hand)",
  honesty:
    "Employer cost vs take-home: on a CTC of {ctc}, in-hand pay is {takeHome} a year — about {percent}% of CTC. The {gap} gap is not all lost: employer PF and gratuity are deferred pay, employee PF is your own savings, and the rest is professional tax and income tax.",
  oldDeductionsNote:
    "Old-regime deductions used: HRA exemption {hra} + 80C {c80} + other deductions = {total}. The new regime ignores these but has lower slab rates and a ₹75,000 standard deduction (old: ₹50,000).",
  copyResult: "Copy result",
  copyLink: "Copy shareable link",
  copied: "Copied!",
  resultLine:
    "Salary estimate: CTC {ctc} → in-hand about {monthly}/month ({annual}/year) under the {regime}, on the assumptions entered. Educational estimate, not tax advice.",
  notAdvice:
    "Educational estimate only, not tax or financial advice. It assumes the breakup above; variable pay, joining bonuses, employer NPS/insurance, perquisites, arrears and mid-year changes are not modelled, and TDS is spread evenly over 12 months. Income tax uses the FY 2026-27 slabs with 87A rebate and marginal relief — verify against your payslip, Form 16 and the income tax calculator before choosing a regime.",
};

const fill = (t: string, v: Record<string, string>) =>
  Object.entries(v).reduce((s, [k, val]) => s.replaceAll(`{${k}}`, val), t);

const shareButtonClass =
  "inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

export function SalaryCalculator({ labels = ENGLISH_SALARY_LABELS }: { labels?: SalaryLabels }) {
  const [ctc, setCtc] = useState("1200000");
  const [basicPercent, setBasicPercent] = useState("50");
  const [hraPercent, setHraPercent] = useState("50");
  const [pfCeiling, setPfCeiling] = useState(true);
  const [gratuity, setGratuity] = useState(true);
  const [professionalTax, setProfessionalTax] = useState("200");
  const [rent, setRent] = useState("25000");
  const [city, setCity] = useState<string>("Bengaluru");
  const [other80C, setOther80C] = useState("0");
  const [otherDeductions, setOtherDeductions] = useState("0");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const num = (key: string, set: (v: string) => void) => {
      const v = numericParam(q, key);
      if (v) set(v);
    };
    num("ctc", setCtc); num("basic", setBasicPercent); num("hra", setHraPercent);
    num("pt", setProfessionalTax); num("rent", setRent);
    num("c80", setOther80C); num("ded", setOtherDeductions);
    const pf = enumParam(q, "pfc", ["0", "1"] as const); if (pf) setPfCeiling(pf === "1");
    const g = enumParam(q, "grat", ["0", "1"] as const); if (g) setGratuity(g === "1");
    const c = enumParam(q, "city", HRA_CITY_OPTIONS); if (c) setCity(c);
  }, []);

  const result = useMemo(
    () =>
      calculateSalary({
        ctc: Number(ctc) || 0,
        basicPercentOfCtc: Number(basicPercent) || 0,
        hraPercentOfBasic: Number(hraPercent) || 0,
        pfCeiling,
        gratuityInCtc: gratuity,
        professionalTaxMonthly: Number(professionalTax) || 0,
        rentMonthly: Number(rent) || 0,
        city,
        other80C: Number(other80C) || 0,
        otherDeductions: Number(otherDeductions) || 0,
      }),
    [ctc, basicPercent, hraPercent, pfCeiling, gratuity, professionalTax, rent, city, other80C, otherDeductions],
  );

  const error =
    !(Number(ctc) > 0)
      ? labels.errCtc
      : !(Number(basicPercent) >= 0 && Number(basicPercent) <= 100) ||
          !(Number(hraPercent) >= 0 && Number(hraPercent) <= 100)
        ? labels.errPercent
        : result.specialAllowance < 0
          ? labels.errNegativeSpecial
          : null;

  const betterIsNew = result.better !== "old";
  const better = betterIsNew ? result.newRegime : result.oldRegime;
  const betterName = betterIsNew ? labels.newRegime : labels.oldRegime;
  const percent = result.takeHomePercentOfCtc.toFixed(1);

  const rows: { label: string; annual: number; strong?: boolean }[] = [
    { label: labels.basic, annual: result.basic },
    { label: labels.hra, annual: result.hra },
    { label: labels.special, annual: result.specialAllowance },
    { label: labels.grossCash, annual: result.grossCash, strong: true },
    { label: labels.employerPf, annual: result.employerPf },
    ...(gratuity ? [{ label: labels.gratuityProvision, annual: result.gratuityProvision }] : []),
    { label: labels.ctcRow, annual: Number(ctc) || 0, strong: true },
    { label: labels.employeePf, annual: -result.employeePf },
    { label: labels.professionalTaxRow, annual: -result.professionalTaxAnnual },
    {
      label: fill(labels.incomeTaxRow, { regime: betterName }),
      annual: -better.tax,
    },
    { label: labels.takeHomeRow, annual: better.takeHomeAnnual, strong: true },
  ];

  const params: Record<string, string> = {
    ctc, basic: basicPercent, hra: hraPercent, pfc: pfCeiling ? "1" : "0",
    grat: gratuity ? "1" : "0", pt: professionalTax, rent, city,
    c80: other80C, ded: otherDeductions,
  };

  const numField = (
    id: string, label: string, value: string, set: (v: string) => void, hint?: string, money = false,
  ) => (
    <Field label={label} htmlFor={id} hint={hint}>
      <Input
        money={money}
        id={id} type="number" min={0} inputMode="decimal" value={value}
        onChange={(e) => set(e.target.value)}
      />
    </Field>
  );

  const regimeCard = (name: string, r: typeof result.newRegime, isBetter: boolean) => (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div className="text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
        {formatINR(r.takeHomeMonthly)}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">
        {fill(labels.monthlyInHand, { regime: name })}
      </div>
      <div className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
        {formatINR(r.takeHomeAnnual)}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">
        {fill(labels.annualInHand, { regime: name })}
      </div>
      {isBetter && result.better !== "equal" ? (
        <div className="mt-1 text-xs font-semibold text-green-700 dark:text-green-400">
          {labels.betterBadge}
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          {numField("sal-ctc", labels.ctc, ctc, setCtc, undefined, true)}
          {numField("sal-basic", labels.basicPercent, basicPercent, setBasicPercent, labels.basicHint)}
          {numField("sal-hra", labels.hraPercent, hraPercent, setHraPercent, labels.hraHint)}
          {numField("sal-pt", labels.professionalTax, professionalTax, setProfessionalTax, labels.professionalTaxHint, true)}
          {numField("sal-rent", labels.rent, rent, setRent, labels.rentHint, true)}
          <Field label={labels.city} htmlFor="sal-city">
            <Select id="sal-city" value={city} onChange={(e) => setCity(e.target.value)}>
              {HRA_CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === "Other" ? labels.cityOther : (labels.cityNames[c] ?? c)}
                </option>
              ))}
            </Select>
          </Field>
          {numField("sal-80c", labels.other80C, other80C, setOther80C, undefined, true)}
          {numField("sal-ded", labels.otherDeductions, otherDeductions, setOtherDeductions, labels.otherDeductionsHint, true)}
          <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox" checked={pfCeiling} onChange={(e) => setPfCeiling(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-blue-600"
            />
            <span>
              {labels.pfCeiling}
              <span className="block text-xs text-slate-500 dark:text-slate-400">{labels.pfCeilingHint}</span>
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox" checked={gratuity} onChange={(e) => setGratuity(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-blue-600"
            />
            <span>
              {labels.gratuity}
              <span className="block text-xs text-slate-500 dark:text-slate-400">{labels.gratuityHint}</span>
            </span>
          </label>
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
      </Card>

      {!error ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {regimeCard(labels.newRegime, result.newRegime, result.better === "new")}
            {regimeCard(labels.oldRegime, result.oldRegime, result.better === "old")}
          </div>
          {result.better === "equal" ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">{labels.equalNote}</p>
          ) : null}

          <Card>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.breakup}</h2>
            <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <table className="w-full text-sm">
                <caption className="sr-only">{labels.breakup}</caption>
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{labels.component}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.monthly}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.annual}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rows.map((row) => (
                    <tr key={row.label} className={row.strong ? "font-semibold" : undefined}>
                      <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">{row.label}</th>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.annual / 12)}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.annual)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {fill(labels.honesty, {
                ctc: formatINR(Number(ctc) || 0),
                takeHome: formatINR(better.takeHomeAnnual),
                percent,
                gap: formatINR(result.gapFromCtc),
              })}
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {fill(labels.oldDeductionsNote, {
                hra: formatINR(result.hraExemptionAmount),
                c80: formatINR(result.section80CAllowed),
                total: formatINR(result.oldRegimeDeductions),
              })}
            </p>
          </Card>

          <div className="flex flex-wrap gap-2">
            <CopyButton
              value={fill(labels.resultLine, {
                ctc: formatINR(Number(ctc) || 0),
                monthly: formatINR(better.takeHomeMonthly),
                annual: formatINR(better.takeHomeAnnual),
                regime: betterName,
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
              className={shareButtonClass}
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
