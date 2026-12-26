import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { SalaryCalculator } from "@/components/tools/SalaryCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("salary-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Salary Calculator: CTC to In-Hand Take-Home",
  description:
    "Free salary calculator: CTC to monthly in-hand pay with basic/HRA breakup, PF, professional tax and old vs new regime tax. In your browser.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How much in-hand salary will I get on a ₹12 lakh CTC?",
    answer:
      "On the default assumptions above (basic 50% of CTC, HRA 50% of basic, PF capped at the ₹25,000 wage ceiling, gratuity provision inside CTC, ₹200/month professional tax), gross cash salary is about ₹11,35,154 a year and in-hand pay is about ₹91,396 a month (₹10,96,754 a year) under the new regime, where tax is nil because taxable income is under ₹12 lakh after the ₹75,000 standard deduction and 87A rebate. Your actual figure depends on your employer's breakup — change the percentages to match your offer letter.",
  },
  {
    question: "Why is in-hand salary less than CTC divided by 12?",
    answer:
      "CTC is the employer's total cost, not your cash salary. It usually includes the employer's PF contribution and a gratuity provision, which are deferred pay rather than monthly cash. From gross cash salary, your employee PF, professional tax and income tax (TDS) are then deducted. On ₹12 lakh CTC above, in-hand pay is about 91.4% of CTC; the gap is employer PF, gratuity, employee PF (your own savings), professional tax and tax.",
  },
  {
    question: "What is the difference between CTC, gross salary and take-home pay?",
    answer:
      "CTC (cost to company) is everything the employer spends on you. Gross cash salary is basic + HRA + special allowance and other cash components — the amount on your payslip before deductions. Take-home or in-hand pay is gross minus employee PF, professional tax, income tax and any other deductions — what reaches your bank account.",
  },
  {
    question: "How is PF calculated in this calculator?",
    answer:
      "By law, employee and employer PF are each 12% of basic + DA (and the wage ceiling applies to those wages); this calculator has no separate DA input, so it works PF out on the basic you enter — if you get DA, fold it into the basic percentage. With the wage-ceiling toggle on, PF wages are capped at ₹25,000 a month — the statutory ceiling from 17 September 2026 (S.O. 5109(E)); older articles still quote ₹15,000 — so each side is ₹3,000 a month (₹36,000 a year) once basic reaches ₹25,000, and 12% of basic below that. With it off, each side is 12% of full basic — on ₹50,000 basic that is ₹6,000 a month. Employers differ, so check your payslip. Part of the employer's share goes to the pension scheme (EPS); that split does not change take-home, so it is shown as one employer PF line.",
  },
  {
    question: "How much professional tax should I enter?",
    answer:
      "Type the exact monthly amount from your payslip. Professional tax varies by state and salary slab, and some states levy none, so this calculator deliberately does not maintain a state table that could go stale. The ₹200 default is only an example. If you are comparing an offer and do not know yet, ₹200 is a reasonable placeholder for many states, but verify before relying on it.",
  },
  {
    question: "Old regime or new regime — which gives more take-home?",
    answer:
      "The calculator shows both. The new regime has lower slab rates, a ₹75,000 standard deduction and the 87A rebate up to ₹12 lakh taxable income, but no HRA, 80C or most other deductions. The old regime (₹50,000 standard deduction) is only worthwhile when deductions are large — typically substantial HRA exemption plus full 80C and home-loan interest. Enter your rent, 80C and other deductions above, then run the detailed comparison in the income tax calculator.",
  },
  {
    question: "Is gratuity part of my monthly salary?",
    answer:
      "No. Many employers include a gratuity provision of about 4.81% of basic inside CTC, but gratuity is paid when you leave after the qualifying service period, not monthly. The toggle above removes it from CTC if your offer does not include it — in that case the same CTC means higher cash components.",
  },
  {
    question: "Are my numbers saved?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server. The shareable link only contains the numbers you typed, and only if you copy it.",
  },
];

