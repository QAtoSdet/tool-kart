import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { WatermarkPdf } from "@/components/tools/PdfEditTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("watermark-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Watermark PDF Online Free — Text or Logo",
  description:
    "Add a DRAFT, COPY or logo watermark to a PDF: opacity, angle, tiling, page range. Visual only, in your browser, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I add a watermark to a PDF?",
    answer:
      "Choose the PDF, type your watermark text (DRAFT, COPY, CONFIDENTIAL, your name) or switch to a logo image, set size, opacity and angle, check the preview, then press Add watermark and download. Tiled layout repeats the watermark across the whole page.",
  },
  {
    question: "Does a watermark protect my PDF from copying?",
    answer:
      "No — honestly, it doesn't. A watermark is visual only: it does not lock, encrypt or prevent copying, and anyone can cover or remove it with other software. Use it to label drafts and copies so readers know the status, not as security.",
  },
  {
    question: "Text or logo — which should I use?",
    answer:
      "Text for DRAFT/COPY-style labels: crisp at any size, angle and opacity. A logo image for branding: a PNG with a transparent background works best; a JPG's white box will show over the page. The built-in text font covers English/Latin letters only — for Hindi watermark text, upload it as a logo image.",
  },
  {
    question: "Can I watermark only some pages?",
    answer:
      "Yes — type a page range like 1-3, 5, or leave it blank for every page. Limits: PDF up to 100 MB and 500 pages, logo image up to 10 MB.",
  },
  {
    question: "Can I watermark a password-protected PDF?",
    answer:
      "Not directly. If you know the password, remove it first with the Protect PDF tool on this site (or open it in your reader and save an unlocked copy), then watermark that copy.",
  },
  {
    question: "Are my documents uploaded?",
    answer:
      "No. The watermark is stamped entirely in your browser — the PDF and your logo never leave your device.",
  },
];

const howToSteps: string[] = [
  "Choose, drag in, or paste your PDF.",
  "Type watermark text or choose a logo image; set size, opacity, angle and layout.",
  "Optionally limit it to a page range, and check the preview.",
  "Press Add watermark, then download the watermarked PDF.",
];

export default function WatermarkPdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Watermark PDF"
        description="Stamp DRAFT, COPY or your logo across a PDF — opacity, angle and tiling, no upload."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Label the draft before it travels
            </h2>
            <p>
              A DRAFT or COPY stamp stops a review copy being mistaken for the final version,
              and a faint logo marks documents as yours. Set the text or logo, how faint it is,
              its angle, and whether it sits once in the centre or tiles across the page — then
              download. Everything is stamped on your device; the PDF and logo are never
              uploaded.
            </p>
            <p>
              The honest limit, stated plainly: a watermark is a label, not a lock. It does not
              encrypt the file or stop copying, and it can be removed with other software. For
              a document that must not change, keep the signed original and share copies
              knowingly. Finish the document first with{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">merge PDF</Link>{" "}
              and{" "}
              <Link href="/tools/add-page-numbers" className="text-blue-600 underline dark:text-blue-400">page numbers</Link>,
              fix sideways pages with{" "}
              <Link href="/tools/rotate-pdf" className="text-blue-600 underline dark:text-blue-400">rotate PDF</Link>,
              and see the{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF tools</Link> hub
              for the rest.
            </p>
          </>
        }
        faqs={faqs}
      >
        <WatermarkPdf />
      </ToolPage>
    </>
  );
}
