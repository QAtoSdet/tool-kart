"use client";

/**
 * EPF calculator widget (Batch E, 21 Dec 2026). Hindi copy drafted, NOT
 * native-reviewed. Rules/date-stamps live in src/lib/epf.ts.
 */
import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { GrowthChart } from "@/components/charts/GrowthChart";
import { formatINR } from "@/lib/sip";
import { copyText, enumParam, numericParam, shareUrl } from "@/lib/share-state";
import {
  calculateEpf,
  EPF_DECLARED_RATE_PERCENT,
  type ContributionBasis,
} from "@/lib/epf";

export interface EpfLabels {
  basicDa: string; basicDaHint: string;
  basis: string; basisCeiling: string; basisFull: string; basisHint: string;
  epsMember: string; epsHint: string;
  vpf: string; vpfHint: string;
  currentBalance: string; currentAge: string; retirementAge: string;
  hike: string; rate: string; rateHint: string;
  splitTitle: string; employee: string; employerEpf: string; employerEps: string;
  toEpfMonthly: string; edliAdmin: string;
  finalBalance: string; atAge: string; // {age}
  totalEmployee: string; totalEmployer: string; totalInterest: string; totalEps: string;
  growth: string; yearTable: string;
  yearCol: string; ageCol: string; employeeCol: string; employerCol: string;
  interestCol: string; balanceCol: string;
  taxWarn: string;
  errBasic: string; errAge: string; errRate: string;
  copyResult: string; copyLink: string; copied: string;
  resultLine: string; // {balance} {age} {rate}
  chartSummary: string; // {balance} {age}
  notAdvice: string;
}

export const ENGLISH_EPF_LABELS: EpfLabels = {
  basicDa: "Monthly basic + DA (₹)",
  basicDaHint: "PF is calculated on basic pay + dearness allowance, not full CTC. Check your payslip.",
  basis: "PF calculated on",
  basisCeiling: "Wage ceiling ₹25,000 (from 17 Sep 2026)",
  basisFull: "Full basic + DA",
  basisHint: "Many employers restrict PF to the ceiling; some pay on full basic + DA. Your payslip's PF deduction tells you which: if basic + DA is above ₹25,000, a ₹3,000 deduction means PF is restricted to the ceiling; below the ceiling it is 12% of basic + DA.",
  epsMember: "EPS pension member",
  epsHint: "Untick only if you joined EPF with wages above the ceiling and have no EPS pension account — then the employer's full 12% goes to EPF.",
  vpf: "Extra VPF per month (₹, optional)",
  vpfHint: "Voluntary Provident Fund: extra from your salary into EPF, same interest. Your employer does not match it.",
  currentBalance: "Current EPF balance (₹)",
  currentAge: "Your age now",
  retirementAge: "Retirement age",
  hike: "Yearly salary hike (%)",
  rate: "EPF interest rate (% p.a.)",
  rateHint: `Declared rate is ${EPF_DECLARED_RATE_PERCENT}% for FY2025-26 (FY2024-25 was also 8.25%). The FY2026-27 rate is not declared yet — edit this when EPFO announces it.`,
  splitTitle: "Monthly split at today's salary",
  employee: "You (12%)",
  employerEpf: "Employer to EPF",
  employerEps: "Employer to EPS pension (8.33% of wages up to ₹25,000; max ₹2,083)",
  toEpfMonthly: "Into your EPF every month",
  edliAdmin: "Employer also pays EDLI insurance + admin charges on top — not deducted from your salary and not credited to EPF.",
  finalBalance: "EPF balance at retirement",
  atAge: "at age {age}",
  totalEmployee: "Your contribution",
  totalEmployer: "Employer EPF share",
  totalInterest: "Interest earned",
  totalEps: "To EPS pension (not in EPF)",
  growth: "Balance growth",
  yearTable: "Year-by-year table",
  yearCol: "Year", ageCol: "Age", employeeCol: "You + VPF", employerCol: "Employer EPF",
  interestCol: "Interest", balanceCol: "Balance",
  taxWarn: "⚠ In some years your own contribution (12% + VPF) crosses ₹2,50,000. Interest on the amount above ₹2.5 lakh in a year is taxable as income from other sources (₹5 lakh limit where the employer does not contribute). The table's last column estimates that taxable interest — EPFO's Rule 9D calculation is the official one. This is general information, not tax advice.",
  errBasic: "Enter your monthly basic + DA (more than ₹0).",
  errAge: "Retirement age must be more than your current age (and at most 70).",
  errRate: "Enter an interest rate of 0 or more.",
  copyResult: "Copy result", copyLink: "Copy shareable link", copied: "Copied!",
  resultLine: "EPF estimate: about {balance} at age {age} if the rate stays {rate}% — educational estimate, not financial advice.",
  chartSummary: "Chart of EPF balance growing to about {balance} at age {age}.",
  notAdvice: "Educational estimate only, not financial advice. It assumes the interest rate, hike and contribution basis you enter stay unchanged; EPFO declares the rate every year and rules can change. Interest is modelled on the monthly running balance, as EPFO computes it, and credited yearly. Check your actual balance in the EPFO passbook.",
};

