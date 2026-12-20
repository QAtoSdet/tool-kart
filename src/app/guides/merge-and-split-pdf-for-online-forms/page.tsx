import type { Metadata } from "next";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

const guide = getGuideBySlug("merge-and-split-pdf-for-online-forms")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Why forms ask for one combined PDF", href: "#why" },
  { text: "Merge several documents into one PDF", href: "#merge" },
  { text: "Extract just the page you need", href: "#split" },
  { text: "Problems and how to avoid them", href: "#problems" },
];

const faqs: FaqItem[] = [
  {
    question: "How do I combine several documents into one PDF?",
    answer:
      "Select all the files together in the merge PDF tool, check the numbered list shows the order you want, and press Merge PDFs. Photos of documents should be saved as PDFs first, since the tool joins PDF files.",
  },
  {
    question: "How do I take one page out of a PDF?",
    answer:
      "Use the split PDF tool: choose the file, type the page number, and press Split PDF. To keep several pages together in one new file, tick the option to keep the selected pages together.",
  },
  {
    question: "Why is my merged PDF still too large for the upload limit?",
    answer:
      "Merging does not shrink anything, it just joins the files, so the result is about the sum of the parts. Scanned pages are the usual cause because they are large images. Scan at a lower resolution, or save the pages as JPG and reduce each one with compress image to KB before building the PDF.",
  },
  {
    question: "Is it safe to merge PDFs that contain personal documents?",
    answer:
      "With these tools, yes in the sense that nothing is uploaded: the files are read and joined inside your browser. That is why they suit ID scans, mark sheets and bank statements. Still, close the tab when you are done and keep the downloaded file somewhere you control.",
  },
];

export default function MergeAndSplitPdfGuidePage() {
  return (
    <>
      <ArticleJsonLd
        title={guide.title}
        description={guide.description}
        path={path}
        datePublished={guide.datePublished}
        dateModified={guide.lastModified}
        faqs={faqs}
      />
      <ContentPage
        slug={guide.slug}
        title={guide.title}
        description={guide.description}
        relatedToolSlug={guide.relatedToolSlug}
        toc={toc}
        faqs={faqs}
      >
        <p>
          Application portals often want everything in a single PDF: certificates, ID proof and a
          mark sheet, all in one file. Others do the opposite and want only one page of a long
          document. This guide covers both, using tools that run in your browser so your documents
          are never uploaded.
        </p>

        <h2 id="why">Why forms ask for one combined PDF</h2>
        <p>
          A single file is easier for a recruiter or exam body to store and check, and the portal
          only needs one upload slot. That means you have to prepare it yourself: gather the
          documents, put them in the order the notice asks for, and join them.
        </p>

        <h2 id="merge">Merge several documents into one PDF</h2>
        <ol>
          <li>
            Make sure each document is a PDF. For photos or scanned images, use{" "}
            <a href="/tools/image-to-pdf">image to PDF</a> to build one A4 PDF first.
          </li>
          <li>
            Open the <a href="/tools/merge-pdf">merge PDF tool</a> and add the files — together
            or one at a time; adding more never replaces the list.
          </li>
          <li>
            Drag files (or use ↑ ↓) into the order the notice asks for, tap page chips to remove
            blank pages, and rotate sideways pages. Check the total pages/size readout.
          </li>
          <li>Press Merge PDFs and download the single file.</li>
        </ol>

        <h2 id="split">Extract just the page you need</h2>
        <p>
          When a form asks for one page, such as the page with your photo from a long
          application printout, use the <a href="/tools/split-pdf">split PDF tool</a>. Tap the
          page chips, type a list such as 1-3, 5, split by ranges (1-3; 4-6) or every N pages.
          By default each tapped page becomes its own PDF. Tick the
          option to keep the selected pages together if the form wants them as one file.
        </p>

        <h2 id="problems">Problems and how to avoid them</h2>
        <ul>
          <li>
            <strong>The merged file is still too big.</strong> Joining files does not compress
            them. Run it through <a href="/tools/compress-pdf">compress PDF to KB</a> with the
            exact limit from your notice — it recompresses scan images and says honestly if it
            cannot reach the limit. Or save each page as a JPG and bring it under the limit with{" "}
            <a href="/tools/compress-image-to-kb">compress image to KB</a> before turning the
            pages back into a PDF. For a text PDF, the optimize option in{" "}
            <a href="/tools/pdf-tools">PDF Tools</a> can help, and it shows the size before and
            after so you can keep whichever is smaller.
          </li>
          <li>
            <strong>The PDF is password-protected.</strong> Open it with the password, use Print to
            PDF to save an unlocked copy, and use that copy.
          </li>
          <li>
            <strong>Fillable form fields stop working.</strong> Fields can&apos;t be carried across
            a merge or an extraction. Fill the form in and save it with Print to PDF first. The
            tools warn you when they see form fields.
          </li>
          <li>
            <strong>A digital signature becomes invalid.</strong> Any change to a signed PDF breaks
            its signature. Keep the signed original for places that need to verify it, and use a
            merged copy only where a plain copy is accepted.
          </li>
          <li>
            <strong>Wrong page order.</strong> Check the numbered list before merging and open the
            result once before you upload it.
          </li>
        </ul>
      </ContentPage>
    </>
  );
}
