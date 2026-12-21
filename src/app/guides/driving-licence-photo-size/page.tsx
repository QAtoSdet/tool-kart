import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

/**
 * Driving licence (Sarathi) photo/signature size — verified-figures page.
 *
 * Source read directly 21 December 2026: Sarathi "Photo and Signature Scan
 * & Upload Process", https://sarathi.parivahan.gov.in/sarathiservice/pdf/PhotoSign.pdf
 * - Photo: recent (within 6 months) passport-size colour picture, light-
 *   coloured preferably white background, look straight, glasses without
 *   reflections, no caps/hats/dark glasses (religious headwear allowed if
 *   face uncovered); width 35 mm (min 420 px) × height 45 mm (min 525 px),
 *   420 × 525 px preferred; file between 10 KB and 20 KB, JPG.
 * - Signature: sign on white paper with black pen, own signature only;
 *   256 × 64 px preferred; file between 10 KB and 20 KB, JPG; thumb
 *   impression for illiterate applicants (right thumb female, left male).
 * - Scan/capture minimum ~300 dpi, true colour, crop to edge then to final
 *   size; unclear face/signature may be rejected; re-upload allowed only
 *   before scrutiny completes.
 * State variation: Sarathi is run with state customisation and some states
 * capture photo/biometrics at the RTO; the guide says the state upload
 * screen prevails. No state-specific figure is stated without a source.
 */

const guide = getGuideBySlug("driving-licence-photo-size")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Short answer: photo 420 × 525 px, 10–20 KB JPG", href: "#short-answer" },
  { text: "Signature: 256 × 64 px, also 10–20 KB", href: "#signature" },
  { text: "How to make both files here", href: "#make" },
  { text: "State variations and RTO capture", href: "#states" },
  { text: "Rejection and re-upload rules", href: "#rejection" },
];

const faqs: FaqItem[] = [
  {
    question: "What is the driving licence photo size for Sarathi upload?",
    answer:
      "Sarathi's official Photo and Signature Scan & Upload Process (read on sarathi.parivahan.gov.in on 21 December 2026) specifies: recent (within 6 months) passport-size colour photo, 35 mm wide × 45 mm high — 420 × 525 pixels preferred — as a JPG file between 10 KB and 20 KB, on a light-coloured, preferably white, background. Look straight at the camera; no caps, hats or dark glasses.",
  },
  {
    question: "What is the Sarathi signature size?",
    answer:
      "256 × 64 pixels (preferred), JPG between 10 KB and 20 KB, signed by you on white paper with a black pen — the same official guideline. If you cannot sign, the guideline specifies a thumb impression instead: right thumb for female applicants, left thumb for male applicants.",
  },
  {
    question: "My photo is 500 KB. How do I get it to 10–20 KB at 420 × 525?",
    answer:
      "Use the compress image to KB tool and pick the Driving licence (Sarathi) photo preset — it crops to the 420 × 525 shape and searches JPG quality to land inside 10–20 KB, in your browser with no upload. Note the 10 KB minimum: a very plain photo can come out under 10 KB, in which case the tool's disclosed padding option can lift it into range.",
  },
  {
    question: "Does every state use the same Sarathi photo size?",
    answer:
      "Sarathi is the national portal, but services are customised by state and some states capture your photo and biometrics at the RTO instead of asking for an upload. Treat 420 × 525 px / 10–20 KB as the published national guideline, and follow the limit printed on your own state's upload screen if it differs — the screen prevails for your application.",
  },
  {
    question: "What happens if my photo or signature is unclear?",
    answer:
      "The guideline warns the application may be rejected if the face or signature is unclear, and re-upload is allowed only before the scrutiny process completes, in consultation with the approval authority. A sharp, recent photo and a bold black-pen signature are worth more than any file-size trick.",
  },
  {
    question: "Is the learner's licence photo size the same?",
    answer:
      "The same Sarathi upload guideline covers the online application photo and signature upload used for learner's licence and driving licence services on the portal. Your state's service flow may still differ — some take the photo at the RTO — so check the instructions shown for your state and service.",
  },
];

const howToSteps: string[] = [
  "Take a recent colour photo against a light, preferably white, background, looking straight at the camera, without a cap or dark glasses.",
  "Open the compress image to KB tool, choose the Driving licence (Sarathi) photo preset (420 × 525 px, 10–20 KB), frame your face and download the JPG.",
  "Sign on plain white paper with a black pen, photograph or scan it straight-on, and use the Sarathi signature preset (256 × 64 px, 10–20 KB) — or the signature cleaner — to make the second JPG.",
  "Upload both files at the Upload Photograph and Signature step of your Sarathi application, check the previews, and save. If your state screen shows different limits, follow the screen.",
];

