import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { EmiCalculator } from "@/components/tools/EmiCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("emi-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "EMI Calculator for Home, Car & Personal Loans",
  description:
    "EMI calculator with prepayment modelling, tenure in years or months, processing-fee cost, monthly schedule and shareable result. Free and private.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How is EMI calculated?",
    answer:
      "EMI uses the standard reducing-balance formula: P × r × (1+r)^n / ((1+r)^n − 1), where P is the principal, r is the monthly interest rate (annual rate ÷ 12 ÷ 100) and n is the number of months.",
  },
  {
    question: "Does this work for home, car, personal and gold loans?",
    answer:
      "Yes. The EMI formula is the same across loan types — just enter the loan amount, annual interest rate and tenure for your case, whether it is a home loan, car loan, personal loan or gold loan.",
  },
  {
    question: "What is a good tenure to choose?",
    answer:
      "A longer tenure lowers the monthly EMI but increases the total interest you pay. A shorter tenure means a higher EMI but less total interest. Use the yearly breakdown to compare.",
  },
  {
    question: "How does prepayment change my loan?",
    answer:
      "Enter a one-time prepayment (and the month you pay it) and/or an extra amount every month. 'Reduce tenure' keeps the EMI and finishes the loan sooner, which usually saves more interest; 'reduce EMI' keeps the original end date and recomputes a lower EMI after each prepayment. Example: on a ₹10 lakh loan at 8.5% for 10 years, prepaying ₹1 lakh in month 12 saves about ₹1,02,886 of interest and ends the loan 16 months early under reduce-tenure, or drops the EMI to about ₹11,071 under reduce-EMI. Check your lender's prepayment charges before paying.",
  },
  {
    question: "Does this account for processing fees?",
    answer:
      "Yes — enter the one-time processing fee and the headline becomes the effective cost: all EMI payments plus the fee. The fee is treated as paid upfront, so it does not change the EMI itself. Insurance and other charges are not included; confirm exact figures with your lender.",
  },
  {
    question: "Can I enter tenure in months?",
    answer:
      "Yes. Switch the tenure unit between years and months (for example 18 months for a short personal loan), or drag the tenure slider. The monthly schedule shows every instalment's principal, interest and balance.",
  },
  {
    question: "Are my loan details saved?",
    answer:
      "No. Everything is calculated in your browser and none of your numbers are sent to or stored on a server.",
  },
];

const howToSteps: string[] = [
  "Enter the loan amount, annual interest rate and tenure in years or months (or drag the sliders).",
  "Optionally add a processing fee and a prepayment — one-time, extra monthly, or both.",
  "See your EMI, total interest, effective cost and yearly/monthly schedule; copy or share the result link.",
];

export default function EmiCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="EMI Calculator"
        description="Estimate your monthly loan EMI, total interest and payoff — with prepayment, fees and a full monthly schedule."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Plan your loan with a clear EMI estimate
            </h2>
            <p>
              Your EMI (Equated Monthly Instalment) is the fixed amount you pay each month until a
              loan is cleared. This calculator shows your EMI, the total interest you&apos;ll pay and
              the total amount — so you can compare loans and tenures before committing.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Home, car and personal loan EMIs
            </h3>
            <p>
              The same calculator works for every loan type. For a home loan you might enter a
              large principal over 15–20 years; for a car or personal loan, a smaller amount over
              3–7 years. The yearly breakdown shows how much of each year&apos;s payments go to
              interest versus principal, so you can see how the balance reduces over time and
              compare two tenures before you decide.
            </p>
            <p>
              Tip: a small change in the interest rate or tenure can change your total interest
              significantly. Try a few combinations to find an EMI that fits your monthly budget
              without paying too much interest overall.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Prepaying: reduce tenure or reduce EMI?
            </h3>
            <p>
              A prepayment goes straight to principal, so every rupee prepaid stops earning interest
              for the lender. On a ₹10 lakh loan at 8.5% over 10 years (EMI about ₹12,399, total
              interest about ₹4,87,828), prepaying ₹1 lakh in month 12 and keeping the EMI ends the
              loan 16 months early and saves about ₹1,02,886 of interest. Keeping the end date
              instead drops the EMI to about ₹11,071 and saves about ₹43,417. Reducing tenure
              usually wins on interest; reducing EMI wins on monthly cash flow. Model both above —
              and check your lender&apos;s prepayment charges first, as some loans charge a fee or
              restrict prepayment in the early years.
            </p>
            <p>
              New to the maths? Read{" "}
              <Link href="/guides/how-to-calculate-emi" className="text-blue-600 underline">
                how to calculate EMI
              </Link>{" "}
              and{" "}
              <Link href="/guides/simple-vs-compound-interest" className="text-blue-600 underline">
                simple vs compound interest
              </Link>
              , or compare with the{" "}
              <Link href="/tools/interest-calculator" className="text-blue-600 underline">
                interest calculator
              </Link>{" "}
              for deposits. Still working out how much you can borrow? The{" "}
              <Link href="/tools/loan-eligibility-calculator" className="text-blue-600 underline">
                loan eligibility calculator
              </Link>{" "}
              sizes it from your salary the way lenders do (FOIR, existing EMIs, co-applicant
              income, RBI LTV caps). This page is an estimate for planning, not financial advice.
            </p>
            <p lang="hi">
              यह कैलकुलेटर{" "}
              <Link href="/hi/tools/emi-calculator" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
          </>
        }
        faqs={faqs}
      >
        <EmiCalculator />
      </ToolPage>
    </>
  );
}
