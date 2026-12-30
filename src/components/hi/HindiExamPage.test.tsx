import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { HindiExamPage } from "./HindiExamPage";

/**
 * The Hinglish "photo upload karni hoti hai kya?" answer must match the
 * exam's actual photo rules in src/lib/exams.ts:
 * - both uploaded passport photo AND live photo (CUET PG, JEE Main, UPSC):
 *   say both are required, with the uploaded photo's KB range;
 * - live-only photo (SSC CGL, RRB NTPC): keep the live-only answer;
 * - upload-only: no live-photo question at all.
 * Regression pin for 2026-12-30: the template used to answer "upload nahi
 * kar sakte" on every page with a live photo, contradicting the page itself
 * on the both-required exams. Hindi copy is drafted, not native-reviewed.
 */

const FALSE_CLAIM = "pehle se li gayi photo upload nahi kar sakte";

describe("HindiExamPage Hinglish photo answer", () => {
  it.each([
    ["cuet-pg-photo-signature-size", "10 KB se 200 KB"],
    ["jee-main-photo-signature-size", "10 KB se 200 KB"],
    ["upsc-photo-signature-size", "20 KB se 200 KB"],
  ])("%s needs both live and uploaded photo", (slug, range) => {
    const { container } = render(<HindiExamPage slug={slug} />);
    const text = container.textContent ?? "";
    expect(text).toContain("mein photo upload karni hoti hai kya?");
    expect(text).toContain("Haan, dono chahiye");
    expect(text).toContain("passport-size photo upload karni hoti hai");
    expect(text).toContain(range);
    expect(text).toContain("live photo bhi portal mein li jaati hai");
    expect(text).not.toContain(FALSE_CLAIM);
  });

  it.each([["ssc-cgl-photo-signature-size"], ["rrb-ntpc-photo-signature-size"]])(
    "%s is live-only and keeps the live-only answer",
    (slug) => {
      const { container } = render(<HindiExamPage slug={slug} />);
      const text = container.textContent ?? "";
      expect(text).toContain("mein photo upload karni hoti hai kya?");
      expect(text).toContain(FALSE_CLAIM);
      expect(text).not.toContain("Haan, dono chahiye");
    },
  );

  it("an upload-only exam (NEET UG) has no live-photo question", () => {
    const { container } = render(<HindiExamPage slug="neet-ug-photo-signature-size" />);
    const text = container.textContent ?? "";
    expect(text).not.toContain("mein photo upload karni hoti hai kya?");
    expect(text).not.toContain(FALSE_CLAIM);
    expect(text).not.toContain("Haan, dono chahiye");
  });
});
