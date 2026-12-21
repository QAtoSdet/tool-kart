import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CategoryHubView } from "./CategoryHubView";
import { CATEGORY_HUBS } from "@/lib/categories";
import { getAvailableTools } from "@/lib/tools";

/**
 * Evening audit 2026-12-21: hub tool links were absent from text-fetch
 * extraction on 7/8 hubs, raising an SSR question. Root cause was the
 * extractor: CategoryHubView is a server component and the built HTML
 * contains every card link (verified in .next/server/app/*.html).
 * This test pins that: static markup for every hub must contain a link
 * to each tool in its category, with no client JS involved.
 */
describe("CategoryHubView server-rendered tool links", () => {
  it("covers all 8 hubs", () => {
    expect(CATEGORY_HUBS.length).toBe(8);
  });

  for (const hub of CATEGORY_HUBS) {
    it(`/${hub.slug} static markup links every ${hub.category} tool`, () => {
      const html = renderToStaticMarkup(<CategoryHubView hub={hub} />);
      const tools = getAvailableTools().filter((t) => t.category === hub.category);
      expect(tools.length).toBeGreaterThan(0);
      for (const tool of tools) {
        expect(html, `${hub.slug} -> ${tool.slug}`).toContain(`href="/tools/${tool.slug}"`);
        expect(html, `${hub.slug} name ${tool.slug}`).toContain(tool.name);
      }
    });
  }
});
