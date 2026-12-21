import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { GratuityCalculator } from "@/components/tools/GratuityCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("gratuity-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Gratuity Calculator: Formula & Tax-Free Limit",
  description:
    "Free gratuity calculator: 15/26 x basic+DA x years, 5-year rule, fixed-term from 1 year, ₹20 lakh cap and tax-exempt part. Runs in your browser.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How is gratuity calculated?",
    answer:
      "For employees in an establishment covered by the gratuity law: gratuity = (last drawn basic + DA) × 15/26 × years of service, where a part-year of more than 6 months counts as a full year. Example: basic + DA of ₹50,000 a month and 10 years of service gives ₹50,000 × 15/26 × 10 = about ₹2,88,462. At 10 years 7 months the counted service becomes 11 years and gratuity about ₹3,17,308. If the establishment is not covered by the law, the common formula is basic + DA × 15/30 × years (₹2,50,000 in the same example).",
  },
  {
    question: "Who is eligible for gratuity? Is 5 years compulsory?",
    answer:
      "On retirement, resignation or superannuation, gratuity needs at least 5 years of continuous service. The 5-year condition does not apply where employment ends due to death or disablement. Since the Labour Codes took effect on 21 November 2025, fixed-term employees are eligible after 1 year of service, with gratuity in proportion to the length of service — the longer they served, the larger the amount. Working journalists qualify after 3 years. Continuous-service rules can matter near the boundary, so confirm with your employer or HR.",
  },
  {
    question: "What is the maximum gratuity? Is it tax-free?",
    answer:
      "Statutory gratuity is capped at ₹20,00,000 (better terms under a contract or an award/settlement — e.g. a union settlement or tribunal award — can pay more). For non-government employees the tax exemption under section 10(10) is the least of the formula amount, ₹20 lakh, and the gratuity received — so gratuity up to ₹20 lakh is typically fully tax-exempt, and anything above is taxed as salary income. For employees not covered by the gratuity law, the exemption uses half a month's average salary (last 10 months) per completed year instead of the formula amount. Government employees' gratuity is fully tax-exempt.",
  },
  {
    question: "Did the new Labour Codes change gratuity?",
    answer:
      "Yes. The four Labour Codes were made effective on 21 November 2025; gratuity is now governed by section 53 of the Code on Social Security, 2020, and the Payment of Gratuity Act, 1972 stands repealed (with savings for past service). The formula and ₹20 lakh ceiling are unchanged, but fixed-term employees now qualify after 1 year instead of 5, and the uniform wage definition means wages are at least 50% of total remuneration — if basic + DA is less than half your total pay, the excess allowances are added back, which can raise gratuity. The Social Security (Central) Rules, 2026 were notified on 8 May 2026; where a state government is the appropriate government, that state's rules apply and were still being notified through 2026.",
  },
  {
    question: "Is gratuity calculated on CTC or gross salary?",
    answer:
      "Neither. It is calculated on wages: basic pay + dearness allowance (+ retaining allowance), at the last-drawn rate. HRA, bonus, conveyance and overtime are excluded — but under the Codes' wage definition, if those exclusions exceed 50% of total remuneration, the excess is added back to wages. Enter your total monthly remuneration above and the calculator applies that 50% rule. Many CTCs include a gratuity provision of about 4.81% of basic; see the salary calculator for how that sits inside CTC.",
  },
  {
    question: "How much gratuity after 5 years on ₹30,000 basic + DA?",
    answer:
      "₹30,000 × 15/26 × 5 = about ₹86,538, fully tax-exempt for a non-government employee (below the ₹20 lakh limit). After 4 years 8 months the 5-year condition is the question — eligibility turns on continuous service, not just the calendar — so check your service record with HR before assuming.",
  },
  {
    question: "Private vs government gratuity — what differs?",
    answer:
      "Private-sector gratuity follows section 53 of the Code on Social Security (formula and ₹20 lakh ceiling above, tax exemption capped at ₹20 lakh). Government employees are governed by government pension rules for the amount, and their gratuity is fully exempt from income tax under section 10(10)(i). Tick the government option above for the tax treatment; treat the amount as an estimate.",
  },
  {
    question: "Are my numbers saved?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server.",
  },
];

