import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug } from "@/lib/guides";

/**
 * Aadhaar photo update — the honest-answer page.
 *
 * Every UIDAI claim below was checked on uidai.gov.in on 20 December 2026:
 * - https://uidai.gov.in/en/updating-data-on-aadhaar (biometric = iris,
 *   fingerprints, facial photograph; online mode = address update on
 *   myAadhaar; centre updates via operator, acknowledgement with URN/EID;
 *   Aadhaar app services incl. mobile/address update; 10-year biometric
 *   update recommendation; children update at 5 and 15)
 * - https://uidai.gov.in/en/my-aadhaar (address update ₹75; photo biometric
 *   update at Seva Kendra, charges applied; book appointment)
 * - https://uidai.gov.in/en/aadhaar-seva-kendra (biometric update ₹125,
 *   free 5–7 / 15–17, free 7–15 till 30 Sep 2027; demographic ₹75, free with
 *   biometric; PoI/PoA document update ₹75 at centre, free on myAadhaar
 *   till 14 Jun 2027)
 * No KB/pixel "Aadhaar photo size" exists in these sources — do not add one.
 */

const guide = getGuideBySlug("aadhaar-photo-update")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Short answer: no online photo upload", href: "#short-answer" },
  { text: "How to update your Aadhaar photo at a centre", href: "#centre-steps" },
  { text: "What it costs (official UIDAI charges)", href: "#cost" },
  { text: "What you CAN update online", href: "#online" },
  { text: "Beware paid “photo upload” sites", href: "#warning" },
  { text: "Need a photo for a different form?", href: "#other-forms" },
];

const faqs: FaqItem[] = [
  {
    question: "Can I update my Aadhaar card photo online?",
    answer:
      "No. UIDAI treats the photograph as biometric data, along with fingerprints and iris. There is no online photo upload on myAadhaar or the Aadhaar app — the photo is captured live by an operator at an Aadhaar Seva Kendra or enrolment/update centre. Anyone offering to upload your Aadhaar photo for a fee cannot do what they claim.",
  },
  {
    question: "What size photo do I need for Aadhaar — how many KB or pixels?",
    answer:
      "None. Because there is no upload, UIDAI publishes no KB or pixel size for an Aadhaar photo. Sites quoting an “Aadhaar photo size” are inventing it. You do not need to prepare, resize or compress any file before a centre visit.",
  },
  {
    question: "How much does an Aadhaar photo (biometric) update cost?",
    answer:
      "₹125 at an Aadhaar centre, per UIDAI's published charges (checked 20 December 2026). It is free the first time between ages 5–7 and between 15–17, and free between ages 7–15 until 30 September 2027. A demographic change (name, address, date of birth, gender, mobile, email) done at the same time as a biometric update is free; done separately it costs ₹75.",
  },
  {
    question: "What can I update in Aadhaar online?",
    answer:
      "Address update is available on the myAadhaar portal (₹75, with OTP on your registered mobile and an address-proof upload), and submitting proof-of-identity and proof-of-address documents on myAadhaar is free until 14 June 2027. UIDAI also lists mobile number and address update in the Aadhaar app. Name, date of birth, gender, email and all biometrics including the photo are updated at a centre.",
  },
  {
    question: "Do children need their Aadhaar photo updated?",
    answer:
      "Yes. Biometrics including the photo are updated when a child turns 5 and again at 15 (the mandatory biometric update). It is free between ages 5–7 and 15–17, and UIDAI has made it free between 7–15 until 30 September 2027. For adults enrolled after 15, UIDAI recommends updating biometrics every 10 years.",
  },
  {
    question: "How do I track my Aadhaar update after visiting a centre?",
    answer:
      "Keep the acknowledgement receipt the operator gives you — it carries an Update Request Number (URN) or Enrolment ID (EID) that can be tracked through UIDAI's status services on myAadhaar.",
  },
];

const howToSteps: string[] = [
  "Book an appointment at an Aadhaar Seva Kendra through UIDAI's website, or visit an Aadhaar enrolment/update centre.",
  "Tell the operator you want a biometric (photo) update. Carry your Aadhaar number; if you are also changing name, address or date of birth, carry the original supporting documents.",
  "The operator authenticates you and captures your photograph live, along with fingerprints and iris if needed. Check the details on screen before confirming.",
  "Pay the official fee (₹125 for a biometric update; free in the child age windows UIDAI lists) and keep the acknowledgement receipt with its URN/EID to track the update.",
];

