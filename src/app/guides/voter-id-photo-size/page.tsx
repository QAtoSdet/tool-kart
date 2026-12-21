import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

/**
 * Voter ID (Form 6) photo size — verified-figures-only page.
 *
 * Checked 21 December 2026 on official ECI sources:
 * - https://voters.eci.gov.in/guidelines/Form-6_en.pdf — "A recent good
 *   quality passport size unsigned colour photograph (4.5cm X 3.5cm) with
 *   white background should be pasted in the space provided. Eyes must be
 *   open and both edges of face must be clearly visible."
 * - https://www.eci.gov.in/faq/en/how-to-register/ — Form 6 online at
 *   voters.eci.gov.in / Voter Helpline app, or offline via ERO/AERO/BLO;
 *   helpline 1950.
 * The voters portal is a JavaScript app; its upload-field label (file type
 * / maximum size) could not be read directly from an official page in this
 * check, and the Form 6 guidelines publish no KB/pixel upload limit. So
 * this guide states NO KB figure and ships NO compress preset for voter ID
 * — the same refusal as Aadhaar/passport-seva. If a future check reads the
 * portal label directly, add the figure date-stamped as portal-observed.
 */

const guide = getGuideBySlug("voter-id-photo-size")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Short answer: 4.5 × 3.5 cm on white", href: "#short-answer" },
  { text: "Print size vs online upload: what ECI does and doesn't publish", href: "#upload" },
  { text: "How to prepare the photo", href: "#prepare" },
  { text: "Form 6, Form 8 and the BLO check", href: "#forms" },
  { text: "Beware invented KB sizes", href: "#warning" },
];

const faqs: FaqItem[] = [
  {
    question: "What is the voter ID photo size for Form 6?",
    answer:
      "ECI's Form 6 guidelines ask for a recent, good-quality, unsigned, passport-size colour photograph of 4.5 cm × 3.5 cm (45 mm tall × 35 mm wide) with a white background, eyes open and both edges of the face clearly visible (checked on voters.eci.gov.in on 21 December 2026). That is the size to prepare, whether you paste it on a paper form or upload it online.",
  },
  {
    question: "What is the voter ID photo size in KB or pixels?",
    answer:
      "ECI publishes no KB or pixel limit for the Form 6 photo in its guidelines that we could verify on an official page (checked 21 December 2026). The online form's upload field may show its own file-type/size label when you apply — follow that label on the day. KB ranges quoted by resizer sites (10–50 KB, 20–200 KB and so on) are not from an ECI source we could find, so we do not repeat one as a rule and offer no voter-ID preset.",
  },
  {
    question: "Does the voter ID photo need a white background?",
    answer:
      "Yes. The Form 6 guidelines say white background, unsigned (do not sign across the photo), colour, recent, with eyes open and both edges of the face clearly visible. A plain white wall in daylight works; if your background is coloured, the white-background photo tool can replace it in your browser without uploading your face.",
  },
  {
    question: "How do I apply for a voter ID (Form 6)?",
    answer:
      "Online at voters.eci.gov.in or through the Voter Helpline app, or offline: Form 6 is available free at Electoral Registration Officer / Assistant ERO / Booth Level Officer offices and can be filed in person, by post, or handed to your BLO (ECI, checked 21 December 2026). You need proof of age and proof of ordinary residence along with the photograph. ECI's helpline is 1950.",
  },
  {
    question: "Will someone verify my photo or visit my home?",
    answer:
      "Field verification is part of the process: ECI's guidelines note necessary field verification in some cases, and applications are checked by the registration machinery (ERO/AERO/BLO) before enrolment. Use a recent photo that actually looks like you — an old or heavily edited photo invites a query or rejection at verification, whatever its file size.",
  },
  {
    question: "I need to change my photo on an existing voter ID. Which form?",
    answer:
      "Corrections and replacement EPIC are handled through Form 8 on the voters portal (shifting residence, correction of entries, replacement of EPIC, PwD marking), per ECI's published list of online services. The same photograph standard applies: recent, unsigned, colour, 4.5 × 3.5 cm, white background. Check the Form 8 upload label for any file limit shown there.",
  },
];

const howToSteps: string[] = [
  "Take a recent colour photo against a plain white background, facing the camera, eyes open, both edges of the face visible, and do not sign on it.",
  "Crop it to the Form 6 shape — 3.5 cm wide × 4.5 cm tall (the passport-size photo maker does this at 300 DPI, 413 × 531 px, in your browser).",
  "For the paper form, print at 100% / actual size so it measures 3.5 × 4.5 cm and paste it in the space provided.",
  "For the online form at voters.eci.gov.in, upload the JPG and follow any file-size label the upload field shows that day — ECI's guidelines publish no KB limit.",
];

