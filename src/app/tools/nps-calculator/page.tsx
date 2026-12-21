import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { NpsCalculator } from "@/components/tools/NpsCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("nps-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "NPS Calculator: Corpus, Lump Sum & Pension",
  description:
    "Free NPS calculator: corpus at 60, non-government 80% lump sum / 20% annuity (government 60/40), pension estimate and tax. Market-linked, not guaranteed.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How much will ₹10,000 a month in NPS become at 60?",
    answer:
      "Starting at age 30, ₹10,000 a month for 30 years is ₹36,00,000 invested. At an assumed 10% a year return the corpus would be about ₹2,27,93,253. NPS is market-linked, so the return is an assumption, not a guarantee — try 8% above and the corpus falls sharply. With a 10% yearly step-up in contribution at the same assumed return, the estimate is about ₹6,41,97,245 on about ₹1,97,39,283 invested.",
  },
  {
    question: "How much lump sum can I take from NPS at 60?",
    answer:
      "Since PFRDA's amended exit regulations took effect on 16 December 2025, non-government subscribers (All Citizen and Corporate) can take up to 80% of the corpus as lump sum and must put at least 20% into an annuity — earlier it was 60/40. Government subscribers stay at up to 60% lump sum and at least 40% annuity. If the corpus is ₹8 lakh or less you may withdraw 100% — at once, or in instalments through systematic lump-sum withdrawal (SLW); between ₹8 lakh and ₹12 lakh you may instead take up to ₹6 lakh as lump sum with the balance as systematic unit redemption (SUR) over at least 6 years or as annuity.",
  },
  {
    question: "Is the 80% NPS lump sum tax-free?",
    answer:
      "No — only 60% of the corpus is exempt from income tax on closure or opting out. PFRDA raised the permitted lump sum to 80% in December 2025, but the tax exemption was not raised to match, so the slice between 60% and 80% is added to your income and taxed at your slab rate, as the law reads in December 2026. The amount used to buy the annuity is not taxed in the year of purchase: under section 80CCD(5) it is treated as not received that year, and tax applies instead to the pension as you receive it each year. This calculator shows the tax-free and taxable parts separately.",
  },
  {
    question: "What tax benefit do NPS contributions get?",
    answer:
      "In the old tax regime, your own Tier I contribution can claim up to ₹1.5 lakh under section 80CCD(1) within the overall 80C ceiling, plus an extra ₹50,000 under 80CCD(1B) — up to ₹2 lakh in all, subject to 10% of salary (employees) or 20% of gross total income (others). The new regime gives no deduction for your own contribution. Employer contribution under 80CCD(2) is deductible in both regimes: up to 10% of salary (basic + DA) in the old regime and 14% in the new regime for non-government employees. Tier II contributions get no tax benefit (except the central-government Tier II tax-saver scheme under 80C).",
  },
  {
    question: "When can I exit NPS? What about premature exit?",
    answer:
      "All Citizen subscribers reach normal exit after 15 years of subscription or at age 60, whichever is earlier (changed in December 2025); corporate and government subscribers at retirement/superannuation. You may continue in NPS up to age 85 — continuation is automatic, no advance intimation needed. Premature exit before normal-exit eligibility allows at most 20% lump sum with at least 80% into an annuity, or 100% withdrawal if the corpus is ₹5 lakh or less; the old 5-year lock-in was removed in December 2025. Partial withdrawals for specified purposes are a separate facility.",
  },
  {
    question: "How much pension will my NPS annuity give?",
    answer:
      "It depends on how much you put into the annuity and the annuity rate insurers quote at exit, which varies with the annuity option (for example with or without return of purchase price) and your age. Above, the annuity rate is an editable assumption: at 7.5% a year, a ₹45,58,651 annuity (20% of the ₹2.28 crore example corpus) gives roughly ₹28,492 a month. Pension is taxable as income.",
  },
  {
    question: "Is NPS return guaranteed like PPF?",
    answer:
      "No. NPS invests in market-linked pension funds (equity, corporate bonds, government securities, alternatives) chosen by you or by the auto/lifecycle option, so returns vary and can be negative over short periods. PPF and Sukanya Samriddhi, by contrast, pay a government-notified rate. Compare them with the PPF and SIP calculators on this site, and treat every NPS figure here as an educational estimate, not financial advice.",
  },
  {
    question: "Are my numbers saved?",
    answer: "No. Everything is calculated in your browser and nothing is sent to a server.",
  },
];

