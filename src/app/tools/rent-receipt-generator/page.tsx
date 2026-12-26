import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { RentReceiptGenerator } from "@/components/tools/RentReceiptGenerator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("rent-receipt-generator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Rent Receipt Generator for HRA: Free, 12 Months",
  description:
    "Free rent receipt generator for HRA: 1–12 receipts, amount in words, landlord PAN warning, revenue-stamp box, A4 print/PDF. No sign-up, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I generate rent receipts for HRA?",
    answer:
      "Enter your name, the landlord's name and PAN, the rented property address, monthly rent and payment mode, then pick the first month and how many receipts you need (1–12, default April–March). Each receipt is numbered, dated month-end, and shows the amount in figures and words (English and Hindi). Print or save as PDF — 2–3 receipts fit on an A4 page with dashed cut lines — and get the landlord to sign each one. Everything runs in your browser; nothing is uploaded and there is no shareable link, because names, PAN and addresses should never sit in a URL.",
  },
  {
    question: "When is the landlord's PAN required for HRA?",
    answer:
      "When the total rent you pay in the year exceeds ₹1,00,000 (about ₹8,334 a month), you must report the landlord's PAN to your employer (CBDT Circular No. 8/2013). If the landlord genuinely has no PAN, furnish a declaration from the landlord stating that, with their name and address. At ₹1,00,000 or less for the year, the PAN is not required, though the landlord's name and address still are. The generator warns you live when your receipts cross ₹1,00,000 without a PAN.",
  },
  {
    question: "Do rent receipts need a revenue stamp?",
    answer:
      "A receipt for money exceeding ₹5,000 carries ₹1 stamp duty under the Indian Stamp Act, 1899 (Schedule I, Article 53), normally paid with a ₹1 adhesive revenue stamp that the landlord signs across so it cannot be reused. In practice employers insist on the stamp mainly for cash receipts above ₹5,000; for bank transfer/UPI, the bank record is itself proof, but some employers still ask for stamped receipts. The generator shows the stamp box on every receipt above ₹5,000 so you can affix the stamp if your employer asks.",
  },
  {
    question: "My rent is above ₹50,000 a month. Anything extra?",
    answer:
      "Yes — tenant TDS. An individual/HUF tenant paying rent exceeding ₹50,000 for a month or part of a month must deduct tax at source at 2% (rate reduced from 5% from 1 October 2024) and deposit/report it through the challan-cum-statement route, without needing a TAN. The generator warns you when monthly rent crosses ₹50,000. This is general information, not tax advice — confirm the current provision or ask a CA before paying the full rent.",
  },
  {
    question: "Does HRA exemption work in the new tax regime?",
    answer:
      "No. HRA exemption is available only in the old regime; in the new regime rent receipts do not reduce your tax. Before collecting receipts, check the exempt amount with the HRA calculator (least of actual HRA, rent minus 10% of basic+DA, and the 50%/40% city cap) and compare regimes with the income-tax calculator.",
  },
  {
    question: "Can I generate receipts for rent I paid to my parents?",
    answer:
      "Only if you actually live in their house and actually pay the rent, ideally by bank transfer so there is a trail, and your parents report the rent as income. Receipts for rent not actually paid — to parents or anyone else — are fraud, and signing for the landlord is forgery. This generator is for documenting real payments; a receipt is only valid once the landlord signs it.",
  },
  {
    question: "Are my details saved or shared?",
    answer:
      "Nothing is uploaded. A draft you save stays in this browser's localStorage on this device — anyone using this browser can open it, so clear it on a shared computer. There is deliberately no shareable link. Send the printed or PDF receipts to your employer instead.",
  },
];

const howToSteps: string[] = [
  "Enter tenant and landlord names, landlord PAN (needed above ₹1,00,000 yearly rent), property address, monthly rent and payment mode.",
  "Pick the first month and 1–12 receipts (default April–March); add a rent-change month if rent increased mid-year.",
  "Check the live warnings — landlord PAN, tenant TDS above ₹50,000/month, revenue stamp above ₹5,000.",
  "Print / Save as PDF, cut on the dashed lines, affix ₹1 revenue stamps where needed, and get the landlord to sign each receipt.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function RentReceiptGeneratorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Rent Receipt Generator for HRA"
        description="Create 1–12 monthly rent receipts for your HRA claim — amount in words (English + Hindi), landlord PAN warning, revenue-stamp box, A4 print/PDF. Free, no sign-up, nothing uploaded."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>A worked example: ₹15,000 a month, April to March</h2>
            <p>
              Twelve receipts of ₹15,000 total <strong>₹1,80,000</strong> for the year — above
              ₹1,00,000, so your employer will ask for the landlord&apos;s PAN (CBDT Circular
              No. 8/2013), or a declaration from the landlord if they have no PAN. Each receipt
              is above ₹5,000, so each carries the ₹1 revenue-stamp box; for cash rent, affix the
              stamp and have the landlord sign across it. At ₹15,000 a month there is no tenant
              TDS — that starts only above ₹50,000 a month, at 2%. First check how much HRA is
              actually exempt with the{" "}
              <a href="/tools/hra-calculator" className={link}>HRA calculator</a>, and whether the
              old regime even wins for you with the{" "}
              <a href="/tools/income-tax-calculator" className={link}>income-tax calculator</a> —
              in the new regime, receipts do not reduce tax at all. The{" "}
              <a href="/guides/hra-exemption-and-rent-declaration#investment-proof-checklist" className={link}>
                January investment-proof checklist
              </a>{" "}
              in the HRA exemption and rent declaration guide explains what employers ask for
              in January–February proof submission.
            </p>
            <h2 className={h2}>Honestly: what this tool can and cannot do</h2>
            <p>
              This generator formats receipts for rent you actually paid. A receipt is only valid
              once your landlord signs it; generating receipts for rent not paid, or signing for
              the landlord, is fraud. It does not file anything, does not verify the PAN exists
              (format check only), and employer requirements vary — some accept bank statements
              with a rent agreement, others want stamped receipts for every month. This is a
              document aid, not tax advice. Your names, PAN and addresses never leave this
              device: drafts save only in this browser, and there is no shareable link. Comparing
              CTC offers before renting? The{" "}
              <a href="/tools/salary-calculator" className={link}>salary calculator</a> turns CTC
              into monthly in-hand pay.
            </p>
          </>
        }
        faqs={faqs}
      >
        <RentReceiptGenerator />
      </ToolPage>
    </>
  );
}
