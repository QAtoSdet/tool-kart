import { describe, it, expect } from "vitest";
import { buildSearchIndex, searchSite } from "./search";
import { getAvailableTools } from "./tools";
import { getAvailableGuides } from "./guides";
import { getAvailableExams } from "./exams";

describe("site search index", () => {
  it("covers every tool, guide and exam", () => {
    const index = buildSearchIndex("en");
    expect(index.filter((e) => e.kind === "tool")).toHaveLength(getAvailableTools().length);
    expect(index.filter((e) => e.kind === "guide")).toHaveLength(getAvailableGuides().length);
    expect(index.filter((e) => e.kind === "exam")).toHaveLength(getAvailableExams().length);
  });

  it("finds tools by name and keyword", () => {
    const index = buildSearchIndex("en");
    expect(searchSite(index, "emi")[0]?.href).toBe("/tools/emi-calculator");
    expect(searchSite(index, "merge pdf")[0]?.href).toBe("/tools/merge-pdf");
    expect(searchSite(index, "rent receipt")[0]?.href).toBe("/tools/rent-receipt-generator");
  });

  it("finds tools by Hinglish alias", () => {
    const index = buildSearchIndex("en");
    expect(searchSite(index, "kiraya raseed")[0]?.href).toBe("/tools/rent-receipt-generator");
    expect(searchSite(index, "tankhwah")[0]?.href).toBe("/tools/salary-calculator");
  });

  it("Hindi index links Hindi URLs with Hindi names", () => {
    const index = buildSearchIndex("hi");
    const rent = searchSite(index, "किराया रसीद")[0];
    expect(rent?.href).toBe("/hi/tools/rent-receipt-generator");
    expect(rent?.title).toContain("किराया");
    // English/Hinglish still works from Hindi pages.
    expect(searchSite(index, "emi")[0]?.href).toBe("/hi/tools/emi-calculator");
  });

  it("empty query returns popular suggestions; nonsense returns none", () => {
    const index = buildSearchIndex("en");
    expect(searchSite(index, "").length).toBeGreaterThan(0);
    expect(searchSite(index, "zzzzqqqq")).toHaveLength(0);
  });
});
