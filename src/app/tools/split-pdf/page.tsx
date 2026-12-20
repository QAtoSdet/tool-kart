import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("split-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Split PDF: Tap Pages, Ranges or Every N, Free",
  description:
    "Extract pages from a PDF by tapping page chips, typing ranges, or splitting every N pages. Free, private, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I extract pages from a PDF?",
    answer:
      "Choose your PDF, then tap the page chips you want (or type 1-3, 5, 8-10, or all — the chips and the box stay in sync). Press Split PDF; each selected page is saved as its own single-page PDF, or tick the box to keep them together in one file.",
  },
  {
    question: "Can I get several pages together in one new PDF?",
    answer:
      "Yes. Tick \"Keep the selected pages together in one PDF\" before pressing Split PDF. The pages you typed, such as 1-3, 5, come out in page order inside a single new file instead of one file per page.",
  },
  {
    question: "How do I split a PDF into individual pages?",
    answer:
      "Type all in the pages box. Every page of the document is then extracted as its own single-page PDF, so you can keep or share exactly the pages you need.",
  },
  {
    question: "What happens to fillable forms and digital signatures?",
    answer:
      "Fillable form fields can't be carried into an extracted page, so the tool warns you when it sees them — fill the form in and save it first. Extracted pages also lose any digital signature on the source PDF, so keep the signed original where it's needed.",
  },
  {
    question: "Can I split a password-protected PDF?",
    answer:
      "Not directly. Open it with its password, use Print to PDF to save an unlocked copy, and split that.",
  },
  {
    question: "Are my documents uploaded anywhere?",
    answer:
      "No. The split runs entirely in your browser, so sensitive pages never leave your device.",
  },
];

const howToSteps: string[] = [
  "Choose the PDF you want pages from — its page count and page chips appear.",
  "Tap pages to select them, type ranges, choose one-file-per-range, or split every N pages.",
  "Optionally tick the box to keep tapped pages together in one PDF.",
  "Press Split PDF and download the result.",
];

export default function SplitPdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Split PDF"
        description="Extract pages from a PDF — each becomes its own file, privately in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Pull out just the pages you need
            </h2>
            <p>
              Upload forms often ask for one specific page — a mark sheet, an address proof, a
              signed declaration. Tap the page chips (each shows the page&apos;s size and shape)
              or type page numbers; split by ranges like 1-3; 4-6 for one file per range, or
              every N pages for fixed-size chunks. The result is saved straight from
              your browser. Nothing is uploaded, so the rest of the document stays private.
            </p>
            <p>
              Pages that contain fillable form fields can&apos;t keep them through an extraction,
              and extracted pages lose any digital signature on the source file; the tool warns you
              when it sees either.
            </p>
            <p>
              Extracted file still over a size limit?{" "}
              <Link href="/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">
                Compress PDF to KB
              </Link>{" "}
              fits it under 100/200/500 KB. Combining files instead? Use the{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">
                merge PDF tool
              </Link>
              . For shrinking a text PDF or merging and splitting in one place, see{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">
                PDF Tools
              </Link>
              . Preparing documents for an application form? Read{" "}
              <Link
                href="/guides/merge-and-split-pdf-for-online-forms"
                className="text-blue-600 underline dark:text-blue-400"
              >
                how to merge PDFs and extract pages for online forms
              </Link>
              .
            </p>
          </>
        }
        faqs={faqs}
      >
        <PdfTools fixedMode="split" />
      </ToolPage>
    </>
  );
}
