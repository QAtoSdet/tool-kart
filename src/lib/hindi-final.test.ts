import { describe, it, expect } from "vitest";
import { EXAMS } from "./exams";
import { GUIDES } from "./guides";
import { HINDI_PAGES, findHindiPage } from "./hindi";
import { HINDI_EXAMS, getHindiExamCopy } from "./hindi-exams";
import { HINDI_GUIDES } from "./hindi-guides";
import { calculateEmi, formatINR } from "./emi";
import { compareRegimes } from "./income-tax";

/**
 * Final Hindi coverage: every exam (12/12) and every guide (11/11) has a
 * Hindi page registered for hreflang/sitemap, and exam prose exists for all
 * except the bespoke SSC CHSL page.
 */
describe("Hindi coverage (final batch)", () => {
  it("every exam has a Hindi page", () => {
    for (const exam of EXAMS) {
      expect(findHindiPage(`/exams/${exam.slug}`), exam.slug).toBeDefined();
    }
    expect(EXAMS).toHaveLength(12);
  });

  it("every guide has a Hindi page", () => {
    for (const guide of GUIDES) {
      expect(findHindiPage(`/guides/${guide.slug}`), guide.slug).toBeDefined();
    }
    expect(GUIDES).toHaveLength(11);
  });

  it("Hindi exam copy covers all exams except bespoke SSC CHSL", () => {
    for (const exam of EXAMS) {
      if (exam.slug === "ssc-chsl-photo-signature-size") continue;
      expect(getHindiExamCopy(exam.slug), exam.slug).toBeDefined();
    }
    expect(HINDI_EXAMS).toHaveLength(11);
  });

  it("Hindi guide copy covers the 9 guides without bespoke Hindi pages", () => {
    const bespoke = new Set(["aadhaar-photo-update", "gst-rates-list-by-item"]);
    for (const guide of GUIDES) {
      if (bespoke.has(guide.slug)) continue;
      expect(HINDI_GUIDES.some((g) => g.slug === guide.slug), guide.slug).toBe(true);
    }
    expect(HINDI_GUIDES).toHaveLength(9);
  });

  it("Hindi guide figures are computed, not typed (EMI + tax examples)", () => {
    const emi = calculateEmi({ principal: 4_000_000, annualRatePercent: 8.5, months: 240 });
    const emiGuide = HINDI_GUIDES.find((g) => g.slug === "how-to-calculate-emi")!;
    expect(emiGuide.summary).toContain(formatINR(Math.round(emi.emi)));
    const tax = compareRegimes({
      grossIncome: 1_500_000,
      salaried: true,
      ageGroup: "below60",
      oldRegimeDeductions: 150_000,
    });
    const taxGuide = HINDI_GUIDES.find((g) => g.slug === "old-vs-new-tax-regime")!;
    expect(JSON.stringify(taxGuide.sections)).toContain(formatINR(Math.round(tax.savings)));
  });

  it("no duplicate Hindi registrations", () => {
    const paths = HINDI_PAGES.map((p) => p.enPath);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
