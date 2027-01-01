import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("pdf-tools")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "PDF Tools: Merge, Split, Rotate, Watermark",
  description:
    "Merge, split, compress, rotate, page numbers, watermark, images to PDF — free, in your browser, documents never uploaded.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I merge PDF files?",
    answer:
      "Choose Merge PDFs and add files in any order — adding more never replaces the list. Drag or use ↑ ↓ to reorder, tap page chips to remove or rotate pages, then download one combined PDF.",
  },
  {
    question: "How does splitting work?",
    answer:
      "Choose Split PDF, pick a file, then tap page chips, type pages such as 1-3, 5, split by ranges (1-3; 4-6) or every N pages.",
  },
  {
    question: "Will Optimize make my PDF smaller?",
    answer:
      "Often, for PDFs made from text, such as documents printed or exported to PDF. It rebuilds the file more compactly without changing what you see. It does not recompress images, so scanned PDFs barely shrink. The tool shows the size before and after, so you can keep whichever is smaller.",
  },
  {
    question: "What happens to fillable forms and digital signatures?",
    answer:
      "Optimize keeps form fields and their values. Merge and Split can't carry fillable fields across, so the tool warns you; fill the form in and save it first. Any change to a digitally signed PDF makes the signature invalid, so keep the signed original where it's needed.",
  },
  {
    question: "Can I use a password-protected PDF?",
    answer:
      "Not directly. Open it in your PDF reader with the password, then use Print to PDF (or remove the password) to save an unlocked copy, and use that here.",
  },
  {
    question: "Is my PDF uploaded anywhere?",
    answer:
      "No. Processing runs entirely in your browser, so bank statements, ID scans and forms stay on your device.",
  },
];

const howToSteps: string[] = [
  "Choose Merge, Split, Compress to KB, Image to PDF or Optimize.",
  "Add your file(s); reorder, tap pages, or pick a size limit as needed.",
  "Press the button, check the result and download.",
];

export default function PdfToolsPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="PDF Tools"
        description="Merge, split, compress, rotate, page numbers, watermark, image to PDF — privately, in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Everyday PDF tasks, without uploading your documents
            </h2>
            <p>
              Combine invoices or certificates into one file, pull out just the pages a form asks
              for, or tidy up a PDF exported from another app. PDFs often hold sensitive details, so
              everything here runs on your device and nothing is sent to a server.
            </p>
            <p>
              Need to shrink a scanned PDF for an upload limit? Use the Compress to KB mode above
              (or the dedicated{" "}
              <Link href="/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">
                compress PDF to KB
              </Link>{" "}
              page): it re-encodes scan images toward 100/200/500 KB and says honestly if it
              can&apos;t reach the limit. For a single photo,{" "}
              <Link href="/tools/compress-image-to-kb" className="text-blue-600 underline dark:text-blue-400">
                compress image to KB
              </Link>
              , usually works better.
            </p>
            <p>
              Starting from paper instead of a PDF file? Scan it first with the{" "}
              <Link href="/tools/document-scanner" className="text-blue-600 underline dark:text-blue-400">
                document scanner
              </Link>
              , or browse the{" "}
              <Link href="/document-tools" className="text-blue-600 underline dark:text-blue-400">
                document and form tools
              </Link>
              .
            </p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Which PDF tool do you need?
            </h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>One file from many:</strong> merge — for example, certificates and ID
                scans combined into the single PDF an online form asks for, in the order the
                form lists them.
              </li>
              <li>
                <strong>Only some pages:</strong> split/extract — send page 2 of a statement
                without sending the whole document.
              </li>
              <li>
                <strong>File too large:</strong> compress to KB for scanned PDFs with a form
                limit; optimize for text PDFs (exported from Word, Excel or a browser).
              </li>
              <li>
                <strong>Pages as images:</strong>{" "}
                <Link href="/tools/pdf-to-jpg" className="text-blue-600 underline dark:text-blue-400">
                  PDF to JPG
                </Link>{" "}
                renders the pages you tap as JPG/PNG images (150 DPI for forms, 300 for print),
                singly or as a ZIP — for forms that want an image, not a PDF.
              </li>
              <li>
                <strong>Sideways pages:</strong>{" "}
                <Link href="/tools/rotate-pdf" className="text-blue-600 underline dark:text-blue-400">
                  rotate PDF
                </Link>{" "}
                turns just the wrong pages 90° or 180° without touching quality.
              </li>
              <li>
                <strong>Wide scan borders:</strong>{" "}
                <Link href="/tools/crop-pdf" className="text-blue-600 underline dark:text-blue-400">
                  crop PDF
                </Link>{" "}
                trims margins from all or selected pages (it hides, not deletes, the trimmed area).
              </li>
              <li>
                <strong>Sensitive document:</strong>{" "}
                <Link href="/tools/protect-pdf" className="text-blue-600 underline dark:text-blue-400">
                  protect PDF
                </Link>{" "}
                adds an AES-256 password in your browser, or removes one you know.
              </li>
              <li>
                <strong>Report finishing:</strong>{" "}
                <Link href="/tools/add-page-numbers" className="text-blue-600 underline dark:text-blue-400">
                  add page numbers
                </Link>{" "}
                (skip the cover, roman numerals) and stamp a{" "}
                <Link href="/tools/watermark-pdf" className="text-blue-600 underline dark:text-blue-400">
                  DRAFT watermark
                </Link>{" "}
                — visual only, not security.
              </li>
              <li>
                <strong>Only photos:</strong>{" "}
                <Link href="/tools/image-to-pdf" className="text-blue-600 underline dark:text-blue-400">
                  image to PDF
                </Link>{" "}
                puts JPG/PNG document photos into one A4 PDF in your chosen order.
              </li>
            </ul>
            <p>
              Preparing documents for an online form? The guide to{" "}
              <Link
                href="/guides/merge-and-split-pdf-for-online-forms"
                className="text-blue-600 underline dark:text-blue-400"
              >
                merging and splitting PDFs for online forms
              </Link>{" "}
              walks through the order, page ranges and size limits step by step.
            </p>
            <p>
              This page is the all-in-one hub: merge, split, compress, image-to-PDF and optimize in
              one place with a mode switcher. The dedicated pages below run the same private tools
              focused on a single job, with their own guides and settings — use whichever you
              landed on; your documents stay on your device either way. Paper documents to scan
              first? The{" "}
              <Link href="/tools/document-scanner" className="text-blue-600 underline dark:text-blue-400">document scanner</Link>{" "}
              straightens and cleans each page into a PDF, optionally under a form size limit.
            </p>
            <p>
              Doing one specific job? The dedicated{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">
                merge PDF
              </Link>{" "}
              and{" "}
              <Link href="/tools/split-pdf" className="text-blue-600 underline dark:text-blue-400">
                split PDF
              </Link>{" "}
              pages run the same private tools without the mode switcher.
            </p>
          </>
        }
        faqs={faqs}
      >
        <PdfTools />
      </ToolPage>
    </>
  );
}
