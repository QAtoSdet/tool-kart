import { Container } from "@/components/ui/Container";

export interface FaqEntry {
  question: string;
  answer: string;
}

/**
 * Visible FAQ block plus matching FAQPage JSON-LD (1 Jan 2027 CTR/position
 * batch). Home (EN+Hindi) and the guides index were among the 11 pages with
 * no FAQ schema in the 174-page audit; hubs and tools already emit it.
 * Answers must stay plain text so the visible copy and schema match exactly.
 */
export function FaqSection({
  heading,
  faqs,
  id = "faq-heading",
}: {
  heading: string;
  faqs: FaqEntry[];
  id?: string;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
  return (
    <section aria-labelledby={id} className="border-t border-slate-200 py-10 dark:border-slate-800">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Container>
        <h2 id={id} className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
          {heading}
        </h2>
        <dl className="grid gap-4 md:grid-cols-2">
          {faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-lg border border-slate-200 p-4 dark:border-slate-700"
            >
              <dt className="font-medium text-slate-900 dark:text-white">{faq.question}</dt>
              <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
