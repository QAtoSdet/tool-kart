import type { FaqItem } from "@/components/tools/ToolPage";
import { SITE } from "@/lib/site";

/**
 * JSON-LD structured data for a guide (content) page: an `Article` entity and,
 * if FAQs are supplied, a `FAQPage` entity. The Article entity (with
 * datePublished/dateModified and a named publisher) helps search engines treat
 * the page as fresh, original content and can earn "Article" rich results.
 *
 * Mirrors `ToolJsonLd` so tool pages and guide pages each emit the schema that
 * fits them best.
 */
export function ArticleJsonLd({
  title,
  description,
  path,
  datePublished,
  dateModified,
  faqs,
  inLanguage = "en",
  howToSteps,
  howToName,
}: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  faqs?: FaqItem[];
  /** BCP 47 language of the article, e.g. "hi" for Hindi pages. */
  inLanguage?: string;
  /** Optional numbered steps; when provided a HowTo entity is added to the graph. */
  howToSteps?: string[];
  howToName?: string;
}) {
  const url = `${SITE.url.replace(/\/$/, "")}${path}`;

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      headline: title,
      description,
      url,
      datePublished,
      dateModified,
      author: {
        "@type": "Organization",
        name: SITE.name,
        url: `${SITE.url.replace(/\/$/, "")}/about`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE.name,
        url: SITE.url.replace(/\/$/, ""),
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      inLanguage,
    },
  ];

  if (faqs && faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      inLanguage,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  if (howToSteps && howToSteps.length > 0) {
    graph.push({
      "@type": "HowTo",
      name: howToName ?? title,
      inLanguage,
      step: howToSteps.map((step, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        text: step,
      })),
    });
  }

  const json = { "@context": "https://schema.org", "@graph": graph };

  return (
    <script
      type="application/ld+json"
      // Serialized from our own trusted content, not user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
