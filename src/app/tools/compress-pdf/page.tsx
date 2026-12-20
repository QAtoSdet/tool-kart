import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("compress-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Compress PDF to 100, 200, 500 KB, Free",
  description:
    "Shrink a PDF under a 100, 200 or 500 KB form limit in your browser. Scan images are recompressed; text stays selectable. No upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I compress a PDF to 100, 200 or 500 KB?",
    answer:
      "Choose your PDF, pick the limit (or type your form's exact limit), and press Compress PDF. The tool first re-saves the PDF compactly, then re-encodes the scan images inside it at lower quality until it fits — or tells you honestly if it still doesn't. The 100/200/500 KB buttons are generic common limits; always use the exact figure in your notice.",
  },
  {
    question: "Will my scanned certificate still be readable?",
    answer:
      "Pages are never turned into pictures of text: only the images already inside the PDF are re-encoded, so selectable text stays selectable. Strong compression makes scans softer, so check names, numbers and stamps at full zoom before uploading. If it looks bad, re-scan at a moderate resolution instead of forcing a tiny limit.",
  },
  {
    question: "Why couldn't my PDF reach the limit?",
    answer:
      "Some PDFs have no JPEG scan images to recompress — mostly-text PDFs, or scans stored in another format — so only compact re-saving helps. Others are simply too many high-resolution pages for a small limit. The tool shows the smallest size it reached and suggests re-scanning lower, removing pages with Split PDF, or rebuilding from JPGs with Image to PDF.",
  },
  {
    question: "What happens to form fields and digital signatures?",
    answer:
      "Compressing re-saves the same document rather than copying pages, so fillable fields and bookmarks survive. Any change invalidates a digital signature, and the tool warns you when it sees one — keep the signed original where the signature matters.",
  },
  {
    question: "Is my PDF uploaded anywhere?",
    answer:
      "No. Compression runs entirely in your browser, so certificates and ID scans stay on your device.",
  },
];

const howToSteps: string[] = [
  "Choose the PDF that is over your form's size limit.",
  "Pick 100, 200 or 500 KB — or type the exact limit from your notice.",
  "Press Compress PDF and compare the before/after size.",
  "Download, then zoom in to check names, numbers and stamps are readable before uploading.",
];

export default function CompressPdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Compress PDF to KB"
        description="Fit a PDF under your form's KB limit — privately, in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Under the upload limit, without uploading the document
            </h2>
            <p>
              A scanned certificate is often several MB, while the form accepts only a few
              hundred KB. This tool re-saves the PDF compactly and re-encodes the scan images
              inside it at falling quality until it fits your limit — counting 1 KB as 1000
              bytes, so the result is under the limit whichever way the portal counts. Nothing
              is sent to a server.
            </p>
            <p>
              Honest limits: a mostly-text PDF, or scans stored in a non-JPEG format, may barely
              shrink, and very small limits on many pages can make scans unreadable. The tool
              says so instead of silently returning an over-limit or illegible file. Removing
              unneeded pages first with{" "}
              <Link href="/tools/split-pdf" className="text-blue-600 underline dark:text-blue-400">
                split PDF
              </Link>
              , or rebuilding from photos with{" "}
              <Link href="/tools/image-to-pdf" className="text-blue-600 underline dark:text-blue-400">
                image to PDF
              </Link>
              , often beats heavier compression. Joining several PDFs first?{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">
                Merge PDF
              </Link>{" "}
              can drop blank pages before you compress.
            </p>
          </>
        }
        faqs={faqs}
      >
        <PdfTools fixedMode="compress" />
      </ToolPage>
    </>
  );
}
