import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { NumberToWords } from "@/components/tools/NumberToWords";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("number-to-words")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Number to Words: Rupees in Words for Cheques",
  description:
    "Convert any number to words — Indian lakh/crore or international million/billion, with rupees-and-paise cheque wording. Private, in your browser.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I write 1,00,000 in words?",
    answer:
      "One Lakh. In the Indian system 1,00,000 is one lakh; in the international system the same number is One Hundred Thousand. The toggle above shows both.",
  },
  {
    question: "How do I write an amount in words on a cheque?",
    answer:
      "Write the rupees first, then the paise, and end with “Only” so nothing can be added later: ₹1,23,456.78 becomes “Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Paise Seventy-Eight Only”. The rupees-and-paise mode above produces exactly this wording — copy it and check it against the figures before signing.",
  },
  {
    question: "What is the difference between lakh/crore and million/billion?",
    answer:
      "They are two ways of grouping the same digits. Indian grouping takes the last three digits, then pairs (1,00,00,000 = One Crore). International grouping takes threes throughout (10,000,000 = Ten Million). One lakh is 100 thousand, and one crore is 10 million.",
  },
  {
    question: "How are paise written in words?",
    answer:
      "Paise are the two digits after the decimal point: ₹500.50 is “Rupees Five Hundred and Paise Fifty Only”. If your amount has more than two decimal digits, round it to the nearest paisa first — this tool refuses to round money silently, because the words go on cheques and invoices.",
  },
  {
    question: "How do I write a decimal number in words without rupees?",
    answer:
      "Use plain-number mode: digits after the point are read one by one, so 12.50 is “Twelve Point Five Zero”. Trailing zeros are kept, which matters when the exact decimal places matter.",
  },
  {
    question: "What comes after crore in the Indian system?",
    answer:
      "Arab (100 crore), then kharab, neel, padma and shankh — each step is 100 times the previous. This tool words numbers up to 18 digits and says so plainly beyond that, rather than printing wrong words.",
  },
  {
    question: "Will my bank or employer accept this exact wording?",
    answer:
      "The wording here follows the common Indian cheque and invoice convention, but banks, employers and government forms can have their own format — some want “Rupees … Only” without paise for whole amounts, others a specific capitalisation. If a form gives an example, match the example; the number itself is what must agree with the figures.",
  },
  {
    question: "Is my amount uploaded or put in a share link?",
    answer:
      "No. The conversion runs entirely in your browser, nothing is uploaded, and there is deliberately no share link carrying the amount — copying copies only the words you choose to paste.",
  },
];

const howToSteps = [
  "Type or paste the number — commas and ₹ are fine.",
  "Pick rupees-and-paise wording for a cheque or invoice, or plain-number wording.",
  "Choose the Indian (lakh, crore) or international (million, billion) system, then copy the words.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function NumberToWordsPage() {
  return (
    <>
      <ToolJsonLd
        name={tool.name}
        description={tool.description}
        path={path}
        faqs={faqs}
        howToSteps={howToSteps}
      />
      <ToolPage
        slug={tool.slug}
        title="Number to Words Converter"
        description="Any number in words — Indian lakh/crore or international million/billion, with rupees-and-paise wording for cheques and invoices."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>Amount in words, without the mental arithmetic</h2>
            <p>
              Cheques, GST invoices, rent receipts, loan and school forms all ask for the amount
              twice: once in figures and once in words, so the two can be checked against each
              other. This converter writes the words for you in the Indian system (thousand,
              lakh, crore and beyond) or the international system (thousand, million, billion),
              and in rupees-and-paise mode it produces the full cheque wording ending in
              “Only”. Everything runs in your browser — the amount is never uploaded, and there
              is no share link carrying it.
            </p>

            <h3 className={h3}>Worked examples</h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>1,00,000 = One Lakh (international: One Hundred Thousand).</li>
              <li>1,00,00,000 = One Crore (international: Ten Million).</li>
              <li>
                ₹1,23,456.78 on a cheque = “Rupees One Lakh Twenty-Three Thousand Four Hundred
                Fifty-Six and Paise Seventy-Eight Only”.
              </li>
              <li>₹500.50 = “Rupees Five Hundred and Paise Fifty Only”.</li>
              <li>12.50 as a plain number = “Twelve Point Five Zero”.</li>
            </ul>

            <h3 className={h3}>Indian vs international grouping</h3>
            <p>
              The digits never change — only the grouping and the scale names do. Indian
              grouping takes the last three digits, then pairs: 12,34,567. International
              grouping takes threes throughout: 1,234,567. That is why one lakh (1,00,000) is
              “one hundred thousand” internationally, and one crore (1,00,00,000) is “ten
              million”. The tool shows the other system&apos;s wording under the result whenever
              the two differ, so you can check a figure quoted either way. Beyond crore the
              Indian scale continues arab, kharab, neel, padma, shankh; the tool words up to 18
              digits and refuses larger input with a clear message instead of guessing.
            </p>

            <h3 className={h3}>Paise, decimals and honest limits</h3>
            <p>
              In rupees mode the part after the decimal point is paise, so it can have at most
              two digits. An amount like ₹10.005 must be rounded to the nearest paisa by you
              first — the tool will not round money silently, because the words end up on a
              cheque or invoice. In plain mode, decimals are read digit by digit after “Point”
              and trailing zeros are kept. Negative numbers are worded with “Minus”, and zero is
              “Zero” (or “Rupees Zero Only”). Banks, employers and forms sometimes prescribe
              their own exact format; if yours gives an example, match the example.
            </p>

            <p>
              Making the document itself? The{" "}
              <Link href="/tools/gst-invoice-generator" className={link}>
                GST invoice generator
              </Link>{" "}
              prints the amount in words on the invoice for you, the{" "}
              <Link href="/tools/rent-receipt-generator" className={link}>
                rent receipt generator
              </Link>{" "}
              does the same in English and Hindi for HRA receipts, and the{" "}
              <Link href="/tools/emi-calculator" className={link}>
                EMI calculator
              </Link>{" "}
              works out the loan amount you may need to write in words.
            </p>
            <p lang="hi">
              यह टूल{" "}
              <Link href="/hi/tools/number-to-words" hrefLang="hi" className={link}>
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
          </>
        }
        faqs={faqs}
      >
        <NumberToWords />
      </ToolPage>
    </>
  );
}
