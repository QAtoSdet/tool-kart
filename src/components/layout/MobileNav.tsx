"use client";

import { useEffect, useState } from "react";
import { Glyph, ToolIcon } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";
import Link from "next/link";
import type { Tool } from "@/lib/tools";
import { usePathname } from "next/navigation";
import { isHindiPath } from "./LegalLinks";
import { findHindiPage, hindiPath } from "@/lib/hindi";

const legalLinksEn = [
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// Hindi pages: About goes to the Hindi page; guides index and contact have
// no Hindi version yet, so they stay labelled as English.
const legalLinksHi = [
  { href: "/guides", label: "गाइड (अंग्रेज़ी में)" },
  { href: "/hi/about", label: "हमारे बारे में" },
  { href: "/contact", label: "संपर्क (अंग्रेज़ी में)" },
];

/**
 * Mobile navigation: a hamburger button that opens an accessible slide-down
 * panel listing every tool plus key pages. Rendered only below the md breakpoint
 * (the parent hides it on desktop). Keeps full keyboard support and focus states.
 */
export function MobileNav({ tools }: { tools: Tool[] }) {
  const [open, setOpen] = useState(false);
  const hindi = isHindiPath(usePathname());
  const legalLinks = hindi ? legalLinksHi : legalLinksEn;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={hindi ? (open ? "मेनू बंद करें" : "मेनू खोलें") : open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Glyph def={open ? INTENT_ICONS.close : INTENT_ICONS.menu} className="h-6 w-6" />
      </button>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-14 z-40 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-b border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <nav aria-label={hindi ? "सभी टूल" : "All tools"} className="mx-auto max-w-5xl px-4 py-3">
            <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {hindi ? "टूल" : "Tools"}
            </p>
            <ul className="space-y-0.5">
              {tools.map((tool) => {
                const hi = hindi ? findHindiPage(`/tools/${tool.slug}`) : undefined;
                return (
                  <li key={tool.slug}>
                    <Link
                      href={hi ? hindiPath(hi.enPath) : `/tools/${tool.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex min-h-11 items-center gap-3 rounded-md px-2 py-2.5 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ToolIcon slug={tool.slug} className="h-7 w-7 rounded-md" glyphClassName="h-4 w-4" />
                      {hi ? hi.name : tool.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="my-2 border-t border-slate-100 dark:border-slate-800" />
            <ul className="space-y-0.5">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-md px-2 py-2.5 text-sm text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
