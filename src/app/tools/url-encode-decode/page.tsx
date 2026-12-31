import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { UrlTool } from "@/components/tools/DevTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("url-encode-decode")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "URL Encode / Decode Free — Query Editor",
  description:
    "Free URL encode/decode in your browser: component vs full-URL modes explained, query parameters in an editable table. Private, no sign-up.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "encodeURIComponent or encodeURI — which mode do I need?",
    answer:
      "Component mode for one value going inside a URL — a search term, a name containing & or spaces — because it escapes & = ? / too. Full-URL mode for a complete link, where : / ? & = are structure and must survive. Encoding a whole URL in component mode, or a value in full mode, is the usual reason links break.",
  },
  {
    question: "Why does + sometimes mean space?",
    answer:
      "In form submissions and query strings, + is the old encoding of a space (application/x-www-form-urlencoded), while a literal plus is %2B. Decoding here can treat + as space — on by default — and the reference table shows the difference. In a path segment, + is just a plus.",
  },
  {
    question: "How do I edit the parameters of a link?",
    answer:
      "Paste the full URL and open the query table: every parameter appears decoded, one row each. Edit values, add or remove rows, and copy the rebuilt URL — values are re-encoded correctly, so Hindi text and & inside a value cannot break the link.",
  },
  {
    question: "What does “malformed percent-encoding” mean?",
    answer:
      "A % that is not followed by two hex digits — for example a link containing a raw % or a truncated %E0%A4 sequence copied halfway. The decoder points at the position. If the bytes decode but are not valid UTF-8, the link was probably encoded in an old charset like Latin-1.",
  },
  {
    question: "Is my URL sent anywhere?",
    answer:
      "No. Encoding, decoding and query editing happen in your browser, and share links for this page never contain the link you pasted. Links often carry tokens and personal data in the query string, so they should not be pasted into server-side tools either.",
  },
];

const howToSteps: string[] = [
  "Paste a URL or text; the encoded form updates live.",
  "Pick Component mode for one value, Full URL mode for a complete link.",
  "Press Decode to turn percent-encoding back into readable text.",
  "Open the query table to edit parameters and copy the rebuilt URL.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function UrlEncodeDecodePage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="URL Encode / Decode"
        description="Percent-encode links correctly, decode them back, and edit query parameters in a table — privately."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>The two modes, and why links break</h2>
            <p>
              A URL reserves characters like &amp;, =, ? and / for structure. When those characters
              appear inside a value — a search for “fish &amp; chips”, a Hindi name, a redirect
              target — they must be percent-encoded (%26, %3D…) or the link falls apart.
              Component mode escapes everything except letters, digits and - _ . ! ~ * &apos; ( ), which
              is right for one value. Full-URL mode keeps the structure characters, which is right
              for a complete link. Picking the wrong one is the classic bug; both are one tap here,
              with a reference table of every reserved character.
            </p>
            <h2 className={h2}>Query strings you can actually edit</h2>
            <p>
              Paste a long tracking or search URL and open the query table: parameters appear
              decoded — Hindi readable again — one row per key. Change a value, drop the utm
              clutter, add a parameter, and copy the rebuilt URL with correct encoding. Malformed
              input is reported with its position instead of silently producing garbage. Working
              with an API instead? Format the response in the{" "}
              <Link href="/tools/json-formatter" className={link}>JSON formatter</Link> and inspect
              tokens with the{" "}
              <Link href="/tools/base64-encode-decode" className={link}>Base64 tool</Link> — all in
              your browser, because query strings often carry tokens too.
            </p>
          </>
        }
        faqs={faqs}
      >
        <UrlTool />
      </ToolPage>
    </>
  );
}
