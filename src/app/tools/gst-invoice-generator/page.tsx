import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { GstInvoiceGenerator } from "@/components/tools/GstInvoiceGenerator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("gst-invoice-generator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "GST Invoice Generator: Free Tax Invoice Maker",
  description:
    "Free GST invoice generator: CGST/SGST or IGST auto-split, GSTIN check, HSN, amount in words, UPI QR, print/PDF. No sign-up, nothing uploaded.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I make a GST invoice online for free?",
    answer:
      "Fill in your business name, address and GSTIN, the buyer's details, and each item with HSN/SAC, quantity, rate and GST slab. The generator works out CGST + SGST (same state) or IGST (different state) from the seller state and place of supply, adds the amount in words, and gives a printable A4 invoice — use Print / Save as PDF. Everything runs in your browser; no sign-up and nothing is uploaded.",
  },
  {
    question: "CGST + SGST or IGST — which one applies to my invoice?",
    answer:
      "Compare the seller's state with the place of supply. If they are the same state it is an intra-state supply: GST splits half as CGST and half as SGST (UTGST in a Union Territory without a legislature, such as Chandigarh or Ladakh). If the place of supply is a different state it is inter-state: the whole GST is IGST. The generator applies this from the states you pick, but the legal place of supply depends on the supply itself (IGST Act) — for services, exports and bill-to/ship-to orders, confirm it before issuing.",
  },
  {
    question: "What must a GST tax invoice contain (Rule 46)?",
    answer:
      "Rule 46 of the CGST Rules lists the particulars: supplier name, address and GSTIN; a consecutive serial number of at most 16 characters (letters, numbers, hyphen, slash) unique for the financial year; date; recipient name, address and GSTIN if registered (for unregistered buyers, name/address/state details are mandatory at ₹50,000 or more); HSN/SAC code; description; quantity and unit for goods; total and taxable value after discount; rate and amount of each tax (CGST, SGST/UTGST, IGST, cess); place of supply with state name for inter-state supplies; delivery address where different; whether tax is payable on reverse charge; and the supplier's signature. For the Tax Invoice document type, the checklist above the preview flags anything missing.",
  },
  {
    question: "Which GST rates can I use after the 2025 rate changes?",
    answer:
      "Since 22 September 2025 (56th GST Council rate rationalisation) the slabs are 0%, 5% and 18%, a higher 40% rate (called the de-merit rate) for a specified list of luxury and harmful (&lsquo;sin&rsquo;) goods, such as pan masala and aerated drinks, and the special 3% rate on gold and precious metals. The old 12% and 28% slabs were abolished, except some tobacco goods, which stay on the old 28% plus compensation cess until a later date the government notifies. The generator offers current slabs first, legacy 12/28% for old bills, and a custom rate. Check the slab for your item in the GST rates list before invoicing.",
  },
  {
    question: "Does this generator create an e-invoice or IRN?",
    answer:
      "No. E-invoicing means reporting the invoice to a government Invoice Registration Portal (IRP), which returns an IRN and signed QR code. It is mandatory for B2B invoices if your aggregate turnover exceeded ₹5 crore in any financial year from 2017-18 (Notification 10/2023-Central Tax, from 1 August 2023). This tool does not file anything and cannot create an IRN; if you already obtained one, you can paste it so it prints on the invoice.",
  },
  {
    question: "I am under the composition scheme. Can I use this?",
    answer:
      "Yes — choose “Bill of Supply (composition)”. Composition dealers must not collect GST from the buyer, so the generator charges no tax and prints the required words “composition taxable person, not eligible to collect tax on supplies”. Do not issue a tax invoice or show GST separately. Composition dealers also cannot make inter-state supplies, so the place of supply must be in your own state.",
  },
  {
    question: "Does the GSTIN check prove a GSTIN is genuine?",
    answer:
      "No. It checks the 15-character format, the state code and the built-in check digit, and reads the state and PAN from the number. That catches typing mistakes, but it cannot prove the registration exists or is active. Verify GSTIN status on gst.gov.in (Search Taxpayer) before relying on it, especially for input tax credit.",
  },
  {
    question: "Are my invoice details saved or shared?",
    answer:
      "Nothing is uploaded. Drafts you save stay in this browser's localStorage on this device — anyone using this browser can open them, and logo/signature images are not saved. There is deliberately no shareable link: business names, GSTINs and amounts should never sit in a URL. Send the printed or PDF invoice instead.",
  },
];

