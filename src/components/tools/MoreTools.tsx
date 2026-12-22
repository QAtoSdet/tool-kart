"use client";

import Link from "next/link";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { trackToolEvent } from "@/lib/analytics";
import { getRelatedTools } from "@/lib/related-tools";

/**
 * Curated related-tools strip at the end of every tool page (Batch 9).
 * Replaces the old list of all 20 other tools: six hand-picked neighbours
 * from src/lib/related-tools.ts, Hindi-aware (Hindi names, descriptions and
 * /hi/ links on Hindi pages).
 */
export function MoreTools({
  currentSlug,
  lang = "en",
}: {
  currentSlug: string;
  lang?: "en" | "hi";
}) {
  const related = getRelatedTools(currentSlug, lang);
  if (related.length === 0) return null;
  const heading = lang === "hi" ? "संबंधित मुफ़्त टूल" : "Related free tools";

  return (
    <section aria-labelledby="more-tools-heading" className="mt-12 border-t border-slate-200 pt-8 dark:border-slate-700">
      <h2 id="more-tools-heading" className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        {heading}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {related.map((tool) => (
          <Link
            key={tool.slug}
            prefetch={false}
            href={tool.href}
            onClick={() =>
              trackToolEvent("related_tool_click", {
                tool_slug: currentSlug,
                language: lang,
                target_tool: tool.slug,
              })
            }
            className="group flex items-start gap-3 rounded-lg border border-slate-200 p-3 transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
          >
            <ToolIcon slug={tool.slug} className="h-10 w-10" glyphClassName="h-5 w-5" />
            <span>
              <span className="block text-sm font-medium text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                {tool.name}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                {tool.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
