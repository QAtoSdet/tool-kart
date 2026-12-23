"use client";

import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { formatINR } from "@/lib/sip";
import { enumParam, numericParam, shareUrl, copyText } from "@/lib/share-state";
import { calculateHra, HRA_CITY_OPTIONS, type HraPeriod } from "@/lib/salary";

export interface HraLabels {
  basicPlusDa: string; basicHint: string;
  hraReceived: string; rent: string; months: string; monthsHint: string;
  city: string; cityOther: string; cityNames: Record<string, string>;
  period: string; periodCurrent: string; periodPrevious: string; periodHint: string;
  errBasic: string; errMonths: string;
  exempt: string; taxable: string; perYear: string; // {months}
  limitsTitle: string; limitCol: string; amountCol: string;
  limitActual: string; limitRent: string; limitPercent: string; // {percent}
  leastNote: string;
  cityCapNote: string; // {percent} {period}
  copyResult: string; copyLink: string; copied: string;
  resultLine: string; // {exempt} {taxable}
  notAdvice: string;
}

export const ENGLISH_HRA_LABELS: HraLabels = {
  basicPlusDa: "Basic + DA (₹/month)",
  basicHint: "Basic salary plus dearness allowance that forms part of retirement benefits (plus turnover-based commission, if any — add it here). Not your full CTC or gross.",
  hraReceived: "HRA received (₹/month)",
  rent: "Rent paid (₹/month)",
  months: "Months you rented this year",
  monthsHint: "The exemption runs only for the period you occupied the rented house and paid rent.",
  city: "City of the rented house",
  cityOther: "Other city",
  cityNames: {},
  period: "Tax period",
  periodCurrent: "Tax Year 2026-27 onwards (from 1 Apr 2026)",
  periodPrevious: "FY 2025-26 and earlier",
  periodHint:
    "From 1 April 2026, eight cities get the 50% cap: Delhi, Mumbai, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad and Bengaluru (Income-tax Rules, 2026, Rule 279). Up to FY 2025-26 only the first four did. Everywhere else the cap is 40%.",
  errBasic: "Enter a basic + DA amount greater than 0.",
  errMonths: "Months rented must be between 1 and 12.",
  exempt: "HRA exemption (tax-free part)",
  taxable: "Taxable HRA",
  perYear: "for {months} months",
  limitsTitle: "The three limits — the least one is exempt",
  limitCol: "Limit",
  amountCol: "Amount",
  limitActual: "1. Actual HRA received",
  limitRent: "2. Rent paid − 10% of (basic + DA)",
  limitPercent: "3. {percent}% of (basic + DA) for this city",
  leastNote: "The smallest of the three amounts above is your exemption; the rest of the HRA is taxable salary. If rent is 10% of basic + DA or less, limit 2 is zero and there is no exemption.",
  cityCapNote: "City cap applied: {percent}% of basic + DA ({period}).",
  copyResult: "Copy result",
  copyLink: "Copy shareable link",
  copied: "Copied!",
  resultLine:
    "HRA estimate: exemption {exempt}, taxable HRA {taxable} (old regime only, least of the three limits). Educational estimate, not tax advice.",
  notAdvice:
    "Educational estimate only, not tax advice. HRA exemption is available only in the old tax regime, only if you actually receive HRA, pay rent for a house you do not own, and live there. If annual rent exceeds ₹1,00,000, you must furnish the landlord's name, address and PAN to your employer. Verify the current rules on incometaxindia.gov.in and check with your employer or CA before filing.",
};

const fill = (t: string, v: Record<string, string>) =>
  Object.entries(v).reduce((s, [k, val]) => s.replaceAll(`{${k}}`, val), t);

const shareButtonClass =
  "inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

export function HraCalculator({ labels = ENGLISH_HRA_LABELS }: { labels?: HraLabels }) {
  const [basic, setBasic] = useState("50000");
  const [hra, setHra] = useState("25000");
  const [rent, setRent] = useState("25000");
  const [months, setMonths] = useState("12");
  const [city, setCity] = useState<string>("Bengaluru");
  const [period, setPeriod] = useState<HraPeriod>("ty2026-27");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const num = (key: string, set: (v: string) => void) => {
      const v = numericParam(q, key);
      if (v) set(v);
    };
    num("basic", setBasic); num("hra", setHra); num("rent", setRent); num("months", setMonths);
    const c = enumParam(q, "city", HRA_CITY_OPTIONS); if (c) setCity(c);
    const p = enumParam(q, "period", ["ty2026-27", "fy2025-26"] as const); if (p) setPeriod(p);
  }, []);

  const result = useMemo(
    () =>
      calculateHra({
        basicPlusDaMonthly: Number(basic) || 0,
        hraMonthly: Number(hra) || 0,
        rentMonthly: Number(rent) || 0,
        months: Number(months) || 0,
        city,
        period,
      }),
    [basic, hra, rent, months, city, period],
  );

  const error =
    !(Number(basic) > 0)
      ? labels.errBasic
      : !(Number(months) >= 1 && Number(months) <= 12)
        ? labels.errMonths
        : null;

  const percent = result.fiftyPercent ? "50" : "40";
  const limitRows = [
    { label: labels.limitActual, amount: result.limits.actualHra },
    { label: labels.limitRent, amount: result.limits.rentMinus10PercentBasic },
    { label: fill(labels.limitPercent, { percent }), amount: result.limits.percentOfBasic },
  ];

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

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          {numField("hra-basic", labels.basicPlusDa, basic, setBasic, labels.basicHint, true)}
          {numField("hra-received", labels.hraReceived, hra, setHra, undefined, true)}
          {numField("hra-rent", labels.rent, rent, setRent, undefined, true)}
          {numField("hra-months", labels.months, months, setMonths, labels.monthsHint)}
          <Field label={labels.city} htmlFor="hra-city">
            <Select id="hra-city" value={city} onChange={(e) => setCity(e.target.value)}>
              {HRA_CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === "Other" ? labels.cityOther : (labels.cityNames[c] ?? c)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={labels.period} htmlFor="hra-period" hint={labels.periodHint}>
            <Select
              id="hra-period" value={period}
              onChange={(e) => setPeriod(e.target.value as HraPeriod)}
            >
              <option value="ty2026-27">{labels.periodCurrent}</option>
              <option value="fy2025-26">{labels.periodPrevious}</option>
            </Select>
          </Field>
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
      </Card>

      {!error ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
              <div className="text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                {formatINR(result.exemption)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {labels.exempt} · {fill(labels.perYear, { months })}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
              <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatINR(result.taxableHra)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {labels.taxable} · {fill(labels.perYear, { months })}
              </div>
            </div>
          </div>

          <Card>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.limitsTitle}</h2>
            <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <table className="w-full text-sm">
                <caption className="sr-only">{labels.limitsTitle}</caption>
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{labels.limitCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{labels.amountCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {limitRows.map((row) => (
                    <tr
                      key={row.label}
                      className={row.amount === result.exemption ? "font-semibold" : undefined}
                    >
                      <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">{row.label}</th>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(row.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{labels.leastNote}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {fill(labels.cityCapNote, {
                percent,
                period: period === "ty2026-27" ? labels.periodCurrent : labels.periodPrevious,
              })}
            </p>
          </Card>

          <div className="flex flex-wrap gap-2">
            <CopyButton
              value={fill(labels.resultLine, {
                exempt: formatINR(result.exemption),
                taxable: formatINR(result.taxableHra),
              })}
              label={labels.copyResult} copiedLabel={labels.copied}
            />
            <button
              type="button"
              onClick={async () => {
                const params = { basic, hra, rent, months, city, period };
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