export default function VoterIdPhotoSizeGuidePage() {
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
        howToName="How to prepare a voter ID (Form 6) photograph"
      />
      <ContentPage
        slug={guide.slug}
        title={guide.title}
        description={guide.description}
        relatedToolSlug={guide.relatedToolSlug}
        toc={toc}
        faqs={faqs}
      >
        <h2 id="short-answer">Short answer: 4.5 × 3.5 cm, white background, unsigned</h2>
        <p>
          The Election Commission&apos;s Form 6 guidelines state the photograph rule in one
          sentence:{" "}
          <strong>
            a recent, good-quality, passport-size, unsigned colour photograph (4.5 cm × 3.5 cm)
            with a white background
          </strong>
          , eyes open and both edges of the face clearly visible (
          <a href="https://voters.eci.gov.in/guidelines/Form-6_en.pdf" rel="noopener">
            ECI Form 6 guidelines, voters.eci.gov.in
          </a>
          , checked 21 December 2026). Read the dimensions as a portrait photo:{" "}
          <strong>3.5 cm wide × 4.5 cm tall</strong> — the standard Indian passport-size print.
          &ldquo;Unsigned&rdquo; means do not sign across the photograph.
        </p>

        <h2 id="upload">Print size vs online upload: what ECI does and doesn&apos;t publish</h2>
        <p>
          The 4.5 × 3.5 cm figure is a <em>print</em> size from the paper-form guidelines. For the
          online Form 6 at{" "}
          <a href="https://voters.eci.gov.in/" rel="noopener">
            voters.eci.gov.in
          </a>{" "}
          (or the Voter Helpline app), ECI&apos;s published guidelines give{" "}
          <strong>no KB range and no pixel dimensions</strong> that we could verify on an official
          page in our 21 December 2026 check — the portal itself is an app whose upload-field
          label we could not read directly. So this guide deliberately states no KB figure, and
          our compress tool has <strong>no voter-ID preset</strong>: a preset built on an
          unverified number would be an invented spec.
        </p>
        <p>
          In practice: prepare a clear JPG cropped to the 3.5 × 4.5 cm shape and, when you apply,
          follow whatever file-type or size label the upload field shows that day — that label,
          not any resizer site, is the authority for the online form. If the portal rejects a very
          large phone photo, shrink it with the{" "}
          <Link href="/tools/compress-image-to-kb">compress image to KB tool</Link> to a size the
          label accepts, keeping the 3.5 : 4.5 shape.
        </p>

        <h2 id="prepare">How to prepare the photo</h2>
        <ol>
          <li>
            <strong>Shoot on white.</strong> Stand facing a plain white wall in even daylight,
            look at the camera, eyes open, full face with both edges visible. No cap or dark
            glasses; keep it recent and unedited — it must look like you at verification.
          </li>
          <li>
            <strong>Crop to shape.</strong> The{" "}
            <Link href="/tools/passport-size-photo">passport-size photo maker</Link> crops to
            35 × 45 mm at 300 DPI (413 × 531 px) and can lay out a print sheet — the same shape
            Form 6 wants. Background not white? The{" "}
            <Link href="/tools/white-background-photo">white background photo tool</Link>{" "}
            replaces it on your device; your face is never uploaded.
          </li>
          <li>
            <strong>Print or upload.</strong> Paper form: print at 100% / actual size, measure
            3.5 × 4.5 cm, paste in the box (see the{" "}
            <Link href="/guides/passport-size-photo-printing-guide">
              passport-size printing guide
            </Link>
            ). Online form: upload the JPG and obey the upload field&apos;s own label.
          </li>
        </ol>

        <h2 id="forms">Form 6, Form 8 and the BLO check</h2>
        <p>
          Form 6 is for new enrolment; ECI also lists Form 8 online for shifting residence,
          correction of entries and replacement of EPIC, so an existing voter changing a photo
          uses Form 8, not a fresh Form 6. Offline, Form 6 is free at ERO/AERO/BLO offices and can
          be filed in person, by post, or handed to your Booth Level Officer; ECI&apos;s helpline
          is <strong>1950</strong> (
          <a href="https://www.eci.gov.in/faq/en/how-to-register/" rel="noopener">
            ECI — How to Register to Vote
          </a>
          ). Enrolment is verified by the registration machinery before the EPIC is issued and
          delivered by post, so a recent, recognisable photo matters more than any file-size
          trick.
        </p>

        <h2 id="warning">Beware invented KB sizes</h2>
        <p>
          Search &ldquo;voter id photo size in kb&rdquo; and you will find confident ranges —
          10–50 KB here, 20–200 KB there — none of which we could trace to an ECI page. Some may
          copy an old portal label; some are simply made up, like the invented &ldquo;Aadhaar
          photo size&rdquo; our{" "}
          <Link href="/guides/aadhaar-photo-update">Aadhaar photo guide</Link> warns about. A file
          inside someone&apos;s invented range usually still uploads, which is why the myth
          survives — but do not pay for it, and do not upload your photo and ID documents to a
          stranger&apos;s server to achieve it. For a form that <em>does</em> publish a KB limit,
          like the driving licence (Sarathi: 10–20 KB, 420 × 525 px — see our{" "}
          <Link href="/guides/driving-licence-photo-size">driving licence photo guide</Link>), we
          state the figure with its official source and date.
        </p>
        <p>
          <em>
            Tool Kart is not the Election Commission or a government website. This guide summarises
            ECI&apos;s public Form 6 guidelines as checked on 21 December 2026; ECI&apos;s own
            pages and the upload label on the day you apply prevail if anything differs.
          </em>
        </p>
        <p lang="hi">
          यह गाइड{" "}
          <Link href="/hi/guides/voter-id-photo-size" hrefLang="hi" className="text-blue-600 underline dark:text-blue-400">
            हिंदी में
          </Link>{" "}
          भी उपलब्ध है।
        </p>
      </ContentPage>
    </>
  );
}
