import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Home, { metadata } from "./page";
import { getAvailableTools, getToolBySlug } from "@/lib/tools";
import { getAvailableGuides } from "@/lib/guides";
import { getAvailableExams } from "@/lib/exams";
import { HINDI_PAGES, hindiPath } from "@/lib/hindi";

describe("Homepage", () => {
  it("renders the hero heading", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { level: 1, name: /free online tools/i }),
    ).toBeInTheDocument();
  });

  it("renders a card linking to every available tool", () => {
    const { container } = render(<Home />);
    for (const tool of getAvailableTools()) {
      // Match by href to avoid ambiguity now that several tool names/descriptions
      // share words like "calculator".
      const link = container.querySelector(`a[href="/tools/${tool.slug}"]`);
      expect(link, `missing link for ${tool.slug}`).toBeTruthy();
    }
  });

  it("uses the consistent brand spelling, within snippet limits", () => {
    const title = (metadata.title as { absolute: string }).absolute;
    expect(title).toMatch(/^Tool Kart/);
    expect(title.length).toBeLessThanOrEqual(60);
    expect((metadata.description as string).length).toBeLessThanOrEqual(160);
  });
});

describe("Homepage internal links to pages Google has not crawled yet", () => {
  it("has a 'Popular right now' block whose links all point at real pages", () => {
    render(<Home />);
    const section = screen.getByRole("heading", { name: "Popular right now" }).closest("section")!;
    const links = within(section).getAllByRole("link");
    expect(links.length).toBeGreaterThanOrEqual(6);
    for (const a of links) {
      const href = a.getAttribute("href")!;
      const tool = href.match(/^\/tools\/(.+)$/);
      if (tool) expect(getToolBySlug(tool[1]), `${href} is not a tool`).toBeDefined();
      else expect(href).toBe("/exams");
    }
  });

  it("links to every exam page, guide and Hindi page, taken from their registries", () => {
    const { container } = render(<Home />);
    const has = (href: string) => container.querySelector(`a[href="${href}"]`) !== null;
    for (const e of getAvailableExams()) expect(has(`/exams/${e.slug}`), e.slug).toBe(true);
    for (const g of getAvailableGuides()) expect(has(`/guides/${g.slug}`), g.slug).toBe(true);
    for (const p of HINDI_PAGES) expect(has(hindiPath(p.enPath)), p.enPath).toBe(true);
    expect(has("/guides")).toBe(true);
  });

  it("marks the Hindi section as Hindi for screen readers and search engines", () => {
    render(<Home />);
    const section = screen.getByRole("heading", { name: /हिंदी में उपलब्ध/ }).closest("section")!;
    expect(section).toHaveAttribute("lang", "hi");
  });
});

describe("Homepage restructure (UI/UX audit item 8)", () => {
  it("shows three intent paths whose links all resolve to real pages", () => {
    render(<Home />);
    const section = screen
      .getByRole("heading", { name: "Start with what you came to do" })
      .closest("section")!;
    for (const title of ["Exam forms", "Money & salary", "PDF & photos"]) {
      expect(within(section).getByRole("heading", { name: title })).toBeInTheDocument();
    }
    const hrefs = within(section)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href")!);
    expect(hrefs).toContain("/exams");
    expect(hrefs).toContain("/finance-calculators");
    expect(hrefs).toContain("/document-tools");
    for (const href of hrefs) {
      const tool = href.match(/^\/tools\/(.+)$/);
      if (tool) expect(getToolBySlug(tool[1]), `${href} is not a tool`).toBeDefined();
    }
  });

  it("trims Popular to 12 cards", () => {
    render(<Home />);
    const section = screen.getByRole("heading", { name: "Popular right now" }).closest("section")!;
    expect(within(section).getAllByRole("link")).toHaveLength(12);
  });

  it("keeps every tool link in static markup inside grouped <details>", () => {
    const { container } = render(<Home />);
    const groups = container.querySelectorAll("details");
    expect(groups.length).toBeGreaterThanOrEqual(8);
    // Collapsed groups still carry their links in the DOM (crawler-visible),
    // the same guarantee pinned for hub pages after the extractor artifact.
    for (const tool of getAvailableTools()) {
      const link = container.querySelector(`details a[href="/tools/${tool.slug}"]`);
      expect(link, `${tool.slug} missing from grouped all-tools list`).toBeTruthy();
    }
  });

  it("keeps the hero search as the primary entry point", () => {
    render(<Home />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });
});