export default function AadhaarPhotoUpdateGuidePage() {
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
        howToName="How to update your Aadhaar photo at an Aadhaar centre"
      />
      <ContentPage
        slug={guide.slug}
        title={guide.title}
        description={guide.description}
        relatedToolSlug={guide.relatedToolSlug}
        toc={toc}
        faqs={faqs}
      >
        <h2 id="short-answer">Short answer: no online photo upload exists</h2>
        <p>
          <strong>
            You cannot change your Aadhaar card photo online, and there is no photo file to prepare.
          </strong>{" "}
          UIDAI classifies the photograph as <em>biometric</em> information — the same category as
          fingerprints and iris scans — and biometrics are captured live by an operator at an Aadhaar
          Seva Kendra or enrolment/update centre. The myAadhaar portal&apos;s online mode covers
          address update; it has no photo upload, and neither does the Aadhaar app.
        </p>
        <p>
          That also means there is <strong>no official “Aadhaar photo size” in KB or pixels</strong>.
          If a website gives you dimensions to resize a photo to for Aadhaar, it made them up —
          UIDAI publishes no such specification because no file is ever uploaded. Don&apos;t pay for
          one, and don&apos;t upload your photo and Aadhaar details to such a site.
        </p>

        <h2 id="centre-steps">How to update your Aadhaar photo at a centre</h2>
        <ol>
          <li>
            <strong>Book or walk in.</strong> UIDAI lets you schedule a visit to an Aadhaar Seva
            Kendra from its website (see{" "}
            <a href="https://uidai.gov.in/en/my-aadhaar" rel="noopener">
              UIDAI&apos;s My Aadhaar page
            </a>
            ), or visit an Aadhaar enrolment/update centre.
          </li>
          <li>
            <strong>Ask for a biometric update.</strong> Carry your Aadhaar number. A photo-only
            update needs no photo from you — the operator takes it there. If you are also changing
            your name, address, date of birth or other demographic details, carry the original
            supporting proof-of-identity / proof-of-address documents; the operator collects and
            verifies them at the centre.
          </li>
          <li>
            <strong>Photo captured live.</strong> The operator authenticates you biometrically and
            captures the photograph (and fingerprints/iris where needed). Look at the screen and
            check your details before the request is submitted.
          </li>
          <li>
            <strong>Pay and keep the receipt.</strong> You get an acknowledgement with an Update
            Request Number (URN) or Enrolment ID (EID) — keep it to track the update status through
            UIDAI&apos;s services.
          </li>
        </ol>
        <p>
          Children&apos;s biometrics, including the photo, are updated at age 5 and again at 15. For
          adults who enrolled after 15, UIDAI recommends refreshing biometrics every 10 years, and
          sooner if authentication keeps failing or your appearance has changed a lot.
        </p>

        <h2 id="cost">What it costs (official UIDAI charges)</h2>
        <ul>
          <li>
            <strong>Biometric update (photo, fingerprints, iris): ₹125.</strong> Free the first time
            between ages 5–7, free between 15–17, and free between 7–15 until 30 September 2027.
          </li>
          <li>
            <strong>Demographic update</strong> (name, gender, date of birth, address, mobile,
            email): <strong>₹75</strong> on its own, <strong>free</strong> when done at the same
            time as a biometric update — so if you need both, do them in one visit.
          </li>
          <li>
            <strong>Document update</strong> (submitting proof of identity and address): ₹75 at a
            centre, <strong>free on the myAadhaar portal until 14 June 2027</strong>.
          </li>
        </ul>
        <p>
          Charges as published by UIDAI and checked on 20 December 2026 — confirm the current fee on{" "}
          <a href="https://uidai.gov.in/en/aadhaar-seva-kendra" rel="noopener">
            UIDAI&apos;s Aadhaar Seva Kendra page
          </a>{" "}
          before you go, and pay only the official fee at the centre.
        </p>

        <h2 id="online">What you CAN update online</h2>
        <ul>
          <li>
            <strong>Address</strong> — on the myAadhaar portal for ₹75: log in with your Aadhaar
            number and the OTP sent to your registered mobile, then upload a supporting
            address-proof document. UIDAI also lists address update in the Aadhaar app.
          </li>
          <li>
            <strong>Proof documents</strong> — submitting proof of identity and proof of address on
            myAadhaar is free until 14 June 2027.
          </li>
          <li>
            <strong>Mobile number</strong> — UIDAI lists mobile number update among the Aadhaar
            app&apos;s services; it can also be done at a centre as a demographic update. Check the
            app for what is currently offered.
          </li>
          <li>
            <strong>At a centre only:</strong> photo, fingerprints, iris, and demographic changes
            such as name, date of birth, gender and email.
          </li>
        </ul>
        <p>
          Official process details:{" "}
          <a href="https://uidai.gov.in/en/updating-data-on-aadhaar" rel="noopener">
            UIDAI — Updating Data on Aadhaar
          </a>
          .
        </p>

        <h2 id="warning">Beware paid “Aadhaar photo upload” sites</h2>
        <p>
          Because “aadhar card photo update” is searched so often, some sites sell exactly the
          impossible: an online Aadhaar photo change, sometimes with a made-up KB/pixel size and a
          payment page. UIDAI has no such service for them to use. At best you lose the fee; at
          worst you hand your Aadhaar number, photo and documents to strangers. The only routes are
          UIDAI&apos;s own portal/app for the online updates above and a physical centre for the
          photo.
        </p>

        <h2 id="other-forms">Need a photo for a different form?</h2>
        <p>
          Many people searching this actually need a photo or signature file for an exam, job or
          other application — those <em>do</em> have real size limits. For those, use the{" "}
          <Link href="/tools/compress-image-to-kb">compress image to KB tool</Link> (exact min–max KB
          and pixel sizes, free, nothing uploaded), the{" "}
          <Link href="/tools/signature-cleaner">signature cleaner</Link> for a photographed
          signature, and the <Link href="/exams">exam photo &amp; signature size pages</Link> for
          limits taken from official notices. Just don&apos;t use them “for Aadhaar” — there is
          nothing to upload there.
        </p>
        <p>
          <em>
            Tool Kart is not UIDAI or a government website. This guide summarises UIDAI&apos;s
            public pages as checked on 20 December 2026; UIDAI&apos;s own pages prevail if anything
            differs.
          </em>
        </p>
        <p lang="hi">
          यह गाइड{" "}
          <Link href="/hi/guides/aadhaar-photo-update" hrefLang="hi" className="text-blue-600 underline">
            हिंदी में
          </Link>{" "}
          भी उपलब्ध है।
        </p>
      </ContentPage>
    </>
  );
}