const howToSteps: string[] = [
  "Enter your last drawn basic + DA per month from your payslip (not CTC or gross salary). Optionally add total remuneration to apply the 50%-of-pay wage rule.",
  "Enter years and extra months of service; a part-year over 6 months counts as a full year.",
  "Choose covered by the gratuity law, not covered, or fixed-term, and see gratuity payable, the ₹20 lakh ceiling, and the tax-exempt and taxable parts. Copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function GratuityCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Gratuity Calculator"
        description="Gratuity by the 15/26 formula on last basic + DA, with the 5-year rule, fixed-term eligibility from 1 year, ₹20 lakh cap and tax split."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>What is gratuity?</h2>
            <p>
              Gratuity is a lump sum your employer pays when employment ends after long service
              — on superannuation, retirement or resignation after at least 5 years of
              continuous service, and without the 5-year condition on death or disablement.
              It is calculated on <strong>wages (basic + DA)</strong>, not CTC: if your offer
              letter shows a gratuity provision inside CTC (about 4.81% of basic a year), the{" "}
              <a href="/tools/salary-calculator" className={link}>salary calculator</a> shows
              how it affects in-hand pay.
            </p>
            <h3 className={h3}>Formula and rounding</h3>
            <p>
              Establishment covered by the gratuity law: <strong>(basic + DA) × 15/26 × years</strong> — 15 days&apos;
              wages for every completed year, with a part-year over 6 months counted as a full
              year. Basic + DA of ₹50,000 and 10 years gives about ₹2,88,462; 10 years
              7 months counts as 11 years and gives about ₹3,17,308. Employees in
              establishments not covered by the law commonly get basic + DA × 15/30 × years.
              Statutory gratuity is capped at <strong>₹20,00,000</strong>, though a contract or
              award/settlement (e.g. a union settlement) with better terms can pay
              more.
            </p>
            <h3 className={h3}>Labour Codes: what actually changed</h3>
            <p>
              The four Labour Codes were made effective on{" "}
              <strong>21 November 2025</strong>. Gratuity now sits in section 53 of the Code on
              Social Security, 2020; the Payment of Gratuity Act, 1972 is repealed with
              savings. Two changes matter here:{" "}
              <strong>fixed-term employees qualify after 1 year</strong> of service, with gratuity
              in proportion to how long they served, instead of waiting 5; and the uniform wage definition makes wages at least{" "}
              <strong>50% of total remuneration</strong> — basic + DA below half of total pay
              gets topped up by the excess allowances, raising gratuity. The formula, 5-year
              rule for regular employees, death/disablement exception and ₹20 lakh ceiling are
              unchanged. Central rules were notified on 8 May 2026; in the state sphere, each
              state&apos;s rules apply and notifications were still rolling out through 2026, so
              claim procedure and forms can differ by state.
            </p>
            <h3 className={h3}>Tax</h3>
            <p>
              For non-government employees, section 10(10) exempts the least of the formula
              amount, ₹20 lakh and the gratuity received (not covered by the law: half a month&apos;s
              average salary of the last 10 months per completed year instead). Government
              gratuity is fully exempt. Anything above the exemption is taxed as salary — run
              the year&apos;s income through the{" "}
              <a href="/tools/income-tax-calculator" className={link}>income tax calculator</a>,
              and if you are planning retirement income, compare the{" "}
              <a href="/tools/nps-calculator" className={link}>NPS calculator</a> and{" "}
              <a href="/tools/ppf-calculator" className={link}>PPF calculator</a>.
            </p>
            <p>
              Sources: Code on Social Security, 2020, section 53 (gratuity; Labour Codes
              effective 21 November 2025, central rules notified 8 May 2026) and Income-tax Act
              section 10(10) for the exemption. This is an educational calculator, not legal or
              tax advice. Eligibility depends
              on continuous service, establishment coverage, your contract and the applicable
              Centre/state rules — confirm with your employer, HR or a professional.
            </p>
          </>
        }
        faqs={faqs}
      >
        <GratuityCalculator />
      </ToolPage>
    </>
  );
}
