import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

/**
 * HRA declaration guide. Rules match the HRA calculator page, verified
 * against incometaxindia.gov.in (eight 50% cities from Tax Year 2026-27,
 * Income-tax Rules 2026 Rule 279; Form 124 replacing 12BB). Declaration
 * timings are employer practice, stated as such — not a statutory date.
 */

const guide = getGuideBySlug("hra-exemption-and-rent-declaration")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Short answer", href: "#short-answer" },
  { text: "The least-of-three rule", href: "#least-of-three" },
  { text: "The eight 50% cities from April 2026", href: "#cities" },
  { text: "What to submit to your employer", href: "#documents" },
  { text: "January 2027 investment-proof checklist", href: "#investment-proof-checklist" },
  { text: "Declaration season checklist", href: "#checklist" },
  { text: "Sources", href: "#sources" },
];

const faqs: FaqItem[] = [
  {
    question: "When do I submit rent receipts and HRA declaration?",
    answer:
      "Whenever your employer asks — typically a declaration early in the financial year and proof (rent agreement, receipts) in the January–March proof-submission window. Exact dates are your employer's payroll policy, not a statutory deadline; missing the proof window usually means higher TDS for the rest of the year, recoverable only when you file your return.",
  },
  {
    question: "Is HRA exemption available in the new tax regime?",
    answer:
      "No. HRA exemption is an old-regime benefit only; in the default new regime the full HRA is taxable but slab rates are lower. Compare total tax both ways — with your actual rent and deductions — in the income tax or salary calculator before choosing a regime for HRA alone.",
  },
  {
    question: "Do I need my landlord's PAN for HRA?",
    answer:
      "If annual rent exceeds ₹1,00,000, yes: you must report the landlord's name, address and PAN to your employer. Keep the rent agreement and payment proof (bank transfer is easiest to evidence) for your own records either way.",
  },
  {
    question: "Which cities get the 50% HRA limit?",
    answer:
      "From Tax Year 2026-27 (salary from 1 April 2026), eight cities: Delhi, Mumbai, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad and Bengaluru (Income-tax Rules, 2026, Rule 279). Up to FY 2025-26 only the first four qualified. Everywhere else the cap is 40% of basic + DA.",
  },
  {
    question: "I pay rent to my parents. Can I claim HRA?",
    answer:
      "Yes, if the arrangement is genuine: a rent agreement, actual payment through banking channels, rent receipts, and your parents declaring the rent as income. Claiming HRA on rent that is not really paid, or for a house you own, is not permitted and is a common notice trigger.",
  },
  {
    question: "What documents do I submit for HRA in January?",
    answer:
      "The rent agreement covering the period claimed, rent receipts for the months claimed, and — if annual rent exceeds ₹1,00,000 — your landlord's name, address and PAN. January is also when employers usually collect proofs for your other old-regime claims (investments commonly called 80C, health insurance premium commonly called 80D, NPS, home-loan interest, LTC travel), so submit the full set together; the checklist on this page lists the usual proof for each.",
  },
  {
    question: "What is the last date to submit investment proofs to my employer?",
    answer:
      "There is no single statutory date — your employer sets the cut-off as payroll policy, commonly in January to early February so TDS can be corrected over the January–March payrolls. If you miss it, the shortfall is typically recovered as extra TDS in the remaining months, and eligible claims can still be made in your return, with a refund if excess tax was deducted.",
  },
  {
    question: "What replaced Form 12BB?",
    answer:
      "Form 124 replaces Form 12BB from Tax Year 2026-27 for declaring rent and other deductions to your employer. Employer portals may still label fields with the old names (12BB, 80C, 80D), so match by what the field asks for, not only by its label.",
  },
  {
    question: "What if I changed houses or rent mid-year?",
    answer:
      "The exemption is calculated for each period separately — months rented, rent paid and city for that stretch — and added up. Run the HRA calculator once per stretch if basic, HRA or rent changed, and keep both agreements/receipts for the declaration.",
  },
];

