import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { SipCalculator } from "@/components/tools/SipCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("sip-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "SIP Calculator: Step-up, Lumpsum & Target",
  description:
    "Free SIP calculator: step-up, lumpsum, target and return finder, with year table, inflation view and tax estimate. Runs in your browser.",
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
    question: "How do I include money I have already invested?",
    answer:
      "Use the optional Existing corpus box in the Regular SIP, Step-up SIP or Target amount tab. The corpus grows at the same expected return alongside your installments. For example, ₹1 lakh already invested plus ₹5,000 a month for 10 years at 12% grows to about ₹14.9 lakh, of which about ₹3.3 lakh comes from the original ₹1 lakh.",
  },
  {
    question: "What does value in today's money mean?",
    answer:
      "Type an expected inflation rate and the calculator also shows what the final amount would be worth in today's rupees. At 6% a year, about ₹11.6 lakh after 10 years is worth about ₹6.5 lakh in today's money, because prices rise over the same period.",
  },
  {
    question: "Can I calculate a weekly, quarterly or yearly SIP?",
    answer:
      "Yes. In the Regular SIP tab, choose how often you invest. The expected annual return is split evenly across installments and compounded every period, with each installment paid at the start of the period. For example, ₹10,000 a year at 10% for 3 years grows to ₹36,410.",
  },
  {
    question: "How do I find the return my SIP has actually earned?",
    answer:
      "Open the Find my return tab and enter your monthly amount, the years invested and what it is worth now. ₹5,000 a month for 10 years that is now worth ₹11,61,695 has earned 12% a year. For a one-time investment it gives the CAGR: money that doubles in 6 years grew at about 12.25% a year. It assumes equal monthly installments, so for irregular investments treat the result as an approximation.",
  },
  {
    question: "How much tax will I pay on SIP gains?",
    answer:
      "The tax panel under the result estimates it for equity mutual funds: long-term gains (held over 1 year) are taxed at 12.5% on gains above ₹1.25 lakh a year (Sec 112A), short-term gains at 20% (Sec 111A), plus 4% cess — rates from the Finance (No.2) Act 2024, via PIB. It treats all gains as taxed in one year, while a real SIP has installments of different ages, so treat it as an estimate, not tax advice.",
  },
  {
    question: "Does the calculator include fund charges?",
    answer:
      "No. Results are before fund charges such as the expense ratio, and the tax figure is the separate estimate described above.",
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
  "Pick a mode: regular SIP, step-up SIP, lumpsum, target amount, or find my return.",
  "Enter your investment (or target), an expected annual return and the number of years. Optionally add an existing corpus, inflation, or a weekly, quarterly or yearly schedule.",
  "See the invested amount, estimated returns and total value, with a growth chart, year-by-year table and estimated tax on gains. Copy the result or a shareable link.",
];

export default function SipCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="SIP Calculator"
        description="Regular, step-up, lumpsum and target-amount estimates, plus a tab to find the return you actually earned."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Five ways to plan a mutual-fund investment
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
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Find my return</h3>
            <p>
              Already invested? Enter what you put in, how long ago, and what it is worth now. The
              calculator works backwards to the yearly return you actually earned: the SIP return
              rate for a monthly SIP, or the CAGR for a one-time investment. It uses the same model as
              the other tabs, so typing the answer into the Regular SIP tab gives your value back.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Existing corpus, inflation and installment frequency
            </h3>
            <p>
              Most people don&rsquo;t start from zero. The optional existing-corpus box lets savings
              you already have grow alongside the SIP. The optional inflation box adds a second
              figure, the final value in today&rsquo;s money, which is the number that tells you what
              the corpus can actually buy. In the Regular SIP tab you can also invest weekly,
              quarterly or yearly instead of monthly.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Tax on gains, year by year
            </h3>
            <p>
              Every result comes with a year-by-year table (invested, gains, value) and an
              estimated tax panel for equity mutual funds: 12.5% on long-term gains above
              ₹1.25 lakh a year, or 20% on short-term gains, plus 4% cess. That is an estimate
              for planning, not tax advice — a real SIP redeems installments of different ages.
              Compare deposit-style growth in the{" "}
              <a href="/tools/interest-calculator" className="text-blue-600 underline">FD/RD interest calculator</a>,
              work out salary tax in the{" "}
              <a href="/tools/income-tax-calculator" className="text-blue-600 underline">income tax calculator</a>,
              or read{" "}
              <a href="/guides/sip-vs-lump-sum" className="text-blue-600 underline">SIP vs lump sum</a>.
            </p>
            <p>
              Results are before fund charges, and are estimates for planning, not financial
              advice or a guarantee. Real returns depend on the market.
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
