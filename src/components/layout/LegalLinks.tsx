"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Language-aware legal/info links. The footer and header are server
 * components shared by every page, so they cannot know the page language
 * themselves; this small client piece reads the pathname instead. Hindi
 * pages link the Hindi About/Privacy/Terms (contact has no Hindi version
 * yet, so it stays labelled as English); every other page keeps English.
 * During static prerendering usePathname returns the path being rendered,
 * so the correct links are in the HTML, not swapped in after hydration.
 */
export function isHindiPath(pathname: string | null): boolean {
  return pathname === "/hi" || (pathname?.startsWith("/hi/") ?? false);
}

const EN_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
];

const HI_LINKS = [
  { href: "/hi/about", label: "हमारे बारे में" },
  { href: "/contact", label: "संपर्क (अंग्रेज़ी में)" },
  { href: "/hi/privacy", label: "गोपनीयता नीति" },
  { href: "/hi/terms", label: "उपयोग की शर्तें" },
];

export function FooterLegalLinks() {
  const hindi = isHindiPath(usePathname());
  const links = hindi ? HI_LINKS : EN_LINKS;
  return (
    <ul className="mt-3 space-y-2">
      {links.map((link) => (
        <li key={link.href + link.label}>
          <Link
            prefetch={false}
            href={link.href}
            className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Header "About" link: Hindi label + target on Hindi pages. */
export function AboutNavLink({ className }: { className?: string }) {
  const hindi = isHindiPath(usePathname());
  return (
    <Link href={hindi ? "/hi/about" : "/about"} className={className}>
      {hindi ? "हमारे बारे में" : "About"}
    </Link>
  );
}

/**
 * Header nav labels in Hindi on /hi pages (UI/UX Batch 2). Guides index
 * and contact have no Hindi version yet, so they stay labelled as
 * English — same convention as the footer/mobile menu. Hindi strings
 * drafted, not native-reviewed (house term: टूल, गाइड).
 */
export function GuidesNavLink({ className }: { className?: string }) {
  const hindi = isHindiPath(usePathname());
  return (
    <Link href="/guides" className={className}>
      {hindi ? "गाइड (अंग्रेज़ी में)" : "Guides"}
    </Link>
  );
}

export function ContactNavLink({ className }: { className?: string }) {
  const hindi = isHindiPath(usePathname());
  return (
    <Link href="/contact" className={className}>
      {hindi ? "संपर्क (अंग्रेज़ी में)" : "Contact"}
    </Link>
  );
}

/** Header logo link: Hindi homepage on /hi pages (exists since 23 Dec 2026). */
export function HomeLogoLink({ children }: { children: React.ReactNode }) {
  const hindi = isHindiPath(usePathname());
  return (
    <Link
      href={hindi ? "/hi" : "/"}
      className="flex min-h-11 items-center gap-2 font-semibold text-slate-900 dark:text-white"
    >
      {children}
    </Link>
  );
}

/** Skip-to-content link, Hindi label on /hi pages. */
export function SkipToContentLink() {
  const hindi = isHindiPath(usePathname());
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {hindi ? "मुख्य सामग्री पर जाएँ" : "Skip to content"}
    </a>
  );
}
