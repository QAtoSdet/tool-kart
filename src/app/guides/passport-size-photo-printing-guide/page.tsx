import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

/**
 * Passport-photo printing guide. Sizes/DPI/copy counts match the
 * passport-size-photo tool (35×45mm at 300 DPI = 413×531px; 8 copies on
 * 4×6in landscape; 30 on A4 portrait with default margins). No authority's
 * specification is invented: 35×45 and 2×2in are labelled common print
 * sizes, and actual passport applications are pointed at Passport Seva.
 */

const guide = getGuideBySlug("passport-size-photo-printing-guide")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Short answer", href: "#short-answer" },
  { text: "Which size: 35 × 45 mm or 2 × 2 inch?", href: "#sizes" },
  { text: "Why 300 DPI matters", href: "#dpi" },
  { text: "Print sheets: 4 × 6 vs A4", href: "#sheets" },
  { text: "Print at 100% — the setting that ruins sheets", href: "#print-settings" },
  { text: "Print or upload?", href: "#print-or-upload" },
];

const faqs: FaqItem[] = [
  {
    question: "What is the passport-size photo size in India?",
    answer:
      "The common printed size schools, offices and most forms mean by “passport-size” is 35 × 45 mm (3.5 × 4.5 cm), which is 413 × 531 pixels at 300 DPI. An actual passport application follows Passport Seva's own current specification — check it there, because it is not automatically the same as the common print size.",
  },
  {
    question: "How many passport-size photos fit on a 4 × 6 sheet?",
    answer:
      "Eight copies of 35 × 45 mm, with the sheet turned landscape — that is the layout the passport-size photo maker chooses automatically. On A4 you get many more (30 in portrait with the default margins). Print at 100% / actual size, not “fit to page”, or every copy shrinks below 35 × 45 mm.",
  },
  {
    question: "What DPI should a passport-size photo be?",
    answer:
      "300 DPI is the print standard: at 35 × 45 mm that means a 413 × 531 pixel image. Lower DPI (a small image stretched to the same physical size) prints soft and pixelated, which is a common reason printed photos are rejected at counters.",
  },
  {
    question: "Can I print passport photos at home?",
    answer:
      "Yes, with the print sheet from the passport-size photo maker: crop once, download the sheet, and print it at 100% scale on glossy photo paper. A home inkjet is fine for school/office use; for anything official, check whether the authority wants a studio print or an uploaded file instead.",
  },
  {
    question: "My form asks for a photo in KB, not print. What do I do?",
    answer:
      "That is an upload specification, not a print one — do not print and re-scan. Use the compress-image-to-KB tool with the exact KB and pixel limits from your notice, or start from the exam size pages, which quote official notices and pre-fill the limits.",
  },
];

export default function PassportPhotoPrintingGuidePage() {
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
        <h2 id="short-answer">Short answer</h2>
        <p>
          Crop to <strong>35 × 45 mm at 300 DPI (413 × 531 pixels)</strong>, lay the copies out
          on a <strong>4 × 6 inch or A4 print sheet</strong>, and print at{" "}
          <strong>100% / actual size</strong> — never &quot;fit to page&quot;. The{" "}
          <Link href="/tools/passport-size-photo">passport-size photo maker</Link> does the crop
          and sheet for you in your browser, with cut lines, and nothing is uploaded. The rest
          of this guide explains the choices so a print shop — or your own printer — cannot
          quietly get them wrong.
        </p>

        <h2 id="sizes">Which size: 35 × 45 mm or 2 × 2 inch?</h2>
        <p>
          <strong>35 × 45 mm</strong> is the common Indian &quot;passport-size&quot; print:
          schools, offices, exam admit-card counters and most forms that ask for printed copies
          mean this size. <strong>2 × 2 inch (51 × 51 mm)</strong> is the square format some
          visa and overseas applications use. Neither label is a universal official
          specification: an Indian passport application, a PAN application and a visa each have
          their own current photo requirements, and some capture the photo live instead of
          accepting a print at all. Rule of thumb: if a notice or counter names a size, use
          exactly that; if it just says &quot;passport-size photo&quot;, 35 × 45 mm is the safe
          default in India.
        </p>

        <h2 id="dpi">Why 300 DPI matters</h2>
        <p>
          DPI (dots per inch) connects pixels to physical size. At 300 DPI, a 35 × 45 mm photo
          needs 413 × 531 pixels; print a 200-pixel-wide image at the same physical size and the
          printer stretches it to roughly 145 DPI — visibly soft, with pixelated edges around
          the face. Counters reject blurry prints, and re-printing costs more than starting
          from a sharp crop. Start from the original phone photo (not a WhatsApp-forwarded copy,
          which is usually compressed), crop with the face filling the guide oval, and export at
          300 DPI.
        </p>

        <h2 id="sheets">Print sheets: 4 × 6 vs A4</h2>
        <ul>
          <li>
            <strong>4 × 6 inch (photo paper / studio print):</strong> 8 copies of 35 × 45 mm in
            landscape. This is the cheapest studio option — one standard photo print, cut into
            eight.
          </li>
          <li>
            <strong>A4:</strong> up to 30 copies in portrait with default margins — sensible
            only if you genuinely need that many (school files, multiple applications). Glossy
            A4 photo paper at home costs more per sheet than a studio 4 × 6.
          </li>
          <li>
            <strong>Cut lines:</strong> use the sheet&apos;s guides and cut on the line; a photo
            trimmed 2–3 mm short on each side is no longer 35 × 45 mm and can be refused where
            size is checked with a template.
          </li>
        </ul>

        <h2 id="print-settings">Print at 100% — the setting that ruins sheets</h2>
        <p>
          The most common failure is not the crop, it is the print dialog.{" "}
          <strong>&quot;Fit to page&quot; / &quot;shrink to printable area&quot;</strong> scales
          the whole sheet down by a few percent, so every copy comes out smaller than 35 × 45
          mm. Choose <strong>100% / actual size</strong>, borderless if your printer offers it,
          and the correct paper size (4 × 6 vs A4) before printing. Afterwards, measure one copy
          with a ruler — 3.5 cm wide, 4.5 cm tall. Thirty seconds of checking beats a rejected
          form. If a studio prints for you, say &quot;actual size, do not fit to page&quot; and
          measure before you leave.
        </p>

        <h2 id="print-or-upload">Print or upload?</h2>
        <p>
          Most exam and government forms today want an <strong>uploaded file</strong> with KB
          and pixel limits, not a print — and several (SSC, JEE Main, UPSC) also capture a live
          photo in the portal. For uploads, use the{" "}
          <Link href="/tools/compress-image-to-kb">compress image to KB tool</Link> or the{" "}
          <Link href="/exams">exam photo &amp; signature size pages</Link> with limits from
          official notices. If your background is a coloured wall and the notice wants white,
          the <Link href="/tools/white-background-photo">white background photo maker</Link>{" "}
          replaces it on your device before you crop or compress. And for Aadhaar specifically,
          no print or upload exists at all — see the{" "}
          <Link href="/guides/aadhaar-photo-update">Aadhaar photo update guide</Link>.
        </p>
        <p lang="hi">
          यह गाइड{" "}
          <Link href="/hi/guides/passport-size-photo-printing-guide" hrefLang="hi">
            हिंदी में
          </Link>{" "}
          भी उपलब्ध है।
        </p>
      </ContentPage>
    </>
  );
}
