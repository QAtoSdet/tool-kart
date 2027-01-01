import { describe, it, expect } from "vitest";
import { getExamBySlug } from "./exams";
import { getHindiExamCopy } from "./hindi-exams";
import { getFormPreset } from "./image-presets";
import { getAllRoutes } from "./routes";

/**
 * Daily growth 29 Dec 2026: CUET PG 2027 exam page (EN + Hindi).
 * Sources checked 29 Dec 2026: NTA public notice of 21 Dec 2026
 * (nta.ac.in/Download/Notice/Notice_20261221224400.pdf) and the
 * Information Bulletin CUET (PG) 2027 (nta.gov.in/uploads/
 * CUET_PG_Information_Bulletin_db3ff863f3.pdf), Step 2. The bulletin
 * states no pixel dimensions. Hindi copy drafted, not native-reviewed.
 */
describe("CUET PG 2027 exam page (29 Dec 2026)", () => {
  const exam = getExamBySlug("cuet-pg-photo-signature-size")!;
  const enText = [exam.cycleNote ?? "", ...exam.notes].join("\n");

  it("pins bulletin specs: photo 10–200 KB, signature 10–50 KB, live photo", () => {
    const photo = exam.uploads.find((u) => u.id === "photo")!;
    const signature = exam.uploads.find((u) => u.id === "signature")!;
    const live = exam.uploads.find((u) => u.id === "live-photo")!;
    expect([photo.minKb, photo.maxKb, photo.format]).toEqual([10, 200, "JPG/JPEG"]);
    expect([signature.minKb, signature.maxKb, signature.format]).toEqual([10, 50, "JPG/JPEG"]);
    expect(live.uploadable).toBe(false);
    expect(photo.rules.join(" ")).toContain("80%");
    expect(exam.lastChecked).toBe("2026-12-29");
    // No invented pixel dimensions: the bulletin states none.
    expect(photo.exactWidth).toBeUndefined();
    expect(signature.exactWidth).toBeUndefined();
    expect(enText).toContain("states no pixel dimensions");
  });

  it("pins notice dates: window, late fee, correction, city, admit card, exam", () => {
    expect(enText).toContain("21 December 2026 to 11 January 2027 (up to 11:50 PM)");
    expect(enText).toContain("₹500 late-fee window 12 to 15 January 2027");
    expect(enText).toContain("corrections 16 to 18 January 2027");
    expect(enText).toContain("exam city intimation 10 February 2027");
    expect(enText).toContain("admit cards 23 February 2027");
    expect(enText).toContain("exam from 2 March 2027");
    expect(enText).toContain("tentative");
  });

  it("states the 4–30 KB conflict honestly and the UDID PDF limit", () => {
    expect(enText).toContain("4–30 KB");
    expect(enText).toContain("10–30 KB satisfies the bulletin");
    expect(enText).toContain("disability/UDID certificate");
    expect(enText).toContain("50–300 KB");
  });

  it("presets match the bulletin and related exams link both ways", () => {
    expect(getFormPreset("cuet-pg-photo")).toMatchObject({ minKb: 10, maxKb: 200 });
    expect(getFormPreset("cuet-pg-signature")).toMatchObject({ minKb: 10, maxKb: 50 });
    expect(exam.related).toContain("jee-main-photo-signature-size");
    expect(exam.related).toContain("neet-ug-photo-signature-size");
    expect(getExamBySlug("jee-main-photo-signature-size")!.related).toContain(exam.slug);
    expect(getExamBySlug("neet-ug-photo-signature-size")!.related).toContain(exam.slug);
  });

  it("Hindi twin carries the same dates and specs (drafted, not native-reviewed)", () => {
    const hi = getHindiExamCopy("cuet-pg-photo-signature-size")!;
    const hiText = [hi.cycleHi ?? "", ...hi.notesHi].join("\n");
    expect(hiText).toContain("21 दिसंबर 2026 से 11 जनवरी 2027");
    expect(hiText).toContain("₹500 लेट फ़ीस विंडो 12 से 15 जनवरी 2027");
    expect(hiText).toContain("सुधार 16 से 18 जनवरी 2027");
    expect(hiText).toContain("10 फ़रवरी 2027");
    expect(hiText).toContain("23 फ़रवरी 2027");
    expect(hiText).toContain("2 मार्च 2027");
    expect(hiText).toContain("10–30 KB");
  });

  it("adds exactly two URLs: sitemap 172 → 174, both CUET pages present once", () => {
    const routes = getAllRoutes();
    expect(routes).toHaveLength(178);
    expect(new Set(routes).size).toBe(178);
    expect(routes).toContain("/exams/cuet-pg-photo-signature-size");
    expect(routes).toContain("/hi/exams/cuet-pg-photo-signature-size");
  });
});
