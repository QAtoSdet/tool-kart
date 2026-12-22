import Link from "next/link";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { SiteSearch } from "@/components/layout/SiteSearch";
import { getToolBySlug } from "@/lib/tools";
import { SITE } from "@/lib/site";

/**
 * Custom 404 (trimmed 23 Dec 2026, overnight audit): search first, then
 * a short popular list and a Hindi homepage link — instead of all 45
 * tool cards, which buried the way out. The decorative numeral now uses
 * a contrast-safe slate-500 (was slate-200, flagged in the UI/UX audit).
 */
const POPULAR_SLUGS = [
  "compress-image-to-kb",
  "emi-calculator",
  "merge-pdf",
  "salary-calculator",
  "rent-receipt-generator",
  "cgpa-to-percentage",
  "signature-cleaner",
  "document-scanner",
] as const;

export default function NotFound() {
  const popular = POPULAR_SLUGS.map((slug) => getToolBySlug(slug)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t),
  );
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p aria-hidden="true" className="text-6xl font-bold text-slate-500 dark:text-slate-500">
          404
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
          Search for the tool you need, or start from a popular one below.
        </p>
        <div className="mt-6">
          <SiteSearch variant="hero" />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Back to home
          </Link>
          <Link
            href="/hi"
            hrefLang="hi"
            lang="hi"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            हिंदी होमपेज
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-4xl">
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          Popular tools
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {popular.map((tool) => (
            <Link key={tool.slug} href={`/tools/${tool.slug}`} className="group block h-full">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <div className="flex items-start gap-3">
                  <ToolIcon slug={tool.slug} className="h-11 w-11" glyphClassName="h-6 w-6" />
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 dark:text-white">
                      {tool.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {tool.description}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
          Looking for something else?{" "}
          <Link href="/#tools" className="font-medium text-blue-600 underline dark:text-blue-400">
            Browse all tools
          </Link>{" "}
          or{" "}
          <Link href="/exams" className="font-medium text-blue-600 underline dark:text-blue-400">
            exam photo &amp; signature sizes
          </Link>
          .
        </p>
      </div>

      <p className="mt-10 text-center text-sm text-slate-500 dark:text-slate-400">
        {SITE.name} — {SITE.tagline}
      </p>
    </Container>
  );
}
