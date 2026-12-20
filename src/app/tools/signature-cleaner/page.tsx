import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { SignatureCleanerTool } from "@/components/tools/SignatureCleanerTool";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("signature-cleaner")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Signature Cleaner & Resizer — SSC Signature Size",
  description:
    "Clean a photographed signature and resize it to your exam limits: SSC 10–20 KB, IBPS 140 × 60 px, RRB 30–49 KB. Free, private, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I make my signature 10–20 KB for SSC?",
    answer:
      "Sign on plain white paper, photograph or scan it, add it above and keep the SSC signature preset selected. The cleaner whitens the background and darkens the ink, then the resizer makes a JPG inside 10–20 KB and shows a pass/fail checklist before you download.",
  },
  {
    question: "Why was my signature rejected even though the size was right?",
    answer:
      "Common reasons are a grey or shadowed background, faint ink, the signature touching the edges, or capital/block letters where the notice asks for running handwriting (SSC, RRB Group D and NICL all say this). Cleaning, trimming and framing fix the first three; only re-signing fixes the last.",
  },
  {
    question: "Should I sign in blue or black ink?",
    answer:
      "Follow your notice: UPSC and NICL ask for black ink, RRB Group D black ink only, while KEAM and TNPSC accept black or blue. When the notice doesn't say, black on plain white paper photographs and scans most clearly.",
  },
  {
    question: "My result is below the minimum KB. What is padding?",
    answer:
      "Some portals reject files that are too small, and a clean signature compresses very small. If that happens, the tool offers optional, clearly labelled padding — harmless filler inside the JPG so its size reaches the minimum, with the image itself unchanged. It only happens if you tap the button.",
  },
  {
    question: "Is my signature uploaded anywhere?",
    answer:
      "No. Cleaning, cropping and resizing all happen in your browser, so your signature never leaves your device. That matters: a signature image is exactly the kind of file you should not hand to a random website.",
  },
  {
    question: "Can I use this for a photo as well?",
    answer:
      "This tool is tuned for ink on paper. For photos use compress image to KB, which has the photo presets and face framing.",
  },
];

const howToSteps: string[] = [
  "Sign on plain white paper in the ink your notice asks for, then photograph or scan it straight-on in good light.",
  "Add the photo above — choose it, take it with the camera, drag it in, or paste it.",
  "Adjust background whitening and ink darkness until the paper looks white and the strokes look solid; keep margin trimming on.",
  "Pick your exam preset (SSC is selected by default), frame the signature if needed, and press the resize button.",
  "Check the pass/fail checklist — size, dimensions, JPG — then download and upload that file to the portal.",
];

export default function SignatureCleanerPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Signature Cleaner & Resizer"
        description="Turn a phone photo of your signature into a clean JPG at your exam's exact KB and pixel limits."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              From paper photo to portal-ready signature
            </h2>
            <p>
              Most signature rejections are not about the signature — they are about the photo of
              it: grey paper, a shadow across the page, faint ink, or a file that is somehow both
              too big and below the portal&apos;s minimum. This tool fixes the whole chain in one
              place: whiten the background, darken the ink, trim the empty margins, frame it, then
              resize to the exact range your exam asks for, with a checklist that proves the result
              fits before you upload.
            </p>
            <p>
              Presets come from the conducting bodies&apos; own notices, the same sourced data as
              our{" "}
              <Link href="/exams" className="text-blue-600 underline">
                exam photo and signature pages
              </Link>
              : SSC 10–20 KB, RRB NTPC 30–49 KB, RRB Group D 30–50 KB at 140 × 60 px, IBPS/SBI and
              NICL 10–20 KB at 140 × 60 px, UPSC triple signature 20–100 KB, JEE Main and NEET
              10–100 KB, CTET 3–30 KB at 3.5 × 1.5 cm, KEAM 150 × 100 px, and TNPSC Group 4
              10–20 KB at 230 × 75 px. Where a notice states an exact pixel size, the output is
              made at exactly that size — framed by you, never stretched.
            </p>
            <p>
              For the best starting point: sign wide rather than tall, in running handwriting (not
              capitals) unless your notice says otherwise, on plain white paper with no lines.
              Photograph it straight-on in daylight without flash glare, filling as much of the
              frame as you can. If the cleaned result still looks grey, raise the whitening; if
              faint strokes start disappearing, lower it and raise ink darkness instead.
            </p>
            <p>
              Preparing the photo too? Use{" "}
              <Link href="/tools/compress-image-to-kb" className="text-blue-600 underline">
                compress image to KB
              </Link>{" "}
              with your exam&apos;s photo preset, and read{" "}
              <Link href="/guides/compress-image-to-50kb-100kb" className="text-blue-600 underline">
                how to compress an image for an online form
              </Link>{" "}
              for the general method.
            </p>
            <p lang="hi">
              यह टूल{" "}
              <Link href="/hi/tools/signature-cleaner" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है। Signature ko 20 KB kaise karein? Upar photo choose karein, apni exam ka
              preset chunein, aur checklist me Pass dekh kar download karein — signature upload
              nahi hota, sab kuch aapke phone par hi hota hai.
            </p>
          </>
        }
        faqs={faqs}
      >
        <SignatureCleanerTool />
      </ToolPage>
    </>
  );
}
