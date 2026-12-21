import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { ProtectPdf } from "@/components/tools/PdfEditTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("protect-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Protect PDF with Password Free — No Upload",
  description:
    "Add an AES-256 password to a PDF, or remove a password you know, entirely in your browser. No upload, no watermark, free.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I password-protect a PDF?",
    answer:
      "Choose the PDF, keep \"Add a password\" selected, type a password (at least 4 characters — a memorable phrase is stronger), type it again, choose whether printing and copying are allowed, then protect and download. Anyone opening the PDF will need the password.",
  },
  {
    question: "How strong is the encryption?",
    answer:
      "AES-256 (PDF revision 6), the current standard, applied entirely in your browser. The password and the file never leave your device. Strength still depends on the password: a short code can be guessed by brute force, a long phrase cannot practically be. If you forget the password, the PDF cannot be opened — nobody, including us, can recover it.",
  },
  {
    question: "Can I remove a PDF password?",
    answer:
      "Yes, if you know it: choose \"Remove a password I know\", enter the current password, and download an unlocked copy. This tool cannot crack or bypass an unknown password, and bank-statement PDFs with your date of birth as the password are exactly the kind this is for — unlock your own copy, then merge or convert it here.",
  },
  {
    question: "What are the owner password and print/copy permissions?",
    answer:
      "The owner password controls permissions in readers that honour them; leave it blank to use the same password. Print/copy permissions are requests to the reader software, not a guarantee — some tools ignore them. The open password is the real protection.",
  },
  {
    question: "Will a password-protected PDF work for form uploads?",
    answer:
      "Usually not: most form portals reject encrypted PDFs because their system cannot open them. Protect PDFs you email or store; upload an unlocked copy to portals. The reverse also applies — unlock a bank statement before merging it into an application PDF.",
  },
  {
    question: "Are my documents or password uploaded? Any limits?",
    answer:
      "No. Encryption and unlocking happen in your browser; the password is never sent anywhere or stored. Limits are 100 MB and 500 pages. A digitally signed PDF should not be re-saved — the signature won't stay valid in the new file.",
  },
];

const howToSteps: string[] = [
  "Choose or drag in your PDF.",
  "Pick \"Add a password\" or \"Remove a password I know\".",
  "Type the password (twice, when adding), and set print/copy permissions if adding.",
  "Protect or unlock, then download the new PDF and test it opens as expected.",
];

export default function ProtectPdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Protect PDF with Password"
        description="Add an AES-256 password to a PDF — or remove one you know — without uploading the file or the password anywhere."
        howToSteps={howToSteps}
        explainer={
          <>
            <p>
              Emailing a salary slip, bank statement or ID scan as a plain PDF means anyone who
              gets the file can open it. This tool adds a real open password with AES-256
              encryption, entirely in your browser — unlike upload-based sites, neither the
              document nor the password ever leaves your device. Share the password through a
              different channel than the file itself, and remember it: a forgotten PDF password
              cannot be recovered.
            </p>
            <p>
              It also works the other way: bank statements and similar PDFs often arrive locked
              with a date-of-birth password, and portals reject them. If you know the password,
              remove it here, then{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">merge</Link>,{" "}
              <Link href="/tools/crop-pdf" className="text-blue-600 underline dark:text-blue-400">crop</Link> or{" "}
              <Link href="/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">compress</Link>{" "}
              the unlocked copy for your form. A watermark is not protection — for that, see{" "}
              <Link href="/tools/watermark-pdf" className="text-blue-600 underline dark:text-blue-400">Watermark PDF</Link>{" "}
              and its honest limits. Everything else is on the{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF tools</Link> page.
            </p>
          </>
        }
        faqs={faqs}
      >
        <ProtectPdf />
      </ToolPage>
    </>
  );
}
