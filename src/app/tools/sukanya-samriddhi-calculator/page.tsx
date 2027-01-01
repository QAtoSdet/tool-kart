import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { SmallSavingsCalculator } from "@/components/tools/SmallSavingsCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("sukanya-samriddhi-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Sukanya Samriddhi Calculator: Maturity at 8.2%",
  description:
    "Free Sukanya Samriddhi (SSY) calculator at the 8.2% rate notified for Jan–Mar 2027. Deposits for 15 years, maturity at 21, year table. In your browser.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "What is the current Sukanya Samriddhi interest rate?",
    answer:
      "8.2% a year, as notified for Jan–Mar 2027 by the Ministry of Finance (Department of Economic Affairs office memorandum F.No.1/4/2019-NS dated 31 December 2026; rates unchanged from Oct–Dec 2026). Small-savings rates are reviewed every quarter — the next announcement, for Apr–Jun 2027, is expected around 31 March 2027 — so the rate field above is editable.",
  },
  {
    question: "How much will ₹1.5 lakh a year in Sukanya Samriddhi become?",
    answer:
      "Depositing ₹1,50,000 a year for 15 years (by 5 April each year) invests ₹22,50,000. If the rate stayed at 8.2% throughout, the account would be worth about ₹71,82,119 at maturity, 21 years after opening — about ₹49,32,119 of it interest, including six years of interest after deposits stop. The rate is reviewed quarterly, so this is an estimate at today's notified rate, not a guaranteed amount.",
  },
  {
    question: "How much will ₹1,000 a month become?",
    answer:
      "Depositing ₹1,000 on or before the 5th of every month for 15 years at 8.2% invests ₹1,80,000 and grows to about ₹5,54,612 at 21 years. Depositing after the 5th earns slightly less, because that month's deposit earns no interest for the month.",
  },
  {
    question: "Who can open a Sukanya Samriddhi account, and when?",
    answer:
      "A guardian can open one account for a girl child before she turns 10, at a post office or authorised bank; normally a maximum of two accounts per family (one per girl child), with exceptions the scheme specifies. The guardian operates the account until the girl turns 18.",
  },
  {
    question: "What are the deposit limits and maturity?",
    answer:
      "Between ₹250 and ₹1,50,000 in a financial year. Deposits are made for 15 years from the date of opening; the account then keeps earning interest and matures 21 years from opening. Missing the ₹250 minimum in a year makes the account inactive (irregular); it can be revived with a ₹50 penalty per default year plus the minimum ₹250 deposit.",
  },
  {
    question: "Can the account be closed before 21 years for marriage?",
    answer:
      "Yes. For the account holder's intended marriage, the account can be closed before 21 years if she is at least 18 on the date of marriage. Apply not earlier than one month before and not later than three months after the marriage, with a declaration of the intended marriage and proof of age (Sukanya Samriddhi Account Scheme, 2019).",
  },
  {
    question: "Is Sukanya Samriddhi tax-free? Does it count under 80C?",
    answer:
      "Yes — the EEE pattern: deposits qualify under Section 80C in the old tax regime (within the overall ₹1.5 lakh 80C limit), and interest and maturity are tax-free. The new regime does not offer the 80C deduction. Compare regimes with your own numbers in the income tax calculator on this site; this page is educational, not tax advice.",
  },
  {
    question: "Why does the balance keep growing after year 15?",
    answer:
      "Deposits stop after 15 years, but the balance keeps earning the notified interest for six more years until maturity at 21 years — worked out each month on the lowest balance between the close of the 5th and month-end, like PPF. In the year-by-year table above, years 16–21 show interest with no deposit — that compounding tail is a large part of the final amount.",
  },
  {
    question: "Is the maturity amount guaranteed?",
    answer:
      "The interest rate is set by the government and reviewed every quarter, so it can change over the 21 years. This calculator assumes the rate you enter stays constant — an educational estimate, not financial advice and not a promise of a specific amount.",
  },
  {
    question: "Are my numbers saved?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server.",
  },
];

const howToSteps: string[] = [
  "Choose monthly, yearly or one-time deposit and enter the amount (₹250–₹1,50,000 a year).",
  "Check the interest rate — 8.2% as notified for Jan–Mar 2027 — and edit it if a newer rate has been notified. Pick whether you deposit on or before the 5th.",
  "See the maturity value at 21 years, total invested, interest earned, chart and year-by-year table (deposits for 15 years, then interest only). Copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function SukanyaSamriddhiCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Sukanya Samriddhi (SSY) Calculator"
        description="Maturity at 21 years at the 8.2% rate notified for Jan–Mar 2027 — deposits for 15 years, then six more years of interest."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>What is Sukanya Samriddhi Yojana?</h2>
            <p>
              Sukanya Samriddhi Yojana (SSY) is a Government of India savings scheme for a girl
              child. A guardian opens the account before the girl turns 10, at a post office or
              authorised bank, and deposits between ₹250 and ₹1,50,000 in a financial year for
              15 years from opening. The account matures 21 years from opening, earning interest
              for the six years after deposits stop. The rate is notified by the Ministry of
              Finance every quarter: <strong>8.2% a year for Jan–Mar 2027</strong> (Department of
              Economic Affairs memorandum F.No.1/4/2019-NS dated 31 December 2026, rates
              unchanged from Oct–Dec 2026); rate re-checked 1 January 2027. Rates for Apr–Jun
              2027 are announced around 31 March 2027, which is why the rate above is an editable,
              date-stamped field.
            </p>
            <h3 className={h3}>Worked examples at 8.2%</h3>
            <p>
              Depositing the maximum ₹1,50,000 a year for 15 years invests ₹22,50,000 and, if the
              rate stayed at 8.2%, matures at about ₹71,82,119. A smaller, steadier plan also
              compounds well: ₹1,000 a month by the 5th invests ₹1,80,000 and grows to about
              ₹5,54,612. Interest is calculated monthly on the lowest balance between the close of the 5th
              and month-end, so depositing on or before the 5th — or by 5 April for a yearly deposit —
              earns interest for that month or the full year. Both timings are modelled above.
              These figures assume a constant rate, which quarterly reviews can change.
            </p>
            <h3 className={h3}>Tax: 80C and EEE</h3>
            <p>
              Deposits qualify under Section 80C in the old tax regime (within the overall
              ₹1.5 lakh limit), and interest and maturity are tax-free. The new regime has no 80C
              deduction — check which regime suits you in the{" "}
              <a href="/tools/income-tax-calculator" className={link}>income tax calculator</a>.
              For your own long-term savings compare the{" "}
              <a href="/tools/ppf-calculator" className={link}>PPF calculator</a> (7.1% notified
              for Jan–Mar 2027, extendable beyond 15 years), market-linked growth in the{" "}
              <a href="/tools/sip-calculator" className={link}>SIP calculator</a>, and deposit
              growth in the{" "}
              <a href="/tools/interest-calculator" className={link}>FD/RD interest calculator</a>.
            </p>
            <p>
              This is an educational calculator, not financial advice. It assumes a constant
              rate; actual maturity depends on the rates notified each quarter and your exact
              deposit dates. Verify current rates and rules on India Post or the Department of
              Economic Affairs before opening or depositing. Choosing between this and PPF?
              Read the{" "}
              <a href="/guides/ppf-vs-sukanya-samriddhi" className={link}>
                PPF vs Sukanya Samriddhi guide
              </a>
              .
            </p>
          </>
        }
        faqs={faqs}
      >
        <SmallSavingsCalculator scheme="ssy" schemeName="Sukanya Samriddhi" />
      </ToolPage>
    </>
  );
}
