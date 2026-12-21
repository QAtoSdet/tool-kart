import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { LoanEligibilityCalculator } from "@/components/tools/LoanEligibilityCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

/**
 * Loan eligibility (FOIR) calculator, 21 Dec 2026.
 * FOIR bands: lender convention from published Indian bank/HFC eligibility
 * guides (40–50% lower incomes, ~50% common, 55–65% higher incomes);
 * no RBI-mandated FOIR exists. LTV caps: RBI Master Circular – Housing
 * Finance RBI/2024-25/11 (2 Apr 2024) para 3(a), read on rbi.org.in
 * 21 Dec 2026. Not financial advice; no lender affiliation.
 */

const tool = getToolBySlug("loan-eligibility-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Loan Eligibility Calculator: FOIR on Salary",
  description:
    "How much home loan can you get on your salary? FOIR eligibility with existing EMIs, co-applicant income and RBI LTV caps. Free, private, no sign-up.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How much home loan can I get on a ₹1 lakh salary?",
    answer:
      "Example at the common 50% FOIR: net income ₹1,00,000, existing EMIs ₹10,000 — the FOIR cap allows ₹50,000 for all EMIs together, leaving ₹40,000 for the new loan. At 8.5% over 20 years that supports about ₹46,09,234; with no existing EMIs the same salary supports about ₹57,61,542. Your lender's FOIR slab, rate and tenure will move this — use the calculator above with your numbers.",
  },
  {
    question: "What is FOIR, and what FOIR do banks use?",
    answer:
      "FOIR (Fixed Obligation to Income Ratio) is the share of your net monthly income a lender allows to go towards all EMIs together, including the new loan. There is no RBI-mandated FOIR — each lender sets its own slab. Published Indian bank/HFC eligibility guides cluster around 40–50% at lower incomes, about 50% commonly, and 55–65% at higher incomes where the leftover surplus is large (checked 21 December 2026). That is why the slider defaults to 50% and can be moved.",
  },
  {
    question: "Do existing EMIs and credit cards reduce eligibility?",
    answer:
      "Yes, rupee for rupee: affordable new EMI = income × FOIR − existing EMIs. Many lenders also count credit-card minimum dues (sometimes a percentage of the sanctioned limit, even at zero balance) and, for some products, rent. Closing a small loan before applying often raises eligibility more than its balance suggests, because FOIR responds to the monthly outflow.",
  },
  {
    question: "Does a co-applicant increase loan eligibility?",
    answer:
      "Usually yes: a working co-applicant's net income is pooled with yours before the FOIR cap is applied, so the cap is calculated on both incomes together. Their existing EMIs are counted too. Lenders differ on whose income they pool (spouse, parents) and how much of it they count — confirm with the lender.",
  },
  {
    question: "What is the RBI LTV cap for home loans?",
    answer:
      "A bank can lend only up to a percentage of the property's value. For individual housing loans RBI caps that percentage (the loan-to-value ratio, LTV) by loan size: up to 90% for loans up to ₹30 lakh, 80% above ₹30 lakh and up to ₹75 lakh, and 75% above ₹75 lakh (RBI Master Circular – Housing Finance, para 3(a), checked 21 December 2026). So even if your income supports a larger loan, the property value caps it — you need at least 10–25% down payment, plus stamp duty and registration from your own funds. Your lender may cap lower than RBI allows.",
  },
  {
    question: "Does age limit my loan tenure?",
    answer:
      "Usually. Lenders commonly cap tenure so the loan ends by retirement — often age 60–65 for salaried borrowers, sometimes later for self-employed — but the exact age is each lender's policy, not an RBI rule. A shorter allowed tenure means a higher EMI for the same loan, so eligibility falls. The calculator warns when your chosen tenure runs past your retirement age.",
  },
  {
    question: "Is this a loan offer or financial advice? Are my numbers saved?",
    answer:
      "Neither. This is an indicative FOIR estimate that runs in your browser; nothing is uploaded or saved, and no lender is affiliated with this page. Actual sanction depends on the lender's FOIR slab, credit score, employer/profile, income documents and property. Confirm eligibility with the lender before booking anything.",
  },
];

