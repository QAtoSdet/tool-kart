import Link from "next/link";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { Container } from "@/components/ui/Container";
import { AdSlot } from "@/components/ads/AdSlot";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ShareButtons } from "@/components/tools/ShareButtons";
import { MoreTools } from "@/components/tools/MoreTools";
import { FavouriteButton } from "@/components/retention/FavouriteButton";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { formatDisplayDate } from "@/lib/display-date";
import { RecordRecentTool } from "@/components/retention/RecordRecentTool";
import { SaveToolPrompt } from "@/components/retention/SaveToolPrompt";
import { StarHint } from "@/components/retention/StarHint";
import { NextStepCards } from "@/components/retention/NextStepCards";
import { RetentionSection } from "@/components/retention/RetentionSection";
import { getToolBySlug } from "@/lib/tools";
import { getGuideBySlug } from "@/lib/guides";
import { AffiliatePlacement } from "@/components/affiliate/AffiliatePlacement";
import type { FaqItem } from "@/components/tools/ToolPage";

/**
 * Hindi counterpart of ToolPage for /hi/tools/<slug>. Same structure and widget, Hindi text.
 * Header/nav labels switch to Hindi on /hi (LegalLinks/ToolsMenu/MobileNav);
 * the article also carries lang="hi" for screen readers
 * and search engines; hreflang links are added by buildMetadata from src/lib/hindi.ts.
 */
export function HindiToolPage({
  title,
  description,
  path,
  englishPath,
  hub,
  children,
  explainer,
  faqs,
  privacyText = "सारी गणना आपके ब्राउज़र में ही होती है। आपके डाले गए नंबर हमारे सर्वर पर न भेजे जाते हैं, न सेव होते हैं।",
  shareHeading = "इस टूल को शेयर करें",
}: {
  /** Share section heading; guides/exams pass their own wording. */
  shareHeading?: string;
  /** Sentence after "पूरी तरह निजी।" — defaults to the wording for calculators. */
  privacyText?: string;
  title: string;
  description: string;
  /** This page's path, e.g. "/hi/tools/percentage-calculator". */
  path: string;
  /** The English page, linked as "This page in English". */
  englishPath: string;
  /** Middle breadcrumb (category hub), with a Hindi name. */
  hub: Crumb;
  children: React.ReactNode;
  explainer: React.ReactNode;
  faqs: FaqItem[];
}) {
  const toolSlug = path.startsWith("/hi/tools/") ? path.replace("/hi/tools/", "") : null;
  return (
    <Container className="py-4 sm:py-8">
      <article lang="hi" className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: "होम", href: "/hi" }, hub, { name: title }]} />
        {path.startsWith("/hi/tools/") ? (
          <RecordRecentTool slug={path.replace("/hi/tools/", "")} />
        ) : null}
        <header className="mb-3 sm:mb-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              {path.startsWith("/hi/tools/") ? (
                <ToolIcon slug={path.replace("/hi/tools/", "")} className="h-11 w-11 rounded-xl" glyphClassName="h-6 w-6" />
              ) : null}
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-slate-900 dark:text-white">{title}</h1>
            </div>
            {path.startsWith("/hi/tools/") ? (
              <FavouriteButton slug={path.replace("/hi/tools/", "")} toolName={title} lang="hi" />
            ) : null}
          </div>
          <p className="mt-1 text-sm text-slate-600 sm:mt-2 sm:text-base dark:text-slate-300">{description}</p>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-xs sm:mt-2 sm:text-sm">
            <Link href={englishPath} lang="en" hrefLang="en" className="text-blue-600 underline dark:text-blue-400">
              This page in English
            </Link>
            <span aria-hidden className="text-slate-500 dark:text-slate-400">·</span>
          {(() => {
            const tool = getToolBySlug(path.replace("/hi/tools/", ""));
            return tool ? (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Tool Kart टीम द्वारा · अंतिम अपडेट:{" "}
                <time dateTime={tool.lastModified}>{formatDisplayDate(tool.lastModified, "hi")}</time>
              </span>
            ) : null;
          })()}
          </p>
        </header>

        {toolSlug ? <StarHint lang="hi" /> : null}

        <div className="mb-3 sm:mb-6">
          <PrivacyBadge lang="hi" hindiText={privacyText} />
        </div>

        <section
          aria-label={title}
          className="mb-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900"
        >
          {children}
        </section>

        {/* Ad slot below the tool panel (see ToolPage note). */}
        <AdSlot slot="tool-top" className="mb-10" />

        {toolSlug ? (
          <>
            <SaveToolPrompt slug={toolSlug} toolName={title} lang="hi" />
            <NextStepCards currentSlug={toolSlug} lang="hi" />
          </>
        ) : null}

        <section className="prose-tool mb-10 space-y-4 text-slate-700 dark:text-slate-300">{explainer}</section>

        {/* Affiliate scaffold (Hindi finance tools/guides): renders nothing
            until enabled with approved links; disclosure built in. */}
        {(() => {
          const slug = path.split("/").filter(Boolean).pop() ?? "";
          const isFinance =
            getToolBySlug(slug)?.category === "Finance" ||
            getGuideBySlug(slug)?.category === "Finance";
          return isFinance ? (
            <AffiliatePlacement cluster="finance" pageSlug={slug} locale="hi" />
          ) : null;
        })()}

        <section aria-labelledby="faq-heading" className="mb-10">
          <h2 id="faq-heading" className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
            अक्सर पूछे जाने वाले सवाल
          </h2>
          <dl className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.question} className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                <dt className="font-medium text-slate-900 dark:text-white">{faq.question}</dt>
                <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {toolSlug ? (
          <RetentionSection lang="hi" excludeSlug={toolSlug} compact withContainer={false} />
        ) : null}

        <ShareButtons
          title={title}
          path={path}
          labels={{ heading: shareHeading, copyLink: "लिंक कॉपी करें", copied: "कॉपी हो गया!", share: "शेयर करें…" }}
        />

        {/* Curated related tools, Hindi names/links (Batch 9). */}
        <MoreTools currentSlug={path.replace("/hi/tools/", "")} lang="hi" />

        <AdSlot slot="tool-bottom" className="mt-10" />
      </article>
    </Container>
  );
}
