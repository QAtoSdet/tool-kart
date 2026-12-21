import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { AddPageNumbers } from "@/components/tools/PdfEditTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("add-page-numbers")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Add Page Numbers to PDF Online Free",
  description:
    "Stamp page numbers on a PDF: 6 positions, Page 1 / 1 of N / roman formats, skip the cover page. In your browser, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I add page numbers to a PDF?",
    answer:
      "Choose the PDF, pick where numbers go (bottom centre is the usual choice), pick a format, then press Add page numbers and download. The preview shows the first page with your settings before you commit.",
  },
  {
    question: "Can I skip the cover page?",
    answer:
      "Yes — tick Skip the first page and numbering starts on page 2. You can also set the start number, so a report chapter can begin at page 25, and restrict numbering to a page range like 3-20.",
  },
  {
    question: "Which formats are available?",
    answer:
      "Plain numbers (1, 2, 3), Page 1, 1 of N with the total, and roman numerals in lower case (i, ii, iii) or upper case (I, II, III) — the style theses and reports use for preface and contents pages.",
  },
  {
    question: "Will numbers sit correctly on rotated (landscape) pages?",
    answer:
      "Yes. The tool accounts for each page's rotation, so numbers appear upright at the position you chose as the page is viewed, even in a document that mixes portrait and landscape pages.",
  },
  {
    question: "Can I number a password-protected PDF?",
    answer:
      "Not directly. If you know the password, remove it first with the Protect PDF tool on this site (or open it in your reader and save an unlocked copy), then number that copy. Limits: 100 MB and 500 pages per run.",
  },
  {
    question: "Are my documents uploaded?",
    answer:
      "No. Numbers are stamped entirely in your browser, so reports and ID documents never leave your device.",
  },
];

const howToSteps: string[] = [
  "Choose, drag in, or paste your PDF.",
  "Pick position, format, start number, size, colour and margin — check the preview.",
  "Optionally skip the cover page or limit numbering to a page range.",
  "Press Add page numbers, then download the numbered PDF.",
];

export default function AddPageNumbersPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Add Page Numbers to PDF"
        description="Stamp page numbers on a report or thesis — position, format and cover-page skip, no upload."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              A report without page numbers is hard to review
            </h2>
            <p>
              Merged chapters, scanned annexures and exported reports often arrive with no page
              numbers at all. Stamp them here: six positions, plain or “Page 1” or “1 of N”
              formats, roman numerals for front matter, a start number for mid-document
              chapters, and a cover-page skip so the title page stays clean. Numbers stay
              upright even on rotated landscape pages.
            </p>
            <p>
              Build the document first with{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">merge PDF</Link>,
              fix any sideways pages with{" "}
              <Link href="/tools/rotate-pdf" className="text-blue-600 underline dark:text-blue-400">rotate PDF</Link>,
              and mark review copies with a{" "}
              <Link href="/tools/watermark-pdf" className="text-blue-600 underline dark:text-blue-400">watermark</Link>.
              More on the{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF tools</Link> hub.
            </p>
            <p>
              Note: numbers are stamped over the page margin area. If your pages already have
              footer text right at the edge, increase the margin or pick a corner so the two
              don&apos;t overlap — the preview shows the first page before you apply.
            </p>
          </>
        }
        faqs={faqs}
      >
        <AddPageNumbers />
      </ToolPage>
    </>
  );
}
