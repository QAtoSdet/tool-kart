import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { CropPdf } from "@/components/tools/PdfEditTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("crop-pdf")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Crop PDF Pages Online Free — No Upload",
  description:
    "Crop PDF pages by trimming margins: all pages or selected ones, presets for scan borders, live preview. Free, private, no upload, no watermark.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I crop a PDF?",
    answer:
      "Choose the PDF (or drag it in, or paste it), pick a preset or set left/right/top/bottom trim percentages, choose all pages or a range like 1-3, 5, check the preview frame, then create and download the cropped PDF.",
  },
  {
    question: "Does cropping delete the trimmed content?",
    answer:
      "No — and this matters. Cropping sets the page's crop box, which hides the trimmed area in readers and print, but the hidden content can still be present inside the file and recoverable with other tools. Do not use crop to hide a signature, account number or anything secret; that needs redaction, which this tool does not do.",
  },
  {
    question: "Can I crop only some pages?",
    answer:
      "Yes. Leave the pages box blank for every page, or type a range such as 1-3, 5, 8-10. The same margins apply to the pages you choose; run it again with different margins for other pages.",
  },
  {
    question: "My scan has wide white borders. What settings?",
    answer:
      "Start with the scan-borders preset (8% each side) and adjust with the sliders while watching the preview frame. If the document itself is sideways, rotate it first so the margins line up with what you see.",
  },
  {
    question: "Does cropping reduce quality or file size?",
    answer:
      "Quality is unchanged — pages are not re-rendered. File size barely changes either, because the hidden content is still in the file. To shrink the file, use Compress PDF to KB afterwards.",
  },
  {
    question: "Are my documents uploaded? Any limits?",
    answer:
      "No upload: everything runs in your browser, so certificates and ID scans never leave your device. Limits are 100 MB and 500 pages per run. A digitally signed PDF can be cropped, but the signature won't stay valid — the tool warns you.",
  },
];

const howToSteps: string[] = [
  "Choose, drag in, or paste your PDF — a first-page preview appears.",
  "Pick a preset or set the trim percentage for each side; watch the blue frame.",
  "Choose all pages or type a page range, then create the cropped PDF.",
  "Download it and check a page or two before submitting anywhere.",
];

export default function CropPdfPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Crop PDF"
        description="Trim the margins off PDF pages — scan borders, headers, footers — for all pages or just some, privately in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <p>
              Scanned PDFs often carry wide white borders, scanner shadows at the edges, or a
              header and footer you do not want on every page. This tool trims a percentage from
              each side — the same margins on all pages, or only on a range you type — with a
              preview frame so you can see exactly what will be cut before downloading. Pages
              are not re-rendered, so text stays selectable and quality is unchanged, and the
              document never leaves your device.
            </p>
            <p>
              One honest warning: cropping <strong>hides</strong> the trimmed area, it does not
              delete it. The hidden content can still be inside the file, so never crop to hide
              a signature or account number — that needs redaction. For a sideways scan,{" "}
              <Link href="/tools/rotate-pdf" className="text-blue-600 underline dark:text-blue-400">rotate the PDF</Link>{" "}
              first; to shrink the result for a form limit,{" "}
              <Link href="/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">compress it to KB</Link>;
              to password-protect it before sending, use{" "}
              <Link href="/tools/protect-pdf" className="text-blue-600 underline dark:text-blue-400">Protect PDF</Link>.
              Everything else is on the{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF tools</Link> page.
            </p>
          </>
        }
        faqs={faqs}
      >
        <CropPdf />
      </ToolPage>
    </>
  );
}
