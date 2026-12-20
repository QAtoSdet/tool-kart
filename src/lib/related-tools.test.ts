import { describe, expect, it } from "vitest";
import { getAvailableTools } from "./tools";
import { findHindiPage } from "./hindi";
import {
  HINDI_TOOL_DESCRIPTIONS,
  RELATED_COUNT,
  RELATED_TOOLS,
  getRelatedTools,
  relatedInboundCounts,
} from "./related-tools";

describe("curated related tools", () => {
  it("covers every available tool with exactly the curated count", () => {
    for (const tool of getAvailableTools()) {
      expect(RELATED_TOOLS[tool.slug], tool.slug).toHaveLength(RELATED_COUNT);
    }
    expect(Object.keys(RELATED_TOOLS)).toHaveLength(getAvailableTools().length);
  });

  it("has no self-links, duplicates or unknown slugs", () => {
    const known = new Set(getAvailableTools().map((t) => t.slug));
    for (const [slug, targets] of Object.entries(RELATED_TOOLS)) {
      expect(targets).not.toContain(slug);
      expect(new Set(targets).size).toBe(targets.length);
      for (const target of targets) expect(known.has(target), `${slug} -> ${target}`).toBe(true);
    }
  });

  it("gives every tool at least three inbound related links", () => {
    for (const [slug, count] of relatedInboundCounts()) {
      expect(count, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it("resolves Hindi links to Hindi pages with Hindi names/descriptions", () => {
    for (const tool of getAvailableTools()) {
      expect(HINDI_TOOL_DESCRIPTIONS[tool.slug], tool.slug).toBeTruthy();
      for (const link of getRelatedTools(tool.slug, "hi")) {
        // All 21 tools have Hindi pages (Batch 8), so no English fallback.
        expect(findHindiPage(`/tools/${link.slug}`)).toBeTruthy();
        expect(link.href).toBe(`/hi/tools/${link.slug}`);
        expect(link.description).toBe(HINDI_TOOL_DESCRIPTIONS[link.slug]);
      }
    }
  });

  it("resolves English links and tolerates unknown slugs", () => {
    expect(getRelatedTools("emi-calculator")[0].href).toBe("/tools/interest-calculator");
    expect(getRelatedTools("no-such-tool")).toEqual([]);
  });
});
