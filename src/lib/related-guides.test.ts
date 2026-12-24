import { describe, it, expect } from "vitest";
import { GUIDES, RELATED_GUIDES, getGuideBySlug, getRelatedGuides } from "./guides";

/**
 * Pins for the curated related-guides map (2026-12-24). The registry-order
 * strip it replaced left five guides with no inbound related link and sent
 * the Aadhaar guide's links to unrelated Finance guides; these tests keep
 * every guide reachable from the strip and the clusters topical.
 */
describe("curated related guides", () => {
  it("maps every guide to exactly four existing guides, no self-links or duplicates", () => {
    for (const guide of GUIDES) {
      const related = RELATED_GUIDES[guide.slug];
      expect(related, guide.slug).toBeDefined();
      expect(related, guide.slug).toHaveLength(4);
      expect(new Set(related).size, guide.slug).toBe(4);
      expect(related, guide.slug).not.toContain(guide.slug);
      for (const slug of related) {
        expect(getGuideBySlug(slug), `${guide.slug} -> ${slug}`).toBeDefined();
      }
    }
    // No stale entries for guides that no longer exist.
    expect(Object.keys(RELATED_GUIDES).sort()).toEqual(GUIDES.map((g) => g.slug).sort());
  });

  it("gives every guide at least one inbound related-guide link", () => {
    const inbound = new Map<string, number>(GUIDES.map((g) => [g.slug, 0]));
    for (const guide of GUIDES) {
      for (const related of getRelatedGuides(guide.slug)) {
        inbound.set(related.slug, (inbound.get(related.slug) ?? 0) + 1);
      }
    }
    for (const guide of GUIDES) {
      expect(inbound.get(guide.slug), guide.slug).toBeGreaterThanOrEqual(1);
    }
  });

  it("keeps the declaration-season cluster interlinked (HRA, regime, PPF/SSY, NPS)", () => {
    expect(getRelatedGuides("hra-exemption-and-rent-declaration")[0].slug).toBe(
      "old-vs-new-tax-regime",
    );
    const hraSlugs = getRelatedGuides("hra-exemption-and-rent-declaration").map((g) => g.slug);
    expect(hraSlugs).toContain("ppf-vs-sukanya-samriddhi");
    expect(hraSlugs).toContain("nps-new-exit-rules-80-20");
    const regimeSlugs = getRelatedGuides("old-vs-new-tax-regime").map((g) => g.slug);
    expect(regimeSlugs).toContain("hra-exemption-and-rent-declaration");
  });

  it("links the Aadhaar guide to its ID-photo cluster, not Finance guides", () => {
    const slugs = getRelatedGuides("aadhaar-photo-update").map((g) => g.slug);
    expect(slugs).toEqual([
      "voter-id-photo-size",
      "driving-licence-photo-size",
      "compress-image-to-50kb-100kb",
      "passport-size-photo-printing-guide",
    ]);
  });

  it("respects the limit and falls back safely for an unknown slug", () => {
    expect(getRelatedGuides("aadhaar-photo-update", 2)).toHaveLength(2);
    const fallback = getRelatedGuides("no-such-guide");
    expect(fallback).toHaveLength(4);
    expect(fallback.map((g) => g.slug)).not.toContain("no-such-guide");
  });
});
