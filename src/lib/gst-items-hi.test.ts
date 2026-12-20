import { describe, expect, it } from "vitest";
import { GST_ITEMS } from "./gst-items";
import {
  GST_ITEM_NAMES_HI,
  GST_ITEM_NAMES_HI_CURRENT_MAIN,
  GST_ITEM_NAMES_HI_PR1_DRAFT,
  gstItemsHiAtRate,
  type GstItemRateHi,
} from "./gst-items-hi";

/**
 * Snapshot of the 82 English row keys in PR #1's expanded dataset
 * (branch `feat/gst-rates-list-finder`, `src/lib/gst-items.ts`).
 *
 * This fixture exists because PR #4 cannot import an unmerged branch. It pins the
 * Hindi map to PR #1's keys so the Hindi page renders every row in Hindi whether
 * PR #4 merges before or after PR #1. If PR #1's row names change before it merges,
 * update this fixture and `GST_ITEM_NAMES_HI_PR1_DRAFT` together. Once PR #1 has
 * merged, this fixture duplicates `GST_ITEMS` and can be deleted with the legacy keys.
 */
const PR1_ITEM_KEYS = [
  "UHT milk",
  "Pre-packaged and labelled chena / paneer",
  "Pizza bread, khakhra, chapati / roti",
  "Paratha, parotta and other Indian breads",
  "Pencils, sharpeners, crayons",
  "Exercise books and graph books",
  "Maps and charts",
  "Erasers",
  "33 specified lifesaving drugs and medicines",
  "3 specified drugs for cancer, rare and severe chronic diseases",
  "Psyllium seeds (isabgol), fresh, chilled, frozen or dried",
  "Gold, silver, platinum and pearls",
  "Articles of jewellery",
  "Pre-packaged tender coconut water",
  "Drinking water (20 litre bottles)",
  "Pasta and noodles",
  "Namkeens, bhujia and mixtures",
  "Sauces and condiments (curry paste, mayonnaise, mixed condiments)",
  "Sugar boiled confectionery and flavoured or coloured sugar, sugar cubes",
  "Dried nuts (almonds, pistachios, Brazil nuts and similar)",
  "Dates, figs, pineapples, avocados, guavas, mangoes",
  "Butter, ghee and dairy spreads",
  "Condensed milk, cheese",
  "Jams, jellies, marmalades, purees, nut pastes",
  "Preserved vegetables and pickles",
  "Fruit and vegetable juices and drinks",
  "Beverages containing milk, soya milk",
  "Preserved and processed meat and fish (sausages and similar)",
  "Ice cream and edible ice",
  "Plant-based milk drinks",
  "Soups and broths",
  "Tea and coffee extracts, essences and concentrates",
  "Chocolates and cocoa products (butter, powder)",
  "Sugar confectionery, pastry, cakes, biscuits and other bakers' wares",
  "Hair oil and shampoo",
  "Toothpaste and dental floss",
  "Toilet soap bars (other than industrial soap)",
  "Talcum powder and face powder",
  "Shaving cream, shaving lotion and aftershave",
  "Other drugs and medicines",
  "Diagnostic kits and reagents, glucometers, gauze and bandages",
  "Spectacles and other vision correction products",
  "Baby napkins, napkin liners and feeding bottles",
  "Thermometers",
  "Footwear priced up to ₹2,500 per pair",
  "Apparel and made-up textiles up to ₹2,500 per piece",
  "Man-made fibres",
  "Man-made yarns",
  "Carpets and other floor coverings",
  "Leather (chamois, composition leather, tanned or crusted)",
  "Toys and sports goods",
  "Bicycles",
  "Tractors",
  "Tractor tyres and tubes",
  "Retreaded tractor tyres",
  "Marble and granite blocks",
  "Drones (all, any specification)",
  "Packing paper, cartons, boxes and paper pulp moulded trays",
  "Hotel accommodation up to ₹7,500 per unit per day",
  "Gyms, health clubs, salons, barbers and yoga centres (services)",
  "Delivery services for goods ordered through an e-commerce operator (no input tax credit)",
  "Cement",
  "Air-conditioning machines",
  "Television sets",
  "Dishwashing machines",
  "Small cars (petrol up to 1200 cc or diesel up to 1500 cc, length up to 4000 mm)",
  "Motorcycles up to and including 350 cc",
  "Buses, goods vehicles and ambulances",
  "Commercial goods vehicles (trucks, delivery vans)",
  "Parts of motor vehicles (auto parts)",
  "Biris (bidis)",
  "Coal, lignite and peat",
  "Apparel and made-up textiles above ₹2,500 per piece",
  "Sublimation paper",
  "Sugared or flavoured aerated waters (aerated / carbonated drinks)",
  "Motorcycles above 350 cc",
  "Motor cars other than small cars (large cars, flat 40%, no cess)",
  "Pan masala",
  "Unmanufactured tobacco and tobacco refuse (other than tobacco leaves)",
  "Cigars, cheroots, cigarillos and cigarettes",
  "Other manufactured tobacco (chewing tobacco, zarda and similar, other than biris)",
  "Tobacco / nicotine products for inhalation without combustion",
] as const;

