"use client";

/**
 * Loan eligibility (FOIR) calculator widget (21 Dec 2026). Hindi copy
 * drafted, NOT native-reviewed. Method, FOIR bands and RBI LTV caps are
 * documented in src/lib/loan-eligibility.ts.
 */
import { useEffect, useMemo, useState } from "react";
import { Field, Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { formatINR } from "@/lib/emi";
import { copyText, numericParam, shareUrl } from "@/lib/share-state";
import {
  calculateLoanEligibility,
  homeLoanLtvCapPercent,
  minPropertyValueForLoan,
  sensitivityTable,
} from "@/lib/loan-eligibility";

export interface LoanEligibilityLabels {
  income: string; incomeHint: string;
  coIncome: string; coIncomeHint: string;
  existing: string; existingHint: string;
  foir: string; foirHint: string;
  rate: string; tenure: string;
  age: string; retireAge: string; ageHint: string;
  maxLoan: string; maxEmi: string; foirCap: string; totalInterest: string;
  pooled: string; // {income} {cap} {existing}
  zeroTitle: string; zeroBody: string;
  ltvTitle: string; ltvBody: string; // {loan} {cap} {property} {down}
  ageWarn: string; // {endAge} {retireAge} {maxYears}
  sensTitle: string; sensNote: string; sensRate: string; sensYears: string; // {years}
  errIncome: string; errRate: string; errTenure: string;
  copyResult: string; copyLink: string; copied: string;
  resultLine: string; // {loan} {emi} {rate} {years}
  emiLink: string;
  notAdvice: string;
}

export const ENGLISH_LOAN_LABELS: LoanEligibilityLabels = {
  income: "Your net monthly income (₹)",
  incomeHint: "Take-home pay after tax and PF — not CTC. Lenders assess FOIR (Fixed Obligation to Income Ratio — the share of income allowed for all EMIs together) on net income; self-employed income is usually averaged from ITRs.",
  coIncome: "Co-applicant net monthly income (₹, optional)",
  coIncomeHint: "A working spouse/parent added as co-applicant pools income, so the FOIR cap applies to both incomes together. Their existing EMIs count too — add them below.",
  existing: "Existing EMIs + fixed obligations (₹/month)",
  existingHint: "All current loan EMIs. Many lenders also count credit-card minimum dues (sometimes a % of the limit) and, for some products, rent.",
  foir: "FOIR cap (% of income allowed for all EMIs)",
  foirHint: "Indicative lender convention, not a law — there is no RBI-mandated FOIR. Guides cluster at 40–50% for lower incomes, ~50% commonly, 55–65% at higher incomes. Slide to your lender's slab if you know it.",
  rate: "Interest rate (% p.a.)",
  tenure: "Tenure (years)",
  age: "Your age now",
  retireAge: "Retirement age",
  ageHint: "Lenders usually cap tenure so the loan ends by retirement (often 60–65 for salaried, later for some self-employed) — the exact age is lender policy.",
  maxLoan: "Estimated maximum loan",
  maxEmi: "EMI you can afford (new loan)",
  foirCap: "FOIR cap on all EMIs together",
  totalInterest: "Total interest at this loan/tenure",
  pooled: "Pooled income {income}; FOIR allows {cap} for all EMIs together; existing obligations take {existing} of that.",
  zeroTitle: "No room for a new EMI at this FOIR",
  zeroBody: "Your existing obligations already meet or exceed the FOIR cap, so the affordable new EMI is ₹0. Closing or prepaying a small loan, adding a co-applicant, or a lender with a higher FOIR slab are the usual ways this changes.",
  ltvTitle: "Home loan? The property value caps it too (RBI LTV)",
  ltvBody: "A bank can lend only up to a set percentage of the property's value. For a home loan of {loan}, RBI's cap (loan-to-value, LTV) is {cap}% of the property value, so the property must be worth at least about {property} — a down payment of at least {down} from your own funds, plus stamp duty/registration. RBI's caps depend on loan size: 90% for loans up to ₹30 lakh, 80% above ₹30 lakh up to ₹75 lakh, and 75% above ₹75 lakh. Your lender may lend less.",
  ageWarn: "⚠ This tenure ends at age {endAge}, after your retirement age of {retireAge}. Many lenders would cap the tenure at about {maxYears} years for you — try that tenure to see the lower eligibility.",
  sensTitle: "How the estimated maximum loan moves with rate and tenure",
  sensNote: "Same affordable EMI throughout; only the rate/tenure conversion changes. Longer tenure raises eligibility but costs much more interest.",
  sensRate: "Rate \\ Tenure",
  sensYears: "{years} years",
  errIncome: "Enter your net monthly income (more than ₹0).",
  errRate: "Enter an interest rate of 0 or more.",
  errTenure: "Enter a tenure between 1 and 35 years.",
  copyResult: "Copy result", copyLink: "Copy shareable link", copied: "Copied!",
  resultLine: "Loan eligibility estimate: up to {loan} (EMI {emi}/month at {rate}% for {years} years) — indicative FOIR estimate, not a loan offer or financial advice.",
  emiLink: "Already know the loan amount? Check its EMI, prepayment and schedule in the EMI calculator →",
  notAdvice: "Indicative estimate only — not financial advice, not a loan offer, and no lender is affiliated with this page. FOIR is each lender's own policy; sanction also depends on credit score, employer/profile, income documents, property and the lender's checks. Confirm eligibility with the lender before booking anything.",
};

export const HINDI_LOAN_LABELS: LoanEligibilityLabels = {
  income: "आपकी नेट मासिक आय (₹)",
  incomeHint: "टैक्स और PF कटने के बाद की इन-हैंड सैलरी — CTC नहीं। बैंक FOIR (Fixed Obligation to Income Ratio — आय के मुक़ाबले तय मासिक देनदारियों का अनुपात) नेट आय पर देखते हैं; स्व-रोज़गार की आय आमतौर पर ITR से औसत ली जाती है।",
  coIncome: "सह-आवेदक (co-applicant) की नेट मासिक आय (₹, वैकल्पिक)",
  coIncomeHint: "कामकाजी जीवनसाथी/माता-पिता को सह-आवेदक बनाने से आय जुड़ जाती है और FOIR सीमा दोनों की आय पर लगती है। उनकी मौजूदा EMI भी गिनी जाएगी — नीचे जोड़ दें।",
  existing: "मौजूदा EMI + तय मासिक ज़िम्मेदारियाँ (₹/महीना)",
  existingHint: "सभी चालू लोन EMI। कई बैंक क्रेडिट कार्ड का न्यूनतम देय (कभी-कभी लिमिट का कुछ %) और कुछ उत्पादों में किराया भी गिनते हैं।",
  foir: "FOIR सीमा (सभी EMI के लिए आय का %)",
  foirHint: "यह बैंकों का प्रचलित तरीका है, कोई कानून नहीं — RBI ने कोई FOIR तय नहीं किया। कम आय पर 40–50%, आमतौर पर लगभग 50%, ज़्यादा आय पर 55–65% देखने को मिलता है। अपने बैंक की सीमा पता हो तो स्लाइडर वहाँ रखें।",
  rate: "ब्याज दर (% सालाना)",
  tenure: "अवधि (साल)",
  age: "आपकी अभी की उम्र",
  retireAge: "रिटायरमेंट की उम्र",
  ageHint: "बैंक आमतौर पर अवधि इतनी रखते हैं कि लोन रिटायरमेंट तक ख़त्म हो जाए (वेतनभोगी के लिए अक्सर 60–65 साल) — सही उम्र बैंक की नीति पर निर्भर है।",
  maxLoan: "अनुमानित अधिकतम लोन",
  maxEmi: "नए लोन के लिए दे सकने योग्य EMI",
  foirCap: "सभी EMI मिलाकर FOIR सीमा",
  totalInterest: "इस लोन/अवधि पर कुल ब्याज",
  pooled: "कुल आय {income}; FOIR सभी EMI मिलाकर {cap} की अनुमति देता है; मौजूदा ज़िम्मेदारियाँ इसमें से {existing} लेती हैं।",
  zeroTitle: "इस FOIR पर नई EMI की जगह नहीं है",
  zeroBody: "आपकी मौजूदा ज़िम्मेदारियाँ पहले ही FOIR सीमा तक या उससे ऊपर हैं, इसलिए नई EMI के लिए ₹0 बचता है। छोटा लोन बंद/प्रीपेमेंट करना, सह-आवेदक जोड़ना, या ज़्यादा FOIR सीमा वाला बैंक — यही आम रास्ते हैं।",
  ltvTitle: "होम लोन है? संपत्ति का मूल्य भी सीमा तय करता है (RBI LTV)",
  ltvBody: "बैंक संपत्ति के मूल्य के तय प्रतिशत तक ही लोन दे सकता है। {loan} के होम लोन पर RBI की सीमा (loan-to-value, LTV) संपत्ति मूल्य की {cap}% है, इसलिए संपत्ति कम से कम लगभग {property} की होनी चाहिए — यानी कम से कम {down} डाउन पेमेंट अपने पैसे से, और स्टाम्प ड्यूटी/रजिस्ट्रेशन अलग। RBI की सीमाएँ लोन की रकम के हिसाब से हैं: ₹30 लाख तक के लोन पर 90%, ₹30 लाख से ऊपर और ₹75 लाख तक 80%, ₹75 लाख से ऊपर 75%। आपका बैंक इससे कम भी दे सकता है।",
  ageWarn: "⚠ यह अवधि उम्र {endAge} पर ख़त्म होती है, आपकी रिटायरमेंट उम्र {retireAge} के बाद। कई बैंक आपके लिए अवधि लगभग {maxYears} साल तक सीमित रखेंगे — वह अवधि डालकर कम पात्रता देखें।",
  sensTitle: "दर और अवधि बदलने से अनुमानित अधिकतम लोन कैसे बदलता है",
  sensNote: "दे सकने योग्य EMI हर जगह वही है; सिर्फ़ दर/अवधि का हिसाब बदलता है। लंबी अवधि से पात्रता बढ़ती है, पर ब्याज बहुत ज़्यादा लगता है।",
  sensRate: "दर \\ अवधि",
  sensYears: "{years} साल",
  errIncome: "अपनी नेट मासिक आय डालें (₹0 से ज़्यादा)।",
  errRate: "ब्याज दर 0 या उससे ज़्यादा डालें।",
  errTenure: "अवधि 1 से 35 साल के बीच डालें।",
  copyResult: "परिणाम कॉपी करें", copyLink: "शेयर लिंक कॉपी करें", copied: "कॉपी हो गया!",
  resultLine: "लोन पात्रता अनुमान: {loan} तक (EMI {emi}/महीना, {rate}% दर, {years} साल) — यह FOIR पर आधारित संकेतात्मक अनुमान है, लोन का प्रस्ताव या वित्तीय सलाह नहीं।",
  emiLink: "लोन की रकम पहले से तय है? उसकी EMI, प्रीपेमेंट और हिसाब EMI कैलकुलेटर में देखें →",
  notAdvice: "यह सिर्फ़ संकेतात्मक अनुमान है — वित्तीय सलाह नहीं, लोन का प्रस्ताव नहीं, और इस पेज से कोई बैंक जुड़ा नहीं है। FOIR हर बैंक की अपनी नीति है; मंज़ूरी क्रेडिट स्कोर, नौकरी/प्रोफ़ाइल, आय दस्तावेज़, संपत्ति और बैंक की जाँच पर भी निर्भर करती है। कुछ भी बुक करने से पहले बैंक से पात्रता पक्की करें।",
};

const fill = (t: string, v: Record<string, string>) =>
  Object.entries(v).reduce((s, [k, val]) => s.replace(`{${k}}`, val), t);

function Stat({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div className={"text-2xl font-bold tabular-nums " + (highlight ? "text-blue-600 dark:text-blue-400" : "text-slate-900 dark:text-white")}>
        {value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

export function LoanEligibilityCalculator({
  labels = ENGLISH_LOAN_LABELS,
  emiHref = "/tools/emi-calculator",
}: {
  labels?: LoanEligibilityLabels;
  emiHref?: string;
}) {
  const t = labels;
  const [income, setIncome] = useState("100000");
  const [coIncome, setCoIncome] = useState("0");
  const [existing, setExisting] = useState("10000");
  const [foir, setFoir] = useState(50);
  const [rate, setRate] = useState("8.5");
  const [years, setYears] = useState("20");
  const [age, setAge] = useState("30");
  const [retireAge, setRetireAge] = useState("60");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const set = (key: string, fn: (v: string) => void) => {
      const v = numericParam(q, key);
      if (v) fn(v);
    };
    set("income", setIncome); set("co", setCoIncome); set("emi", setExisting);
    set("rate", setRate); set("years", setYears); set("age", setAge); set("ret", setRetireAge);
    const f = numericParam(q, "foir");
    if (f) setFoir(Math.min(70, Math.max(30, Number(f))));
  }, []);

  const incomeNum = Number(income);
  const rateNum = Number(rate);
  const yearsNum = Number(years);
  const error =
    !(incomeNum > 0) ? t.errIncome
    : !(rateNum >= 0) ? t.errRate
    : !(yearsNum >= 1 && yearsNum <= 35) ? t.errTenure
    : null;

  const result = useMemo(
    () =>
      error
        ? null
        : calculateLoanEligibility({
            monthlyIncome: incomeNum,
            coApplicantIncome: Math.max(0, Number(coIncome) || 0),
            existingEmis: Math.max(0, Number(existing) || 0),
            foirPercent: foir,
            annualRatePercent: rateNum,
            months: Math.round(yearsNum * 12),
          }),
    [error, incomeNum, coIncome, existing, foir, rateNum, yearsNum],
  );

  const ageNum = Number(age);
  const retireNum = Number(retireAge);
  const endAge = ageNum + yearsNum;
  const ageWarn = result && ageNum > 0 && retireNum > ageNum && endAge > retireNum;
  const sensRates = [rateNum - 1, rateNum, rateNum + 1].filter((r) => r >= 0);
  const sens = result ? sensitivityTable(result.maxAffordableEmi, sensRates, [15, 20, 25, 30]) : [];

  const params: Record<string, string> = {
    income, co: coIncome, emi: existing, foir: String(foir),
    rate, years, age, ret: retireAge,
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.income} htmlFor="loan-income" hint={t.incomeHint}>
            <Input money id="loan-income" type="number" min={0} inputMode="numeric" value={income} onChange={(e) => setIncome(e.target.value)} />
          </Field>
          <Field label={t.coIncome} htmlFor="loan-co" hint={t.coIncomeHint}>
            <Input money id="loan-co" type="number" min={0} inputMode="numeric" value={coIncome} onChange={(e) => setCoIncome(e.target.value)} />
          </Field>
          <Field label={t.existing} htmlFor="loan-existing" hint={t.existingHint}>
            <Input money id="loan-existing" type="number" min={0} inputMode="numeric" value={existing} onChange={(e) => setExisting(e.target.value)} />
          </Field>
          <Field label={`${t.foir}: ${foir}%`} htmlFor="loan-foir" hint={t.foirHint}>
            <input
              id="loan-foir" type="range" min={30} max={70} step={1} value={foir}
              onChange={(e) => setFoir(Number(e.target.value))}
              className="w-full accent-blue-600"
              aria-valuetext={`${foir}%`}
            />
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>30%</span><span>50%</span><span>70%</span>
            </div>
          </Field>
          <Field label={t.rate} htmlFor="loan-rate">
            <Input id="loan-rate" type="number" min={0} step="0.05" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
          <Field label={t.tenure} htmlFor="loan-years">
            <Input id="loan-years" type="number" min={1} max={35} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
          </Field>
          <Field label={t.age} htmlFor="loan-age" hint={t.ageHint}>
            <Input id="loan-age" type="number" min={18} max={80} inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          <Field label={t.retireAge} htmlFor="loan-ret">
            <Input id="loan-ret" type="number" min={40} max={80} inputMode="numeric" value={retireAge} onChange={(e) => setRetireAge(e.target.value)} />
          </Field>
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
      </Card>

      {result ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={formatINR(result.maxLoan)} label={t.maxLoan} highlight />
            <Stat value={formatINR(result.maxAffordableEmi)} label={t.maxEmi} />
            <Stat value={formatINR(result.foirCapEmi)} label={t.foirCap} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {fill(t.pooled, {
              income: formatINR(result.pooledIncome),
              cap: formatINR(result.foirCapEmi),
              existing: formatINR(Math.max(0, Number(existing) || 0)),
            })}{" "}
            {t.totalInterest}: <strong>{formatINR(result.totalInterest)}</strong>.
          </p>

          {result.maxAffordableEmi <= 0 ? (
            <div role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <p className="font-semibold">{t.zeroTitle}</p>
              <p className="mt-1">{t.zeroBody}</p>
            </div>
          ) : (
            <Card>
              <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{t.ltvTitle}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {fill(t.ltvBody, {
                  loan: formatINR(result.maxLoan),
                  cap: String(homeLoanLtvCapPercent(result.maxLoan)),
                  property: formatINR(minPropertyValueForLoan(result.maxLoan)),
                  down: formatINR(minPropertyValueForLoan(result.maxLoan) - result.maxLoan),
                })}
              </p>
            </Card>
          )}

          {ageWarn ? (
            <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              {fill(t.ageWarn, {
                endAge: String(Math.round(endAge)),
                retireAge: String(retireNum),
                maxYears: String(Math.max(1, Math.floor(retireNum - ageNum))),
              })}
            </p>
          ) : null}

          <Card>
            <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{t.sensTitle}</h2>
            <div role="region" aria-label={t.sensTitle} tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <table className="w-full text-sm">
                <caption className="sr-only">{t.sensTitle}</caption>
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">{t.sensRate}</th>
                    {[15, 20, 25, 30].map((y) => (
                      <th key={y} scope="col" className="px-3 py-2 text-right font-semibold text-slate-900 dark:text-white">
                        {fill(t.sensYears, { years: String(y) })}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sens.map((row) => (
                    <tr key={row[0].annualRatePercent} className="border-b border-slate-100 dark:border-slate-800">
                      <th scope="row" className="px-3 py-2 text-left font-medium text-slate-900 dark:text-white">
                        {row[0].annualRatePercent.toFixed(2).replace(/\.?0+$/, "")}%
                      </th>
                      {row.map((cell) => (
                        <td
                          key={cell.years}
                          className={
                            "px-3 py-2 text-right " +
                            (cell.annualRatePercent === rateNum && cell.years === yearsNum
                              ? "font-bold text-blue-600 dark:text-blue-400"
                              : "text-slate-700 dark:text-slate-200")
                          }
                        >
                          {formatINR(cell.maxLoan)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.sensNote}</p>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <CopyButton
              value={fill(t.resultLine, {
                loan: formatINR(result.maxLoan),
                emi: formatINR(result.maxAffordableEmi),
                rate: String(rateNum),
                years: String(yearsNum),
              })}
              label={t.copyResult}
              copiedLabel={t.copied}
            />
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={async () => {
                if (await copyText(shareUrl(params))) {
                  setLinkCopied(true);
                  setTimeout(() => setLinkCopied(false), 1500);
                }
              }}
            >
              {linkCopied ? t.copied : t.copyLink}
            </button>
            <a href={emiHref} className="text-sm text-blue-600 underline dark:text-blue-400">
              {t.emiLink}
            </a>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.notAdvice}</p>
        </>
      ) : null}
    </div>
  );
}
