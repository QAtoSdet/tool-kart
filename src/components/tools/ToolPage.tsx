import { Container } from "@/components/ui/Container";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { AdSlot } from "@/components/ads/AdSlot";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { MoreTools } from "@/components/tools/MoreTools";
import { RelatedGuides } from "@/components/guides/RelatedGuides";
import { ShareButtons } from "@/components/tools/ShareButtons";
import { FavouriteButton } from "@/components/retention/FavouriteButton";
import { RecordRecentTool } from "@/components/retention/RecordRecentTool";
import { SaveToolPrompt } from "@/components/retention/SaveToolPrompt";
import { StarHint } from "@/components/retention/StarHint";
import { NextStepCards } from "@/components/retention/NextStepCards";
import { RetentionSection } from "@/components/retention/RetentionSection";
import { AffiliatePlacement } from "@/components/affiliate/AffiliatePlacement";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import Link from "next/link";
import { getToolBySlug } from "@/lib/tools";
import { getHubByCategory } from "@/lib/categories";
import { findHindiPage, hindiPath } from "@/lib/hindi";
import { formatDisplayDate } from "@/lib/display-date";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ToolPageProps {
  /** Slug of the current tool, used to exclude it from the "more tools" strip. */
  slug: string;
  /** Tool name — rendered as the page H1. */
  title: string;
  /** One-line description shown under the title. */
  description: string;
  /** The interactive tool UI (usually a client component). */
  children: React.ReactNode;
  /**
   * Explainer content: what the tool does / how to use it. Plain React nodes so
   * each tool can write original, SEO-friendly prose. Rendered below the tool.
   */
  explainer: React.ReactNode;
  /** FAQ entries, rendered as an accessible list and reused for JSON-LD later. */
  faqs?: FaqItem[];
  /**
   * Optional numbered "how to use" steps. When provided, ToolPage renders a
   * consistent "How to use this tool" section at the top of the explainer, so
   * the steps don't need to be duplicated in the explainer JSX.
   */
  howToSteps?: string[];
  /**
   * Whether this tool processes data in the browser (controls privacy badge copy).
   * Defaults to true since that is the design for all current tools.
   */
  processedInBrowser?: boolean;
}

/**
 * Shared layout for every tool page. Standardizes structure so adding a tool is
 * just: render <ToolPage> with the widget, explainer and FAQs. Also places the
 * privacy badge, share buttons and reserved ad slots consistently.
 */
export function ToolPage({
  slug,
  title,
  description,
  children,
  explainer,
  faqs,
  howToSteps,
  processedInBrowser = true,
}: ToolPageProps) {
  const toolPath = `/tools/${slug}`;

  // Middle breadcrumb points at the tool's category hub (Home > Finance Calculators > EMI
  // Calculator), passing link equity up the hierarchy. Falls back to the homepage tools
  // grid if the tool has no hub.
  const tool = getToolBySlug(slug);
  const hub = tool ? getHubByCategory(tool.category) : undefined;
  const middleCrumb = hub
    ? { name: hub.shortTitle, href: `/${hub.slug}` }
    : { name: "Tools", href: "/#tools" };

  // Pages with a Hindi version link to it (until now only hreflang pointed there).
  const hindi = findHindiPage(toolPath);

  return (
    <Container className="py-4 sm:py-8">
      <article className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, middleCrumb, { name: title }]} />
        <RecordRecentTool slug={slug} />
        <header className="mb-3 sm:mb-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <ToolIcon slug={slug} className="h-11 w-11 rounded-xl" glyphClassName="h-6 w-6" />
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-slate-900 dark:text-white">
                {title}
              </h1>
            </div>
            <FavouriteButton slug={slug} toolName={title} />
          </div>
          <p className="mt-1 text-sm text-slate-600 sm:mt-2 sm:text-base dark:text-slate-300">{description}</p>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-xs sm:mt-2 sm:text-sm">
          {hindi ? (
            <>
              <Link
                href={hindiPath(hindi.enPath)}
                hrefLang="hi"
                lang="hi"
                className="text-blue-600 underline dark:text-blue-400"
              >
                हिंदी में देखें: {hindi.name}
              </Link>
              <span aria-hidden className="text-slate-500 dark:text-slate-400">·</span>
            </>
          ) : null}
          {tool ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              By the Tool Kart team · Last updated{" "}
              <time dateTime={tool.lastModified}>
                {formatDisplayDate(tool.lastModified)}
              </time>{" "}
              ·{" "}
              <Link href="/about#how-we-check-facts" className="underline">
                How we check facts
              </Link>
            </span>
          ) : null}
          </p>
        </header>

        <StarHint />

        <div className="mb-3 sm:mb-6">
          <PrivacyBadge processedInBrowser={processedInBrowser} />
        </div>

        {/* The interactive tool — elevated panel so it reads as the focal point. */}
        <section
          aria-label={`${title} tool`}
          className="mb-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900"
        >
          {children}
        </section>

        {/* Ad slot BELOW the tool panel (overnight audit 22 Dec 2026):
            never above the tool or adjacent to the header/star. The
            logical name/env var stay "tool-top" so no env change is
            needed; ads remain off and this renders nothing in prod. */}
        <AdSlot slot="tool-top" className="mb-10" />

        {/* Retention batch: inline post-success save prompt (never a
            popup) + curated next-step workflow cards. */}
        <SaveToolPrompt slug={slug} toolName={title} />
        <NextStepCards currentSlug={slug} />

        {/* Original explainer content — important for SEO and AdSense. */}
        <section className="prose-tool mb-10 space-y-4 text-slate-700 dark:text-slate-300">
          {howToSteps && howToSteps.length > 0 ? (
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                How to use this tool
              </h2>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                {howToSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          ) : null}
          {explainer}
        </section>

        {/* Affiliate scaffold (finance only): renders nothing until enabled
            with approved links. After the explainer, far from tool buttons. */}
        {tool?.category === "Finance" ? (
          <AffiliatePlacement cluster="finance" pageSlug={slug} />
        ) : null}

        {faqs && faqs.length > 0 ? (
          <section aria-labelledby="faq-heading" className="mb-10">
            <h2
              id="faq-heading"
              className="mb-4 text-xl font-semibold text-slate-900 dark:text-white"
            >
              Frequently asked questions
            </h2>
            <dl className="space-y-4">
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
          </section>
        ) : null}

        {/* Your tools (favourites + recents, this device only); renders
            nothing for first-time visitors. */}
        <RetentionSection excludeSlug={slug} compact withContainer={false} />

        {/* Share buttons — free distribution, especially via WhatsApp in India. */}
        <ShareButtons title={title} path={toolPath} />

        {/* Cross-tool discovery — drives pageviews-per-visit and internal links. */}
        <MoreTools currentSlug={slug} />

        {/* Related guides — the tool → guide half of the topic cluster. Renders
            nothing when this tool has no guides yet. */}
        <RelatedGuides toolSlug={slug} />

        {/* Bottom ad slot. */}
        <AdSlot slot="tool-bottom" className="mt-10" />
      </article>
    </Container>
  );
}
