import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NumberToWords } from "./NumberToWords";
import { getAvailableTools } from "@/lib/tools";
import { getAllRoutes } from "@/lib/routes";
import { languageAlternates } from "@/lib/hindi";
import { buildSearchIndex, searchSite } from "@/lib/search";
import { numberToWordsHinglish } from "@/lib/hinglish";

describe("NumberToWords widget", () => {
  it("defaults to cheque wording for 123456.78 with the international wording below", () => {
    render(<NumberToWords />);
    expect(
      screen.getByText(
        "Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Paise Seventy-Eight Only",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/International system: Rupees One Hundred Twenty-Three Thousand/)).toBeInTheDocument();
    expect(screen.getByText(/no share link carrying it/)).toBeInTheDocument();
  });

  it("plain mode + international system: 100000 is One Hundred Thousand", () => {
    render(<NumberToWords />);
    fireEvent.change(screen.getByLabelText("Number / amount"), { target: { value: "100000" } });
    fireEvent.click(screen.getByRole("button", { name: "Plain number" }));
    expect(screen.getByText("One Lakh")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "International (million, billion)" }));
    expect(screen.getByText("One Hundred Thousand")).toBeInTheDocument();
  });

  it("paise with three decimal digits shows the no-silent-rounding error", () => {
    render(<NumberToWords />);
    fireEvent.change(screen.getByLabelText("Number / amount"), { target: { value: "10.005" } });
    expect(screen.getByText(/will not round money for you/)).toBeInTheDocument();
  });

  it("example chips set the amount", () => {
    render(<NumberToWords />);
    fireEvent.click(screen.getByRole("button", { name: "10000000" }));
    expect(screen.getByText("Rupees One Crore Only")).toBeInTheDocument();
  });
});

describe("number-to-words registration (25 Dec 2026)", () => {
  it("46 tools, Hindi twin, sitemap 172 with both new URLs, no duplicates", () => {
    expect(getAvailableTools()).toHaveLength(46);
    expect(languageAlternates("/tools/number-to-words")?.hi).toBe("/hi/tools/number-to-words");
    const routes = getAllRoutes();
    expect(routes).toHaveLength(172);
    expect(new Set(routes).size).toBe(172);
    expect(routes).toContain("/tools/number-to-words");
    expect(routes).toContain("/hi/tools/number-to-words");
  });

  it("site search finds it by English and Hinglish queries", () => {
    const index = buildSearchIndex("en");
    expect(searchSite(index, "number to words")[0]?.href).toBe("/tools/number-to-words");
    expect(searchSite(index, "shabdon mein").map((e) => e.href)).toContain("/tools/number-to-words");
    const hindiIndex = buildSearchIndex("hi");
    expect(searchSite(hindiIndex, "shabdon mein").map((e) => e.href)).toContain(
      "/hi/tools/number-to-words",
    );
  });

  it("Hinglish answers are Roman-script only and computed", () => {
    const items = numberToWordsHinglish();
    for (const item of items) {
      expect(`${item.question} ${item.answer}`).not.toMatch(/[\u0900-\u097F]/);
    }
    expect(items[0].answer).toContain("One Lakh");
    expect(items[1].answer).toContain("Paise Seventy-Eight Only");
    expect(items[2].answer).toContain("Ten Million");
  });
});