const howToSteps: string[] = [
  "Enter your monthly NPS contribution, current age and retirement age (60 by default; you may continue to 85).",
  "Set the expected return — NPS is market-linked, so try a lower figure too — and an optional yearly step-up.",
  "Choose non-government or government, the lump-sum percentage and annuity rate, and see the corpus, lump sum, pension, tax-free part, chart and year table. Copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function NpsCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="NPS Calculator"
        description="National Pension System corpus at 60 with the December 2025 exit rules: non-government subscribers up to 80% lump sum, at least 20% annuity (government 60/40), pension and tax split."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>What is NPS?</h2>
            <p>
              The National Pension System (NPS) is India&apos;s regulated retirement-savings
              system, overseen by PFRDA. Tier I is the retirement account modelled here:
              contributions stay invested in market-linked pension funds until exit, when part
              of the corpus must buy an annuity (a pension from an insurer) and the rest can be
              taken as lump sum. Tier II is a voluntary, withdraw-anytime account with no tax
              benefit on contributions. Because NPS is market-linked, the return above is your
              assumption — unlike the notified rate in the{" "}
              <a href="/tools/ppf-calculator" className={link}>PPF calculator</a> — and nothing
              here is guaranteed.
            </p>
            <h3 className={h3}>Exit rules changed in December 2025</h3>
            <p>
              PFRDA&apos;s amended Exits and Withdrawals Regulations took effect on{" "}
              <strong>16 December 2025</strong>. For non-government subscribers (All Citizen and
              Corporate), normal exit now allows <strong>up to 80% lump sum</strong> with at
              least 20% annuity, replacing the old 60/40 split; government subscribers remain
              at 60/40. A corpus of ₹8 lakh or less can be withdrawn in full, at once or in
              instalments (systematic lump-sum withdrawal, SLW); between ₹8 lakh and ₹12 lakh
              you may take up to ₹6 lakh as lump sum with the balance drawn down in instalments
              over at least 6 years through systematic unit redemption (SUR), or annuitised. All Citizen normal exit opens after
              15 years of subscription or at 60, whichever is earlier, you may continue to age
              85 automatically, and the old 5-year premature-exit lock-in was removed —
              premature exit is still at most 20% lump sum / at least 80% annuity, or 100% if
              the corpus is ₹5 lakh or less. Many older NPS calculators still show 60/40; this
              one uses the current rules and lets you pick the lump-sum share.
            </p>
            <h3 className={h3}>The tax gap: 80% allowed, 60% tax-free</h3>
            <p>
              The income-tax exemption on closure covers only{" "}
              <strong>60% of the corpus</strong> and was not raised when PFRDA moved to 80%, so
              the slice above 60% is taxable at your slab rate as the law reads in December
              2026. The amount used to buy the annuity is not taxed in the year of purchase:
              under section 80CCD(5) it is treated as not received that year, and tax applies
              instead to the pension as you receive it each year. The calculator splits your lump sum into tax-free and taxable parts so you
              can weigh taking 60% versus 80%. On the way in, the old regime allows up to
              ₹1.5 lakh under 80CCD(1) within the 80C ceiling plus ₹50,000 extra under
              80CCD(1B); the new regime allows nothing for your own contribution, while
              employer contribution under 80CCD(2) is deductible in both (10% of salary old
              regime, 14% new, for non-government employees). Compare regimes with your salary
              in the{" "}
              <a href="/tools/income-tax-calculator" className={link}>income tax calculator</a>{" "}
              and the{" "}
              <a href="/tools/salary-calculator" className={link}>salary calculator</a>.
            </p>
            <h3 className={h3}>Example: ₹10,000 a month from age 30</h3>
            <p>
              ₹10,000 a month from 30 to 60 invests ₹36,00,000; at an assumed 10% a year the
              corpus is about ₹2,27,93,253. Taking the maximum 80% lump sum gives about
              ₹1,82,34,603, of which about ₹1,36,75,952 (60% of corpus) is tax-free and about
              ₹45,58,651 is taxable; the remaining 20% annuity of about ₹45,58,651 at an
              assumed 7.5% annuity rate pays roughly ₹28,492 a month, taxable as income. A
              10% yearly step-up lifts the estimated corpus to about ₹6.42 crore — and a lower
              return cuts it just as fast, which is why the return slider matters. For
              market-linked investing without the NPS lock-in compare the{" "}
              <a href="/tools/sip-calculator" className={link}>SIP calculator</a>; for a
              government-notified rate, the{" "}
              <a href="/tools/sukanya-samriddhi-calculator" className={link}>
                Sukanya Samriddhi calculator
              </a>
              .
            </p>
            <p>
              This is an educational calculator, not financial advice. Exit rules above are from
              PFRDA&apos;s press release of 19 December 2025 on the amended Exit Regulations
              (effective 16 December 2025), re-checked 21 December 2026. Verify current exit and
              tax rules on pfrda.org.in and npstrust.org.in before contributing or exiting. For
              the full explanation, read the{" "}
              <a href="/guides/nps-new-exit-rules-80-20" className={link}>
                NPS 80:20 exit-rules guide
              </a>
              .
            </p>
          </>
        }
        faqs={faqs}
      >
        <NpsCalculator />
      </ToolPage>
    </>
  );
}
