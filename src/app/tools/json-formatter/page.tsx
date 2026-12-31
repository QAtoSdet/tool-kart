import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { JsonFormatter } from "@/components/tools/DevTools";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("json-formatter")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "JSON Formatter & Validator Free — No Upload",
  description:
    "Free JSON formatter and validator: format, validate and minify in your browser with exact error line/column, tree view and JSONPath. No upload.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "Is my JSON uploaded anywhere?",
    answer:
      "No. Parsing, formatting and validation happen entirely in your browser. That matters: API responses often contain tokens, emails and personal data, and server-side formatters have leaked pasted secrets before. Here the paste never leaves your device, and share links never contain what you pasted.",
  },
  {
    question: "Why does my JSON fail validation?",
    answer:
      "The usual causes are a trailing comma after the last item, single quotes instead of double quotes, unquoted keys, comments, and unclosed brackets — JavaScript tolerates some of these, strict JSON does not. The validator reports the exact line and column of the first problem so you can fix it directly.",
  },
  {
    question: "What do sort keys and minify do?",
    answer:
      "Minify strips whitespace for the smallest payload to send to an API. Sort keys orders every object's keys A–Z, which makes two JSON files diff cleanly — useful when comparing config or API responses that differ only in key order.",
  },
  {
    question: "How large a JSON can I format?",
    answer:
      "Up to about 2 MB of text. The cap keeps the page responsive on low-end phones; larger files belong in a desktop editor. The tree view shows the first 200 entries per level for the same reason.",
  },
  {
    question: "How does the JSONPath lookup work?",
    answer:
      "Type a path like $.user.name or items[0].id and the value is shown instantly. It is a simple lookup for finding one field in a big response, not full JSONPath filtering with wildcards or conditions.",
  },
];

const howToSteps: string[] = [
  "Paste JSON, load the sample, or open a .json file.",
  "Read the verdict: valid with stats, or the exact error line and column.",
  "Choose indent (2, 4 or tab), optionally sort keys, then Format or Minify.",
  "Copy or download the result, explore the tree, or look up one value by path.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function JsonFormatterPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="JSON Formatter & Validator"
        description="Beautify, validate and minify JSON privately — with the exact error line and column when it breaks."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>Why formatting JSON on a server is risky</h2>
            <p>
              The JSON people paste into formatters is rarely harmless: API responses with auth
              tokens, webhook payloads with customer emails, config files with keys. A server-side
              formatter receives all of it. This one runs in your browser — parsing, tree view and
              JSONPath lookup included — so the paste never leaves your device. The same privacy
              rule covers our{" "}
              <Link href="/tools/base64-encode-decode" className={link}>Base64 tool</Link> and{" "}
              <Link href="/tools/url-encode-decode" className={link}>URL encoder</Link>.
            </p>
            <h2 className={h2}>Errors with a line and column, not a shrug</h2>
            <p>
              Most validators say “invalid JSON” and leave you hunting. Here the first problem is
              pinpointed — line, column and a plain explanation — because the common failures are
              mechanical: trailing commas, single quotes, unquoted keys, comments, an unclosed
              bracket. Fix that spot and re-check; the verdict updates as you type.
            </p>
            <h2 className={h2}>Format, minify, sort, explore</h2>
            <p>
              Format with 2-space, 4-space or tab indent for reading; minify for sending; sort keys
              A–Z so two responses diff cleanly. The collapsible tree and the stats line (keys,
              objects, arrays, depth) help you understand an unfamiliar payload, and the path
              lookup — $.user.name, items[0].id — pulls one value out of a large response without
              scrolling. Input is capped at about 2 MB so a huge paste cannot freeze a phone;
              larger files belong in a desktop editor.
            </p>
          </>
        }
        faqs={faqs}
      >
        <JsonFormatter />
      </ToolPage>
    </>
  );
}
