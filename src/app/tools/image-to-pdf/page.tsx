import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("image-to-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Image to PDF: JPG/PNG Photos to One PDF, Free",
  description:
    "Turn JPG and PNG photos or scans into one PDF in your browser. A4, Letter or fit-to-image pages, reorder and rotate, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I turn photos of documents into one PDF?",
    answer:
      "Add the JPG or PNG photos in any order, drag them (or use the ↑ ↓ buttons) into the order the form asks for, rotate any sideways page, and press Make PDF. Each image becomes one page of a single PDF you download.",
  },
  {
    question: "A4, Letter or fit-to-image — which page size should I choose?",
    answer:
      "A4 suits most Indian forms and printing. Letter is the US paper size. Fit-to-image makes each page exactly the image's shape with no white borders, which keeps the file compact but prints at varying sizes. Orientation Auto turns wide images landscape; margins add a white border so nothing is clipped when printed.",
  },
  {
    question: "The PDF is too large for the form's KB limit. What now?",
    answer:
      "Run it through Compress PDF to KB with the limit from your notice, or first shrink the photos with Compress Image to KB and rebuild. Photographing documents straight-on in good light also keeps files smaller than tilted, shadowy shots.",
  },
  {
    question: "Can I use HEIC or WebP photos?",
    answer:
      "HEIC (iPhone) photos work directly — they are decoded to JPG on your device when you add them. WebP still needs converting to JPG first with the image format converter. The tool tells you exactly which file it skipped and why.",
  },
  {
    question: "Are my document photos uploaded?",
    answer:
      "No. The PDF is built entirely in your browser, so mark sheets, certificates and ID scans never leave your device.",
  },
];

const howToSteps: string[] = [
  "Add JPG or PNG photos/scans — add more files any time, the list is never replaced.",
  "Drag or use ↑ ↓ to put pages in form order; rotate sideways pages with ↻.",
  "Choose A4 (usual for Indian forms), orientation and margin.",
  "Press Make PDF and download the single file; check its size against your form limit.",
];

export default function ImageToPdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Image to PDF"
        description="Turn document photos and scans into one PDF — privately, in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Certificates and mark sheets, one PDF, no upload
            </h2>
            <p>
              Online forms usually want a single PDF, but documents start life as phone photos.
              Add the JPG/PNG images here, put them in the order the form lists them, and download
              one A4 PDF. Everything runs on your device — sensitive scans are never sent to a
              server, and there is no watermark.
            </p>
            <p>
              If the result is over the form&apos;s size limit, use{" "}
              <Link href="/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">
                compress PDF to KB
              </Link>{" "}
              with the exact limit from your notice. Already have PDFs to join?{" "}
              <Link href="/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">
                Merge PDF
              </Link>{" "}
              reorders files and removes or rotates individual pages. Need only some pages back
              out?{" "}
              <Link href="/tools/split-pdf" className="text-blue-600 underline dark:text-blue-400">
                Split PDF
              </Link>{" "}
              lets you tap the pages to extract. Going the other way,{" "}
              <Link href="/tools/pdf-to-jpg" className="text-blue-600 underline dark:text-blue-400">
                PDF to JPG
              </Link>{" "}
              turns PDF pages back into images.
            </p>
          </>
        }
        faqs={faqs}
      >
        <PdfTools fixedMode="images" />
      </ToolPage>
    </>
  );
}
