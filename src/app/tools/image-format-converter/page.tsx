import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { ImageFormatConverter } from "@/components/tools/ImageFormatConverter";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("image-format-converter")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Image Format Converter — PNG, JPG & WebP",
  description:
    "Convert HEIC, PNG, JPG and WebP images for free — iPhone HEIC photos decode on your device. Files stay in your browser and are never uploaded.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "Which image formats can I convert?",
    answer:
      "You can convert JPG, PNG, WebP and HEIC/HEIF (iPhone) images to JPG, PNG or WebP. HEIC photos are decoded on your device — the decoder loads only when you pick one, and the photo is never uploaded.",
  },
  {
    question: "Will converting resize my image?",
    answer:
      "No. The converter keeps the original pixel dimensions. Use the image compressor if you also want to resize the image.",
  },
  {
    question: "What happens to transparent areas when converting to JPG?",
    answer:
      "JPG does not support transparency, so transparent areas are filled with white in the converted image.",
  },
  {
    question: "Can I control the quality and file size when converting?",
    answer:
      "Yes. For JPG and WebP output, the quality slider trades file size against sharpness: 85–92% usually looks identical to the original at a much smaller size, while lower values shrink the file further. PNG is lossless, so quality does not apply. The result shows the new size before you download, and your original dimensions never change.",
  },
  {
    question: "Can I convert many images at once?",
    answer:
      "Yes — use the batch panel below the single-image tool: choose up to 20 images, pick one output format (and optionally a max dimension) for all of them, and download the results individually or as one ZIP. They are processed one by one on your device; any file that fails is listed with the reason and the rest still finish.",
  },
  {
    question: "Are my images uploaded?",
    answer:
      "No. Conversion uses your browser's Canvas API. Your images stay on your device and are not sent to a server.",
  },
];

const howToSteps: string[] = [
  "Choose a JPG, PNG, WebP or HEIC image, drag it onto the drop zone, or paste it with Ctrl+V.",
  "Select the output format and, for JPG/WebP, the quality.",
  "Convert the image, check the new size, and download the file.",
];

export default function ImageFormatConverterPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Image Format Converter"
        description="Convert between HEIC, JPG, PNG and WebP without uploading or resizing your image."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Convert image formats privately
            </h2>
            <p>
              Change an image to the format a website, form or app needs. The converter supports
              HEIC/HEIF (iPhone photos), JPG, PNG and WebP, keeps the original pixel dimensions,
              and processes everything in your browser. A HEIC photo is decoded on your device;
              if a particular file can&apos;t be opened, the tool says so and suggests the fix.
            </p>
            <p>
              To reduce file size or dimensions as well, use the{" "}
              <a href="/tools/image-compressor" className="text-blue-600 underline">
                image compressor
              </a>
              . For a specific upload limit, try{" "}
              <a href="/tools/compress-image-to-kb" className="text-blue-600 underline">
                compress image to KB
              </a>
              .
            </p>
          </>
        }
        faqs={faqs}
      >
        <ImageFormatConverter />
      </ToolPage>
    </>
  );
}
