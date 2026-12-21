import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

/**
 * NPS 80:20 exit-rules guide. Verified 21 Dec 2026 against PFRDA's press
 * release of 19 Dec 2025 (Exit Regulations amendment, effective 16 Dec 2025):
 * non-government normal exit up to 80% lump sum / at least 20% annuity,
 * corpus bands ₹8L/₹12L, 15-year vesting (All Citizen only; corporate/
 * government at retirement), premature exit 20:80 unchanged.
 * Tax: only 60% exempt on closure — matches NPS calculator page.
 */

const guide = getGuideBySlug("nps-new-exit-rules-80-20")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Short answer", href: "#short-answer" },
  { text: "What changed in December 2025", href: "#what-changed" },
  { text: "Corpus bands: ₹8 lakh and ₹12 lakh", href: "#bands" },
  { text: "The tax gap: 80% allowed, 60% tax-free", href: "#tax-gap" },
  { text: "Who this does not apply to", href: "#not-applicable" },
  { text: "Sources", href: "#sources" },
];

const faqs: FaqItem[] = [
  {
    question: "What are the new NPS withdrawal rules (80:20)?",
    answer:
      "Since PFRDA's December 2025 amendment, non-government NPS subscribers (All Citizen and Corporate) can take up to 80% of the corpus as a lump sum at normal exit, with at least 20% used to buy an annuity — replacing the old 60:40 split. For All Citizen subscribers, normal exit is now after 15 years of subscription or age 60, whichever is earlier; corporate and government subscribers exit at retirement/superannuation.",
  },
  {
    question: "Is the 80% NPS lump sum tax-free?",
    answer:
      "No. Only 60% of the corpus is exempt from income tax on closure or opting out; PFRDA raised the permitted lump sum to 80% but the tax exemption was not raised to match, so the slice between 60% and 80% is taxed at your slab rate as the law reads in December 2026. Annuity pension is taxable as income each year.",
  },
  {
    question: "What if my NPS corpus is small?",
    answer:
      "At normal exit, a corpus up to ₹8 lakh can be withdrawn 100% as a lump sum (or 80:20 if you prefer an annuity). Between ₹8 lakh and ₹12 lakh you can take up to ₹6 lakh as lump sum with the balance as SUR (systematic unit redemption — units redeemed in instalments) over at least 6 years or an annuity — or simply choose 80:20. Above ₹12 lakh, 80:20 is the structure.",
  },
  {
    question: "Do the new rules apply to government employees?",
    answer:
      "Not the 80:20 split: government subscribers remain on the 60% lump sum / 40% annuity structure at normal exit. The December 2025 amendment was aimed at the non-government sector, with some rationalisation for government subscribers — check PFRDA's current regulations for your sector.",
  },
  {
    question: "Can I exit NPS early under the new rules?",
    answer:
      "Premature exit is unchanged in structure: up to 20% lump sum and at least 80% annuity, with 100% lump sum allowed only if the corpus is up to ₹5 lakh. The flexibility in the new rules is at normal exit (for All Citizen, 15 years or age 60), not an early-exit loosening.",
  },
];