const howToSteps: string[] = [
  "Enter seller and buyer details. Typing a GSTIN checks its format/checksum and fills the state automatically.",
  "Set invoice number (max 16 characters), date, place of supply and reverse-charge status; the CGST+SGST vs IGST split is explained live.",
  "Add items with HSN/SAC, quantity, unit, rate, discount and GST slab (cess only for notified goods); choose tax-inclusive or exclusive rates.",
  "Pick a design, add logo, bank details or a UPI payment QR if you want, check the Rule 46 checklist (Tax Invoice type), then Print / Save as PDF.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function GstInvoiceGeneratorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="GST Invoice Generator"
        description="Create a professional GST tax invoice in your browser — CGST/SGST or IGST split, GSTIN check, amount in words, UPI QR and A4 print/PDF. Free, no sign-up, nothing uploaded."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>A worked example: ₹10,000 of services at 18%</h2>
            <p>
              Suppose a Bengaluru consultant (Karnataka, state code 29) bills ₹10,000 plus 18% GST.
              If the place of supply is also Karnataka, it is an intra-state supply: taxable value
              ₹10,000, CGST ₹900 (9%), SGST ₹900 (9%), total <strong>₹11,800</strong> — “Eleven
              Thousand Eight Hundred Rupees Only”. Bill the same service with place of supply in
              Maharashtra and the tax becomes IGST ₹1,800 (18%); the total is unchanged, only the
              tax head changes. Change the place of supply above and watch the split, tax summary
              and amount in words update. For a single amount, the{" "}
              <a href="/tools/gst-calculator" className={link}>GST calculator</a> adds or removes GST;
              for the slab on a specific item, use the{" "}
              <a href="/guides/gst-rates-list-by-item" className={link}>GST rates list by item</a>.
            </p>
            <h3 className={h3}>Rates after GST 2.0 (22 September 2025)</h3>
            <p>
              The 2025 rate rationalisation moved India to 0%, 5% and 18% slabs, a higher 40% rate
              (the de-merit rate) for a specified list of luxury and harmful (&lsquo;sin&rsquo;) goods,
              such as pan masala and aerated drinks, and kept the special 3% on gold and precious
              metals. The old 12% and 28% slabs were abolished — except some tobacco goods,
              which stay on the old 28% plus compensation cess until a later date the
              government notifies. That is why the
              item rate menu shows current slabs first and 12/28% under “legacy”, with a custom
              rate and a cess field for notified goods. The{" "}
              <a href="/guides/gst-rates-in-india-explained" className={link}>GST rates guide</a>{" "}
              explains the slabs; always confirm your item&apos;s HSN/SAC rate before issuing.
            </p>
            <h3 className={h3}>Rule 46, e-invoicing and composition — honestly</h3>
            <p>
              GST law does not prescribe an invoice design; Rule 46 of the CGST Rules prescribes
              the particulars (supplier/recipient details, serial number up to 16 characters,
              HSN/SAC, taxable value, each tax rate and amount, place of supply for inter-state
              supplies, reverse-charge status, signature). For a Tax Invoice, the checklist above the preview checks
              those fields. This generator is <strong>not</strong> government-approved, does not
              file e-invoices and cannot create an IRN: if your aggregate turnover exceeded ₹5
              crore in any financial year from 2017-18, B2B invoices must be reported to an
              Invoice Registration Portal. Composition dealers should use the Bill of Supply type,
              which charges no GST. This is a document aid, not tax advice — verify GSTIN status,
              rates and place of supply, and ask a CA for anything unusual (exports, SEZ, reverse
              charge categories, credit notes).
            </p>
            <p>
              Privacy is the point: seller/buyer details, amounts, logo and signature never leave
              this device. Drafts save only in this browser, and there is no shareable link,
              because business data does not belong in a URL. Need a payment QR on its own? The{" "}
              <a href="/tools/qr-code-generator" className={link}>QR code generator</a> makes UPI,
              Wi-Fi and contact codes.
            </p>
          </>
        }
        faqs={faqs}
      >
        <GstInvoiceGenerator />
      </ToolPage>
    </>
  );
}