const howToSteps: string[] = [
  "Enter your net (take-home) monthly income, a co-applicant's income if you are pooling it, and your existing EMIs and fixed obligations.",
  "Set the FOIR cap — 50% is the common lender convention; slide it if your lender uses a different slab — plus the interest rate, tenure, age and retirement age.",
  "See the estimated maximum loan, the EMI you can afford, the RBI LTV property-value floor for a home loan, and how the maximum moves with rate and tenure. Copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function LoanEligibilityCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Loan Eligibility Calculator"
        description="How much loan your salary supports, the way lenders size it: FOIR cap minus existing EMIs, converted at your rate and tenure — with co-applicant pooling and RBI home-loan LTV caps."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>How lenders decide how much you can borrow</h2>
            <p>
              Before looking at the property, most Indian lenders run the same arithmetic: your
              fixed obligations — every EMI, including the new one — may not exceed a set share of
              your net monthly income. That share is the <strong>FOIR</strong> (Fixed Obligation
              to Income Ratio). Affordable EMI = (your income + co-applicant income) × FOIR −
              existing EMIs, and the maximum loan is that EMI converted back through the standard
              reducing-balance formula — the inverse of the{" "}
              <a href="/tools/emi-calculator" className={link}>EMI calculator</a>.
            </p>
            <h3 className={h3}>FOIR is a lender convention, not a law</h3>
            <p>
              There is <strong>no RBI-mandated FOIR</strong>; each bank and housing finance
              company sets its own slab by income, employer category, credit score and product.
              Published eligibility guides cluster around <strong>40–50% at lower incomes, about
              50% commonly, and 55–65% at higher incomes</strong>, where the income left after
              EMIs is still large in absolute terms (checked 21 December 2026). Self-employed
              applicants are assessed on ITR income, often averaged over years, and some lenders
              apply a lower ratio. The slider above defaults to 50% — move it to your
              lender&apos;s slab if you know it, and treat the result as indicative either way.
            </p>
            <h3 className={h3}>Example: ₹1 lakh salary, ₹10,000 existing EMI</h3>
            <p>
              Net income ₹1,00,000 at 50% FOIR allows ₹50,000 for all EMIs together; existing
              EMIs of ₹10,000 leave ₹40,000 for the new loan. At 8.5% over 20 years that is an
              estimated maximum loan of about <strong>₹46,09,234</strong>. Clear the existing EMI first and
              the same salary supports about ₹57,61,542 — which is why closing a small loan
              before applying is often the fastest lever. Adding a co-applicant works the other
              way: incomes pool before the cap, though their EMIs count too. Your take-home pay
              itself can be worked out in the{" "}
              <a href="/tools/salary-calculator" className={link}>salary calculator</a>.
            </p>
            <h3 className={h3}>Home loans: RBI&apos;s LTV cap sits on top</h3>
            <p>
              Income is only one of two caps on a home loan. The other is the property value: a
              bank can lend only up to a percentage of it, and RBI caps that percentage (the
              loan-to-value ratio, LTV) for individual housing loans by loan size: <strong>up to 90% for loans up to
              ₹30 lakh, 80% above ₹30 lakh and up to ₹75 lakh, 75% above ₹75 lakh</strong> (RBI
              Master Circular – Housing Finance, para 3(a); checked on rbi.org.in on 21 December
              2026). The band follows the loan amount, not the property price, and stamp duty and
              registration stay outside the property value (except for homes costing up to ₹10
              lakh), so budget at least 10–25% down payment plus those charges from your own
              funds. Lenders may lend less than the cap. Age matters too: lenders usually require
              the loan to end by retirement (often 60–65 for salaried borrowers), which can
              shorten the tenure you are actually offered.
            </p>
            <p>
              This is an indicative estimate, not financial advice and not a loan offer; no lender
              is affiliated with this page. Sanction also depends on credit score, employer and
              profile, income documents and the property. Confirm eligibility with the lender
              before booking anything, and compare the EMI and total interest of any offer in the{" "}
              <a href="/tools/emi-calculator" className={link}>EMI calculator</a> and the{" "}
              <a href="/guides/how-to-calculate-emi" className={link}>EMI guide</a>.
            </p>
          </>
        }
        faqs={faqs}
      >
        <LoanEligibilityCalculator />
      </ToolPage>
    </>
  );
}