export default function HraDeclarationGuidePage() {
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
          HRA is not fully tax-free just because your payslip calls it HRA. The exempt part is
          the <strong>least of three limits</strong> (below), it exists{" "}
          <strong>only in the old tax regime</strong>, and your employer will only apply it to
          your TDS if you declare the rent and submit proof — typically agreement plus receipts
          in the January–March proof window. Work out your number first in the{" "}
          <Link href="/tools/hra-calculator">HRA calculator</Link>, then check whether the old
          regime actually wins for you in the{" "}
          <Link href="/tools/salary-calculator">salary calculator</Link>. When you need the
          monthly receipts themselves, the{" "}
          <Link href="/tools/rent-receipt-generator">rent receipt generator</Link> makes 1–12
          numbered receipts with landlord-PAN, revenue-stamp and tenant-TDS warnings.
        </p>

        <h2 id="least-of-three">The least-of-three rule</h2>
        <p>For the period you rented and occupied the house, the exemption is the least of:</p>
        <ol>
          <li>the actual HRA received;</li>
          <li>
            rent paid minus 10% of salary (basic + DA forming part of retirement benefits, plus
            turnover-based commission); and
          </li>
          <li>50% of that salary in a listed city, otherwise 40%.</li>
        </ol>
        <p>
          Example: basic + DA ₹50,000 a month, HRA ₹25,000, rent ₹25,000 in Bengaluru. The three
          annual limits are ₹3,00,000, ₹2,40,000 and ₹3,00,000 — so ₹2,40,000 is exempt and
          ₹60,000 of HRA stays taxable. Note the second limit: if your rent is 10% of basic + DA
          or less, the exemption is nil however large the HRA. And if you live in your own house
          or pay no rent, there is no exemption at all.
        </p>

        <h2 id="cities">The eight 50% cities from April 2026</h2>
        <p>
          Up to FY 2025-26, only Delhi, Mumbai, Kolkata and Chennai got the 50% cap. From Tax
          Year 2026-27 — salary from 1 April 2026 — the Income-tax Rules, 2026 (Rule 279) add{" "}
          <strong>Hyderabad, Pune, Ahmedabad and Bengaluru</strong>, as listed on the Income Tax
          Department&apos;s official site. It is the city of the rented house that counts, not
          your employer&apos;s city. At ₹30,000 rent on ₹50,000 basic + DA, a Bengaluru
          renter&apos;s exemption rises from ₹2,40,000 (40% cap) to ₹3,00,000 — but only if the
          city cap was the binding limit; if rent-minus-10% or actual HRA is already smallest,
          nothing changes.
        </p>

        <h2 id="documents">What to submit to your employer</h2>
        <ul>
          <li>
            <strong>Declaration</strong> of rent and other deductions (Form 124 from Tax Year
            2026-27, replacing Form 12BB), in whatever portal/format your employer uses.
          </li>
          <li>
            <strong>Rent agreement</strong> covering the period claimed, and{" "}
            <strong>rent receipts</strong> for the months claimed. Pay by bank transfer where
            possible — it is the easiest payment proof to evidence later.
          </li>
          <li>
            <strong>Landlord details</strong> — name, address and PAN — if annual rent exceeds
            ₹1,00,000. This is mandatory, not employer discretion.
          </li>
          <li>
            <strong>Regime choice</strong>: tell payroll which regime to apply for TDS. The
            final choice is made when you file, but a mismatch means excess TDS now and a refund
            later.
          </li>
        </ul>
        <p>
          Missed the employer&apos;s proof window? You can still claim the exemption when filing
          your return, with the same documents kept ready — you just wait for the refund instead
          of getting it month by month.
        </p>


        <h2 id="investment-proof-checklist">
          Investment proof submission in January 2027: the full checklist
        </h2>
        <p>
          January is when most employers switch from declarations to proof: what you declared
          early in the year now has to be evidenced before payroll can keep applying it to your
          TDS. The declaration itself is Form 124 from Tax Year 2026-27, replacing Form 12BB —
          but employer portals may still label fields with the old names (12BB, 80C, 80D), so
          match each field by what it asks for. Submit proof only for claims you are actually
          making, and keep copies of everything for your return. The usual proof by claim:
        </p>
        <ul>
          <li>
            <strong>HRA:</strong> rent agreement covering the period claimed, rent receipts for
            the months claimed (the{" "}
            <Link href="/tools/rent-receipt-generator">rent receipt generator</Link> makes
            them), and your landlord&apos;s name and address — plus the landlord&apos;s PAN if
            annual rent exceeds ₹1,00,000.
          </li>
          <li>
            <strong>Tax-saving investments (commonly called 80C):</strong> the statement or
            receipt showing what you paid in this year — for example a PPF passbook/statement
            (see the <Link href="/tools/ppf-calculator">PPF calculator</Link>) or a Sukanya
            Samriddhi account statement (see the{" "}
            <Link href="/tools/sukanya-samriddhi-calculator">
              Sukanya Samriddhi calculator
            </Link>
            ). PF already deducted through payroll is usually already with your employer —
            check the portal before uploading a duplicate.
          </li>
          <li>
            <strong>Health insurance premium (commonly called 80D):</strong> the premium
            receipt or policy document showing who paid, who is insured, the amount and the
            period covered.
          </li>
          <li>
            <strong>NPS:</strong> the contribution statement or receipt for your own
            contributions this year (the <Link href="/tools/nps-calculator">NPS calculator</Link>{" "}
            helps you sanity-check the amounts).
          </li>
          <li>
            <strong>Home loan:</strong> the lender&apos;s interest certificate for the year,
            showing the principal and interest break-up.
          </li>
          <li>
            <strong>LTC/LTA travel:</strong> the travel proof your employer asks for —
            typically tickets and boarding passes for the journey claimed, with leave records
            if your portal asks for them.
          </li>
        </ul>

        <h3>New tax regime? You probably submit almost nothing</h3>
        <p>
          The checklist above is mostly an old-regime list. The new regime allows almost no
          other deductions — no 80C, 80D, HRA or home-loan interest on a self-occupied house —
          so if payroll is applying the new regime for you, there is usually little or no proof
          to submit. Still tell payroll your regime choice, and check your employer portal for
          anything it asks for in your case, because portals and exceptions vary. Not sure which
          regime wins? Compare both in the{" "}
          <Link href="/guides/old-vs-new-tax-regime">old vs new tax regime guide</Link> before
          the proof window closes.
        </p>

        <h3>Missed your employer&apos;s cut-off?</h3>
        <p>
          The cut-off is your employer&apos;s payroll policy, not a statutory date. Employers
          commonly ask for proofs in January to early February so that TDS can be corrected over
          the January–March payrolls. If you miss it, payroll typically treats the unproven
          claims as not made and recovers the shortfall as extra TDS in the remaining months.
          That is not the end of the claim: eligible claims can still be made when you file your
          return, with the same documents kept ready, and any excess tax deducted comes back as
          a refund — you just wait for it instead of getting it month by month.
        </p>

        <h2 id="checklist">Declaration season checklist</h2>
        <ol>
          <li>Compute the exemption per rental stretch in the HRA calculator.</li>
          <li>
            Compare old vs new regime with the exemption included (
            <Link href="/guides/old-vs-new-tax-regime">guide</Link> /{" "}
            <Link href="/tools/income-tax-calculator">calculator</Link>).
          </li>
          <li>Collect agreement, receipts and landlord PAN (if rent &gt; ₹1 lakh a year).</li>
          <li>Submit declaration + proof before your employer&apos;s payroll cut-off.</li>
          <li>Check the next payslip: TDS should reflect the exemption you declared.</li>
        </ol>

        <h2 id="sources">Sources and checking</h2>
        <p>
          HRA rules and the eight-city list: Income Tax Department (incometaxindia.gov.in,
          &quot;Employees – Benefits allowable&quot; for Tax Year 2026-27; Income-tax Rules,
          2026, Rule 279), checked for the HRA calculator and re-stated here on 21 December
          2026. Employer declaration/proof timings are common payroll practice, not statutory
          dates — follow your employer&apos;s notice. Educational only, not tax advice.
        </p>
        <p lang="hi">
          यह गाइड{" "}
          <Link href="/hi/guides/hra-exemption-and-rent-declaration" hrefLang="hi">
            हिंदी में
          </Link>{" "}
          भी उपलब्ध है।
        </p>
      </ContentPage>
    </>
  );
}
