"use client";

import { useEffect, useState } from "react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { FavouriteButton } from "@/components/retention/FavouriteButton";
import {
  RETENTION_EVENT,
  clearRecents,
  getFavourites,
  getRecents,
} from "@/lib/retention";
import { getAvailableTools, type Tool, type ToolCategory } from "@/lib/tools";
import { trackToolEvent } from "@/lib/analytics";
import { HINDI_PAGES } from "@/lib/hindi";

/**
 * "Your tools" — favourites + recently used, from localStorage only
 * (Batch D). Renders nothing until mounted and nothing when both lists are
 * empty (no empty-state clutter for first-time visitors).
 *
 * CLS: callers place this below the fold (homepage: after "Popular right
 * now"; hubs: after the tool grid), so the client-only section appearing
 * after mount pushes only off-screen content — no viewport layout shift,
 * consistent with the Batch B CLS 0.000 baseline. It is deliberately NOT
 * above the hero/grid, where reserving space would leave a gap for the
 * majority of visitors who have no history yet.
 *
 * On hubs, lists are filtered to that hub's category. On tool pages the
 * compact variant excludes the current tool (retention batch) and sits
 * below the explainer, so appearing after mount shifts only off-screen
 * content. Clicks are counted slug-only (your_tools_click). Hindi copy
 * is drafted, not native-reviewed.
 */
const LABELS = {
  en: {
    heading: "Your tools",
    favourites: "Favourites",
    recent: "Recently used",
    clear: "Clear recent",
    note: "Saved only on this device — no account, nothing sent to us.",
  },
  hi: {
    heading: "आपके टूल",
    favourites: "पसंदीदा",
    recent: "हाल में इस्तेमाल किए गए",
    clear: "हाल की सूची हटाएँ",
    note: "सिर्फ़ टूल के नाम इसी डिवाइस पर सेव होते हैं — कोई अकाउंट नहीं, कुछ भी हमें नहीं भेजा जाता।",
  },
} as const;

export function RetentionSection({
  lang = "en",
  category,
  withContainer = true,
  excludeSlug,
  compact = false,
}: {
  lang?: "en" | "hi";
  category?: ToolCategory;
  withContainer?: boolean;
  /** Tool page: hide the tool the visitor is already on. */
  excludeSlug?: string;
  /** Tool page: smaller heading/spacing than the homepage section. */
  compact?: boolean;
}) {
  const [favourites, setFavourites] = useState<Tool[]>([]);
  const [recents, setRecents] = useState<Tool[]>([]);
  const t = LABELS[lang];

  useEffect(() => {
    const sync = () => {
      const bySlug = new Map(getAvailableTools().map((tool) => [tool.slug, tool]));
      const pick = (slugs: string[]) =>
        slugs
          .map((s) => bySlug.get(s))
          .filter(
            (tool): tool is Tool =>
              !!tool &&
              tool.slug !== excludeSlug &&
              (!category || tool.category === category),
          );
      setFavourites(pick(getFavourites()));
      setRecents(pick(getRecents()));
    };
    sync();
    window.addEventListener(RETENTION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RETENTION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [category, excludeSlug]);

  if (favourites.length === 0 && recents.length === 0) return null;

  const nameFor = (tool: Tool) =>
    lang === "hi"
      ? (HINDI_PAGES.find((p) => p.enPath === `/tools/${tool.slug}`)?.name ?? tool.name)
      : tool.name;
  const hrefFor = (tool: Tool) => (lang === "hi" ? `/hi/tools/${tool.slug}` : `/tools/${tool.slug}`);

  const list = (tools: Tool[], method: "favourite" | "recent") => (
    <ul className="flex flex-wrap gap-2">
      {tools.map((tool) => (
        <li
          key={tool.slug}
          className="inline-flex items-center rounded-full border border-slate-200 bg-white py-0.5 pl-4 pr-1 dark:border-slate-700 dark:bg-slate-900"
        >
          <Link
            href={hrefFor(tool)}
            onClick={() =>
              trackToolEvent("your_tools_click", {
                tool_slug: tool.slug,
                language: lang,
                method,
              })
            }
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:text-blue-300"
          >
            <ToolIcon slug={tool.slug} className="h-7 w-7 rounded-md" glyphClassName="h-4 w-4" /> {nameFor(tool)}
          </Link>
          <FavouriteButton slug={tool.slug} toolName={nameFor(tool)} lang={lang} />
        </li>
      ))}
    </ul>
  );

  const body = (
    <>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className={`${compact ? "text-lg" : "text-2xl"} font-semibold text-slate-900 dark:text-white`}>{t.heading}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t.note}</p>
      </div>
      {favourites.length > 0 ? (
        <div className="mt-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            {t.favourites}
          </h3>
          {list(favourites, "favourite")}
        </div>
      ) : null}
      {recents.length > 0 ? (
        <div className="mt-4">
          <div className="mb-2 flex items-center gap-3">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t.recent}
            </h3>
            <button
              type="button"
              onClick={() => clearRecents()}
              className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-medium text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:text-slate-200"
            >
              {t.clear}
            </button>
          </div>
          {list(recents, "recent")}
        </div>
      ) : null}
    </>
  );

  return (
    <section aria-label={t.heading} className={compact ? "mb-10" : "pt-14"}>
      {withContainer ? <Container>{body}</Container> : body}
    </section>
  );
}