const howToSteps: string[] = [
  "Enter your annual CTC, then adjust the basic and HRA percentages to match your offer letter (defaults: basic 50% of CTC, HRA 50% of basic).",
  "Set the PF ceiling and gratuity toggles as your employer does, type your monthly professional tax from your payslip, and add rent, city, 80C and other deductions for the old-regime comparison.",
  "Compare monthly and annual in-hand pay under the new and old regimes, read the breakup table, and copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function SalaryCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Salary Calculator: CTC to In-Hand"
        description="Turn annual CTC into monthly take-home pay — basic, HRA and special allowance breakup, PF, professional tax, and income tax under both regimes."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>From CTC to in-hand: where the money goes</h2>
            <p>
              A ₹12,00,000 CTC is not ₹1,00,000 a month in your bank account. On the default
              structure above — basic 50% of CTC (₹6,00,000), HRA 50% of basic (₹3,00,000),
              employer PF capped at ₹36,000 a year (₹25,000 wage ceiling from 17 Sep 2026) and a gratuity provision of about ₹28,846 —
              the special allowance works out to about ₹2,35,154 and gross cash salary to about
              ₹11,35,154. Deduct employee PF (₹36,000), professional tax (₹2,400 at ₹200 a month)
              and income tax, and in-hand pay is about <strong>₹91,396 a month</strong> under the
              new regime — roughly 91.4% of CTC. The gap is mostly deferred pay (employer PF,
              gratuity, your own PF savings), not money lost.
            </p>
            <h3 className={h3}>Every assumption is editable — deliberately</h3>
            <p>
              There is no single Indian salary structure. Basic ranges from 40% to 50% of CTC,
              HRA from 40% to 50% of basic, PF may be capped at the ₹25,000 wage ceiling or paid
              on full basic, and gratuity may or may not sit inside CTC. Professional tax depends
              on your state and slab, so instead of a state table that can go stale, you type the
              amount from your payslip. Match the inputs to your offer letter and the estimate
              gets close; leave the defaults and it is a labelled approximation.
            </p>
            <h3 className={h3}>Tax: both regimes, honestly compared</h3>
            <p>
              Income tax uses the same engine as the{" "}
              <a href="/tools/income-tax-calculator" className={link}>income tax calculator</a>:
              FY 2026-27 slabs, ₹75,000 standard deduction and 87A rebate with marginal relief in
              the new regime; ₹50,000 standard deduction plus your HRA exemption, 80C (employee PF
              included, ₹1.5 lakh cap) and other deductions in the old regime. At ₹12 lakh CTC the
              new regime is easily worthwhile (nil tax vs about ₹83,294 old-regime tax even after a
              ₹2,40,000 HRA exemption on ₹25,000 rent in Bengaluru). Renting? Work out the exact
              exemption in the{" "}
              <a href="/tools/hra-calculator" className={link}>HRA calculator</a>, generate the
              monthly proofs with the{" "}
              <a href="/tools/rent-receipt-generator" className={link}>rent receipt generator</a>,
              then check the{" "}
              <a href="/guides/hra-exemption-and-rent-declaration#investment-proof-checklist" className={link}>
                January investment-proof checklist
              </a>{" "}
              before payroll&apos;s cut-off, and invest the surplus with the{" "}
              <a href="/tools/sip-calculator" className={link}>SIP calculator</a> or check a loan
              against take-home pay in the{" "}
              <a href="/tools/emi-calculator" className={link}>EMI calculator</a>.
            </p>
            <p>
              This is an educational calculator, not tax advice. Variable pay, bonuses, employer
              NPS or insurance, perquisites and mid-year revisions are not modelled, and TDS is
              spread evenly across 12 months. Verify against your payslip and Form 16.
            </p>
          </>
        }
        faqs={faqs}
      >
        <SalaryCalculator />
      </ToolPage>
    </>
  );
}