/** Current-main row names that PR #1 renames; kept so PR #4 also works before PR #1. */
const LEGACY_CURRENT_MAIN_KEYS = [
  "Paratha, parotta",
  "Butter, ghee and other dairy fats",
  "Ready-made apparel up to ₹2,500 per piece",
  "Gyms and fitness centres (service)",
  "Two-wheelers up to and including 350cc",
  "Small cars",
  "Buses with seating for 10 or more persons",
  "Tobacco products (cigarettes, cigars, cheroots and similar)",
  "Large cars (flat 40%, no cess)",
] as const;

describe("Hindi GST item names", () => {
  it("covers both the current dataset and PR #1's expanded dataset, with no extras", () => {
    // Whichever dataset is live in GST_ITEMS, every row must have a Hindi name —
    // no silent English fallback in either merge order.
    for (const item of GST_ITEMS) {
      expect(GST_ITEM_NAMES_HI[item.item], item.item).toBeTruthy();
      expect(GST_ITEM_NAMES_HI[item.item]).not.toBe(item.item);
    }
    for (const key of PR1_ITEM_KEYS) {
      expect(GST_ITEM_NAMES_HI[key], key).toBeTruthy();
    }
    // Exact union: PR #1's 82 keys plus the 9 legacy names it renames.
    expect(Object.keys(GST_ITEM_NAMES_HI).sort()).toEqual(
      [...PR1_ITEM_KEYS, ...LEGACY_CURRENT_MAIN_KEYS].sort(),
    );
    expect(Object.keys(GST_ITEM_NAMES_HI_CURRENT_MAIN)).toHaveLength(49);
    expect(Object.keys(GST_ITEM_NAMES_HI_PR1_DRAFT)).toHaveLength(42);
  });

  it("every Hindi name is Devanagari text", () => {
    for (const name of Object.values(GST_ITEM_NAMES_HI)) {
      expect(name).toMatch(/[\u0900-\u097F]/);
    }
  });

  it("rates come from the English data unchanged (cement 28→18, roti 5→0, tobacco 28→40)", () => {
    const at = (rate: GstItemRateHi, en: string) =>
      gstItemsHiAtRate(rate).find((i) => i.item === en);
    expect(at(18, "Cement")).toMatchObject({ from: 28, to: 18, nameHi: "सीमेंट" });
    expect(at(0, "Pizza bread, khakhra, chapati / roti")).toMatchObject({ from: 5, to: 0 });
    // Tobacco row name differs between datasets; either way it is 28→40 in Hindi.
    const tobacco =
      at(40, "Tobacco products (cigarettes, cigars, cheroots and similar)") ??
      at(40, "Cigars, cheroots, cigarillos and cigarettes");
    expect(tobacco).toMatchObject({ from: 28, to: 40 });
    expect(tobacco?.nameHi).toMatch(/[\u0900-\u097F]/);
    // The 3% slab exists only in PR #1's dataset: empty before it merges, and
    // gold/jewellery in Hindi after. Either way nothing falls back to English.
    const three = gstItemsHiAtRate(3);
    if (GST_ITEMS.some((i) => (i.to as number) === 3)) {
      expect(three.map((i) => i.item).sort()).toEqual(
        ["Articles of jewellery", "Gold, silver, platinum and pearls"].sort(),
      );
      for (const row of three) expect(row.nameHi).not.toBe(row.item);
    } else {
      expect(three).toEqual([]);
    }
    // Every row appears exactly once across the slabs, including 3%.
    const total = ([0, 3, 5, 18, 40] as const).reduce((n, r) => n + gstItemsHiAtRate(r).length, 0);
    expect(total).toBe(GST_ITEMS.length);
    for (const rate of [0, 3, 5, 18, 40] as const) {
      for (const row of gstItemsHiAtRate(rate)) {
        expect(row.nameHi, row.item).not.toBe(row.item);
      }
    }
  });
});
