import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PdfToJpg } from "@/components/tools/PdfToJpg";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("pdf-to-jpg")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "PDF to JPG: Convert PDF Pages to Images Free",
  description:
    "Convert PDF pages to JPG or PNG in your browser — pick pages from previews, choose 150 or 300 DPI, download singly or as ZIP. No upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I convert a PDF page to JPG?",
    answer:
      "Choose the PDF (or drag it in), tap the page previews you want — or type pages like 1-3, 5 — pick a resolution, and press Convert. Each selected page becomes its own JPG (or PNG) image. Download them one by one, or all together as a ZIP.",
  },
  {
    question: "150 DPI or 300 DPI — which should I choose?",
    answer:
      "150 DPI (an A4 page becomes about 1240 × 1754 pixels) is clear on screens and enough for most form uploads, and keeps files moderate. 300 DPI doubles each dimension — four times the pixels — and is meant for printing; files get much larger. 72 DPI is smallest and only suits quick screen sharing. The tool estimates the size before you convert and shows the exact size after.",
  },
  {
    question: "The JPG is too large for the form's KB limit. What now?",
    answer:
      "Convert at 150 DPI with quality around 70–85%, then run the image through Compress Image to KB with the exact limit from your notice. Converting at 300 DPI and then shrinking wastes time and memory — start lower.",
  },
  {
    question: "Can I convert a password-protected PDF?",
    answer:
      "Not directly. If you know the password, remove it first with the Protect PDF tool on this site (or open it in your reader and save an unlocked copy), then convert that copy. Bank statements and similar PDFs often work this way.",
  },
  {
    question: "Is there a page or file-size limit?",
    answer:
      "Yes, and the tool says so plainly instead of freezing: PDFs up to 50 MB, up to 50 pages per run (convert the rest in a second batch), previews for the first 60 pages, and a per-page pixel cap so a huge poster page at 300 DPI can't run a phone out of memory — it asks you to lower the DPI instead.",
  },
  {
    question: "JPG or PNG?",
    answer:
      "JPG for certificates, scans and photos — much smaller files. PNG is lossless and keeps sharp text and line art exact, but a photo page can be several times larger. If a form asks for JPG, use JPG.",
  },
  {
    question: "Are my documents uploaded?",
    answer:
      "No. Pages are rendered entirely in your browser, so certificates, mark sheets and ID scans never leave your device. There is no watermark.",
  },
];

const howToSteps: string[] = [
  "Choose or drag in your PDF — previews of its pages appear.",
  "Tap the pages you want, or type them like 1-3, 5 (or all).",
  "Pick 150 DPI for forms/screens or 300 DPI for print, JPG or PNG, and quality.",
  "Press Convert, then download each image or all of them as one ZIP.",
];

export default function PdfToJpgPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="PDF to JPG"
        description="Turn PDF pages into JPG or PNG images — privately, in your browser, no upload."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              One page of a PDF, as an image a form will accept
            </h2>
            <p>
              Forms often want a JPG while the document arrives as a PDF — a certificate, an
              admit card, one page of a mark sheet. Pick the PDF here, tap just the pages you
              need, and download them as images. Everything is rendered on your device, so
              sensitive documents are never sent to a server, and there is no watermark or
              page-count paywall.
            </p>
            <p>
              If the image still has to fit a KB limit, run it through{" "}
              <Link href="/tools/compress-image-to-kb" className="text-blue-600 underline dark:text-blue-400">
                compress image to KB
              </Link>{" "}
              with the exact figure from your notice. Going the other way — photos that must
              become one PDF — is{" "}
              <Link href="/tools/image-to-pdf" className="text-blue-600 underline dark:text-blue-400">
                image to PDF
              </Link>
              . For merging, splitting or shrinking whole PDFs, see the{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">
                PDF tools
              </Link>{" "}
              hub.
            </p>
            <p>
              A note on quality: converting a scanned PDF to JPG cannot add detail that the
              scan never captured. If text looks blurry at 300 DPI, the original scan is the
              limit — re-scan the paper document at a higher resolution instead.
            </p>
          </>
        }
        faqs={faqs}
      >
        <PdfToJpg />
      </ToolPage>
    </>
  );
}
