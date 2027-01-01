import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

/**
 * PPF vs SSY guide. Rates verified 1 Jan 2027 against the DEA office
 * memorandum F.No.1/4/2019-NS dated 31 Dec 2026 (Jan–Mar 2027: PPF 7.1%,
 * SSY 8.2%, unchanged from Oct–Dec 2026). Scheme rules match the PPF/SSY
 * calculator pages (PPF Scheme 2019 / SSY Scheme 2019 via India Post).
 * Next rate announcement expected around 31 Mar 2027 — update then.
 */

const guide = getGuideBySlug("ppf-vs-sukanya-samriddhi")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Short answer", href: "#short-answer" },
  { text: "Side by side", href: "#side-by-side" },
  { text: "The January 80C question", href: "#january-80c" },
  { text: "Deposit before the 5th", href: "#fifth-rule" },
  { text: "Holding both", href: "#both" },
  { text: "Sources", href: "#sources" },
];

const faqs: FaqItem[] = [
  {
    question: "PPF or Sukanya Samriddhi — which gives higher returns?",
    answer:
      "Sukanya Samriddhi, on the notified rate: 8.2% a year for Jan–Mar 2027 against PPF's 7.1% (Ministry of Finance, Department of Economic Affairs memorandum F.No.1/4/2019-NS dated 31 December 2026, rates unchanged from Oct–Dec 2026). Both rates are reviewed every quarter and can change; the SSY premium over PPF has held for years but is not guaranteed forever.",
  },
  {
    question: "Can I open both PPF and Sukanya Samriddhi?",
    answer:
      "Yes, if you are eligible for both — SSY only for a girl child below 10 (maximum two accounts per family, with exceptions for twins/triplets), PPF for any resident individual. Many families hold SSY for a daughter and PPF for themselves. Each has its own ₹1.5 lakh yearly deposit cap, but the 80C deduction across both is still capped at ₹1.5 lakh in total in the old regime.",
  },
  {
    question: "Is the interest on PPF and SSY really tax-free?",
    answer:
      "Yes — both follow the EEE pattern: deposits qualify under Section 80C in the old tax regime (within the overall ₹1.5 lakh limit), and interest and maturity are tax-free. The new regime offers no 80C deduction, so compare regimes with your own numbers before investing only for the deduction.",
  },
  {
    question: "What happens if I miss a year of deposits?",
    answer:
      "PPF needs at least ₹500 a year and SSY at least ₹250 a year to stay active. A missed year makes the account discontinued/defaulted; it can be revived by paying the minimum for each missed year plus a penalty (₹50 a year for PPF; SSY revival follows its scheme rules at the post office/bank). Do not let an SSY account lapse — the penalty and paperwork are avoidable with a small yearly deposit.",
  },
  {
    question: "When should I deposit during the month?",
    answer:
      "On or before the 5th. Interest for a month is calculated on the lowest balance between the close of the 5th day and the end of the month, so a deposit on the 6th earns nothing for that month. A monthly deposit set for the 1st–5th is the simplest way to never lose a month.",
  },
];