export default function DrivingLicencePhotoSizeGuidePage() {
  return (
    <>
      <ArticleJsonLd
        title={guide.title}
        description={guide.description}
        path={path}
        datePublished={guide.datePublished}
        dateModified={guide.lastModified}
        faqs={faqs}
        howToSteps={howToSteps}
        howToName="How to make Sarathi driving licence photo and signature files"
      />
      <ContentPage
        slug={guide.slug}
        title={guide.title}
        description={guide.description}
        relatedToolSlug={guide.relatedToolSlug}
        toc={toc}
        faqs={faqs}
      >
        <h2 id="short-answer">Short answer: photo 420 × 525 px, JPG, 10–20 KB</h2>
        <p>
          Unlike voter ID, the driving licence upload <em>does</em> publish an exact digital spec.
          Sarathi&apos;s official{" "}
          <a href="https://sarathi.parivahan.gov.in/sarathiservice/pdf/PhotoSign.pdf" rel="noopener">
            Photo and Signature Scan &amp; Upload Process
          </a>{" "}
          (Ministry of Road Transport &amp; Highways portal; read 21 December 2026) asks for a{" "}
          <strong>
            recent (within 6 months) passport-size colour photograph, 35 mm wide × 45 mm high —
            420 × 525 pixels preferred — saved as a JPG between 10 KB and 20 KB
          </strong>
          , against a light-coloured, preferably white, background. Look straight at the camera
          with a relaxed face; glasses must show your eyes without reflections; caps, hats and
          dark glasses are not acceptable, though religious headwear is allowed if it does not
          cover your face. Scanning guidance in the same document: minimum about 300 dpi, true
          colour, crop to the edge of the photo and then to the final size.
        </p>
        <p>
          Both limits bite: over 20 KB is refused, and under 10 KB is also outside the stated
          range. That narrow window at 420 × 525 px is exactly what our preset targets.
        </p>

        <h2 id="signature">Signature: 256 × 64 px, also 10–20 KB</h2>
        <p>
          The signature is a separate upload with its own spec in the same guideline:{" "}
          <strong>sign on white paper with a black pen</strong> (your own signature only),{" "}
          <strong>256 × 64 pixels preferred, JPG between 10 KB and 20 KB</strong>. Applicants who
          cannot sign use a thumb impression instead — right thumb for women, left thumb for men,
          per the guideline. Sign wide rather than tall so the 4 : 1 strip is filled, and keep the
          pen strokes bold; a pale blue-ink signature often fails the preview.
        </p>

        <h2 id="make">How to make both files here (no upload)</h2>
        <ol>
          <li>
            <strong>Photo:</strong> open the{" "}
            <Link href="/tools/compress-image-to-kb">compress image to KB tool</Link> and choose
            the <em>Driving licence (Sarathi) photo — 10–20 KB, 420 × 525 px</em> preset. Frame
            your face, and the tool searches JPG quality to land inside 10–20 KB at exactly
            420 × 525. Background not light enough? Fix it first in the{" "}
            <Link href="/tools/white-background-photo">white background photo tool</Link> — face
            untouched, nothing uploaded.
          </li>
          <li>
            <strong>Signature:</strong> photograph your black-pen signature straight-on in even
            light, then use the <em>Sarathi signature</em> preset in the same tool, or the{" "}
            <Link href="/tools/signature-cleaner">signature cleaner</Link> to whiten the paper and
            darken the ink first.
          </li>
          <li>
            <strong>Upload:</strong> in your Sarathi application, use the Upload Photograph and
            Signature step, check both previews carefully, and save. Keep the originals until the
            licence is issued.
          </li>
        </ol>
        <p>
          Need printed passport-size copies as well? The{" "}
          <Link href="/tools/passport-size-photo">passport-size photo maker</Link> makes the same
          35 × 45 mm shape at 300 DPI with a print sheet, and the{" "}
          <Link href="/guides/passport-size-photo-printing-guide">printing guide</Link> explains
          DPI and 100% scale. Applying for a voter ID too? Its photo rule is different — print
          size only, no published KB limit — see the{" "}
          <Link href="/guides/voter-id-photo-size">voter ID photo size guide</Link>.
        </p>

        <h2 id="states">State variations and RTO capture — read your screen</h2>
        <p>
          Sarathi is the national portal for driving licence services, but states customise their
          flows: some show different limits on the upload screen, and some capture your photograph
          and biometrics at the RTO instead of taking an upload at all. We state the published
          national guideline above with its source and date; we do not invent per-state figures.
          <strong> If your state&apos;s upload screen shows different numbers, follow the
          screen</strong> — it is the validator your application actually faces.
        </p>

        <h2 id="rejection">Rejection and re-upload rules</h2>
        <p>
          The guideline is blunt: if the face in the photograph or the signature is unclear, the
          application may be rejected, and re-upload is allowed only before the scrutiny process
          completes, in consultation with the approval authority. So check the preview zoomed-in
          before saving — eyes clearly visible, no shadow across the signature, correct person,
          recent photo. A file that merely satisfies 10–20 KB but shows a blurred face still
          fails.
        </p>
        <p>
          <em>
            Tool Kart is not Sarathi, Parivahan or a government website. This guide summarises
            Sarathi&apos;s published upload guideline as read on 21 December 2026; the official
            portal and your state&apos;s upload screen prevail if anything differs.
          </em>
        </p>
        <p lang="hi">
          यह गाइड{" "}
          <Link href="/hi/guides/driving-licence-photo-size" hrefLang="hi" className="text-blue-600 underline dark:text-blue-400">
            हिंदी में
          </Link>{" "}
          भी उपलब्ध है।
        </p>
      </ContentPage>
    </>
  );
}
