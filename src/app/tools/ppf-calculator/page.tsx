import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { SmallSavingsCalculator } from "@/components/tools/SmallSavingsCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("ppf-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "PPF Calculator: Maturity at 7.1% Notified Rate",
  description:
    "Free PPF calculator at the 7.1% rate notified for Jan–Mar 2027. Monthly or yearly deposits, 5th-of-month rule, extensions, year table. In your browser.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "What is the current PPF interest rate?",
    answer:
      "7.1% a year, as notified for Jan–Mar 2027 by the Ministry of Finance (Department of Economic Affairs office memorandum F.No.1/4/2019-NS dated 31 December 2026; rates unchanged from Oct–Dec 2026). Small-savings rates are reviewed every quarter — the next announcement, for Apr–Jun 2027, is expected around 31 March 2027 — so the rate field above is editable.",
  },
  {
    question: "How much will ₹1.5 lakh a year in PPF become in 15 years?",
    answer:
      "If you deposit ₹1,50,000 by 5 April every year and the rate stayed at 7.1% throughout, you would invest ₹22,50,000 and the maturity value would be about ₹40,68,209, of which about ₹18,18,209 is interest. The rate is reviewed quarterly, so treat this as an estimate at today's notified rate, not a guaranteed amount.",
  },
  {
    question: "How much will ₹12,500 a month in PPF become?",
    answer:
      "Depositing ₹12,500 on or before the 5th of every month for 15 years at 7.1% gives about ₹39,44,599 on ₹22,50,000 invested. Depositing after the 5th each month gives about ₹39,22,125 — roughly ₹22,000 less — because that month's deposit earns no interest for the month.",
  },
  {
    question: "Why does depositing on or before the 5th matter?",
    answer:
      "PPF interest is calculated each month on the lowest balance between the close of the 5th day and the end of the month, and credited once a year. Money deposited on or before the 5th earns interest for that month; money deposited on the 6th or later starts earning from the next month. A single yearly deposit by 5 April therefore earns a full year of interest.",
  },
  {
    question: "What are the PPF deposit limits and term?",
    answer:
      "Between ₹500 and ₹1,50,000 in a financial year (the ₹1.5 lakh ceiling covers your own account plus a minor's account you operate, combined). The account matures after 15 complete financial years from the end of the year you opened it, and can then be closed, kept without deposits, or extended in blocks of 5 years with or without fresh deposits.",
  },
  {
    question: "Is PPF tax-free? Does it count under 80C?",
    answer:
      "PPF is commonly called EEE: deposits qualify for deduction under Section 80C in the old tax regime (within the overall ₹1.5 lakh 80C limit), and the interest and maturity amount are tax-free. The new regime does not offer the 80C deduction. Use the income tax calculator on this site to compare regimes with your own numbers; this page is educational, not tax advice.",
  },
  {
    question: "Can I extend PPF beyond 15 years?",
    answer:
      "Yes, in blocks of 5 years, any number of times. You can extend with fresh deposits (apply within one year of maturity) or without deposits, in which case the balance keeps earning interest. Choose 20, 25, 30 years or more above and tick or untick keeping deposits going to compare.",
  },
  {
    question: "Is the maturity amount guaranteed?",
    answer:
      "The interest rate is set by the government and reviewed every quarter, so it can change during your 15 years. This calculator assumes the rate you enter stays constant — an educational estimate, not financial advice and not a promise of a specific amount.",
  },
  {
    question: "Are my numbers saved?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server.",
  },
];

const howToSteps: string[] = [
  "Choose monthly, yearly or one-time deposit and enter the amount (₹500–₹1,50,000 a year).",
  "Check the interest rate — 7.1% as notified for Jan–Mar 2027 — and edit it if a newer rate has been notified. Pick whether you deposit on or before the 5th.",
  "Choose 15 years, or a longer term with 5-year extensions, and see the maturity value, total invested, interest earned, chart and year-by-year table. Copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function PpfCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="PPF Calculator"
        description="Public Provident Fund maturity at the 7.1% rate notified for Jan–Mar 2027, with the 5th-of-month interest rule modelled honestly."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>What is PPF?</h2>
            <p>
              The Public Provident Fund (PPF) is a long-term savings scheme of the Government of
              India, opened at a post office or authorised bank. You deposit between ₹500 and
              ₹1,50,000 in a financial year, the account runs for 15 complete financial years from
              the end of the year you open it, and it can then be extended in blocks of 5 years.
              The interest rate is notified by the Ministry of Finance every quarter:{" "}
              <strong>7.1% a year for Jan–Mar 2027</strong> (Department of Economic Affairs
              memorandum F.No.1/4/2019-NS dated 31 December 2026, rates unchanged from
              Oct–Dec 2026); rate re-checked 1 January 2027. Rates for Apr–Jun 2027 are
              announced around 31 March 2027, which is why the rate above is an editable field, date-stamped
              rather than silently going stale.
            </p>
            <h3 className={h3}>The 5th-of-month rule</h3>
            <p>
              Interest is worked out each month on the lowest balance between the close of the
              5th day and the end of that month, and credited once a year. Deposit on or before
              the 5th and that money earns interest for the month; deposit on the 6th and it
              starts next month. This calculator models both timings: ₹12,500 a month by the 5th
              for 15 years at 7.1% grows to about ₹39,44,599, while depositing after the 5th
              gives about ₹39,22,125. A single ₹1,50,000 deposit by 5 April each year does best
              of all — about ₹40,68,209 — because the full amount earns interest for the whole
              year. These figures assume the rate never changes, which it can, every quarter.
            </p>
            <h3 className={h3}>Tax: 80C and EEE</h3>
            <p>
              Deposits qualify under Section 80C in the old tax regime (within the overall
              ₹1.5 lakh limit), and interest and maturity are tax-free — the EEE pattern. The new
              regime has no 80C deduction, so whether the deduction helps you depends on your
              salary and other deductions: run your numbers in the{" "}
              <a href="/tools/income-tax-calculator" className={link}>income tax calculator</a>.
              Saving for a daughter instead? Compare the{" "}
              <a href="/tools/sukanya-samriddhi-calculator" className={link}>
                Sukanya Samriddhi calculator
              </a>{" "}
              (8.2% notified for Jan–Mar 2027), market-linked growth in the{" "}
              <a href="/tools/sip-calculator" className={link}>SIP calculator</a>, and deposit
              growth in the{" "}
              <a href="/tools/interest-calculator" className={link}>FD/RD interest calculator</a>.
            </p>
            <h3 className={h3}>Extensions beyond 15 years</h3>
            <p>
              At maturity you can close the account, leave the balance to keep earning interest,
              or extend in 5-year blocks with fresh deposits. The term selector above covers
              15–40 years, with a toggle for continuing deposits during the extension, so you can
              see how much of the later growth is compounding on the existing balance alone.
            </p>
            <p>
              This is an educational calculator, not financial advice. It assumes a constant
              rate; actual maturity depends on the rates notified each quarter and your exact
              deposit dates. Verify current rates on India Post or the Department of Economic
              Affairs before depositing.
            </p>
          </>
        }
        faqs={faqs}
      >
        <SmallSavingsCalculator scheme="ppf" schemeName="PPF" />
      </ToolPage>
    </>
  );
}
