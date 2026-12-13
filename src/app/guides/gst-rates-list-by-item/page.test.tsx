import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import GstItemRatesPage from "./page";
import { GST_ITEMS, itemsAtRate } from "@/lib/gst-items";
import { GST_RATES } from "@/lib/gst";

describe("GST rate list by item", () => {
  it("only uses rates the GST calculator supports", () => {
    for (const i of GST_ITEMS) {
      expect(GST_RATES as readonly number[]).toContain(i.to);
    }
  });

  it("has unique items and sensible earlier rates", () => {
    expect(new Set(GST_ITEMS.map((i) => i.item)).size).toBe(GST_ITEMS.length);
    for (const i of GST_ITEMS) {
      if (i.from !== null) expect(i.from).not.toBe(i.to);
    }
  });

  it("renders a table row per item with the stated rates", () => {
    render(<GstItemRatesPage />);
    const total = GST_ITEMS.length;
    // one header row per table (4) + one row per item
    expect(screen.getAllByRole("row")).toHaveLength(total + 4);
    const roti = screen.getByRole("row", { name: /chapati/i });
    expect(within(roti).getByText("Nil")).toBeInTheDocument();
    expect(within(roti).getByText("5%")).toBeInTheDocument();
    expect(itemsAtRate(0).length).toBeGreaterThan(0);
  });

  it("links to the official source", () => {
    render(<GstItemRatesPage />);
    expect(screen.getByRole("link", { name: /PIB factsheet/i })).toHaveAttribute(
      "href",
      "https://www.pib.gov.in/FactsheetDetails.aspx?Id=150302",
    );
  });
});
