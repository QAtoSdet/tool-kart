import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import LoanEligibilityPage from "@/app/tools/loan-eligibility-calculator/page";
import HindiLoanEligibilityPage from "@/app/hi/tools/loan-eligibility-calculator/page";
import VoterIdGuidePage from "@/app/guides/voter-id-photo-size/page";
import DrivingLicenceGuidePage from "@/app/guides/driving-licence-photo-size/page";
import { getAvailableTools } from "./tools";
import { GUIDES } from "./guides";
import { getHindiGuideCopy } from "./hindi-guides";
import { loanEligibilityHinglish } from "./hinglish";
import sitemap from "@/app/sitemap";

/**
 * Loan eligibility + voter/DL photo guides batch (21 Dec 2026).
 * Hindi copy drafted, not native-reviewed.
 */
describe("loan / voter / DL batch", () => {
  it("39 tools, 17 guides, sitemap 152 with the six new URLs", () => {
    expect(getAvailableTools()).toHaveLength(39);
    expect(GUIDES).toHaveLength(17);
    const urls = sitemap().map((e) => e.url);
    expect(urls).toHaveLength(152);
    for (const path of [
      "/tools/loan-eligibility-calculator",
      "/hi/tools/loan-eligibility-calculator",
      "/guides/voter-id-photo-size",
      "/hi/guides/voter-id-photo-size",
      "/guides/driving-licence-photo-size",
      "/hi/guides/driving-licence-photo-size",
    ]) {
      expect(urls.some((u) => u.endsWith(path)), path).toBe(true);
    }
  });

  it("loan page defaults: ₹1L income, ₹10k existing, 50% FOIR → ₹46,09,234", () => {
    render(<LoanEligibilityPage />);
    expect(screen.getAllByText(/46,09,234/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/FOIR/).length).toBeGreaterThan(0);
    // LTV honesty + no-advice framing.
    expect(document.body.textContent).toContain("90% for loans up to");
    expect(document.body.textContent).toContain("not financial advice");
    expect(document.body.textContent).toContain("no RBI-mandated FOIR");
  });

  it("Hindi loan page renders with Hinglish answers from the same lib", () => {
    render(<HindiLoanEligibilityPage />);
    expect(document.body.textContent).toContain("लोन पात्रता");
    expect(document.body.textContent).toContain("46,09,234");
    const items = loanEligibilityHinglish();
    expect(items[0].answer).toContain("46,09,234");
    expect(items[0].answer).toContain("57,61,542");
  });

  it("voter guide states the verified print size and no invented KB rule", () => {
    render(<VoterIdGuidePage />);
    const text = document.body.textContent ?? "";
    expect(text).toContain("4.5 cm × 3.5 cm");
    expect(text).toContain("white background");
    expect(text).toContain("no KB range and no pixel dimensions");
    expect(text).toContain("no voter-ID preset");
    expect(text).toContain("21 December 2026");
  });

  it("DL guide states the verified Sarathi spec with state honesty", () => {
    render(<DrivingLicenceGuidePage />);
    const text = document.body.textContent ?? "";
    expect(text).toContain("420 × 525");
    expect(text).toContain("256 × 64");
    expect(text).toContain("10 KB and 20 KB");
    expect(text).toContain("follow the screen");
    expect(text).toContain("21 December 2026");
  });

  it("Hindi guide copy exists for both guides with the same figures", () => {
    const voter = getHindiGuideCopy("voter-id-photo-size")!;
    expect(voter.summary).toContain("4.5 cm × 3.5 cm");
    expect(voter.summary).toContain("कोई KB या पिक्सल सीमा प्रकाशित नहीं");
    const dl = getHindiGuideCopy("driving-licence-photo-size")!;
    expect(dl.summary).toContain("420 × 525");
    expect(dl.summary).toContain("256 × 64");
    expect(dl.summary).toContain("10 से 20 KB");
  });
});
