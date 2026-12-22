"use client";

import Link from "next/link";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { trackToolEvent } from "@/lib/analytics";
import { getNextSteps } from "@/lib/next-steps";

/**
 * "Next step" workflow cards (retention batch, 2026-12-22): after using
 * a tool, the natural follow-on job — compress -> PDF -> shrink PDF;
 * salary -> rent receipts -> HRA. Curated chains in next-steps.ts with a
 * one-line reason per card. Static links in HTML (internal-link value),
 * click counted slug-only. Hindi drafted, not native-reviewed.
 */
export function NextStepCards({
  currentSlug,
  lang = "en",
}: {
  currentSlug: string;
  lang?: "en" | "hi";
}) {
  const steps = getNextSteps(currentSlug, lang);
  if (steps.length === 0) return null;
  const heading = lang === "hi" ? "अगला कदम" : "Next step";

  return (
    <section aria-labelledby="next-step-heading" className="mb-10">
      <h2
        id="next-step-heading"
        className="mb-3 text-lg font-semibold text-slate-900 dark:text-white"
      >
        {heading}
      </h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {steps.map((tool) => (
          <Link
            key={tool.slug}
            prefetch={false}
            href={tool.href}
            onClick={() =>
              trackToolEvent("next_step_click", {
                tool_slug: currentSlug,
                language: lang,
                target_tool: tool.slug,
              })
            }
            className="group flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-3 transition-colors hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-blue-900 dark:bg-blue-950/20 dark:hover:border-blue-700"
          >
            <ToolIcon slug={tool.slug} className="h-10 w-10" glyphClassName="h-5 w-5" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                {tool.name}
              </span>
              <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-300">
                {tool.reason}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
