/**
 * GST rates by item, checked 20 December 2026.
 *
 * Sources (official only — do not add rows from any other source):
 * - PIB factsheet "GST Reforms for a New Generation" (20 Sep 2025) for the original rows.
 * - PIB release "Recommendations of the 56th Meeting of the GST Council" (3 Sep 2025),
 *   Annexures I–IV, for the added 22 Sep 2025 rows and the HSN headings shown.
 * - CBIC Notification No. 19/2025-Central Tax (Rate) (31 Dec 2025) for pan masala / tobacco
 *   at 40% and biris at 18% from 1 Feb 2026, with the HSN codes in that notification.
 * - PIB release "Recommendations of the 57th Meeting of the GST Council" (8 Oct 2026),
 *   given effect by CBIC Notification Nos. 02/2026–10/2026-Central Tax (Rate)
 *   (27 Oct 2026) from 1 Nov 2026, for the rows marked effective 1 Nov 2026.
 *
 * `from` is the rate before the change when the source states it, otherwise null
 * (shown as "—"). `code` is the HSN heading / SAC shown in the source; it is omitted
 * where the source does not state one. A heading can contain goods at different rates,
 * so the exact description in the rate notification prevails over this summary.
 */

export type GstItemRate = 0 | 3 | 5 | 18 | 40;

export interface GstItem {
  item: string;
  /** HSN heading (goods) or SAC (services) as stated in the source, when it states one. */
  code?: string;
  /** Rate before the change as stated in the source, or null when the source does not say. */
  from: number | null;
  to: GstItemRate;
  /** When the current rate took effect, when it differs from 22 Sep 2025. */
  effectiveFrom?: string;
  /** Extra search terms (synonyms / Hindi spellings) for the finder. */
  keywords?: string;
}

export const GST_ITEMS_CHECKED = "20 December 2026";

export const GST_ITEM_SOURCES = [
  {
    label: "PIB factsheet: GST Reforms for a New Generation (20 Sep 2025)",
    url: "https://www.pib.gov.in/FactsheetDetails.aspx?Id=150302",
  },
  {
    label: "PIB: Recommendations of the 57th Meeting of the GST Council (8 Oct 2026)",
    url: "https://www.pib.gov.in/PressReleaseDetail.aspx?PRID=2320934&lang=1&reg=3",
  },
] as const;

/** Kept for backwards compatibility with earlier imports. */
export const GST_ITEM_SOURCE = GST_ITEM_SOURCES[0];

