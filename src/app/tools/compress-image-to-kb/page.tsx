import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { ImageToKb } from "@/components/tools/ImageToKb";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("compress-image-to-kb")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Compress Image to 20, 50 or 100 KB Online",
  description:
    "Reduce a photo or signature to under 20, 50, 100 or 200 KB (or any size) for SSC, UPSC, bank and job forms. Automatic, free, and nothing is uploaded.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How does it hit the exact size?",
    answer:
      "It tries several JPG quality levels and keeps the highest one that fits under your limit. If even a low quality is too big, it shrinks the photo's pixel dimensions step by step until it fits, without letting quality drop so far that text or faces become hard to read.",
  },
  {
    question: "Will the file be exactly 50 KB?",
    answer:
      "It will be at or just under 50 KB, never over. Forms set a maximum, so being slightly under is what you want.",
  },
  {
    question: "Why is the result always a JPG?",
    answer:
      "Almost every Indian exam and government portal accepts JPG, and JPG photos are much smaller than PNG at the same quality. If you upload a PNG, it is converted, and transparent areas become white.",
  },
  {
    question: "My form says KB. Is that 1,000 or 1,024 bytes?",
    answer:
      "Portals differ, so this tool uses the stricter 1,000 bytes per KB. A file it makes for 50 KB is at most 50,000 bytes, which also fits a portal that counts 1 KB as 1,024 bytes.",
  },
  {
    question: "Can I resize a passport-size photo for a form?",
    answer:
      "Yes. Pick a passport-photo preset above — for example IBPS/SBI photo (20–50 KB at 200 × 230 pixels) or CTET photo (10–100 KB at 3.5 × 4.5 cm). Frame your face with the crop tool, or skip framing and the centre is used — never stretched either way. For any other form, choose its KB limit and, if it states a pixel size, set the max width.",
  },
  {
    question: "What size photo do I need for an Indian passport application?",
    answer:
      "None to upload. At a Passport Seva Kendra or Post Office Passport Seva Kendra your photograph is captured live, and passportindia.gov.in publishes no online photo-upload KB or pixel size — so there is no honest 'passport photo KB' preset, and sites inventing one should not be trusted. Only minors below 4 carry a printed 4.5 × 3.5 cm photo with a white background, and manual/other-centre applications affix the same printed size. Checked on passportindia.gov.in on 20 December 2026.",
  },
  {
    question: "What size photo and signature does a PAN card application need?",
    answer:
      "On Protean (formerly NSDL e-Gov), the scanned-upload spec is a colour JPEG photo of 2.5 × 3.5 cm at 200 DPI, max 20 KB, and a signature of 4.5 × 2 cm at 200 DPI, max 10 KB — both are presets above (197 × 276 and 354 × 157 pixels). Protean's e-Sign guide allows up to 50 KB each, so the stricter sizes pass both; the Aadhaar e-KYC route needs no upload at all. UTIITSL publishes no equivalent upload spec we could verify, so check its upload screen. Checked on Protean's official guidelines on 20 December 2026.",
  },
  {
    question: "My form gives a range, like 10–20 KB. What should I pick?",
    answer:
      "Use the form preset for your exam, or set the limit to the top of the range: the tool aims just under the maximum while staying above the minimum, and warns you if your image is too small to reach the minimum. Below-minimum files are rejected by portals such as SSC (10–20 KB signature) and RRB (30–49 KB signature) just as surely as oversized ones.",
  },
  {
    question: "Can I compress several photos at once?",
    answer:
      "Yes — choose or drop up to 10 images (HEIC iPhone photos included; they decode on your device) and they are processed one by one, each with its own download button, plus one ZIP download for the whole batch. Processing them sequentially keeps memory use low on budget Android phones. Nothing is uploaded.",
  },
  {
    question: "What size photo do I need to update my Aadhaar card photo?",
    answer:
      "None — there is no Aadhaar photo upload. UIDAI treats the photograph as biometric data, captured by an operator at an Aadhaar enrolment or update centre; online services cover address and document updates, not the photo. You don't need to prepare a file of any KB or pixel size, and you should not pay any website that claims to upload an Aadhaar photo for you. See UIDAI's own updating-data page for the official process.",
  },
  {
    question: "My result is below the minimum KB. What is padding?",
    answer:
      "Some portals reject files that are too small, and a tiny signature can't reach the minimum even at top quality. If that happens, the tool offers optional padding: harmless filler data added inside the JPG so its size reaches the minimum, with the image itself completely unchanged. It is clearly labelled, only happens when you tap the button, and the checklist then shows Pass. Starting from a larger, sharper scan is still the better fix where you can.",
  },
  {
    question: "Will the portal accept my photo? What are the photo checks?",
    answer:
      "Nobody can promise acceptance — the portal decides, and your notice's rules win. When you pick an exam preset, the tool also runs advisory checks on your original photo for the common rejection reasons: plain light background, blur, brightness, contrast, and face presence/size where your browser supports face detection (otherwise a manual framing guide). Warnings come with plain-language fixes, and everything runs on your device.",
  },
  {
    question: "Is my photo uploaded anywhere?",
    answer:
      "No. The resizing happens entirely in your browser, so your photo, signature or ID never leaves your device.",
  },
];

