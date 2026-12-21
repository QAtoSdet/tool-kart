"use client";

import {
  AFFILIATE_DISCLOSURE,
  FINANCE_DISCLAIMER,
  getAffiliatePlacements,
  type AffiliateCluster,
  type AffiliatePlacement as Placement,
} from "@/lib/affiliates";
import { trackToolEvent } from "@/lib/analytics";

/**
 * Disclosure-ready affiliate placement.
 *
 * Renders NOTHING unless affiliates are enabled AND an approved placement
 * exists for this cluster/page, so the live site is unchanged until Vikas
 * joins a programme and adds links via PR. When it does render, the
 * disclosure label is built in and cannot be separated from the links.
 *
 * Placement rule: templates mount this after the tool/answer and explainer,
 * never adjacent to Calculate/Convert/Download/Copy buttons, and visually
 * distinct from AdSense units (labelled section, not an ad lookalike).
 */
export function AffiliatePlacement({
  cluster,
  pageSlug,
  locale = "en",
  placements,
  enabled,
}: {
  cluster: AffiliateCluster;
  pageSlug: string;
  locale?: "en" | "hi";
  /** Test/story injection; defaults to the real (empty) config. */
  placements?: Placement[];
  enabled?: boolean;
}) {
  const items = getAffiliatePlacements(cluster, pageSlug, placements, enabled);
  if (items.length === 0) return null;

  const heading =
    locale === "hi" ? "संबंधित सेवाएँ (एफिलिएट)" : "Related services (affiliate)";
  const showFinanceDisclaimer =
    cluster === "finance" || items.some((p) => p.regulated);

  return (
    <section
      aria-label={heading}
      data-affiliate-cluster={cluster}
      className="mb-10 rounded-xl border border-dashed border-slate-300 p-4 dark:border-slate-600"
    >
      <h2 className="text-base font-semibold text-slate-900 dark:text-white">
        {heading}
      </h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {AFFILIATE_DISCLOSURE[locale]}
      </p>
      <ul className="mt-3 space-y-3">
        {items.map((p) => (
          <li
            key={p.id}
            className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
          >
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              {p.title}
              <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-normal text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {locale === "hi" ? "एफिलिएट लिंक" : "Affiliate link"} · {p.partner}
              </span>
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {p.description}
            </p>
            <a
              href={p.url}
              target="_blank"
              rel="sponsored nofollow noopener"
              data-affiliate-id={p.id}
              data-affiliate-cluster={cluster}
              onClick={() =>
                trackToolEvent("affiliate_click", {
                  language: locale,
                  page_slug: pageSlug,
                  method: cluster,
                })
              }
              className="mt-2 inline-block text-sm font-medium text-blue-600 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400"
            >
              {p.ctaLabel} ↗
            </a>
          </li>
        ))}
      </ul>
      {showFinanceDisclaimer ? (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {FINANCE_DISCLAIMER[locale]}
        </p>
      ) : null}
    </section>
  );
}
