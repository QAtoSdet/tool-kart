import { describe, expect, it } from "vitest";
import { NEXT_STEPS, getNextSteps } from "./next-steps";
import { getAvailableTools, getToolBySlug } from "./tools";

describe("next-step workflow chains (retention batch)", () => {
  it("every available tool has 2–3 next steps, no self/duplicate/dead targets", () => {
    const tools = getAvailableTools();
    expect(tools.length).toBe(45);
    for (const tool of tools) {
      const steps = NEXT_STEPS[tool.slug];
      expect(steps, tool.slug).toBeDefined();
      expect(steps.length, tool.slug).toBeGreaterThanOrEqual(2);
      expect(steps.length, tool.slug).toBeLessThanOrEqual(3);
      const slugs = steps.map((s) => s.slug);
      expect(new Set(slugs).size, tool.slug).toBe(slugs.length);
      expect(slugs, tool.slug).not.toContain(tool.slug);
      for (const s of steps) {
        const target = getToolBySlug(s.slug);
        expect(target?.available, `${tool.slug} -> ${s.slug}`).toBe(true);
        expect(s.reason.length, `${tool.slug} -> ${s.slug}`).toBeGreaterThan(8);
        expect(s.reasonHi.length, `${tool.slug} -> ${s.slug}`).toBeGreaterThan(8);
      }
    }
    // No chains for tools that do not exist.
    for (const slug of Object.keys(NEXT_STEPS)) {
      expect(getToolBySlug(slug)?.available, slug).toBe(true);
    }
  });

  it("key workflow chains from the brief are present", () => {
    const has = (from: string, to: string) =>
      NEXT_STEPS[from].some((s) => s.slug === to);
    expect(has("image-to-pdf", "compress-pdf")).toBe(true);
    expect(has("compress-image-to-kb", "signature-cleaner")).toBe(true);
    expect(has("salary-calculator", "rent-receipt-generator")).toBe(true);
    expect(has("rent-receipt-generator", "hra-calculator")).toBe(true);
    expect(has("gst-invoice-generator", "gst-calculator")).toBe(true);
    expect(has("merge-pdf", "compress-pdf")).toBe(true);
  });

  it("resolves English and Hindi links with reasons", () => {
    const en = getNextSteps("salary-calculator", "en");
    expect(en[0].href).toBe("/tools/rent-receipt-generator");
    expect(en[0].reason).toMatch(/rent receipts/i);
    const hi = getNextSteps("salary-calculator", "hi");
    expect(hi[0].href).toBe("/hi/tools/rent-receipt-generator");
    expect(hi[0].reason).toContain("किराया");
    expect(getNextSteps("no-such-tool")).toEqual([]);
  });
});