export const GST_ITEMS: GstItem[] = [
  // 0% (nil) — food and education
  { item: "UHT milk", code: "0401", from: 5, to: 0 },
  { item: "Pre-packaged and labelled chena / paneer", code: "0406", from: 5, to: 0 },
  { item: "Pizza bread, khakhra, chapati / roti", from: 5, to: 0, keywords: "roti chapati bread" },
  { item: "Paratha, parotta and other Indian breads", from: 18, to: 0 },
  { item: "Pencils, sharpeners, crayons", from: 12, to: 0, keywords: "stationery school" },
  { item: "Exercise books and graph books", from: 12, to: 0, keywords: "notebook stationery school" },
  { item: "Maps and charts", from: 12, to: 0, keywords: "stationery school" },
  { item: "Erasers", code: "4016", from: 5, to: 0, keywords: "rubber stationery school" },
  // 0% (nil) — medicines and later additions
  { item: "33 specified lifesaving drugs and medicines", code: "30", from: 12, to: 0, keywords: "medicine drug" },
  { item: "3 specified drugs for cancer, rare and severe chronic diseases", code: "30", from: 5, to: 0, keywords: "medicine drug cancer" },
  {
    item: "Psyllium seeds (isabgol), fresh, chilled, frozen or dried",
    code: "1211 90 13",
    from: null,
    to: 0,
    effectiveFrom: "1 Nov 2026",
    keywords: "isabgol husk",
  },

  // Special rate — 3%
  {
    item: "Gold, silver, platinum and pearls",
    from: null,
    to: 3,
    keywords: "gold sona silver chandi platinum pearl",
  },
  {
    item: "Articles of jewellery",
    code: "7113",
    from: null,
    to: 3,
    keywords: "gold jewellery sona silver chandi",
  },

  // 5% — food
  { item: "Pre-packaged tender coconut water", from: 12, to: 5 },
  { item: "Drinking water (20 litre bottles)", code: "2201", from: 12, to: 5, keywords: "packaged water jar" },
  { item: "Pasta and noodles", code: "1902", from: 12, to: 5, keywords: "noodles pasta maggi" },
  { item: "Namkeens, bhujia and mixtures", code: "2106 90", from: 12, to: 5, keywords: "namkeen bhujia snacks" },
  { item: "Sauces and condiments (curry paste, mayonnaise, mixed condiments)", from: 12, to: 5 },
  { item: "Sugar boiled confectionery and flavoured or coloured sugar, sugar cubes", from: 12, to: 5 },
  { item: "Dried nuts (almonds, pistachios, Brazil nuts and similar)", from: 12, to: 5, keywords: "dry fruits badam pista" },
  { item: "Dates, figs, pineapples, avocados, guavas, mangoes", from: 12, to: 5, keywords: "dry fruits dates khajoor" },
  { item: "Butter, ghee and dairy spreads", code: "0405", from: 12, to: 5, keywords: "makkhan ghee" },
  { item: "Condensed milk, cheese", code: "0406", from: 12, to: 5 },
  { item: "Jams, jellies, marmalades, purees, nut pastes", from: 12, to: 5 },
  { item: "Preserved vegetables and pickles", from: 12, to: 5, keywords: "achar pickle" },
  { item: "Fruit and vegetable juices and drinks", from: 12, to: 5 },
  { item: "Beverages containing milk, soya milk", from: 12, to: 5 },
  { item: "Preserved and processed meat and fish (sausages and similar)", from: 12, to: 5 },
  { item: "Ice cream and edible ice", from: 18, to: 5 },
  { item: "Plant-based milk drinks", from: 18, to: 5 },
  { item: "Soups and broths", from: 18, to: 5 },
  { item: "Tea and coffee extracts, essences and concentrates", from: 18, to: 5 },
  { item: "Chocolates and cocoa products (butter, powder)", from: 18, to: 5 },
  { item: "Sugar confectionery, pastry, cakes, biscuits and other bakers' wares", from: 18, to: 5, keywords: "biscuit cake pastry" },
  // 5% — personal care, household, health
  { item: "Hair oil and shampoo", code: "3305", from: 18, to: 5, keywords: "shampoo hair oil tel" },
  { item: "Toothpaste and dental floss", code: "3306", from: 18, to: 5, keywords: "toothpaste dental" },
  { item: "Toilet soap bars (other than industrial soap)", code: "3401", from: 18, to: 5, keywords: "soap sabun bathing bar" },
  { item: "Talcum powder and face powder", code: "3304", from: 18, to: 5 },
  { item: "Shaving cream, shaving lotion and aftershave", code: "3307", from: 18, to: 5 },
  { item: "Other drugs and medicines", code: "30", from: 12, to: 5, keywords: "medicine drug pharmacy" },
  { item: "Diagnostic kits and reagents, glucometers, gauze and bandages", from: 12, to: 5, keywords: "medical diagnostic" },
  { item: "Spectacles and other vision correction products", from: 12, to: 5, keywords: "glasses chashma spectacles" },
  { item: "Baby napkins, napkin liners and feeding bottles", from: 12, to: 5, keywords: "diaper baby" },
  { item: "Thermometers", from: 18, to: 5 },
  // 5% — textiles, footwear, agriculture, other goods
  { item: "Footwear priced up to ₹2,500 per pair", from: null, to: 5, keywords: "shoes chappal footwear" },
  { item: "Apparel and made-up textiles up to ₹2,500 per piece", from: null, to: 5, keywords: "clothes garment shirt kurta" },
  { item: "Man-made fibres", from: 18, to: 5 },
  { item: "Man-made yarns", from: 12, to: 5 },
  { item: "Carpets and other floor coverings", from: 12, to: 5 },
  { item: "Leather (chamois, composition leather, tanned or crusted)", from: 12, to: 5 },
  { item: "Toys and sports goods", from: 12, to: 5, keywords: "toys sports" },
  { item: "Bicycles", from: 12, to: 5, keywords: "cycle bicycle" },
  { item: "Tractors", code: "8701", from: 12, to: 5, keywords: "tractor farm" },
  { item: "Tractor tyres and tubes", from: 18, to: 5, keywords: "tractor tyre" },
  {
    item: "Retreaded tractor tyres",
    code: "4012",
    from: 18,
    to: 5,
    effectiveFrom: "1 Nov 2026",
    keywords: "tractor tyre retread",
  },
  { item: "Marble and granite blocks", from: 12, to: 5 },
  { item: "Drones (all, any specification)", from: null, to: 5 },
  { item: "Packing paper, cartons, boxes and paper pulp moulded trays", from: null, to: 5, keywords: "carton box packing" },
  // 5% — services
  { item: "Hotel accommodation up to ₹7,500 per unit per day", from: 12, to: 5, keywords: "hotel room stay" },
  { item: "Gyms, health clubs, salons, barbers and yoga centres (services)", from: 18, to: 5, keywords: "gym salon barber yoga haircut" },
  {
    item: "Delivery services for goods ordered through an e-commerce operator (no input tax credit)",
    from: null,
    to: 5,
    effectiveFrom: "1 Nov 2026",
    keywords: "ecommerce delivery charge",
  },

  // 18% — construction, vehicles, electronics
  { item: "Cement", code: "2523", from: 28, to: 18, keywords: "cement construction" },
  { item: "Air-conditioning machines", code: "8415", from: 28, to: 18, keywords: "ac air conditioner" },
  { item: "Television sets", code: "8528", from: 28, to: 18, keywords: "tv television" },
  { item: "Dishwashing machines", code: "8422", from: 28, to: 18, keywords: "dishwasher" },
  {
    item: "Small cars (petrol up to 1200 cc or diesel up to 1500 cc, length up to 4000 mm)",
    code: "8703",
    from: 28,
    to: 18,
    keywords: "car small car hatchback",
  },
  { item: "Motorcycles up to and including 350 cc", code: "8711", from: 28, to: 18, keywords: "bike motorcycle two wheeler" },
  { item: "Buses, goods vehicles and ambulances", code: "8702, 8704", from: 28, to: 18, keywords: "bus truck ambulance" },
  { item: "Commercial goods vehicles (trucks, delivery vans)", from: 28, to: 18, keywords: "truck van" },
  { item: "Parts of motor vehicles (auto parts)", from: 28, to: 18, keywords: "auto parts spare parts" },
  { item: "Biris (bidis)", code: "2403 19 21, 2403 19 29", from: 28, to: 18, effectiveFrom: "1 Feb 2026", keywords: "bidi biri" },
  // 18% — other
  { item: "Coal, lignite and peat", code: "2701 to 2703", from: 5, to: 18, keywords: "coal koyla" },
  {
    item: "Apparel and made-up textiles above ₹2,500 per piece",
    from: 12,
    to: 18,
    keywords: "clothes garment premium shirt",
  },
  {
    item: "Sublimation paper",
    code: "4809",
    from: null,
    to: 18,
    effectiveFrom: "1 Nov 2026",
    keywords: "sublimation paper printing",
  },

  // 40% — sin and luxury goods
  {
    item: "Sugared or flavoured aerated waters (aerated / carbonated drinks)",
    code: "2202 10",
    from: 28,
    to: 40,
    keywords: "cold drink soda aerated caffeinated",
  },
  { item: "Motorcycles above 350 cc", code: "8711", from: 28, to: 40, keywords: "bike motorcycle superbike" },
  { item: "Motor cars other than small cars (large cars, flat 40%, no cess)", code: "8703", from: 28, to: 40, keywords: "large car suv luxury car" },
  {
    item: "Pan masala",
    code: "2106 90 20",
    from: 28,
    to: 40,
    effectiveFrom: "1 Feb 2026",
    keywords: "pan masala gutkha",
  },
  {
    item: "Unmanufactured tobacco and tobacco refuse (other than tobacco leaves)",
    code: "2401",
    from: 28,
    to: 40,
    effectiveFrom: "1 Feb 2026",
    keywords: "tobacco tambaku",
  },
  {
    item: "Cigars, cheroots, cigarillos and cigarettes",
    code: "2402",
    from: 28,
    to: 40,
    effectiveFrom: "1 Feb 2026",
    keywords: "cigarette cigar tobacco",
  },
  {
    item: "Other manufactured tobacco (chewing tobacco, zarda and similar, other than biris)",
    code: "2403",
    from: 28,
    to: 40,
    effectiveFrom: "1 Feb 2026",
    keywords: "chewing tobacco zarda khaini gutkha hookah",
  },
  {
    item: "Tobacco / nicotine products for inhalation without combustion",
    code: "2404 11 00, 2404 19 00",
    from: 28,
    to: 40,
    effectiveFrom: "1 Feb 2026",
    keywords: "nicotine inhalation vape",
  },
];

export function itemsAtRate(rate: GstItemRate): GstItem[] {
  return GST_ITEMS.filter((i) => i.to === rate);
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Finder filter: every word in the query must appear in the item name, its
 * HSN/SAC code, its keywords, or its rate (so "18" and "18 percent" work).
 * Pure and unit-tested; the component only renders the result.
 */
export function filterGstItems(
  items: GstItem[],
  query: string,
  rate: GstItemRate | "all",
): GstItem[] {
  const words = normalize(query).split(" ").filter(Boolean);
  return items.filter((item) => {
    if (rate !== "all" && item.to !== rate) return false;
    if (words.length === 0) return true;
    const haystack = normalize(
      `${item.item} ${item.code ?? ""} ${item.keywords ?? ""} ${item.to} percent gst`,
    );
    return words.every((word) => haystack.includes(word));
  });
}
