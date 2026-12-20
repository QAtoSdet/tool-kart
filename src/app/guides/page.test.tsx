import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import GuidesPage from "./page";
import { getAvailableGuides, getGuidesByCategory } from "@/lib/guides";

describe("Guides index", () => {
  it("links every registered guide, grouped by category", () => {
    render(<GuidesPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Guides" })).toBeInTheDocument();
    for (const group of getGuidesByCategory()) {
      expect(
        screen.getByRole("heading", { level: 2, name: group.category }),
      ).toBeInTheDocument();
    }
    for (const guide of getAvailableGuides()) {
      const link = screen.getByRole("link", { name: new RegExp(guide.title.slice(0, 24)) });
      expect(link).toHaveAttribute("href", `/guides/${guide.slug}`);
    }
  });

  it("covers more than the Finance category", () => {
    // Regression guard: a text-fetch once appeared to show only Finance guides.
    const categories = getGuidesByCategory().map((g) => g.category);
    expect(categories).toContain("Finance");
    expect(categories).toContain("Image");
    expect(categories).toContain("Calculators");
    expect(categories).toContain("Documents");
  });
});
