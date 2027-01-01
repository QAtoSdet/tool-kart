import { describe, it, expect } from "vitest";
import { getExamBySlug } from "./exams";
import { getHindiExamCopy } from "./hindi-exams";
import { getAllRoutes } from "./routes";

/**
 * Daily growth 27 Dec 2026: JEE Main 2027 full Session 1/2 dates.
 * Source: NTA Information Bulletin JEE (Main) 2027, "Important
 * Information and Dates at a Glance", re-read 27 Dec 2026 (specs
 * re-verified unchanged in the same bulletin: photo 10–200 KB,
 * signature 10–100 KB). Hindi copy drafted, not native-reviewed.
 */
describe("JEE Main 2027 dates (27 Dec 2026 bulletin re-check)", () => {
  const exam = getExamBySlug("jee-main-photo-signature-size")!;
  const enText = [exam.cycleNote ?? "", ...exam.notes].join("\n");

  it("pins Session 1 remaining dates: city slip, admit card, exam days", () => {
    expect(enText).toContain("City Intimation Slip on 30 December 2026");
    expect(enText).toContain("admit cards from 13 January 2027");
    expect(enText).toContain("20, 21, 22, 23, 24 and 28 January 2027");
    expect(enText).toContain("24 October to 22 November 2026");
    expect(enText).toContain("late fee 23 to 26 November");
    expect(enText).toContain("corrections 27 to 29 November 2026");
  });

  it("pins Session 2 window, late fee, correction, slip, admit card, exam", () => {
    expect(enText).toContain("5 January to 3 February 2027");
    expect(enText).toContain("up to 11:50 PM");
    expect(enText).toContain("fee last date 3 February 2027");
    expect(enText).toContain("₹500 late-fee window 4 to 7 February 2027");
    expect(enText).toContain("corrections 8 to 10 February 2027");
    expect(enText).toContain("City Intimation Slip 12 March 2027");
    expect(enText).toContain("admit cards 25 March 2027");
    expect(enText).toContain("2, 3, 4, 5, 6 and 7 April 2027");
  });

  it("keeps the Session 2 Public Notice caveat", () => {
    expect(enText).toContain(
      "notified separately through a Public Notice",
    );
  });

  it("bumps lastModified/lastChecked to the 27 Dec 2026 re-check, specs unchanged", () => {
    expect(exam.lastModified).toBe("2026-12-27");
    expect(exam.lastChecked).toBe("2026-12-27");
    const photo = exam.uploads.find((u) => u.id === "photo")!;
    const signature = exam.uploads.find((u) => u.id === "signature")!;
    expect([photo.minKb, photo.maxKb]).toEqual([10, 200]);
    expect([signature.minKb, signature.maxKb]).toEqual([10, 100]);
  });

  it("Hindi twin carries the same dates (drafted, not native-reviewed)", () => {
    const hi = getHindiExamCopy("jee-main-photo-signature-size")!;
    const hiText = [hi.cycleHi ?? "", ...hi.notesHi].join("\n");
    expect(hiText).toContain("30 दिसंबर 2026");
    expect(hiText).toContain("13 जनवरी 2027");
    expect(hiText).toContain("5 जनवरी से 3 फ़रवरी 2027");
    expect(hiText).toContain("₹500 लेट फ़ीस विंडो 4 से 7 फ़रवरी 2027");
    expect(hiText).toContain("सुधार 8 से 10 फ़रवरी 2027");
    expect(hiText).toContain("12 मार्च 2027");
    expect(hiText).toContain("25 मार्च 2027");
    expect(hiText).toContain("2, 3, 4, 5, 6 और 7 अप्रैल 2027");
    expect(hiText).toContain("Public Notice");
  });

  it("both JEE pages present once (sitemap 176 after CUET PG page, 29 Dec 2026)", () => {
    const routes = getAllRoutes();
    expect(routes).toHaveLength(176);
    expect(new Set(routes).size).toBe(176);
    expect(routes).toContain("/exams/jee-main-photo-signature-size");
    expect(routes).toContain("/hi/exams/jee-main-photo-signature-size");
  });
});
