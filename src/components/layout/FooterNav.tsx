"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HINDI_PAGES } from "@/lib/hindi";

/**
 * Language-aware footer pieces (overnight batch 2, 23 Dec 2026). The
 * footer is a server component shared by every page, so — like
 * LegalLinks — this small client piece reads the pathname instead.
 * During static prerendering usePathname returns the path being
 * rendered, so Hindi pages ship Hindi footer copy in the HTML.
 * Hindi strings are drafted, not native-reviewed. Guides/exams/hubs
 * have no Hindi index yet, so those links stay labelled as English.
 */
export function isHindiFooterPath(pathname: string | null): boolean {
  return pathname === "/hi" || (pathname?.startsWith("/hi/") ?? false);
}

const linkClass =
  "text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white";
const headingClass = "text-sm font-semibold text-slate-900 dark:text-white";

export function FooterTagline({ tagline }: { tagline: string }) {
  const hindi = isHindiFooterPath(usePathname());
  return (
    <p className="mt-2 max-w-xs text-sm text-slate-600 dark:text-slate-400">
      {hindi
        ? "सब कुछ आपके ब्राउज़र में चलता है — आपकी फ़ाइलें आपके डिवाइस से बाहर नहीं जातीं। पहले खोले गए पेज ऑफ़लाइन भी खुल सकते हैं।"
        : `${tagline}. Everything runs in your browser — your files never leave your device. Pages you have visited can reopen offline.`}
    </p>
  );
}

export function FooterToolsNav({
  tools,
}: {
  tools: Array<{ slug: string; name: string }>;
}) {
  const hindi = isHindiFooterPath(usePathname());
  const hindiName = (slug: string) =>
    HINDI_PAGES.find((p) => p.enPath === `/tools/${slug}`)?.name;
  return (
    <nav aria-label={hindi ? "टूल" : "Tools"}>
      <p className={headingClass}>{hindi ? "टूल" : "Tools"}</p>
      <ul className="mt-3 space-y-2">
        {tools.map((tool) => (
          <li key={tool.slug}>
            <Link
              prefetch={false}
              href={hindi ? `/hi/tools/${tool.slug}` : `/tools/${tool.slug}`}
              className={linkClass}
            >
              {hindi ? (hindiName(tool.slug) ?? tool.name) : tool.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function FooterExploreNav({
  links,
}: {
  links: Array<{ href: string; label: string }>;
}) {
  const hindi = isHindiFooterPath(usePathname());
  return (
    <nav aria-label={hindi ? "और देखें" : "Explore"}>
      <p className={headingClass}>{hindi ? "और देखें" : "Explore"}</p>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link prefetch={false} href={link.href} className={linkClass}>
              {hindi ? `${link.label} (अंग्रेज़ी में)` : link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function FooterSiteHeading() {
  const hindi = isHindiFooterPath(usePathname());
  return <p className={headingClass}>{hindi ? "साइट" : "Site"}</p>;
}

export function FooterCopyright({ siteName }: { siteName: string }) {
  const hindi = isHindiFooterPath(usePathname());
  return (
    <p className="text-center text-xs text-slate-500 dark:text-slate-400">
      © {new Date().getFullYear()} {siteName}.{" "}
      {hindi ? "सभी टूल इस्तेमाल करने के लिए मुफ़्त हैं।" : "All tools are free to use."}
    </p>
  );
}
