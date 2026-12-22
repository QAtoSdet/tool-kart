"use client";

import { useEffect, useRef, useState } from "react";
import { Glyph, ToolIcon } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";
import Link from "next/link";
import type { Tool } from "@/lib/tools";
import { usePathname } from "next/navigation";
import { isHindiPath } from "./LegalLinks";
import { findHindiPage, hindiPath } from "@/lib/hindi";

/**
 * Desktop "Tools" dropdown. Keeps the header compact and scalable no matter how
 * many tools exist (listing every tool inline overflowed the bar). Accessible:
 * closes on outside click and Escape, with aria-expanded state.
 */
export function ToolsMenu({ tools }: { tools: Tool[] }) {
  const hindi = isHindiPath(usePathname());
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-1 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        {hindi ? "टूल" : "Tools"}
        <Glyph def={INTENT_ICONS.chevron} className={"h-3.5 w-3.5 transition-transform " + (open ? "rotate-180" : "")} />
      </button>

      {open ? (
        <div className="absolute right-0 top-full mt-1 w-64 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <ul className="max-h-[70vh] overflow-auto">
            {tools.map((tool) => {
              // Hindi pages: Hindi name + Hindi URL where one exists.
              const hi = hindi ? findHindiPage(`/tools/${tool.slug}`) : undefined;
              return (
                <li key={tool.slug}>
                  <Link
                    href={hi ? hindiPath(hi.enPath) : `/tools/${tool.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ToolIcon slug={tool.slug} className="h-7 w-7 rounded-md" glyphClassName="h-4 w-4" />
                    {hi ? hi.name : tool.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
