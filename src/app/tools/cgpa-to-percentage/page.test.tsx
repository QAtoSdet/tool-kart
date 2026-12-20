import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import CgpaToPercentagePage, { metadata } from "./page";
import { getGuideBySlug } from "@/lib/guides";
import { getToolBySlug } from "@/lib/tools";

/**
 * Intent split (Search Console, 13 Dec 2026): the guide took 519 impressions at ~position 69
 * while this calculator took 44 at ~57, for the same queries. The tool owns calculate intent,
 * the guide owns explain intent, and the board pages own board-specific intent. These tests pin
 * that split so the pages stop competing with each other.
 */
describe("CGPA intent split", () => {
  it("tool targets calculator intent; guide targets explain intent", () => {
    expect(String(metadata.title)).toMatch(/Calculator/);
    const guide = getGuideBySlug("how-to-convert-cgpa-to-percentage")!;
    expect(guide.title).toMatch(/Explained/);
    expect(guide.metaTitle).toMatch(/Explained/);
    expect(guide.keywords).toContain("cgpa to percentage formula");
    expect(guide.keywords).not.toContain("how to convert cgpa to percentage");
  });

  it("main tool does not target board-specific queries (board pages own those)", () => {
    const tool = getToolBySlug("cgpa-to-percentage")!;
    expect(tool.keywords).toContain("cgpa to percentage calculator");
    expect(tool.keywords.some((k) => /cbse|vtu|gtu/.test(k))).toBe(false);
  });

  it("answers the evidenced exact-value query with hand-computed figures per board", () => {
    render(<CgpaToPercentagePage />);
    expect(
      screen.getByRole("heading", { name: /Quick answer: convert 9\.8 CGPA into percentage/ }),
    ).toBeInTheDocument();
    // 9.8 × 9.5 = 93.1 (CBSE); 9.8 × 10 = 98 (VTU 2022 / Anna);
    // (9.8 − 0.75) × 10 = 90.5 (VTU 2015–2021); (9.8 − 0.5) × 10 = 93 (GTU).
    expect(screen.getAllByText(/93\.1%/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/98%/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/90\.5%/).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: "VTU CGPA calculator" }),
    ).toHaveAttribute("href", "/tools/cgpa-to-percentage/vtu");
  });

  it("links the guide with explain-intent anchor text and the percentage calculator", () => {
    render(<CgpaToPercentagePage />);
    expect(
      screen.getByRole("link", { name: /why every board's CGPA formula differs/ }),
    ).toHaveAttribute("href", "/guides/how-to-convert-cgpa-to-percentage");
    expect(screen.getByRole("link", { name: "percentage calculator" })).toHaveAttribute(
      "href",
      "/tools/percentage-calculator",
    );
  });
});
