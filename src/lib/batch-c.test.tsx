import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GUIDES, getGuideBySlug } from "./guides";
import { HINDI_GUIDES, getHindiGuideCopy } from "./hindi-guides";
import { findHindiPage, languageAlternates } from "./hindi";
import { EXAMS } from "./exams";
import { CATEGORY_HUBS } from "./categories";
import { organizationJsonLd, SITE } from "./site";
import sitemap from "@/app/sitemap";
import AboutPage from "@/app/about/page";
import TermsPage from "@/app/terms/page";
import { CategoryHubView } from "@/components/hub/CategoryHubView";
import { getHubBySlug } from "./categories";

/**
 * Batch C (E-E-A-T/content, 21 Dec 2026): organisation transparency, schema
 * alignment, four new guides EN+Hindi, hub FAQs, exam re-verification dates.
 */

const NEW_GUIDES = [
  "ppf-vs-sukanya-samriddhi",
  "hra-exemption-and-rent-declaration",
  "nps-new-exit-rules-80-20",
  "passport-size-photo-printing-guide",
];

describe("Batch C guides", () => {
  it("registers 17 guides with real, ordered dates", () => {
    expect(GUIDES).toHaveLength(17);
    for (const g of GUIDES) {
      expect(g.datePublished <= g.lastModified, g.slug).toBe(true);
      expect(g.lastModified <= "2027-01-01", g.slug).toBe(true); // PPF/SSY guide rate stamp 1 Jan 2027
    }
  });

  it("new guides are dated 2026-12-21 and cluster with real tools", () => {
    for (const slug of NEW_GUIDES) {
      const g = getGuideBySlug(slug)!;
      expect(g, slug).toBeDefined();
      expect(g.datePublished).toBe("2026-12-21");
      // HRA guide deepened 26 Dec 2026; PPF/SSY guide rate stamp updated
      // 1 Jan 2027 (DEA memo 31 Dec 2026, rates unchanged).
      expect(g.lastModified).toBe(
        slug === "hra-exemption-and-rent-declaration"
          ? "2026-12-26"
          : slug === "ppf-vs-sukanya-samriddhi"
            ? "2027-01-01"
            : "2026-12-21",
      );
    }
  });

  it("every new guide has Hindi copy, hreflang pair and sitemap entries", () => {
    const urls = sitemap().map((e) => e.url);
    for (const slug of NEW_GUIDES) {
      expect(getHindiGuideCopy(slug), slug).toBeDefined();
      expect(findHindiPage(`/guides/${slug}`), slug).toBeDefined();
      expect(languageAlternates(`/guides/${slug}`)).toMatchObject({
        en: `/guides/${slug}`,
        hi: `/hi/guides/${slug}`,
      });
      expect(urls).toContain(`${SITE.url}/guides/${slug}`);
      expect(urls).toContain(`${SITE.url}/hi/guides/${slug}`);
    }
    expect(HINDI_GUIDES).toHaveLength(15);
  });

  it("sitemap has no duplicates (146 after Batch E, 164 after health-tools batch, 170 after Hindi homepage, 172 after number-to-words, 174 after CUET PG exam page)", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(174);
    expect(new Set(entries.map((e) => e.url)).size).toBe(174);
  });

  it("Hindi guide copy is substantive with FAQs and Hinglish", () => {
    for (const slug of NEW_GUIDES) {
      const copy = getHindiGuideCopy(slug)!;
      expect(copy.sections.length, slug).toBeGreaterThanOrEqual(4);
      expect(copy.faqs.length, slug).toBeGreaterThanOrEqual(4);
      expect(copy.hinglish.length, slug).toBeGreaterThanOrEqual(1);
      expect(copy.summary.length, slug).toBeGreaterThan(80);
    }
  });
});

describe("Batch C schema alignment", () => {
  it("organization entity is consistent, with logo and contact, no invented sameAs", () => {
    const org = organizationJsonLd();
    expect(org["@type"]).toBe("Organization");
    expect(org["@id"]).toBe(`${SITE.url}/#organization`);
    expect(org.name).toBe(SITE.name);
    expect(org.logo.url).toBe(`${SITE.url}/icons/512`);
    expect(org.contactPoint.email).toBe(SITE.contactEmail);
    expect(org).not.toHaveProperty("sameAs");
  });
});

describe("Batch C exam re-verification", () => {
  it("only the exams actually re-checked carry the 2026-12-21 date (Batch C three + re-audit four)", () => {
    const fresh = EXAMS.filter((e) => e.lastChecked === "2026-12-21").map((e) => e.slug);
    expect(fresh.sort()).toEqual(
      [
        // Batch C: SSC CGL, UPSC, JEE Main. Re-audit mini-batch (PR #39):
        // SSC CHSL, IBPS/SBI, NEET UG wording fixes + CTET confirmed.
        // JEE Main re-checked again 27 Dec 2026 (full Session 1/2 dates),
        // so it no longer carries the 2026-12-21 date.
        "ctet-photo-signature-size",
        "ibps-sbi-photo-signature-size",
        "neet-ug-photo-signature-size",
        "ssc-cgl-photo-signature-size",
        "ssc-chsl-photo-signature-size",
        "upsc-photo-signature-size",
      ].sort(),
    );
    // No exam claims a check date in the future.
    for (const e of EXAMS) expect(e.lastChecked <= "2026-12-29", e.slug).toBe(true);
  });
});

describe("Batch C hubs", () => {
  it("every hub has FAQs and a real lastModified", () => {
    for (const hub of CATEGORY_HUBS) {
      expect(hub.faqs.length, hub.slug).toBeGreaterThanOrEqual(2);
      for (const f of hub.faqs) {
        expect(f.question.length, hub.slug).toBeGreaterThan(20);
        expect(f.answer.length, hub.slug).toBeGreaterThan(60);
      }
      // Converters hub deepened in Overnight Batch 3 (2026-12-23).
      expect(["2026-12-21", "2026-12-23", "2026-12-25", "2026-12-31", "2027-01-01"], hub.slug).toContain(hub.lastModified); // finance hub PPF/SSY stamp 1 Jan 2027
    }
  });

  it("finance hub renders FAQs, guide links and FAQPage schema", () => {
    const { container } = render(<CategoryHubView hub={getHubBySlug("finance-calculators")!} />);
    expect(screen.getByRole("heading", { name: /frequently asked questions/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /PPF vs Sukanya/i })).toHaveAttribute(
      "href",
      "/guides/ppf-vs-sukanya-samriddhi",
    );
    const ld = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map(
      (s) => JSON.parse(s.textContent ?? "{}"),
    );
    expect(ld.some((x) => x["@type"] === "FAQPage")).toBe(true);
  });
});

describe("Batch C About and Terms", () => {
  it("About states operator, sources, cadence and corrections without a named author", () => {
    render(<AboutPage />);
    expect(screen.getByRole("heading", { name: /who runs tool kart/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /sources policy/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /how often pages are re-checked/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /corrections policy/i })).toBeInTheDocument();
    expect(screen.getByText(/not a government website/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: SITE.contactEmail }).length).toBeGreaterThan(0);
  });

  it("Terms covers governing law, IP and affiliate disclosure", () => {
    render(<TermsPage />);
    expect(screen.getByRole("heading", { name: /governing law/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /advertising and affiliate links/i })).toBeInTheDocument();
    expect(screen.getByText(/laws of India/i)).toBeInTheDocument();
    expect(screen.getByText(/not currently enabled/i)).toBeInTheDocument();
  });
});
