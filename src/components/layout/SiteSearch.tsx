"use client";

/**
 * Site search (UI/UX Batch 1). Client-side over the registry index; the
 * query never leaves the browser and no analytics event is sent, so search
 * terms cannot leak to GA. Accessible combobox: ArrowUp/Down + Enter,
 * Escape closes, "/" focuses from anywhere (when not already typing).
 * Hindi labels are drafted, not native-reviewed.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Glyph, IntentIcon, ToolIcon } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";
import { usePathname } from "next/navigation";
import { buildSearchIndex, searchSite } from "@/lib/search";
import { isHindiPath } from "./LegalLinks";

const LABELS = {
  en: {
    placeholder: "Search tools… (try “rent receipt”)",
    aria: "Search tools, guides and exams",
    popular: "Popular",
    none: "No matches. Try “EMI”, “merge PDF” or “photo KB”.",
    kind: { tool: "Tool", guide: "Guide", exam: "Exam" },
  },
  hi: {
    placeholder: "टूल खोजें… (जैसे “किराया रसीद”)",
    aria: "टूल, गाइड और परीक्षा खोजें",
    popular: "लोकप्रिय",
    none: "कोई नतीजा नहीं। “EMI”, “PDF जोड़ें” या “फ़ोटो KB” आज़माएँ।",
    kind: { tool: "टूल", guide: "गाइड", exam: "परीक्षा" },
  },
} as const;

export function SiteSearch({ variant = "header" }: { variant?: "header" | "hero" }) {
  const pathname = usePathname();
  const locale = isHindiPath(pathname) ? "hi" : "en";
  const t = LABELS[locale];
  const index = useMemo(() => buildSearchIndex(locale), [locale]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const results = useMemo(() => searchSite(index, query), [index, query]);

  // "/" focuses the header search (hero instance leaves it to the header one
  // to avoid two handlers fighting; on the homepage both exist, header wins
  // because it mounts first and preventDefault stops the second).
  useEffect(() => {
    if (variant !== "header") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      const typing =
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLSelectElement ||
        (el instanceof HTMLElement && el.isContentEditable);
      if (typing) return;
      // The desktop header instance is display:none on mobile (and the
      // mobile panel instance unmounted when closed) — only the visible
      // one should claim the shortcut.
      if (!inputRef.current || inputRef.current.offsetParent === null) return;
      e.preventDefault();
      inputRef.current.focus();
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [variant]);

  const choose = (index: number) => {
    // Real anchors: Enter/mouse activate the link, no router dependency.
    document
      .getElementById(`${listId}-${index}`)
      ?.querySelector("a")
      ?.click();
    setOpen(false);
    setQuery("");
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      const hit = results[active];
      if (open && hit) {
        e.preventDefault();
        choose(active);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const hero = variant === "hero";
  return (
    <div className={hero ? "relative mx-auto w-full max-w-xl text-left" : "relative w-full"}>
      <label className="sr-only" htmlFor={`${listId}-input`}>
        {t.aria}
      </label>
      <input
        ref={inputRef}
        id={`${listId}-input`}
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && results[active] ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={t.placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKeyDown}
        className={
          hero
            ? "h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            : "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        }
      />
      {open ? (
        <div className="absolute inset-x-0 top-full z-40 mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {!query ? (
            <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t.popular}
            </p>
          ) : null}
          {results.length === 0 ? (
            <p className="px-3 py-3 text-sm text-slate-600 dark:text-slate-300">{t.none}</p>
          ) : (
            <ul id={listId} role="listbox" aria-label={t.aria} className="max-h-80 overflow-y-auto py-1">
              {results.map((r, i) => (
                <li
                  key={r.href}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={
                    "cursor-pointer px-3 py-2 text-sm min-h-11 flex items-center " +
                    (i === active
                      ? "bg-blue-50 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100"
                      : "text-slate-700 dark:text-slate-200")
                  }
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <a href={r.href} className="flex min-h-11 items-center gap-2.5" onClick={() => { setOpen(false); setQuery(""); }}>
                    {r.kind === "tool" ? (
                      <ToolIcon
                        slug={r.href.replace(/^\/(hi\/)?tools\//, "")}
                        className="h-7 w-7 rounded-md"
                        glyphClassName="h-4 w-4"
                      />
                    ) : (
                      <IntentIcon
                        kind={r.kind === "exam" ? "exam" : "guide"}
                        className="h-7 w-7 rounded-md"
                        glyphClassName="h-4 w-4"
                      />
                    )}
                    <span className="font-medium">{r.title}</span>{" "}
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.kind[r.kind]}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

/** Mobile: search icon in the header row; opens a panel under the header. */
export function MobileSiteSearch() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hindi = isHindiPath(pathname);
  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={hindi ? "टूल खोजें" : "Search tools"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Glyph def={INTENT_ICONS.search} className="h-5 w-5" />
      </button>
      {open ? (
        <div className="absolute inset-x-0 top-14 z-40 border-b border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <SiteSearch />
        </div>
      ) : null}
    </div>
  );
}
