import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { RotatePdf } from "@/components/tools/PdfEditTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("rotate-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Rotate PDF Pages Online Free — No Upload",
  description:
    "Rotate PDF pages 90, 180 or 270 degrees: fix sideways scans, all pages or just some. Quality unchanged, no upload, free.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I rotate a PDF page?",
    answer:
      "Choose the PDF (or drag it in, or paste it), tap the pages you want to turn — or press ↻ on a single page — pick 90° clockwise, 90° anticlockwise or 180°, then create and download the rotated PDF. The previews turn as you go, so you can check before downloading.",
  },
  {
    question: "My scanned PDF is upside down. What do I press?",
    answer:
      "Rotate all pages 180°: select all pages and press the 180° button, or press Rotate all twice. If only some pages are sideways (common when a scanner feeds landscape pages differently), select just those and turn them 90°.",
  },
  {
    question: "Does rotating reduce quality or change the file size?",
    answer:
      "No. Rotation only changes each page's direction flag inside the PDF — pages are not re-rendered or recompressed, so text stays selectable, images stay sharp, and the size barely changes.",
  },
  {
    question: "Can I rotate a password-protected PDF?",
    answer:
      "Not directly. If you know the password, remove it first with the Protect PDF tool on this site (or open it in your reader and save an unlocked copy), then rotate that copy.",
  },
  {
    question: "Is there a page or file-size limit?",
    answer:
      "PDFs up to 100 MB and 500 pages per run. Previews show the first 60 pages to save phone memory; Rotate all still covers every page. A digitally signed PDF can be rotated, but the signature won't stay valid — the tool warns you.",
  },
  {
    question: "Are my documents uploaded?",
    answer:
      "No. Everything runs in your browser, so certificates, mark sheets and ID scans never leave your device. There is no watermark added.",
  },
];

const howToSteps: string[] = [
  "Choose, drag in, or paste your PDF — page previews appear.",
  "Tap pages to select them, or press ↻ on one page to turn just that page.",
  "Rotate 90° either way or 180°, for selected pages or all pages. Reset any time.",
  "Create the rotated PDF and download it.",
];

export default function RotatePdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Rotate PDF"
        description="Fix sideways or upside-down PDF pages — all of them or just some, privately in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Sideways scan? Turn the page, not your head
            </h2>
            <p>
              Scanners and phone scanning apps regularly produce PDFs where some pages are
              sideways or upside down — and forms and reviewers notice. Pick the PDF here, tap
              the pages that are wrong, turn them, and download. Because rotation only flips a
              direction flag inside the file, nothing is re-rendered: quality, selectable text
              and file size stay as they were, and your documents never leave your device.
            </p>
            <p>
              Assembling a document as well?{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">Merge PDFs</Link>{" "}
              into one file first, then rotate. Need numbers on the finished report?{" "}
              <Link href="/tools/add-page-numbers" className="text-blue-600 underline dark:text-blue-400">Add page numbers</Link>,
              or stamp it{" "}
              <Link href="/tools/watermark-pdf" className="text-blue-600 underline dark:text-blue-400">DRAFT with a watermark</Link>.
              Everything PDF lives on the{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF tools</Link> hub.
            </p>
            <p>
              One honest limit: a page whose content itself is crooked (scanned at a slight
              angle) can&apos;t be straightened by 90° turns — that needs re-scanning. This tool
              fixes pages that are a quarter or half turn out, which is the usual case.
            </p>
          </>
        }
        faqs={faqs}
      >
        <RotatePdf />
      </ToolPage>
    </>
  );
}
