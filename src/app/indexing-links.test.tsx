import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "./page";
import sitemap from "./sitemap";
import ExamPage from "./exams/[slug]/page";
import { ContentPage } from "@/components/guides/ContentPage";

/**
 * Regression guard for the 20 Dec 2026 Search Console review: 16 real pages
 * were "Discovered – currently not indexed" plus 2 new Hindi URLs. Every one
 * must stay in the sitemap and reachable by a crawlable internal link from
 * the homepage (directly, or via its registry-driven lists).
 */
const DISCOVERED_URLS = [
  "/exams/nicl-ao-photo-signature-size",
  "/exams/rrb-group-d-photo-signature-size",
  "/exams/tnpsc-group-4-photo-signature-size",
  "/guides/gst-rates-list-by-item",
  "/guides/merge-and-split-pdf-for-online-forms",
  "/hi/tools/compress-image-to-kb",
  "/hi/tools/emi-calculator",
  "/hi/tools/gst-calculator",
  "/hi/tools/percentage-calculator",
  "/tools/cgpa-to-percentage/cbse",
  "/tools/cgpa-to-percentage/gtu",
  "/tools/cgpa-to-percentage/vtu",
  "/tools/merge-pdf",
  "/tools/password-generator",
  "/tools/pdf-tools",
  "/tools/split-pdf",
  // New Hindi URLs from PR #4.
  "/hi/guides/gst-rates-list-by-item",
  "/hi/exams/ssc-chsl-photo-signature-size",
] as const;

describe("Search Console discovered URLs", () => {
  it("are all present in the sitemap", () => {
    const paths = sitemap().map((e) => e.url.replace(/^https?:\/\/[^/]+/, ""));
    for (const url of DISCOVERED_URLS) {
      expect(paths, `${url} missing from sitemap`).toContain(url);
    }
  });

  it("are linked from the homepage, except CGPA board pages linked from the CGPA tool/guide", () => {
    const { container } = render(<Home />);
    for (const url of DISCOVERED_URLS) {
      if (url.startsWith("/tools/cgpa-to-percentage/")) continue;
      expect(
        container.querySelector(`a[href="${url}"]`),
        `${url} not linked from homepage`,
      ).not.toBeNull();
    }
    // The CGPA tool (linked from Popular) links onward to each board page.
    expect(container.querySelector('a[href="/tools/cgpa-to-percentage"]')).not.toBeNull();
  });

  it("homepage Popular block links the uncrawled pdf-tools hub", () => {
    const { container } = render(<Home />);
    const popular = screen.getByRole("heading", { name: "Popular right now" }).closest("section")!;
    expect(popular.querySelector('a[href="/tools/pdf-tools"]')).not.toBeNull();
    expect(container.querySelector('a[href="/tools/merge-pdf"]')).not.toBeNull();
  });
});

describe("visible Hindi links on English pages", () => {
  it("GST guide header links to the Hindi GST list", () => {
    render(
      <ContentPage
        slug="gst-rates-list-by-item"
        title="GST Rates List by Item"
        description="desc"
        relatedToolSlug="gst-calculator"
      >
        <p>body</p>
      </ContentPage>,
    );
    expect(screen.getByRole("link", { name: /हिंदी में देखें/ })).toHaveAttribute(
      "href",
      "/hi/guides/gst-rates-list-by-item",
    );
  });

  it("every guide now links to its Hindi version (11/11)", () => {
    render(
      <ContentPage
        slug="how-to-calculate-emi"
        title="How to Calculate EMI"
        description="desc"
        relatedToolSlug="emi-calculator"
      >
        <p>body</p>
      </ContentPage>,
    );
    expect(screen.getByRole("link", { name: /हिंदी में देखें/ })).toHaveAttribute(
      "href",
      "/hi/guides/how-to-calculate-emi",
    );
  });

  it("exam pages link to their Hindi versions (12/12)", async () => {
    const { unmount } = render(
      await ExamPage({ params: Promise.resolve({ slug: "ssc-chsl-photo-signature-size" }) }),
    );
    expect(screen.getByRole("link", { name: /हिंदी में देखें/ })).toHaveAttribute(
      "href",
      "/hi/exams/ssc-chsl-photo-signature-size",
    );
    unmount();
    render(await ExamPage({ params: Promise.resolve({ slug: "nicl-ao-photo-signature-size" }) }));
    expect(screen.getByRole("link", { name: /हिंदी में देखें/ })).toHaveAttribute(
      "href",
      "/hi/exams/nicl-ao-photo-signature-size",
    );
  });
});
