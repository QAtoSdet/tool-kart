import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { DocumentScanner } from "@/components/tools/DocumentScanner";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("document-scanner")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Document Scanner: Scan to PDF in Browser, Free",
  description:
    "Scan documents in the browser: auto corners (adjust by hand on white-on-white), straighten, B&W or colour, multi-page PDF under 100/200/500 KB. No upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I scan a document to PDF without installing an app?",
    answer:
      "Tap Use camera (or add photos you already took), check the four corners sit on the paper edges, pick an enhance mode, and press Make PDF. Add more pages before making the PDF and they become one multi-page file, in the order you arrange. Everything runs in your browser — no app, no sign-up, no watermark.",
  },
  {
    question: "Are my documents uploaded to a server?",
    answer:
      "No. Corner detection, straightening, enhancing and PDF building all happen on your device. Mark sheets, certificates, Aadhaar/PAN copies and bank documents never leave your phone — unlike scanner apps and websites that upload every page. That is the main reason to use this scanner for sensitive documents.",
  },
  {
    question: "The corners were not found automatically. What should I do?",
    answer:
      "Drag the four corner handles onto the paper edges yourself — the magnifier shows exactly where each corner is, and arrow keys work too. Automatic detection needs contrast between paper and surface: white paper on a white table is the hard case. A darker table, cloth or notebook underneath makes detection reliable.",
  },
  {
    question: "Colour, greyscale, black & white or Magic — which mode?",
    answer:
      "Black & white gives the crispest printed text and by far the smallest files, so it is best for form uploads. Magic whitens the paper while keeping colour — good for stamps, signatures and ID cards. Colour keeps the photo as-is (with brightness/contrast), and greyscale sits in between.",
  },
  {
    question: "How do I get the PDF under 100, 200 or 500 KB for a form?",
    answer:
      "Choose the size target in Output before pressing Make PDF. The scanner retries at lower JPEG quality and then lower resolution until the PDF fits, and tells you honestly if it cannot fit without destroying readability. Black & white mode and 150–200 DPI make small targets much easier; many pages in one file make them harder.",
  },
  {
    question: "Does this scanner read text (OCR) or make Word files?",
    answer:
      "No. It straightens and cleans the image and produces a PDF or JPGs — it does not extract text. That keeps it fast and private on low-end phones; for form uploads and sharing documents, an image PDF is what portals ask for.",
  },
];

const howToSteps: string[] = [
  "Use the camera or add document photos — add pages in any order, rearrange later.",
  "Check the four corners on each page; drag them onto the paper edges if needed.",
  "Pick Colour, Greyscale, Black & white or Magic, and adjust brightness/contrast.",
  "Choose A4/Letter/original, resolution and an optional KB target, then Make PDF.",
  "Download the PDF, single JPG pages, or all pages as a ZIP.",
];

export default function DocumentScannerPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Document Scanner"
        description="Scan paper documents to a clean multi-page PDF with your phone — privately, in your browser, nothing uploaded."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              A scanner that never sees your documents
            </h2>
            <p>
              Exam and job forms, bank KYC, college admissions — everything wants a scanned PDF,
              usually under a strict KB limit. Popular scanner apps upload your pages to their
              servers, and the best-known one has been banned in India since 2020. This scanner
              does the whole job on your device: it finds the paper corners, straightens the
              perspective, cleans the page (black &amp; white, greyscale, colour or Magic
              whitening) and builds one multi-page PDF — optionally squeezed under 100, 200 or
              500 KB for form uploads, with an honest message if a target cannot be met readably.
            </p>
            <p>
              Already have straight photos and just need them joined?{" "}
              <Link href="/tools/image-to-pdf" className="text-blue-600 underline dark:text-blue-400">
                Image to PDF
              </Link>{" "}
              puts JPG/PNG files into one A4 PDF. PDF still too large?{" "}
              <Link href="/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">
                Compress PDF to KB
              </Link>{" "}
              shrinks an existing file. Need pages back out as images?{" "}
              <Link href="/tools/pdf-to-jpg" className="text-blue-600 underline dark:text-blue-400">
                PDF to JPG
              </Link>{" "}
              converts them, and the{" "}
              <Link href="/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">
                PDF tools
              </Link>{" "}
              hub covers merge, split, rotate and page numbers.
            </p>
          </>
        }
        faqs={faqs}
      >
        <DocumentScanner />
      </ToolPage>
    </>
  );
}
