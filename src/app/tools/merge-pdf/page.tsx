import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("merge-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Merge PDF — Combine PDF Files Into One (Free, No Upload)",
  description:
    "Merge two or more PDF files into a single document, right in your browser. Free, no watermark, and your files are never uploaded.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I merge PDF files into one?",
    answer:
      "Choose the PDFs together in the file picker — on Windows hold Ctrl while clicking, on a Mac hold Cmd. They are joined in the order listed on the page, and you download one combined PDF.",
  },
  {
    question: "How do I control the order of the merged PDF?",
    answer:
      "Files are merged in the order you select them in the picker. To change the order, clear the list and pick them again in the sequence you want — the numbered list on the page always shows the merge order.",
  },
  {
    question: "Is there a limit on file size or number of PDFs?",
    answer:
      "The only limit is your device's memory, because the merge happens in your browser rather than on a server. Very large scans may be slow, but nothing is uploaded and no watermark is added.",
  },
  {
    question: "What happens to fillable forms and digital signatures?",
    answer:
      "Fillable form fields can't be carried across a merge, so the tool warns you when a file has them — fill the form in and save it first. A PDF that carries a digital signature loses that signature when it's rewritten into a merged file, so keep the signed original where it's needed.",
  },
  {
    question: "Can I merge password-protected PDFs?",
    answer:
      "Not directly. Open each file with its password, use Print to PDF to save an unlocked copy, and merge those.",
  },
  {
    question: "Are my documents uploaded anywhere?",
    answer:
      "No. The merge runs entirely on your device, so bank statements, ID scans and contracts stay private.",
  },
];

const howToSteps: string[] = [
  "Select all the PDF files you want to combine, together in the file picker.",
  "Check the numbered list shows your intended order.",
  "Press Merge PDFs and download the single combined file.",
];

export default function MergePdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Merge PDF"
        description="Combine PDF files into one document — privately, in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Combine PDFs without uploading them
            </h2>
            <p>
              Join invoices, mark sheets, certificates or application pages into one file for an
              email or an upload form. Everything happens on your device: the files are read in
              your browser, stitched together in the order shown, and saved back — nothing is sent
              to a server and no watermark is added.
            </p>
            <p>
              Files that contain fillable form fields can&apos;t keep them through a merge, and a
              merged file no longer carries a digital signature; the tool warns you when it sees
              either. Fill and save such forms first, and keep signed originals where the signature
              matters.
            </p>
            <p>
              Going the other way — pulling pages out of a PDF — use the{" "}
              <Link href="/tools/split-pdf" className="text-blue-600 underline dark:text-blue-400">
                split PDF tool
              </Link>
              . To tidy up a text PDF&apos;s size afterwards, see{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">
                PDF Tools
              </Link>
              .
            </p>
          </>
        }
        faqs={faqs}
      >
        <PdfTools fixedMode="merge" />
      </ToolPage>
    </>
  );
}
