import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import GstItemRatesPage from "./page";
import { GST_ITEMS, filterGstItems, itemsAtRate } from "@/lib/gst-items";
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

  it("covers every slab, including the thin 18% and 40% tables", () => {
    expect(itemsAtRate(0).length).toBeGreaterThanOrEqual(10);
    expect(itemsAtRate(3).length).toBeGreaterThanOrEqual(1);
    expect(itemsAtRate(5).length).toBeGreaterThanOrEqual(30);
    expect(itemsAtRate(18).length).toBeGreaterThanOrEqual(12);
    expect(itemsAtRate(40).length).toBeGreaterThanOrEqual(8);
  });

  it("pins the verified 2026 changes", () => {
    const byName = (name: RegExp) => GST_ITEMS.find((i) => name.test(i.item));
    expect(byName(/pan masala/i)).toMatchObject({
      code: "2106 90 20",
      to: 40,
      effectiveFrom: "1 Feb 2026",
    });
    expect(byName(/biris/i)).toMatchObject({ to: 18, effectiveFrom: "1 Feb 2026" });
    expect(byName(/psyllium/i)).toMatchObject({
      code: "1211 90 13",
      to: 0,
      effectiveFrom: "1 Nov 2026",
    });
    expect(byName(/air-conditioning/i)).toMatchObject({ code: "8415", from: 28, to: 18 });
    expect(byName(/cement/i)).toMatchObject({ code: "2523", from: 28, to: 18 });
  });

  it("renders one server-rendered table row per item with the stated rates", () => {
    render(<GstItemRatesPage />);
    // one header row + one row per item (the finder table)
    expect(screen.getAllByRole("row")).toHaveLength(GST_ITEMS.length + 1);
    const roti = screen.getByRole("row", { name: /chapati/i });
    expect(within(roti).getByText("Nil")).toBeInTheDocument();
    expect(within(roti).getByText("5%")).toBeInTheDocument();
    const cement = screen.getByRole("row", { name: /^cement/i });
    expect(within(cement).getByText("2523")).toBeInTheDocument();
    expect(within(cement).getByText("18%")).toBeInTheDocument();
  });

  it("has snippet-friendly slab summaries", () => {
    render(<GstItemRatesPage />);
    expect(
      screen.getByRole("heading", { name: "Items at 18% GST" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Items at 5% GST" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Items at 40% GST" })).toBeInTheDocument();
  });

  it("filters by item name, HSN code and rate", async () => {
    const user = userEvent.setup();
    render(<GstItemRatesPage />);
    await user.type(
      screen.getByLabelText(/search by item or hsn\/sac code/i),
      "cement",
    );
    expect(screen.getByText(/1 of \d+ items match/)).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /^cement/i })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /chapati/i })).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/search by item or hsn\/sac code/i));
    await user.selectOptions(screen.getByLabelText(/gst rate/i), "40");
    expect(screen.getByRole("row", { name: /pan masala/i })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /^cement/i })).not.toBeInTheDocument();
  });

  it("filterGstItems matches codes, synonyms and rate words", () => {
    expect(filterGstItems(GST_ITEMS, "8415", "all").map((i) => i.item)).toEqual([
      "Air-conditioning machines",
    ]);
    expect(filterGstItems(GST_ITEMS, "sabun", "all").length).toBeGreaterThan(0);
    expect(
      filterGstItems(GST_ITEMS, "18 percent", "all").every((i) => i.to === 18),
    ).toBe(true);
    expect(filterGstItems(GST_ITEMS, "cement", 5)).toHaveLength(0);
    expect(filterGstItems(GST_ITEMS, "", "all")).toHaveLength(GST_ITEMS.length);
  });

  it("links to the official sources and the calculator", () => {
    render(<GstItemRatesPage />);
    expect(screen.getByRole("link", { name: /PIB factsheet/i })).toHaveAttribute(
      "href",
      "https://www.pib.gov.in/FactsheetDetails.aspx?Id=150302",
    );
    expect(
      screen.getByRole("link", { name: /57th Meeting of the GST Council/i }),
    ).toHaveAttribute(
      "href",
      "https://www.pib.gov.in/PressReleaseDetail.aspx?PRID=2320934&lang=1&reg=3",
    );
    expect(
      screen.getAllByRole("link", { name: /GST calculator/i }).length,
    ).toBeGreaterThan(0);
  });
});