export const HINDI_EPF_LABELS: EpfLabels = {
  basicDa: "हर महीने का बेसिक + DA (₹)",
  basicDaHint: "PF बेसिक वेतन + महंगाई भत्ते पर बनता है, पूरे CTC पर नहीं। अपनी सैलरी स्लिप देखें।",
  basis: "PF किस पर बनता है",
  basisCeiling: "वेतन सीमा ₹25,000 (17 सितंबर 2026 से)",
  basisFull: "पूरा बेसिक + DA",
  basisHint: "कई नियोक्ता PF सीमा तक ही रखते हैं; कुछ पूरे बेसिक + DA पर देते हैं। सैलरी स्लिप की PF कटौती बताती है: बेसिक + DA ₹25,000 से ज़्यादा हो और कटौती ₹3,000 हो तो PF सीमा पर है; सीमा से कम वेतन पर कटौती बेसिक + DA का 12% होती है।",
  epsMember: "EPS पेंशन सदस्य",
  epsHint: "सिर्फ़ तब हटाएँ जब आप सीमा से ज़्यादा वेतन पर EPF से जुड़े हों और EPS पेंशन खाता न हो — तब नियोक्ता का पूरा 12% EPF में जाता है।",
  vpf: "हर महीने अतिरिक्त VPF (₹, वैकल्पिक)",
  vpfHint: "Voluntary Provident Fund: आपके वेतन से EPF में अतिरिक्त जमा, ब्याज वही। नियोक्ता इसमें हिस्सा नहीं देता।",
  currentBalance: "मौजूदा EPF बैलेंस (₹)",
  currentAge: "आपकी अभी की उम्र",
  retirementAge: "रिटायरमेंट की उम्र",
  hike: "हर साल वेतन वृद्धि (%)",
  rate: "EPF ब्याज दर (% सालाना)",
  rateHint: `घोषित दर FY2025-26 के लिए ${EPF_DECLARED_RATE_PERCENT}% है (FY2024-25 में भी 8.25% थी)। FY2026-27 की दर अभी घोषित नहीं है — EPFO घोषणा करे तो इसे बदलें।`,
  splitTitle: "आज के वेतन पर हर महीने का बँटवारा",
  employee: "आप (12%)",
  employerEpf: "नियोक्ता से EPF में",
  employerEps: "नियोक्ता से EPS पेंशन में (वेतन ₹25,000 तक का 8.33%; अधिकतम ₹2,083)",
  toEpfMonthly: "हर महीने आपके EPF में",
  edliAdmin: "नियोक्ता EDLI बीमा + प्रशासन शुल्क अलग से देते हैं — यह आपके वेतन से नहीं कटता और EPF में जमा नहीं होता।",
  finalBalance: "रिटायरमेंट पर EPF बैलेंस",
  atAge: "उम्र {age} पर",
  totalEmployee: "आपका योगदान",
  totalEmployer: "नियोक्ता का EPF हिस्सा",
  totalInterest: "मिला ब्याज",
  totalEps: "EPS पेंशन में (EPF में नहीं)",
  growth: "बैलेंस की बढ़ोतरी",
  yearTable: "साल-दर-साल हिसाब",
  yearCol: "साल", ageCol: "उम्र", employeeCol: "आप + VPF", employerCol: "नियोक्ता EPF",
  interestCol: "ब्याज", balanceCol: "बैलेंस",
  taxWarn: "⚠ कुछ सालों में आपका अपना योगदान (12% + VPF) ₹2,50,000 से ऊपर जाता है। एक साल में ₹2.5 लाख से ऊपर की रकम पर मिला ब्याज अन्य स्रोतों की आय के रूप में टैक्स-योग्य है (जहाँ नियोक्ता योगदान नहीं देता, सीमा ₹5 लाख है)। तालिका का आख़िरी कॉलम उस टैक्स-योग्य ब्याज का अनुमान है — EPFO का Rule 9D हिसाब ही आधिकारिक है। यह सामान्य जानकारी है, टैक्स सलाह नहीं।",
  errBasic: "हर महीने का बेसिक + DA डालें (₹0 से ज़्यादा)।",
  errAge: "रिटायरमेंट की उम्र आपकी अभी की उम्र से ज़्यादा होनी चाहिए (और अधिकतम 70)।",
  errRate: "ब्याज दर 0 या उससे ज़्यादा डालें।",
  copyResult: "परिणाम कॉपी करें", copyLink: "शेयर लिंक कॉपी करें", copied: "कॉपी हो गया!",
  resultLine: "EPF अनुमान: दर {rate}% ही रहे तो उम्र {age} पर लगभग {balance} — शैक्षणिक अनुमान है, वित्तीय सलाह नहीं।",
  chartSummary: "EPF बैलेंस उम्र {age} पर लगभग {balance} तक बढ़ने का चार्ट।",
  notAdvice: "यह सिर्फ़ शैक्षणिक अनुमान है, वित्तीय सलाह नहीं। इसमें माना गया है कि दर, वेतन वृद्धि और योगदान का आधार वही रहेगा; EPFO हर साल दर घोषित करता है और नियम बदल सकते हैं। ब्याज EPFO की तरह मासिक रनिंग बैलेंस पर बनता है और साल में एक बार जुड़ता है। असली बैलेंस EPFO पासबुक में देखें।",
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

export function EpfCalculator({ labels = ENGLISH_EPF_LABELS }: { labels?: EpfLabels }) {
  const t = labels;
  const [basicDa, setBasicDa] = useState("40000");
  const [basis, setBasis] = useState<ContributionBasis>("ceiling");
  const [epsMember, setEpsMember] = useState(true);
  const [vpf, setVpf] = useState("0");
  const [balance, setBalance] = useState("200000");
  const [age, setAge] = useState("30");
  const [retireAge, setRetireAge] = useState("58");
  const [hike, setHike] = useState("5");
  const [rate, setRate] = useState(String(EPF_DECLARED_RATE_PERCENT));
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const set = (key: string, fn: (v: string) => void) => {
      const v = numericParam(q, key);
      if (v) fn(v);
    };
    set("basic", setBasicDa); set("vpf", setVpf); set("bal", setBalance);
    set("age", setAge); set("ret", setRetireAge); set("hike", setHike); set("rate", setRate);
    const b = enumParam(q, "basis", ["ceiling", "full"] as const);
    if (b) setBasis(b);
    const e = enumParam(q, "eps", ["0", "1"] as const);
    if (e) setEpsMember(e === "1");
  }, []);

  const basicNum = Number(basicDa);
  const ageNum = Number(age);
  const retireNum = Number(retireAge);
  const rateNum = Number(rate);
  const error =
    !(basicNum > 0) ? t.errBasic
    : !(retireNum > ageNum && retireNum <= 70 && ageNum >= 15) ? t.errAge
    : !(rateNum >= 0) ? t.errRate
    : null;

  const result = useMemo(
    () =>
      error
        ? null
        : calculateEpf({
            monthlyBasicDa: basicNum,
            basis,
            epsMember,
            vpfMonthly: Math.max(0, Number(vpf) || 0),
            currentBalance: Math.max(0, Number(balance) || 0),
            currentAge: ageNum,
            retirementAge: retireNum,
            annualHikePercent: Math.max(0, Number(hike) || 0),
            annualRatePercent: rateNum,
          }),
    [error, basicNum, basis, epsMember, vpf, balance, ageNum, retireNum, hike, rateNum],
  );

  const params: Record<string, string> = {
    basic: basicDa, basis, eps: epsMember ? "1" : "0", vpf, bal: balance,
    age, ret: retireAge, hike, rate,
  };
  const split = result?.splitNow;

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.basicDa} htmlFor="epf-basic" hint={t.basicDaHint}>
            <Input money id="epf-basic" type="number" min={0} inputMode="numeric" value={basicDa} onChange={(e) => setBasicDa(e.target.value)} />
          </Field>
          <Field label={t.basis} htmlFor="epf-basis" hint={t.basisHint}>
            <Select id="epf-basis" value={basis} onChange={(e) => setBasis(e.target.value as ContributionBasis)}>
              <option value="ceiling">{t.basisCeiling}</option>
              <option value="full">{t.basisFull}</option>
            </Select>
          </Field>
          <Field label={t.currentBalance} htmlFor="epf-bal">
            <Input money id="epf-bal" type="number" min={0} inputMode="numeric" value={balance} onChange={(e) => setBalance(e.target.value)} />
          </Field>
          <Field label={t.vpf} htmlFor="epf-vpf" hint={t.vpfHint}>
            <Input money id="epf-vpf" type="number" min={0} inputMode="numeric" value={vpf} onChange={(e) => setVpf(e.target.value)} />
          </Field>
          <Field label={t.currentAge} htmlFor="epf-age">
            <Input id="epf-age" type="number" min={15} max={69} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          <Field label={t.retirementAge} htmlFor="epf-ret">
            <Input id="epf-ret" type="number" min={16} max={70} inputMode="numeric" value={retireAge} onChange={(e) => setRetireAge(e.target.value)} />
          </Field>
          <Field label={t.hike} htmlFor="epf-hike">
            <Input id="epf-hike" type="number" min={0} step="0.5" inputMode="decimal" value={hike} onChange={(e) => setHike(e.target.value)} />
          </Field>
          <Field label={t.rate} htmlFor="epf-rate" hint={t.rateHint}>
            <Input id="epf-rate" type="number" min={0} step="0.05" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
        </div>
        <label className="mt-4 flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input
            type="checkbox" checked={epsMember}
            onChange={(e) => setEpsMember(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-blue-600"
          />
          <span>
            {t.epsMember}
            <span className="block text-xs text-slate-500 dark:text-slate-400">{t.epsHint}</span>
          </span>
        </label>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
      </Card>

      {result && split ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={formatINR(result.finalBalance)} label={t.finalBalance} highlight sub={fill(t.atAge, { age: String(retireNum) })} />
            <Stat value={formatINR(result.totalInterest)} label={t.totalInterest} />
            <Stat value={formatINR(split.monthlyToEpf + Math.max(0, Number(vpf) || 0))} label={t.toEpfMonthly} />
          </div>

          <Card>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{t.splitTitle}</h2>
            <dl className="space-y-1.5 text-sm">
              {[
                [t.employee, split.employeeEpf],
                [t.employerEpf, split.employerEpf],
                [t.employerEps, split.employerEps],
              ].map(([label, value]) => (
                <div key={label as string} className="flex justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-300">{label}</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{formatINR(value as number)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {t.edliAdmin} ({formatINR(split.edli)} + {formatINR(split.admin)})
            </p>
            <dl className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 text-sm dark:border-slate-700">
              {[
                [t.totalEmployee, result.totalEmployee + result.totalVpf],
                [t.totalEmployer, result.totalEmployerEpf],
                [t.totalEps, result.totalEps],
              ].map(([label, value]) => (
                <div key={label as string} className="flex justify-between gap-4">
                  <dt className="text-slate-600 dark:text-slate-300">{label}</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{formatINR(value as number)}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {result.anyYearOverTaxLimit ? (
            <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              {t.taxWarn}
            </p>
          ) : null}

          <Card>
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{t.growth}</h2>
            <GrowthChart
              points={result.years.map((r) => ({ x: r.year, values: [r.balance] }))}
              series={[
                { name: t.finalBalance, strokeClass: "stroke-blue-600 dark:stroke-blue-400", fillClass: "fill-blue-500/15 dark:fill-blue-400/15", swatchClass: "bg-blue-600 dark:bg-blue-400" },
              ]}
              summary={fill(t.chartSummary, { balance: formatINR(result.finalBalance), age: String(retireNum) })}
              formatX={(x) => `${x}`}
            />
          </Card>

          <details>
            <summary className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400">{t.yearTable}</summary>
            <div
              role="region" aria-label={t.yearTable} tabIndex={0}
              className="mt-3 max-h-80 overflow-auto rounded-lg border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700"
            >
              <table className="w-full text-sm">
                <caption className="sr-only">{t.yearTable}</caption>
                <thead className="sticky top-0 bg-white dark:bg-slate-900">
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{t.yearCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{t.ageCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{t.employeeCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{t.employerCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{t.interestCol}</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">{t.balanceCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.years.map((r) => (
                    <tr key={r.year}>
                      <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">{r.year}</th>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{r.ageAtYearEnd}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.employeeContribution + r.vpfContribution)}</td>
                      <td className="px-3 py-1.5 text-right text-slate-900 dark:text-white">{formatINR(r.employerEpfContribution)}</td>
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
              value={fill(t.resultLine, { balance: formatINR(result.finalBalance), age: String(retireNum), rate: String(rateNum) })}
              label={t.copyResult} copiedLabel={t.copied}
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
              {linkCopied ? t.copied : t.copyLink}
            </button>
          </div>
        </>
      ) : null}

      <p className="text-xs text-slate-500 dark:text-slate-400">{t.notAdvice}</p>
    </div>
  );
}
