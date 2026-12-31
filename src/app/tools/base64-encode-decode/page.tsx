import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { Base64Tool } from "@/components/tools/DevTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("base64-encode-decode")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Base64 Encode / Decode Free — UTF-8, File",
  description:
    "Free Base64 encode/decode: text or files to Base64 and back in your browser. Hindi and emoji safe (UTF-8), URL-safe and data URI options. No upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "Does Hindi or emoji text encode correctly?",
    answer:
      "Yes. Text is first encoded as UTF-8 bytes, then Base64 — the step naive tools skip, which is why they corrupt Devanagari and emoji or throw errors. Decoding reverses it exactly, and if the bytes are not valid UTF-8 you are told it is probably a file instead of seeing garbled text.",
  },
  {
    question: "Is Base64 encryption? Can I hide a password with it?",
    answer:
      "No. Base64 is a transport encoding anyone can reverse instantly — it makes binary data safe to send as text, it does not protect it. Never treat a Base64-encoded password, token or Aadhaar number as hidden.",
  },
  {
    question: "What is URL-safe Base64?",
    answer:
      "Standard Base64 uses + and /, which have special meanings in URLs. The URL-safe variant (used in JWTs) swaps them for - and _ and drops the = padding. This tool encodes that way on request and decodes either alphabet, with or without padding.",
  },
  {
    question: "Can I convert a file to Base64, or Base64 back to a file?",
    answer:
      "Yes, up to 10 MB: pick a file to get its Base64 (and a ready data URI for embedding in HTML/CSS), or paste Base64 and decode to a file. The file type is guessed from the first bytes — PNG, JPEG, PDF, ZIP and so on — and labelled as a guess, so check before opening anything unexpected.",
  },
  {
    question: "Is anything uploaded?",
    answer:
      "No. Encoding and decoding run in your browser, including files, and share links never contain what you pasted. That is the safe way to inspect a token or payload; pasting it into a server-side decoder hands it to someone else.",
  },
];

const howToSteps: string[] = [
  "Type or paste text and press Encode, or paste Base64 and press Decode.",
  "Tick URL-safe for JWT-style output, or wrap at 76 characters for MIME/email.",
  "For files: File → Base64 to encode, Decode to file to save the original back.",
  "Copy the result or a ready-to-paste data URI.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function Base64Page() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Base64 Encode / Decode"
        description="Text and files to Base64 and back — UTF-8 safe for Hindi and emoji, entirely in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>UTF-8 first, or Hindi breaks</h2>
            <p>
              Base64 works on bytes, not characters. Tools that feed text straight into the
              browser built-in encoder fail or corrupt anything beyond plain English — Devanagari,
              emoji, even a ₹ sign. Here text is encoded as UTF-8 bytes first, so “नमस्ते 🙏”
              round-trips exactly, and decoding validates UTF-8 instead of printing mojibake.
            </p>
            <h2 className={h2}>Files, data URIs and JWTs</h2>
            <p>
              Encode a file up to 10 MB for an API payload or copy it as a data URI to embed an
              image in HTML/CSS. Decode Base64 back to a file with the type guessed from its first
              bytes — labelled as a guess, because Base64 itself carries no filename or type. The
              URL-safe toggle produces the - and _ alphabet JWTs use, and decoding accepts either
              alphabet, missing padding, whitespace and a pasted data: URI prefix. Inspecting a
              token? Pair this with the{" "}
              <Link href="/tools/json-formatter" className={link}>JSON formatter</Link> for the
              payload, and never paste live secrets into a server-side decoder.
            </p>
            <h2 className={h2}>Encoding is not encryption</h2>
            <p>
              Base64 grows data by about a third and hides nothing — anyone can reverse it
              instantly. Use it to transport binary safely as text, never to protect a password or
              personal data. For a link that needs escaping instead, use the{" "}
              <Link href="/tools/url-encode-decode" className={link}>URL encoder</Link>.
            </p>
          </>
        }
        faqs={faqs}
      >
        <Base64Tool />
      </ToolPage>
    </>
  );
}
