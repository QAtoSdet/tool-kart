import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { InterestCalculator } from "@/components/tools/InterestCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("interest-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "FD, RD & Interest Calculator: Simple vs Compound",
  description:
    "Free FD and RD calculator with quarterly compounding, plus simple vs compound interest side by side. Maturity, interest split and year-by-year balance.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "What is the formula for simple interest?",
    answer:
      "Simple interest = P × R × T ÷ 100, where P is the principal, R the annual rate in percent and T the time in years. Interest is earned only on the original amount.",
  },
  {
    question: "What is the formula for compound interest?",
    answer:
      "Amount = P × (1 + R ÷ (100 × n))^(n × T), where n is the number of compounding periods per year. Compound interest is that amount minus the principal. Interest is earned on earlier interest too.",
  },
  {
    question: "How often do bank FDs compound?",
    answer:
      "Most Indian banks compound fixed-deposit interest quarterly. Check your bank's terms, then pick the matching option here.",
  },
  {
    question: "How is RD maturity calculated?",
    answer:
      "A recurring deposit takes the same amount every month and compounds interest quarterly. ₹5,000 a month at 7% for 5 years deposits ₹3,00,000 and matures at about ₹3,59,664, so roughly ₹59,664 is interest. Exact bank figures can differ by a few rupees with deposit dates.",
  },
  {
    question: "Is the interest shown before or after tax?",
    answer:
      "Before tax. FD/RD interest is added to your income and taxed at your slab rate, and banks may deduct TDS on interest above the applicable threshold. Check your bank's TDS rules and whether Form 15G/15H applies to you — this is general information, not tax advice.",
  },
  {
    question: "Are my numbers stored?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server.",
  },
];

const howToSteps: string[] = [
  "Pick a mode: fixed deposit (FD), recurring deposit (RD), or simple vs compound.",
  "Enter the amount (or monthly RD deposit), the annual interest rate your bank offers, and the time in years and months.",
  "See the maturity amount split into deposits and interest, with the balance year by year. Copy the result or a shareable link.",
];

export default function InterestCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="FD, RD & Interest Calculator"
        description="FD and RD maturity with quarterly compounding, plus simple vs compound interest side by side."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Simple vs compound interest
            </h2>
            <p>
              With simple interest you earn the same amount every year, because interest is only
              ever calculated on your original principal. With compound interest, each period&apos;s
              interest is added to the balance, so the next period&apos;s interest is calculated on a
              bigger amount. Over short periods the difference is small; over long periods it can be
              large.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Why compounding frequency matters
            </h3>
            <p>
              The more often interest compounds, the sooner it starts earning interest itself. At the
              same annual rate, quarterly compounding gives a little more than yearly, and monthly a
              little more again. That is why two FDs with the same headline rate can pay slightly
              different amounts.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">FD and RD modes</h3>
            <p>
              The FD mode compounds quarterly, as most Indian bank fixed deposits do: ₹1 lakh at
              7% for 5 years matures at about ₹1,41,478. The RD mode takes a fixed monthly
              deposit with quarterly compounding: ₹5,000 a month at 7% for 5 years matures at
              about ₹3,59,664 on ₹3,00,000 deposited. Enter the rate your own bank offers — no
              bank rate is built in — and remember interest is taxable, with TDS possible above
              the applicable threshold.
            </p>
            <p>
              For worked FD examples and how the gap grows over 20 years, read{" "}
              <a href="/guides/simple-vs-compound-interest" className="text-blue-600 underline">
                simple vs compound interest
              </a>
              , compare market-linked growth in the{" "}
              <a href="/tools/sip-calculator" className="text-blue-600 underline">SIP calculator</a>,
              or estimate the tax on that interest in the{" "}
              <a href="/tools/income-tax-calculator" className="text-blue-600 underline">income tax calculator</a>.
            </p>
          </>
        }
        faqs={faqs}
      >
        <InterestCalculator />
      </ToolPage>
    </>
  );
}