const howToSteps: string[] = [
  "Choose your photo or signature, drag it onto the box, or paste it with Ctrl+V. You can add up to 10 images at once.",
  "Pick your exam's form preset, the size limit your form asks for, or type your own.",
  "Optionally set a max width if the form also limits pixel size.",
  "Press the button, check the pass/fail checklist against your form rules, then download the JPG.",
];

export default function CompressImageToKbPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Compress Image to KB"
        description="Get your photo or signature under the exact size your form asks for, in one step."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Made for exam and job application forms
            </h2>
            <p>
              SSC, UPSC, IBPS, railway, PAN and university portals all reject photos and
              signatures above a size limit, usually somewhere between 10 KB and 200 KB. Instead of
              guessing quality settings and trying again, choose the limit and this tool finds the
              best-looking version that fits.
            </p>
            <p>
              The form presets above cover the common ones — SSC and RRB signatures, IBPS/SBI
              photo and signature at their exact pixel sizes, UPSC, JEE Main, NEET and CTET
              photos, the Protean PAN photo and signature, and the Sarathi driving licence photo
              (420 × 525 pixels, 10–20 KB) and signature (256 × 64 pixels, 10–20 KB) — including
              the minimum size some
              portals enforce. Indian passport applications have no photo upload (the PSK
              captures it live), so there is deliberately no passport preset. Applying for one of
              these exams? Each{" "}
              <Link href="/exams" className="text-blue-600 underline">
                exam page
              </Link>{" "}
              lists the official photo and signature limits and presets this tool to them.
            </p>
            <p>
              For tips on crop, format and why forms care about KB, read{" "}
              <a href="/guides/compress-image-to-50kb-100kb" className="text-blue-600 underline">
                how to compress an image to 50 KB or 100 KB
              </a>
              . If you&apos;d rather set the quality and size yourself, use the{" "}
              <a href="/tools/image-compressor" className="text-blue-600 underline">
                image compressor
              </a>
              . The result here is always a JPG; if your form needs PNG, use the{" "}
              <a href="/tools/image-format-converter" className="text-blue-600 underline">
                image format converter
              </a>
              . Signature photographed on paper with a grey background? The{" "}
              <a href="/tools/signature-cleaner" className="text-blue-600 underline">
                signature cleaner
              </a>{" "}
              whitens it, darkens the ink and resizes to your exam preset in one flow. Photo
              background not white enough for your notice? The{" "}
              <a href="/tools/white-background-photo" className="text-blue-600 underline">
                white background photo maker
              </a>{" "}
              replaces it on your device, then crops and resizes to the same presets.
            </p>
            <p>
              Applying for a driving licence or voter ID? The{" "}
              <Link href="/guides/driving-licence-photo-size" className="text-blue-600 underline">
                driving licence photo size guide
              </Link>{" "}
              states the official Sarathi limits the presets above use, and the{" "}
              <Link href="/guides/voter-id-photo-size" className="text-blue-600 underline">
                voter ID photo size guide
              </Link>{" "}
              explains why there is deliberately no voter ID KB preset — the Election Commission
              publishes a printed photo size, not an upload KB limit we could verify.
            </p>
            <p>
              Updating your Aadhaar card photo? There is no file to resize: UIDAI captures the
              photograph as a biometric at an enrolment centre, and online updates cover address
              and documents only — read{" "}
              <Link href="/guides/aadhaar-photo-update" className="text-blue-600 underline">
                how Aadhaar photo update actually works
              </Link>{" "}
              or see{" "}
              <a
                href="https://uidai.gov.in/en/updating-data-on-aadhaar"
                className="text-blue-600 underline"
                rel="noopener"
              >
                UIDAI&apos;s updating-data page
              </a>
              . Be wary of any site offering to upload an Aadhaar photo for a fee.
            </p>
            <p lang="hi">
              यह टूल{" "}
              <Link href="/hi/tools/compress-image-to-kb" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
          </>
        }
        faqs={faqs}
      >
        <ImageToKb allowBatch showFormPresets />
      </ToolPage>
    </>
  );
}
