import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { GstCalculator } from "@/components/tools/GstCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("gst-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "GST Calculator: Add or Remove GST (5%, 18%, 40%)",
  description:
    "Free GST calculator for India: add or remove GST, custom rate, CGST/SGST or IGST split, invoice breakdown with amount in words. Private, in-browser.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I add GST to a price?",
    answer:
      "Choose 'Add GST', enter the base (pre-tax) amount and the rate. The tool shows the GST amount and the final price including GST.",
  },
  {
    question: "How do I remove GST from an inclusive price?",
    answer:
      "Choose 'Remove GST' and enter the total price that already includes GST. The tool works backwards to show the base amount and the GST component.",
  },
  {
    question: "What are CGST, SGST and IGST?",
    answer:
      "For a sale within the same state (intra-state), GST splits equally into CGST (central) and SGST (state): 18% GST is 9% CGST + 9% SGST. For a sale to another state (inter-state), the whole tax is charged as IGST: 18% IGST, with no CGST/SGST lines. Switch the supply type above to see the right invoice lines; the total GST is the same either way.",
  },
  {
    question: "Can I use a custom GST rate?",
    answer:
      "Yes — choose 'Custom rate…' and type any rate, for example a cess-inclusive or composition figure you need to check. The current slabs (0%, 5%, 18%, 40% and 3% on gold) and the old 12%/28% rates stay in the list; a custom rate does not mean that rate legally applies to your item.",
  },
  {
    question: "How do I write the amount in words on an invoice?",
    answer:
      "The invoice breakdown shows the total in Indian numbering (lakh/crore), for example ₹1,23,456.78 as 'One Lakh Twenty-Three Thousand Four Hundred Fifty-Six Rupees and Seventy-Eight Paise Only'. Copy the whole breakdown with one tap.",
  },
  {
    question: "Which GST rates does it support?",
    answer:
      "The rates in force since 22 September 2025: 0%, 5%, 18% and 40%, plus the special 3% rate on gold. The old 12% and 28% slabs were abolished that day; they're still in the list, marked as old rates, for checking earlier bills.",
  },
];

const howToSteps: string[] = [
  "Enter the amount.",
  "Pick the GST rate (5%, 18% or 40% for most items since 22 September 2025) or a custom rate.",
  "Choose add or remove GST, and same-state (CGST + SGST) or another state (IGST).",
  "Copy the invoice breakdown, including the amount in words.",
];

export default function GstCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="GST Calculator"
        description="Add or remove GST with CGST/SGST or IGST split, custom rates and an invoice-ready breakdown."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Calculate GST in seconds
            </h2>
            <p>
              GST (Goods and Services Tax) applies to most goods and services in India. This
              calculator works both ways: add GST on top of a base price, or remove GST from a
              price that already includes it. It also splits the tax into CGST and SGST for
              intra-state transactions.
            </p>
            <p>
              Since 22 September 2025 (the &quot;GST 2.0&quot; changes from the 56th GST Council),
              most items are taxed at 5% or 18%, with 40% on tobacco, pan masala, aerated drinks and
              luxury goods. The 12% and 28% slabs no longer apply to new sales.
            </p>
            <p>
              Handy for shopkeepers, freelancers and small businesses preparing invoices, or for
              anyone checking the tax portion of a bill. Not sure which rate applies? Search the{" "}
              <Link href="/guides/gst-rates-list-by-item" className="text-blue-600 underline">
                GST rates list by item
              </Link>{" "}
              first, then calculate here. Making the actual bill? The{" "}
              <Link href="/tools/gst-invoice-generator" className="text-blue-600 underline">
                GST invoice generator
              </Link>{" "}
              builds a printable tax invoice with the CGST/SGST or IGST split worked out.
            </p>
            <p>
              Same state or another state decides the tax lines, not the total: ₹1,000 at 18% is
              ₹180 of GST either way — as ₹90 CGST + ₹90 SGST within your state, or ₹180 IGST to
              another state. Lines are rounded to paise so the invoice always adds up exactly.
              For the background, read{" "}
              <Link href="/guides/gst-rates-in-india-explained" className="text-blue-600 underline">
                GST rates in India explained
              </Link>
              . Slab structure source: 56th GST Council recommendations (PIB, 3 September 2025)
              and CBIC rate notifications effective 22 September 2025, re-checked 21 December
              2026; the item-wise list was checked 20 December 2026. This is a calculation aid,
              not tax advice.
            </p>
            <p lang="hi">
              यह कैलकुलेटर{" "}
              <Link href="/hi/tools/gst-calculator" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
          </>
        }
        faqs={faqs}
      >
        <GstCalculator />
      </ToolPage>
    </>
  );
}
