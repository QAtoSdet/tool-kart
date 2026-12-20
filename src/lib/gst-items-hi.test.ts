import { describe, expect, it } from "vitest";
import { GST_ITEMS } from "./gst-items";
import { GST_ITEM_NAMES_HI, gstItemsHiAtRate } from "./gst-items-hi";

describe("Hindi GST item names", () => {
  it("translates every item in the English source data, with no extras", () => {
    expect(Object.keys(GST_ITEM_NAMES_HI).sort()).toEqual(GST_ITEMS.map((i) => i.item).sort());
  });

  it("every Hindi name is Devanagari text", () => {
    for (const name of Object.values(GST_ITEM_NAMES_HI)) {
      expect(name).toMatch(/[\u0900-\u097F]/);
    }
  });

  it("rates come from the English data unchanged (cement 28→18, roti 5→0, tobacco 28→40)", () => {
    const at = (rate: 0 | 5 | 18 | 40, en: string) =>
      gstItemsHiAtRate(rate).find((i) => i.item === en);
    expect(at(18, "Cement")).toMatchObject({ from: 28, to: 18, nameHi: "सीमेंट" });
    expect(at(0, "Pizza bread, khakhra, chapati / roti")).toMatchObject({ from: 5, to: 0 });
    expect(at(40, "Tobacco products (cigarettes, cigars, cheroots and similar)")).toMatchObject({
      from: 28,
      to: 40,
    });
    // Every row appears exactly once across the slabs.
    const total = ([0, 5, 18, 40] as const).reduce((n, r) => n + gstItemsHiAtRate(r).length, 0);
    expect(total).toBe(GST_ITEMS.length);
  });
});
