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
  title: "Merge PDF: Reorder, Remove & Rotate Pages, Free",
  description:
    "Merge PDFs into one document in your browser: add more files any time, reorder, remove or rotate pages. Free, no watermark, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I merge PDF files into one?",
    answer:
      "Add the PDFs — together in the picker or one at a time; adding more never replaces the list. Drag files (or use the ↑ ↓ buttons) into order, tap page chips to remove blank or wrong pages, rotate sideways pages, then press Merge PDFs.",
  },
  {
    question: "How do I control the order of the merged PDF?",
    answer:
      "Drag a file to its new position, or use its ↑ ↓ buttons (keyboard-friendly). The numbered list always shows the merge order, with each file's page count and size, plus a total pages/size readout before you merge.",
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
  "Add the PDF files — together or one at a time; you can add more later.",
  "Drag or use ↑ ↓ to order them; tap page chips to remove pages, ↻ to rotate.",
  "Check the total pages and size readout.",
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
              Only have photos of documents?{" "}
              <Link href="/tools/image-to-pdf" className="text-blue-600 underline dark:text-blue-400">
                Image to PDF
              </Link>{" "}
              builds the PDF first. Merged file over a form limit?{" "}
              <Link href="/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">
                Compress PDF to KB
              </Link>{" "}
              shrinks it. Going the other way — pulling pages out of a PDF — use the{" "}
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
