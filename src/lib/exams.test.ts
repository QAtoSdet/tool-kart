import { describe, it, expect } from "vitest";
import { EXAM_GROUPS, EXAMS, getExamBySlug, getExamRoutes, getExamsByGroup, getRelatedExams, sizeRange } from "./exams";

describe("exam registry", () => {
  it("has unique slugs and unique upload ids within each exam", () => {
    expect(new Set(EXAMS.map((e) => e.slug)).size).toBe(EXAMS.length);
    for (const e of EXAMS) expect(new Set(e.uploads.map((u) => u.id)).size).toBe(e.uploads.length);
  });

  it("gives every uploadable item a valid KB range, and live captures none", () => {
    for (const e of EXAMS) {
      for (const u of e.uploads) {
        if (u.uploadable) {
          expect(u.maxKb, `${e.slug}/${u.id}`).toBeGreaterThan(0);
          expect(u.minKb ?? 0, `${e.slug}/${u.id}`).toBeLessThan(u.maxKb!);
        } else {
          expect(u.maxKb, `${e.slug}/${u.id}`).toBeUndefined();
        }
        expect(u.rules.length, `${e.slug}/${u.id}`).toBeGreaterThan(0);
      }
      expect(e.uploads.some((u) => u.uploadable), e.slug).toBe(true);
    }
  });

  it("records an https source and a valid check date for every exam", () => {
    for (const e of EXAMS) {
      expect(e.sources.length, e.slug).toBeGreaterThan(0);
      for (const s of e.sources) expect(s.url, e.slug).toMatch(/^https:\/\//);
      expect(e.lastChecked, e.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(e.lastChecked))).toBe(false);
      expect(e.faqs.length, e.slug).toBeGreaterThan(0);
    }
  });

  it("builds /exams/<slug> routes", () => {
    expect(getExamRoutes()).toContain("/exams/upsc-photo-signature-size");
  });

  it("curates related exams: 3 siblings, all real, never itself, no duplicates", () => {
    for (const e of EXAMS) {
      expect(e.related.length, e.slug).toBe(3);
      expect(new Set(e.related).size, e.slug).toBe(3);
      expect(e.related, e.slug).not.toContain(e.slug);
      expect(getRelatedExams(e).map((r) => r.slug), e.slug).toEqual(e.related);
    }
  });

  it("puts every exam in exactly one hub group", () => {
    const grouped = getExamsByGroup().flatMap((g) => g.exams.map((e) => e.slug));
    expect(grouped.sort()).toEqual(EXAMS.map((e) => e.slug).sort());
    for (const e of EXAMS) expect(EXAM_GROUPS.map((g) => g.name)).toContain(e.group);
  });

  it("keeps content lastModified a valid date no earlier than the source check", () => {
    for (const e of EXAMS) {
      if (e.lastModified) {
        expect(e.lastModified, e.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(e.lastModified >= e.lastChecked, e.slug).toBe(true);
      }
    }
  });

  it("formats size ranges", () => {
    expect(sizeRange({ id: "x", label: "x", minKb: 10, maxKb: 20, uploadable: true, rules: ["r"] })).toBe("10–20 KB");
    expect(sizeRange({ id: "x", label: "x", maxKb: 50, uploadable: true, rules: ["r"] })).toBe("up to 50 KB");
    expect(sizeRange({ id: "x", label: "x", uploadable: false, rules: ["r"] })).toBeNull();
  });
});

/**
 * The official figures, as read from each source on 2026-11-14. If a test here fails, someone
 * changed a limit: only do that after reading the exam's new official notice, then update the
 * figure, the page's sources and `lastChecked` together.
 */
describe("official figures (checked 2026-11-14)", () => {
  const range = (slug: string, id: string) => {
    const u = getExamBySlug(slug)!.uploads.find((x) => x.id === id)!;
    return [u.minKb, u.maxKb, u.uploadable];
  };

  it("SSC CGL 2026: live photo, signature 10–20 KB", () => {
    expect(range("ssc-cgl-photo-signature-size", "photo")).toEqual([undefined, undefined, false]);
    expect(range("ssc-cgl-photo-signature-size", "signature")).toEqual([10, 20, true]);
  });

  it("UPSC: photo 20–200 KB, live photo, triple signature 20–100 KB", () => {
    expect(range("upsc-photo-signature-size", "photo")).toEqual([20, 200, true]);
    expect(range("upsc-photo-signature-size", "live-photo")).toEqual([undefined, undefined, false]);
    expect(range("upsc-photo-signature-size", "signature")).toEqual([20, 100, true]);
  });

  it("IBPS/SBI: photo 20–50, signature 10–20, thumb 20–50, declaration 50–100 KB", () => {
    const s = "ibps-sbi-photo-signature-size";
    expect(range(s, "photo")).toEqual([20, 50, true]);
    expect(range(s, "signature")).toEqual([10, 20, true]);
    expect(range(s, "thumb")).toEqual([20, 50, true]);
    expect(range(s, "declaration")).toEqual([50, 100, true]);
  });

  it("NEET UG 2026: photo 10–200, signature 10–100, impressions 50–200 KB (satisfies both bulletin ranges)", () => {
    const s = "neet-ug-photo-signature-size";
    expect(range(s, "photo")).toEqual([10, 200, true]);
    expect(range(s, "signature")).toEqual([10, 100, true]);
    const [min, max] = range(s, "fingers") as number[];
    // Bulletin gives 10–200 KB in one section and 50–300 KB in another.
    expect(min).toBeGreaterThanOrEqual(50);
    expect(max).toBeLessThanOrEqual(200);
  });

  it("SSC CHSL 2026: live photo, signature 10–20 KB", () => {
    expect(range("ssc-chsl-photo-signature-size", "photo")).toEqual([undefined, undefined, false]);
    expect(range("ssc-chsl-photo-signature-size", "signature")).toEqual([10, 20, true]);
  });

  it("RRB NTPC 2026 (CEN 06 & 07/2026): live photo, signature 30–49 KB", () => {
    expect(range("rrb-ntpc-photo-signature-size", "photo")).toEqual([undefined, undefined, false]);
    expect(range("rrb-ntpc-photo-signature-size", "signature")).toEqual([30, 49, true]);
  });

  it("JEE Main 2027: photo 10–200 KB, live photo, signature 10–100 KB", () => {
    const s = "jee-main-photo-signature-size";
    expect(range(s, "photo")).toEqual([10, 200, true]);
    expect(range(s, "live-photo")).toEqual([undefined, undefined, false]);
    expect(range(s, "signature")).toEqual([10, 100, true]);
  });

  it("CTET September 2026: photo 10–100 KB, signature 3–30 KB", () => {
    expect(range("ctet-photo-signature-size", "photo")).toEqual([10, 100, true]);
    expect(range("ctet-photo-signature-size", "signature")).toEqual([3, 30, true]);
  });

  it("KEAM 2026: photo and signature are both 1–100 KB (CEE Kerala upload guidelines)", () => {
    expect(range("keam-photo-signature-size", "photo")).toEqual([1, 100, true]);
    expect(range("keam-photo-signature-size", "signature")).toEqual([1, 100, true]);
  });

  it("RRB Group D CEN 08/2024: photo 50–100 KB, signature 30–50 KB", () => {
    expect(range("rrb-group-d-photo-signature-size", "photo")).toEqual([50, 100, true]);
    expect(range("rrb-group-d-photo-signature-size", "signature")).toEqual([30, 50, true]);
  });

  it("NICL AO 2026-27: photo 20–50, signature 10–20, thumb 20–50, declaration 50–100 KB", () => {
    const s = "nicl-ao-photo-signature-size";
    expect(range(s, "photo")).toEqual([20, 50, true]);
    expect(range(s, "signature")).toEqual([10, 20, true]);
    expect(range(s, "thumb")).toEqual([20, 50, true]);
    expect(range(s, "declaration")).toEqual([50, 100, true]);
  });

  it("TNPSC Group 4 (Notification 11/2026): photo 20–50 KB, signature 10–20 KB", () => {
    expect(range("tnpsc-group-4-photo-signature-size", "photo")).toEqual([20, 50, true]);
    expect(range("tnpsc-group-4-photo-signature-size", "signature")).toEqual([10, 20, true]);
  });
});

describe("exact pixel sizes (Batch 1b exam resizer)", () => {
  const exact = (slug: string, id: string) => {
    const u = getExamBySlug(slug)!.uploads.find((x) => x.id === id)!;
    return [u.exactWidth, u.exactHeight];
  };

  it("carries exact sizes only where the notice states them unambiguously", () => {
    expect(exact("ibps-sbi-photo-signature-size", "photo")).toEqual([200, 230]);
    expect(exact("ibps-sbi-photo-signature-size", "signature")).toEqual([140, 60]);
    expect(exact("ibps-sbi-photo-signature-size", "thumb")).toEqual([240, 240]);
    expect(exact("ibps-sbi-photo-signature-size", "declaration")).toEqual([800, 400]);
    expect(exact("nicl-ao-photo-signature-size", "photo")).toEqual([200, 230]);
    expect(exact("ctet-photo-signature-size", "photo")).toEqual([413, 531]); // 3.5×4.5 cm @300 DPI
    expect(exact("ctet-photo-signature-size", "signature")).toEqual([413, 177]); // 3.5×1.5 cm @300 DPI
    expect(exact("keam-photo-signature-size", "photo")).toEqual([150, 200]);
    expect(exact("keam-photo-signature-size", "signature")).toEqual([150, 100]);
    expect(exact("tnpsc-group-4-photo-signature-size", "photo")).toEqual([130, 170]);
    expect(exact("tnpsc-group-4-photo-signature-size", "signature")).toEqual([230, 75]);
    expect(exact("rrb-group-d-photo-signature-size", "signature")).toEqual([140, 60]);
  });

  it("does not invent exact sizes for about/range/minimum/conflicting wording", () => {
    // SSC "about 6.0 cm" vs annexure 4.0 cm; RRB NTPC "at least"; UPSC range;
    // RRB Group D photo mm vs px orientation conflict; JEE/NEET state none.
    expect(exact("ssc-chsl-photo-signature-size", "signature")).toEqual([undefined, undefined]);
    expect(exact("rrb-ntpc-photo-signature-size", "signature")).toEqual([undefined, undefined]);
    expect(exact("upsc-photo-signature-size", "signature")).toEqual([undefined, undefined]);
    expect(exact("rrb-group-d-photo-signature-size", "photo")).toEqual([undefined, undefined]);
    expect(exact("jee-main-photo-signature-size", "photo")).toEqual([undefined, undefined]);
    expect(exact("neet-ug-photo-signature-size", "photo")).toEqual([undefined, undefined]);
  });

  it("exact sizes always come in pairs on uploadable items", () => {
    for (const e of EXAMS) {
      for (const u of e.uploads) {
        expect(!!u.exactWidth, `${e.slug}/${u.id}`).toBe(!!u.exactHeight);
        if (u.exactWidth) expect(u.uploadable, `${e.slug}/${u.id}`).toBe(true);
      }
    }
  });
});
