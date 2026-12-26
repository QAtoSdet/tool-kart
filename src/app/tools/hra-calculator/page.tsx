import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { HraCalculator } from "@/components/tools/HraCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("hra-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "HRA Calculator: Exemption, Least of Three",
  description:
    "Free HRA exemption calculator: least of actual HRA, rent minus 10% of basic+DA, and 50%/40% city cap — with the Apr 2026 eight-city list.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How is HRA exemption calculated?",
    answer:
      "The exempt part of HRA is the least of three amounts for the period you rented: (1) the actual HRA received, (2) rent paid minus 10% of salary (basic + DA forming part of retirement benefits, plus turnover-based commission), and (3) 50% of that salary if the rented house is in a listed city, otherwise 40%. The rest of the HRA is taxable. Example: basic + DA ₹50,000/month, HRA ₹25,000, rent ₹25,000 in Bengaluru — the three limits are ₹3,00,000, ₹2,40,000 and ₹3,00,000 a year, so the exemption is ₹2,40,000 and ₹60,000 of HRA is taxable.",
  },
  {
    question: "Which cities get the 50% HRA limit?",
    answer:
      "From Tax Year 2026-27 (salary from 1 April 2026), eight cities: Delhi, Mumbai, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad and Bengaluru — Income-tax Rules, 2026, Rule 279, as listed on the Income Tax Department's site (incometaxindia.gov.in). Up to FY 2025-26 only Delhi, Mumbai, Kolkata and Chennai qualified; Bengaluru, Hyderabad, Pune and Ahmedabad were at 40%. Everywhere else the cap is 40% in both periods. Use the period selector above for the year you are filing.",
  },
  {
    question: "How much extra exemption do Bengaluru renters get from April 2026?",
    answer:
      "It depends on which limit binds. With basic + DA ₹50,000/month, HRA ₹25,000 and rent ₹30,000, the FY 2025-26 exemption was ₹2,40,000 (the 40% cap) and from Tax Year 2026-27 it is ₹3,00,000 — ₹60,000 more tax-free, in the old regime. If your rent limb or actual HRA is already the smallest limit, the city change makes no difference.",
  },
  {
    question: "Is HRA exemption available in the new tax regime?",
    answer:
      "No. HRA exemption is an old-regime benefit only; in the default new regime the full HRA is taxable. That is why the exemption alone rarely decides the regime — compare total tax both ways in the income tax calculator or the salary calculator with your rent and deductions included.",
  },
  {
    question: "What if I live in my own house or pay no rent?",
    answer:
      "Then there is no exemption: the full HRA is taxable. The exemption requires that you actually receive HRA, pay rent for residential accommodation you occupy, and do not own that accommodation. If rent is 10% of basic + DA or less, the rent-minus-10% limit is zero and the exemption is nil however large the HRA.",
  },
  {
    question: "What documents does my employer ask for?",
    answer:
      "Typically a rent agreement and rent receipts for the declaration (Form 124 from Tax Year 2026-27, replacing Form 12BB). If annual rent exceeds ₹1,00,000, you must report the landlord's name, address and PAN to your employer. Keep the agreement and payment proof (bank transfer is easiest to evidence) for your records.",
  },
  {
    question: "I rented for only part of the year. How does that work?",
    answer:
      "The exemption runs only for the period you occupied the rented house and paid rent. Enter the number of months above and all three limits scale to that period. If your basic, HRA or rent changed mid-year, run the calculator separately for each stretch and add the exemptions.",
  },
  {
    question: "Are my numbers saved?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server. The shareable link only contains the numbers you typed, and only if you copy it.",
  },
];

const howToSteps: string[] = [
  "Enter monthly basic + DA, HRA received and rent paid from your payslip and rent agreement.",
  "Pick the city of the rented house, the tax period (the 50% city list changed on 1 April 2026) and how many months you rented.",
  "Read the three limits: the least one is your tax-free HRA exemption (old regime only); the rest is taxable. Copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function HraCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="HRA Calculator"
        description="House Rent Allowance exemption by the least-of-three rule, with the eight 50%-cap cities that apply from 1 April 2026."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>The least-of-three rule</h2>
            <p>
              HRA is not fully tax-free just because your payslip calls it HRA. The exempt part is
              the <strong>least</strong> of: the HRA you actually receive; rent paid minus 10% of
              salary (basic + DA that forms part of retirement benefits, plus turnover-based
              commission); and 50% of that salary in a listed city or 40% elsewhere. With basic +
              DA of ₹50,000 a month, HRA of ₹25,000 and rent of ₹25,000 in Bengaluru, the limits
              are ₹3,00,000, ₹2,40,000 and ₹3,00,000 — so ₹2,40,000 is exempt and ₹60,000 is
              taxable salary. The calculator highlights whichever limit binds.
            </p>
            <h3 className={h3}>The city list changed on 1 April 2026 — verified</h3>
            <p>
              Up to FY 2025-26, only Delhi, Mumbai, Kolkata and Chennai got the 50% cap (Income-tax
              Act, 1961, section 10(13A) with Rule 2A). From Tax Year 2026-27, the Income-tax
              Rules, 2026 (Rule 279) add <strong>Hyderabad, Pune, Ahmedabad and Bengaluru</strong>{" "}
              — checked on the Income Tax Department&apos;s official site
              (incometaxindia.gov.in, &quot;Employees – Benefits allowable&quot; for TY 2026-27),
              not just secondary reporting. The period selector above applies the right list for
              the year you are declaring or filing: at ₹30,000 rent on ₹50,000 basic + DA, a
              Bengaluru renter&apos;s exemption rises from ₹2,40,000 to ₹3,00,000.
            </p>
            <h3 className={h3}>Old regime only — compare before you claim</h3>
            <p>
              HRA exemption exists only in the old tax regime; in the new regime the full HRA is
              taxable but slab rates are lower. Put the exemption into the{" "}
              <a href="/tools/income-tax-calculator" className={link}>income tax calculator</a>{" "}
              with your 80C and other deductions, or see both regimes as take-home pay in the{" "}
              <a href="/tools/salary-calculator" className={link}>salary calculator</a>. If annual
              rent exceeds ₹1,00,000, you must furnish the landlord&apos;s name, address and PAN
              to your employer. Need the receipts themselves? The{" "}
              <a href="/tools/rent-receipt-generator" className={link}>rent receipt generator</a>{" "}
              makes 1–12 monthly receipts with the PAN and revenue-stamp warnings built in.
              Submitting proofs this January? The{" "}
              <a href="/guides/hra-exemption-and-rent-declaration#investment-proof-checklist" className={link}>
                investment-proof checklist
              </a>{" "}
              lists the usual document for HRA and every other old-regime claim.
            </p>
            <p>
              This is an educational calculator, not tax advice. It assumes steady monthly basic,
              HRA and rent for the months entered; verify the current rules on
              incometaxindia.gov.in and check with your employer or CA before filing.
            </p>
          </>
        }
        faqs={faqs}
      >
        <HraCalculator />
      </ToolPage>
    </>
  );
}
