
// prefetch={false} on footer links (Batch B Lighthouse pass): the footer
// lists all 35 tools, and Next.js viewport prefetch otherwise downloads an
// RSC payload per footer link on slow connections. Header nav keeps prefetch.
import { Container } from "@/components/ui/Container";
import { SITE } from "@/lib/site";
import { getAvailableTools } from "@/lib/tools";
import { getAvailableHubs } from "@/lib/categories";
import { FooterLegalLinks } from "./LegalLinks";
import {
  FooterCopyright,
  FooterExploreNav,
  FooterSiteHeading,
  FooterTagline,
  FooterToolsNav,
} from "./FooterNav";
import { Logo } from "@/components/ui/Logo";

export function Footer() {
  const tools = getAvailableTools();
  // Sitewide links to the guides index and every category hub (internal linking for SEO).
  const exploreLinks = [
    { href: "/guides", label: "Guides" },
    { href: "/exams", label: "Exam photo sizes" },
    ...getAvailableHubs().map((h) => ({ href: `/${h.slug}`, label: h.shortTitle })),
  ];
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
      <Container className="grid gap-8 py-10 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><Logo className="h-6 w-6" />{SITE.name}</p>
          <FooterTagline tagline={SITE.tagline} />
        </div>
        <FooterToolsNav tools={tools.map((t) => ({ slug: t.slug, name: t.name }))} />
        <FooterExploreNav links={exploreLinks} />
        <nav aria-label="Site">
          <FooterSiteHeading />
          <FooterLegalLinks />
        </nav>
      </Container>
      <div className="border-t border-slate-200 py-4 dark:border-slate-700">
        <Container>
          <FooterCopyright siteName={SITE.name} />
        </Container>
      </div>
    </footer>
  );
}
