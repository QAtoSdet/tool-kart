import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { WhiteBackgroundPhoto } from "@/components/tools/WhiteBackgroundPhoto";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("white-background-photo")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "White Background Photo Maker, Free",
  description:
    "Change your photo background to plain white for exam forms, then crop and resize to your preset KB. Free, in your browser — photo never uploads.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I make my photo background white for an exam form?",
    answer:
      "Add your photo, keep White selected, adjust the removal strength until the old background is gone but your hair and clothes are intact, fix any edges with the erase/restore brush, then pick your exam preset below, frame your face and download the JPG. Everything runs in your browser — no upload, no watermark, no sign-up.",
  },
  {
    question: "Is my photo uploaded to a server, like remove.bg?",
    answer:
      "No. Popular background removers upload your photo to their servers. This tool changes the background entirely on your device, so your face photo never leaves your phone. That matters for ID-style photos you would not want stored anywhere else.",
  },
  {
    question: "Will an edited-background photo be rejected?",
    answer:
      "It can be, if the face itself is altered. This tool changes only the background and never retouches, reshapes or beautifies your face — keep it that way, and check your notice: most ask for a recent photo on a plain white background with your face filling most of the frame. Some exams (SSC, RRB) capture the photo live in the portal instead of accepting an upload, and compare it with your ID, so an old or edited-looking photo is risky there.",
  },
  {
    question: "The edges look rough around my hair or glasses. What can I do?",
    answer:
      "Lower the removal strength a little, raise edge softness, and use the restore brush to bring back hair or glasses the tool removed, or the erase brush for leftover background. Honestly, this tool works best against a plain, even-coloured wall: busy backgrounds, flyaway hair, transparent glasses and white clothes on a white wall are hard for any automatic tool — retaking against a plainer background usually beats fixing.",
  },
  {
    question: "Can I get a light blue or transparent background instead?",
    answer:
      "Yes — light grey, light blue and transparent (PNG) are one tap away. But exam notices in India ask for plain white; only use a coloured background if your notice, college or studio explicitly allows it. Transparent PNG is for general use (documents, ID cards, design), not exam uploads, which want JPG.",
  },
  {
    question: "What size should the final photo be?",
    answer:
      "Whatever your notice says — pick the matching preset in step 2 (for example IBPS/SBI 20–50 KB at 200 × 230 px, CTET 10–100 KB at 413 × 531 px, PAN up to 20 KB) and the checklist confirms KB, pixels and format. The CTET size is exactly 35 × 45 mm, the passport size; for printed copies use the passport-size photo maker and its print sheet.",
  },
];

const howToSteps: string[] = [
  "Add your photo — upload, camera, paste or drag & drop (HEIC works).",
  "Keep White selected and adjust removal strength and edge softness.",
  "Fix edges with the erase/restore brush; compare before/after with the slider.",
  "Download the full-size JPG, or continue to step 2 for your form.",
  "Pick your exam preset, frame your face with the guide, and make the JPG — the checklist confirms size and format.",
];

export default function WhiteBackgroundPhotoPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="White Background Photo Maker"
        description="Turn any plain-background photo into an exam-ready white-background photo — privately, in your browser, nothing uploaded."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              White background, without uploading your face
            </h2>
            <p>
              Exam notices keep asking for the same thing: a recent colour photo against a plain
              white background, face filling most of the frame. Most people have a good photo
              against a coloured wall, a curtain or a studio backdrop — and the popular background
              removers want you to upload that face photo to their servers. This tool does the
              whole job on your device: it finds the background from the photo&apos;s edges, replaces
              it with clean white (or light grey, light blue or transparent), lets you fix edges
              with a brush, then hands the photo to the same crop, preset and checklist pipeline as{" "}
              <Link href="/tools/compress-image-to-kb" className="text-blue-600 underline dark:text-blue-400">
                Compress Image to KB
              </Link>{" "}
              so the final JPG matches your notice&apos;s KB and pixel limits.
            </p>
            <p>
              Honest limits: it works best when the old background is one fairly even colour.
              Busy backgrounds, flyaway hair and white clothes against a white wall need the brush
              or a retake. Only the background changes — your face is never retouched — and you
              should still check your notice, because some exams capture the photo live instead of
              accepting an upload. Need printed copies? The{" "}
              <Link href="/tools/passport-size-photo" className="text-blue-600 underline dark:text-blue-400">
                passport-size photo maker
              </Link>{" "}
              makes 35 × 45 mm photos and a print sheet. Signature to clean as well? The{" "}
              <Link href="/tools/signature-cleaner" className="text-blue-600 underline dark:text-blue-400">
                signature cleaner
              </Link>{" "}
              whitens and resizes it. Not sure of your exam&apos;s exact limits? Check the{" "}
              <Link href="/exams" className="text-blue-600 underline dark:text-blue-400">
                exam photo &amp; signature sizes
              </Link>{" "}
              first.
            </p>
          </>
        }
        faqs={faqs}
      >
        <WhiteBackgroundPhoto />
      </ToolPage>
    </>
  );
}
