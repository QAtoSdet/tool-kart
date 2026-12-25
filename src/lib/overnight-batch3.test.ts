import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { EXAMS } from "./exams";
import { GUIDES } from "./guides";
import { HINDI_PAGES } from "./hindi";
import { getHubBySlug } from "./categories";

const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

/**
 * Overnight Batch 3 (23 Dec 2026): thin-page depth + correctness/freshness.
 * Pins the fixes so stale counts/dates cannot silently return. Hindi copy
 * added here is drafted, not native-reviewed.
 */
describe("overnight batch 3 freshness", () => {
  it("About pages carry no stale test count", () => {
    expect(src("src/app/about/page.tsx")).not.toContain("1,300");
    expect(src("src/app/hi/about/page.tsx")).not.toContain("1,300");
    expect(src("src/app/about/page.tsx")).toContain("continuous integration");
  });

  it("refreshed 14-Nov guides are dated 23 Dec 2026", () => {
    for (const slug of ["jpg-vs-png-vs-webp", "gst-rates-in-india-explained"]) {
      expect(GUIDES.find((g) => g.slug === slug)?.lastModified).toBe("2026-12-23");
    }
    expect(src("src/app/guides/gst-rates-in-india-explained/page.tsx")).toContain(
      "Notification No. 9/2025-Central Tax (Rate)",
    );
    expect(src("src/app/guides/jpg-vs-png-vs-webp/page.tsx")).toContain('id="heic"');
  });

  it("Hindi registry dates reflect the 23 Dec Hindi footer change", () => {
    for (const page of HINDI_PAGES) {
      expect(page.lastModified >= "2026-12-23").toBe(true);
    }
  });

  it("ageing exam pages have a recheck date; lastChecked is not bumped unverified", () => {
    const stale: Record<string, string> = {
      "rrb-ntpc-photo-signature-size": "2026-11-14",
      "rrb-group-d-photo-signature-size": "2026-12-13",
      "nicl-ao-photo-signature-size": "2026-12-13",
      "tnpsc-group-4-photo-signature-size": "2026-12-13",
    };
    for (const [slug, checked] of Object.entries(stale)) {
      const exam = EXAMS.find((e) => e.slug === slug)!;
      expect(exam.lastChecked).toBe(checked);
      expect(exam.recheckDue).toBeDefined();
      expect(exam.recheckDue! > exam.lastChecked).toBe(true);
    }
  });

  it("converters hub is filled, not folded: cross-links other converters", () => {
    const hub = getHubBySlug("converters")!;
    expect(hub.lastModified).toBe("2026-12-25"); // number-to-words joined the hub 25 Dec
    const text = [hub.intro, ...hub.choosing].join(" ");
    expect(text).toContain("image format converter");
    expect(text).toContain("CGPA");
    expect(text).toContain("Base64");
  });

  it("thin tool pages link their cluster, not unrelated tools", () => {
    expect(src("src/app/tools/image-format-converter/page.tsx")).toContain("/guides/jpg-vs-png-vs-webp");
    expect(src("src/app/hi/tools/image-format-converter/page.tsx")).toContain("/hi/guides/jpg-vs-png-vs-webp");
    const word = src("src/app/tools/word-counter/page.tsx");
    expect(word).toContain("/tools/percentage-calculator");
    expect(word).not.toContain("/tools/password-generator");
    expect(src("src/app/tools/unit-converter/page.tsx")).toContain("92.90");
    expect(src("src/app/tools/pdf-tools/page.tsx")).toContain("/tools/document-scanner");
  });
});
