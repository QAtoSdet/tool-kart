import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PassportPhotoTool } from "@/components/tools/PassportPhotoTool";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("passport-size-photo")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Passport-Size Photo Maker + Print Sheet",
  description:
    "Make a 35 × 45 mm passport-size photo at 300 DPI (413 × 531 px) plus a print sheet for 4 × 6 inch paper or A4. Free, private, no upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "What is the passport-size photo size in India?",
    answer:
      "The common printed size is 3.5 cm wide × 4.5 cm tall (35 × 45 mm), which is 413 × 531 pixels at 300 DPI. That is the size schools, offices and most forms mean by “passport-size photo”, and it is this tool's default. It is a print size — see the next answer for actual passport applications.",
  },
  {
    question: "Can I use this photo for my Indian passport application?",
    answer:
      "There is nothing to upload. At a Passport Seva Kendra or Post Office Passport Seva Kendra your photograph is captured live, and passportindia.gov.in publishes no online photo-upload KB or pixel size — so no website can honestly sell you a “passport upload size”. Only minors below 4 carry a printed 4.5 × 3.5 cm photo with a white background, and manual/other-centre applications affix the same printed size. Note the order there is height × width — 3.5 cm wide × 4.5 cm tall, a portrait photo, which is exactly this tool's 35 × 45 mm preset; do not print it landscape. This tool makes exactly that print size. Checked on passportindia.gov.in on 20 December 2026.",
  },
  {
    question: "How many passport-size photos fit on a 4 × 6 inch sheet?",
    answer:
      "Eight copies of 35 × 45 mm, with the sheet turned landscape — that is the layout this tool chooses automatically. On A4 you get many more (30 in portrait with the default margins). Print at 100% / actual size, not “fit to page”, or every copy shrinks below 35 × 45 mm.",
  },
  {
    question: "How do I get a white background without an app?",
    answer:
      "Shoot against a plain light wall in daylight, facing a window, with no shadow behind your head — that beats any filter. If the background is already near-white, the optional whitening above flattens it toward white. It is a simple threshold, not AI background removal, so it cannot remove a coloured or busy background; retaking the photo is the honest fix there.",
  },
  {
    question: "My form wants the photo under 50 KB. What do I do?",
    answer:
      "Turn on “Also fit the single photo under a KB limit” and type the limit — only the JPG quality changes, the 413 × 531 pixel size stays exact. If your exam states its own photo rules (IBPS 200 × 230 px, CTET 3.5 × 4.5 cm, PAN 197 × 276 px), use compress image to KB with that exam's preset instead, and check the official limits on our exam pages.",
  },
  {
    question: "Is my photo uploaded anywhere?",
    answer:
      "No. Cropping, whitening, resizing and sheet layout all happen in your browser, so your face photo never leaves your device. That matters: an ID-style photo is exactly the file you should not hand to a random website.",
  },
];

const howToSteps: string[] = [
  "Stand against a plain light wall in daylight, face the camera, and take or choose a photo with space above your head.",
  "Add it above — choose it, take it with the camera, drag it in, or paste it.",
  "Keep the passport-size print preset (35 × 45 mm) or pick PAN, stamp, 2 × 2 inch or a custom size; frame your face inside the oval guide.",
  "Choose the print sheet — 4 × 6 inch photo paper or A4 — the number of copies, and cut lines on or off.",
  "Press “Make photo + print sheet”, check the checklist (exact pixels, 300 DPI, JPG), then download the single photo and the sheet and print at 100% size.",
];

export default function PassportSizePhotoPage() {
  return (
    <>
      <ToolJsonLd
        name={tool.name}
        description={tool.description}
        path={path}
        faqs={faqs}
        howToSteps={howToSteps}
      />
      <ToolPage
        slug={tool.slug}
        title="Passport-Size Photo Maker & Print Sheet"
        description="Crop a photo to 35 × 45 mm at 300 DPI and print a sheet of copies on 4 × 6 inch paper or A4 — without uploading your face anywhere."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Passport-size photos for forms, school and office — printed at home
            </h2>
            <p>
              Every admission form, job application, school ID and office file asks for the same
              thing: a recent passport-size photo, usually several printed copies. A studio visit
              for eight copies costs time and money; this tool does the whole job from a phone
              photo. Frame your face inside the guide (the crop shape is locked, so the photo is
              never stretched), and you get two files: a single JPG at the exact print size and a
              print sheet with as many copies as fit, cut lines included.
            </p>
            <p>
              Sizes are labelled honestly. <strong>35 × 45 mm</strong> is the common Indian
              passport-size <em>print</em> size (413 × 531 px at 300 DPI).{" "}
              <strong>25 × 35 mm</strong> is the PAN card photo size from Protean&apos;s official
              guidelines — its upload is 197 × 276 px at 200 DPI and at most 20 KB, which our{" "}
              <Link href="/tools/compress-image-to-kb" className="text-blue-600 underline">
                compress image to KB
              </Link>{" "}
              PAN preset makes exactly. <strong>Stamp size (20 × 25 mm)</strong> and{" "}
              <strong>2 × 2 inch</strong> are common print sizes, not any authority&apos;s
              guarantee — always check your form or visa instructions. And for an actual Indian
              passport: the Passport Seva Kendra captures your photo live, there is no photo to
              upload, and only under-4s and manual applications carry the printed 4.5 × 3.5 cm
              copy this tool makes — that order is height × width, i.e. 3.5 cm wide × 4.5 cm
              tall in portrait, the same as the 35 × 45 mm preset here; do not print it
              landscape.
            </p>
            <p>
              For a photo that passes: plain light wall, daylight from the front, no cap or
              sunglasses, neutral expression, eyes open and looking at the camera, head and
              shoulders filling most of the frame with a little space above your hair. If the wall
              came out grey, the whitening option flattens a near-white background — a threshold,
              not AI removal. For a coloured wall or curtain, run the photo through the{" "}
              <Link href="/tools/white-background-photo" className="text-blue-600 underline">
                white background photo maker
              </Link>{" "}
              first, then come back here for the print sheet. Brightness and
              contrast fix a dull phone photo; go gently, because over-edited ID photos get
              rejected.
            </p>
            <p>
              Printing: choose 4 × 6 inch photo paper for eight copies (the sheet turns landscape
              automatically) or A4 for a full page, download the sheet as JPG or PNG — both carry
              300 DPI in the file — and print at <strong>100% / actual size</strong>. “Fit to
              page” quietly shrinks every copy. Preparing a full application? Pair this with the{" "}
              <Link href="/tools/signature-cleaner" className="text-blue-600 underline">
                signature cleaner
              </Link>
              , check your exam&apos;s official photo and signature limits on the{" "}
              <Link href="/exams" className="text-blue-600 underline">
                exam pages
              </Link>
              , or browse the{" "}
              <Link href="/image-tools" className="text-blue-600 underline">
                image tools
              </Link>
              .
            </p>
            <p lang="hi">
              यह टूल{" "}
              <Link
                href="/hi/tools/passport-size-photo"
                hrefLang="hi"
                className="text-blue-600 underline"
              >
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है। Passport size photo kaise banaye? Upar photo choose karein, chehra
              frame karein, aur print sheet download karke 100% size par print karein — photo
              upload nahi hoti.
            </p>
          </>
        }
        faqs={faqs}
      >
        <PassportPhotoTool />
      </ToolPage>
    </>
  );
}
