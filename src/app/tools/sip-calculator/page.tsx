import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { SipCalculator } from "@/components/tools/SipCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("sip-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "SIP Calculator — Regular, Step-up, Lumpsum and Target Amount (India)",
  description:
    "Free SIP calculator with four modes: regular SIP, step-up (growing) SIP, lumpsum growth, and the monthly SIP needed to reach a target amount. Runs in your browser — nothing is stored.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How is SIP maturity value calculated?",
    answer:
      "It uses the future-value-of-a-series formula with monthly compounding: your monthly amount grows each month at the expected rate, and the results add up to the maturity value.",
  },
  {
    question: "What is a step-up (growing) SIP?",
    answer:
      "A step-up SIP increases your monthly investment by a fixed percentage every year — for example 10%, so ₹5,000 a month becomes ₹5,500 in year two and ₹6,050 in year three. Most salaries rise over time, and a step-up SIP keeps your investing pace up with them. Use the Step-up SIP tab to see its maturity value and how much you'd invest in total.",
  },
  {
    question: "How much do I need to invest monthly to reach ₹1 crore?",
    answer:
      "Use the Target amount tab: enter 1,00,00,000 as the target, your expected return and the number of years. For example, at 12% for 15 years the required monthly SIP is about ₹20,000; stretch the tenure to 20 years and it falls to roughly ₹10,000, because compounding has longer to work.",
  },
  {
    question: "Can this calculator work out lumpsum investment growth?",
    answer:
      "Yes. The Lumpsum tab compounds a one-time investment annually at your expected return — the same maths as the future value of a fixed deposit or a single mutual-fund investment held for the whole period.",
  },
  {
    question: "Is the expected return guaranteed?",
    answer:
      "No. Mutual-fund returns are market-linked and vary year to year. The calculator assumes a constant annual return for estimation only; actual results will differ.",
  },
  {
    question: "What return rate should I use?",
    answer:
      "Many people use 10–12% for long-term equity funds as an illustration, but this is not a promise. Use a rate you consider realistic and try a few to see the range.",
  },
  {
    question: "Are my numbers saved?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server.",
  },
];

const howToSteps: string[] = [
  "Pick a mode: regular SIP, step-up SIP, lumpsum, or target amount.",
  "Enter your investment (or target), an expected annual return and the number of years.",
  "See the invested amount, estimated returns and total value — with a growth chart for SIP and lumpsum modes.",
];

export default function SipCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="SIP Calculator"
        description="Regular, step-up, lumpsum and target-amount mutual-fund estimates in one calculator."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Four ways to plan a mutual-fund investment
            </h2>
            <p>
              A Systematic Investment Plan (SIP) lets you invest a fixed amount every month in a
              mutual fund. This calculator estimates how much your investment could be worth at
              the end of your chosen period, splitting the result into the amount you invested and
              the estimated returns on top.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Regular SIP</h3>
            <p>
              The same amount every month — the classic way to invest. Enter the monthly amount,
              an expected return and the tenure to see the maturity value.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Step-up (growing) SIP</h3>
            <p>
              Most people&rsquo;s incomes rise every year, and a step-up SIP raises the monthly
              investment by a fixed percentage each year to match. A ₹5,000 SIP with a 10% annual
              step-up invests ₹5,500 a month in year two. Even a modest step-up adds a large
              amount to the final corpus because every increase compounds for the rest of the
              tenure.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Lumpsum</h3>
            <p>
              Already have the full amount? The lumpsum mode compounds a one-time investment
              annually — the same maths used for a single mutual-fund investment or a fixed
              deposit rolled over at the same rate.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Target amount</h3>
            <p>
              Working backwards from a goal — a house down payment, a child&rsquo;s education, ₹1 crore —
              this mode tells you the monthly SIP needed to reach it at your expected return and
              tenure. Stretching the tenure lowers the required SIP sharply, because compounding
              does more of the work.
            </p>
            <p>
              Remember these are estimates for planning, not a guarantee — real returns depend on
              the market.
            </p>
          </>
        }
        faqs={faqs}
      >
        <SipCalculator />
      </ToolPage>
    </>
  );
}
