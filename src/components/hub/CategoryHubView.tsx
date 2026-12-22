import Link from "next/link";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { getAvailableTools } from "@/lib/tools";
import { getAvailableGuides } from "@/lib/guides";
import type { CategoryHub } from "@/lib/categories";
import { FavouriteButton } from "@/components/retention/FavouriteButton";
import { RetentionSection } from "@/components/retention/RetentionSection";
import { ShareButtons } from "@/components/tools/ShareButtons";
import { formatDisplayDate } from "@/lib/display-date";

/**
 * Shared rendering for a category hub page. Lists the tools in the hub's
 * category as cards (which link to the tools) and emits an `ItemList` so search
 * engines understand the category's content map. Used by every hub route so the
 * markup is identical and adding a hub needs no new component code.
 */
export function CategoryHubView({ hub }: { hub: CategoryHub }) {
  const tools = getAvailableTools().filter((t) => t.category === hub.category);
  const guides = getAvailableGuides().filter((g) => g.category === hub.category);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: hub.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
  const hubPath = `/${hub.slug}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <ItemListJsonLd
        items={tools.map((t) => ({ name: t.name, path: `/tools/${t.slug}` }))}
      />
      <Container className="py-10">
        <Breadcrumbs
          items={[{ name: "Home", href: "/" }, { name: hub.shortTitle, href: hubPath }]}
        />
        <header className="mb-8 mt-4">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {hub.title}
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">{hub.intro}</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <div key={tool.slug} className="relative h-full">
              <Link href={`/tools/${tool.slug}`} className="group block h-full">
                <Card className="h-full transition-shadow group-hover:shadow-md">
                  <div className="flex items-start gap-3 pr-8">
                    <ToolIcon slug={tool.slug} className="h-11 w-11" glyphClassName="h-6 w-6" />
                    <div>
                      <h2 className="font-semibold text-slate-900 group-hover:text-blue-600 dark:text-white">
                        {tool.name}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        {tool.description}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
              <FavouriteButton
                slug={tool.slug}
                toolName={tool.name}
                className="absolute right-1 top-1"
              />
            </div>
          ))}
        </div>

        {/* Local-only favourites/recents for this category; below the grid
            so its client-only appearance cannot shift the viewport (CLS). */}
        <RetentionSection category={hub.category} withContainer={false} />

        <section aria-labelledby="hub-guidance-heading" className="mt-12 max-w-3xl">
          <h2
            id="hub-guidance-heading"
            className="text-xl font-semibold text-slate-900 dark:text-white"
          >
            Choosing the right {hub.shortTitle.toLowerCase().replace(/s$/, "")}
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">{hub.whoFor}</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-600 dark:text-slate-300">
            {hub.choosing.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>

        {guides.length > 0 ? (
          <section aria-labelledby="hub-guides-heading" className="mt-12 max-w-3xl">
            <h2
              id="hub-guides-heading"
              className="text-xl font-semibold text-slate-900 dark:text-white"
            >
              Guides in this category
            </h2>
            <ul className="mt-3 space-y-2">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="text-blue-600 underline dark:text-blue-400"
                  >
                    {guide.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="hub-faq-heading" className="mt-12 max-w-3xl">
          <h2
            id="hub-faq-heading"
            className="text-xl font-semibold text-slate-900 dark:text-white"
          >
            Frequently asked questions
          </h2>
          <dl className="mt-4 space-y-4">
            {hub.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-lg border border-slate-200 p-4 dark:border-slate-700"
              >
                <dt className="font-medium text-slate-900 dark:text-white">{faq.question}</dt>
                <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{faq.answer}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Last updated <time dateTime={hub.lastModified}>{formatDisplayDate(hub.lastModified)}</time> ·{" "}
            <Link href="/about#how-we-check-facts" className="underline">
              How we check facts
            </Link>
          </p>
        </section>

        <div className="max-w-3xl">
          <ShareButtons
            title={hub.title}
            path={hubPath}
            labels={{ heading: "Share this page", copyLink: "Copy link", copied: "Copied!", share: "Share…" }}
          />
        </div>
      </Container>
    </>
  );
}