export default function NpsExitRulesGuidePage() {
  return (
    <>
      <ArticleJsonLd
        title={guide.title}
        description={guide.description}
        path={path}
        datePublished={guide.datePublished}
        dateModified={guide.lastModified}
        faqs={faqs}
      />
      <ContentPage
        slug={guide.slug}
        title={guide.title}
        description={guide.description}
        relatedToolSlug={guide.relatedToolSlug}
        toc={toc}
        faqs={faqs}
      >
        <h2 id="short-answer">Short answer</h2>
        <p>
          PFRDA&apos;s December 2025 amendment lets{" "}
          <strong>non-government NPS subscribers take up to 80% as a lump sum</strong> at normal
          exit, with <strong>at least 20% buying an annuity</strong> — down from the old
          compulsory 40% annuity (government subscribers stay at 60/40). For All Citizen
          subscribers, normal exit itself moved earlier:{" "}
          <strong>15 years of subscription or age 60, whichever is earlier</strong>;
          corporate and government subscribers exit at retirement/superannuation. The catch
          most headlines skip: <strong>only 60% is tax-free</strong>, so the extra 20% slice is
          taxable. Model your corpus, lump sum, pension and taxable slice in the{" "}
          <Link href="/tools/nps-calculator">NPS calculator</Link>, which uses these rules.
        </p>

        <h2 id="what-changed">What changed in December 2025</h2>
        <p>
          The PFRDA (Exits and Withdrawals under the National Pension System) Amendment
          Regulations, effective 16 December 2025 and announced in PFRDA&apos;s press release of
          19 December 2025, changed the non-government sector (All Citizen Model and Corporate
          Sector) as follows:
        </p>
        <ul>
          <li>
            <strong>Lump sum / annuity:</strong> up to 80% lump sum, at least 20% annuity (was
            60:40).
          </li>
          <li>
            <strong>Vesting (All Citizen only):</strong> normal exit after 15 years of subscription
            or at 60, whichever is earlier (was: till age 60). Corporate and government
            subscribers exit at retirement/superannuation.
          </li>
          <li>
            <strong>Lock-in for premature exit</strong> (All Citizen) removed; premature-exit
            structure itself stays 20% lump sum / 80% annuity.
          </li>
          <li>
            <strong>Deferment</strong> of lump-sum withdrawal/annuity purchase is possible up to
            age 85, giving control over timing in volatile markets.
          </li>
        </ul>

        <h2 id="bands">Corpus bands: ₹8 lakh and ₹12 lakh</h2>
        <p>At normal exit, how much choice you have depends on corpus size:</p>
        <ul>
          <li>
            <strong>Up to ₹8 lakh:</strong> 100% lump sum allowed (or SLW/SUR — systematic lump-sum withdrawal / systematic unit redemption in instalments), or
            80:20 if you want an annuity.
          </li>
          <li>
            <strong>₹8–12 lakh:</strong> up to ₹6 lakh lump sum with the balance as systematic
            unit redemption over at least 6 years or an annuity — or simply 80:20.
          </li>
          <li>
            <strong>Above ₹12 lakh:</strong> up to 80% lump sum, at least 20% annuity. The
            annuity slice is compulsory; you choose the annuity provider and variant.
          </li>
        </ul>
        <p>
          A smaller compulsory annuity is a genuine improvement — annuity rates lock in for life
          and rarely beat inflation — but 20% of a large corpus is still a large, irreversible
          purchase. Compare annuity quotes at exit; the calculator lets you vary the annuity
          rate to see the pension range.
        </p>

        <h2 id="tax-gap">The tax gap: 80% allowed, 60% tax-free</h2>
        <p>
          Exit rules and tax law moved at different speeds. PFRDA permits an 80% lump sum, but
          the income-tax exemption on closure remains <strong>60% of the corpus</strong>. Taking
          the full 80% therefore makes the 60–80% slice taxable at your slab rate in that year —
          on a ₹1 crore corpus, that is ₹20 lakh added to one year&apos;s income. Options worth
          modelling: take 60% now and defer/systematically withdraw the rest, spread withdrawals
          across financial years where the regulations allow, or accept the tax if you need the
          cash. Annuity pension is taxable every year as income. Contribution-side deductions
          (80CCD(1) within the 80C ceiling, plus ₹50,000 under 80CCD(1B), old regime; employer
          contribution under 80CCD(2) in both regimes) are unchanged by the exit amendment. The amount used to buy the annuity in the same year is not taxed at purchase (section 80CCD(5)); the pension is taxed as income each year.
        </p>

        <h2 id="not-applicable">Who this does not apply to</h2>
        <p>
          Government subscribers stay on 60:40 at normal exit. Premature exit for everyone stays
          restrictive (20:80, with 100% lump sum only up to a ₹5 lakh corpus). And none of this
          changes market risk during accumulation — NPS returns are market-linked, unlike the
          government-notified rates in <Link href="/guides/ppf-vs-sukanya-samriddhi">PPF/SSY</Link>.
          If you are leaving a job, the <Link href="/tools/gratuity-calculator">gratuity
          calculator</Link> covers the other lump sum most employees ask about at the same time.
        </p>

        <h2 id="sources">Sources and checking</h2>
        <p>
          PFRDA press release, 19 December 2025, &quot;Key amendments in PFRDA (Exits and
          Withdrawals under the NPS) Regulations&quot; (pfrda.org.in), re-checked 21 December
          2026; tax treatment as stated on the NPS calculator page. Regulations are amended from
          time to time — confirm the current exit options on PFRDA/Protean CRA before acting.
          Educational only, not financial advice.
        </p>
        <p lang="hi">
          यह गाइड{" "}
          <Link href="/hi/guides/nps-new-exit-rules-80-20" hrefLang="hi">
            हिंदी में
          </Link>{" "}
          भी उपलब्ध है।
        </p>
      </ContentPage>
    </>
  );
}