export default function PpfVsSsyGuidePage() {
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
          If you have a daughter below 10 and the money is genuinely for her long term,{" "}
          <strong>Sukanya Samriddhi (SSY) pays more</strong> — 8.2% a year against PPF&apos;s
          7.1% for Jan–Mar 2027 — with the same tax-free (EEE) treatment.{" "}
          <strong>PPF is the flexible one</strong>: anyone can open it, it matures in 15 years
          and can be extended in 5-year blocks, and partial withdrawals start earlier. The
          choice is usually decided by eligibility and lock-in, not by the 1.1 percentage point
          gap. Run your own deposit pattern in the{" "}
          <Link href="/tools/ppf-calculator">PPF calculator</Link> and{" "}
          <Link href="/tools/sukanya-samriddhi-calculator">Sukanya Samriddhi calculator</Link>{" "}
          before deciding amounts.
        </p>

        <h2 id="side-by-side">Side by side</h2>
        <ul>
          <li>
            <strong>Who can open:</strong> PPF — any resident individual, one account per person.
            SSY — a parent/guardian for a girl child below 10; at most two accounts per family
            (twins/triplets excepted).
          </li>
          <li>
            <strong>Rate (Jan–Mar 2027):</strong> PPF 7.1%, SSY 8.2%, both notified quarterly by
            the Ministry of Finance and applied to the whole balance — a rate change touches
            money already deposited.
          </li>
          <li>
            <strong>Deposits:</strong> PPF ₹500–₹1,50,000 a financial year; SSY ₹250–₹1,50,000 a
            financial year. Deposits above ₹1.5 lakh in a year earn no interest on the excess.
          </li>
          <li>
            <strong>Term:</strong> PPF 15 years from the end of the opening financial year,
            extendable in 5-year blocks with or without deposits. SSY deposits run 15 years from
            opening; the account matures 21 years after opening (earlier closure on marriage
            after 18, per scheme rules).
          </li>
          <li>
            <strong>Access:</strong> PPF allows a loan from year 3 and partial withdrawals from
            year 7 (scheme conditions apply). SSY allows partial withdrawal for the girl&apos;s
            education/marriage after she turns 18 or passes class 10, whichever is earlier, up
            to scheme limits. Neither is an emergency fund.
          </li>
          <li>
            <strong>Tax:</strong> both EEE — 80C deduction in the old regime within the overall
            ₹1.5 lakh ceiling, interest and maturity tax-free. No 80C in the new regime.
          </li>
        </ul>

        <h2 id="january-80c">The January 80C question</h2>
        <p>
          Every January–March, salaried taxpayers rush to fill the ₹1.5 lakh 80C limit before
          the financial year ends. Two cautions. First,{" "}
          <strong>one combined ceiling</strong>: PPF + SSY + EPF + ELSS + insurance premiums all
          share the same ₹1.5 lakh deduction, so depositing ₹1.5 lakh in each account does not
          double the deduction — check what your EPF already covers. Second,{" "}
          <strong>the deduction only exists in the old regime</strong>. If the new regime is
          cheaper for you even without 80C, deposit because the account suits your goals, not
          for a deduction you will not claim. The{" "}
          <Link href="/guides/old-vs-new-tax-regime">old vs new regime guide</Link> and{" "}
          <Link href="/tools/income-tax-calculator">income tax calculator</Link> settle that
          with your numbers.
        </p>
        <p>
          Timing within the year matters less than starting: a lump sum deposited in April earns
          a full year of interest; the same amount in March earns almost none for that year,
          though it still counts for that year&apos;s 80C. If you invest monthly, keep it on or
          before the 5th (next section).
        </p>

        <h2 id="fifth-rule">Deposit before the 5th — the rule both share</h2>
        <p>
          Interest in both schemes is calculated monthly on the{" "}
          <strong>lowest balance between the close of the 5th day and the end of the month</strong>,
          then credited once a year. Deposit on the 5th and that month counts; deposit on the
          6th and the money sits idle, interest-wise, until the next month. Over 15 years of
          monthly deposits, always paying on the 10th instead of the 5th quietly costs roughly
          one month of interest on every deposit. Both calculators on this site model the
          by-the-5th vs after-the-5th choice so you can see the difference.
        </p>

        <h2 id="both">Holding both is normal</h2>
        <p>
          These accounts are not rivals for most families: SSY ring-fences a daughter&apos;s
          education/marriage fund at the higher rate, while PPF is the parents&apos; own
          long-term, tax-free debt holding that can be extended into retirement. The real
          comparison is against your other 80C options and against market-linked investing for
          goals 10+ years away — see the <Link href="/tools/sip-calculator">SIP calculator</Link>{" "}
          for the growth side, remembering returns there are not guaranteed while PPF/SSY rates
          are government-notified.
        </p>

        <h2 id="sources">Sources and checking</h2>
        <p>
          Rates: Ministry of Finance, Department of Economic Affairs office memorandum
          F.No.1/4/2019-NS dated 31 December 2026 (Jan–Mar 2027 quarter, rates unchanged
          from Oct–Dec 2026), checked 1 January 2027. Scheme rules: Public Provident Fund
          Scheme 2019 and Sukanya Samriddhi Account Scheme 2019, as published by India Post.
          Rates are reviewed every quarter — the Apr–Jun 2027 announcement is expected around
          31 March 2027, and this guide will be updated when it lands. This guide is educational, not financial advice.
        </p>
        <p lang="hi">
          यह गाइड{" "}
          <Link href="/hi/guides/ppf-vs-sukanya-samriddhi" hrefLang="hi">
            हिंदी में
          </Link>{" "}
          भी उपलब्ध है।
        </p>
      </ContentPage>
    </>
  );
}
