/**
 * GST rates by item, as announced from 22 September 2025.
 *
 * Source for every row: PIB factsheet "GST Reforms for a New Generation" (20 Sep 2025),
 * https://www.pib.gov.in/FactsheetDetails.aspx?Id=150302. Only items that factsheet names with a
 * rate are listed. `from` is the rate before the change when the factsheet states it, otherwise
 * null (shown as "—"). Do not add rows from any other source without an official reference.
 */

export type GstItemRate = 0 | 5 | 18 | 40;

export interface GstItem {
  item: string;
  /** Rate before 22 Sep 2025 as stated in the source, or null when the source does not say. */
  from: number | null;
  to: GstItemRate;
}

export const GST_ITEMS: GstItem[] = [
  // Food
  { item: "UHT milk", from: 5, to: 0 },
  { item: "Pre-packaged and labelled chena / paneer", from: 5, to: 0 },
  { item: "Pizza bread, khakhra, chapati / roti", from: 5, to: 0 },
  { item: "Paratha, parotta", from: 18, to: 0 },
  // Education
  { item: "Pencils, sharpeners, crayons", from: 12, to: 0 },
  { item: "Exercise books and graph books", from: 12, to: 0 },
  { item: "Maps and charts", from: 12, to: 0 },
  { item: "Erasers", from: 5, to: 0 },

  // 5%
  { item: "Pre-packaged tender coconut water", from: 12, to: 5 },
  { item: "Drinking water (20 litre bottles)", from: 12, to: 5 },
  { item: "Sauces and condiments (curry paste, mayonnaise, mixed condiments)", from: 12, to: 5 },
  { item: "Sugar boiled confectionery and flavoured or coloured sugar, sugar cubes", from: 12, to: 5 },
  { item: "Dried nuts (almonds, pistachios, Brazil nuts and similar)", from: 12, to: 5 },
  { item: "Dates, figs, pineapples, avocados, guavas, mangoes", from: 12, to: 5 },
  { item: "Butter, ghee and other dairy fats", from: 12, to: 5 },
  { item: "Condensed milk, cheese", from: 12, to: 5 },
  { item: "Jams, jellies, marmalades, purees, nut pastes", from: 12, to: 5 },
  { item: "Preserved vegetables and pickles", from: 12, to: 5 },
  { item: "Fruit and vegetable juices and drinks", from: 12, to: 5 },
  { item: "Beverages containing milk, soya milk", from: 12, to: 5 },
  { item: "Preserved and processed meat and fish (sausages and similar)", from: 12, to: 5 },
  { item: "Ice cream and edible ice", from: 18, to: 5 },
  { item: "Plant-based milk drinks", from: 18, to: 5 },
  { item: "Soups and broths", from: 18, to: 5 },
  { item: "Tea and coffee extracts, essences and concentrates", from: 18, to: 5 },
  { item: "Chocolates and cocoa products (butter, powder)", from: 18, to: 5 },
  { item: "Sugar confectionery, pastry, cakes, biscuits and other bakers' wares", from: 18, to: 5 },
  { item: "Footwear priced up to ₹2,500 per pair", from: null, to: 5 },
  { item: "Ready-made apparel up to ₹2,500 per piece", from: null, to: 5 },
  { item: "Man-made fibres", from: 18, to: 5 },
  { item: "Man-made yarns", from: 12, to: 5 },
  { item: "Carpets and other floor coverings", from: 12, to: 5 },
  { item: "Leather (chamois, composition leather, tanned or crusted)", from: 12, to: 5 },
  { item: "Toys and sports goods", from: 12, to: 5 },
  { item: "Bicycles", from: 12, to: 5 },
  { item: "Spectacles and other vision correction products", from: 12, to: 5 },
  { item: "Baby napkins, napkin liners and feeding bottles", from: 12, to: 5 },
  { item: "Thermometers", from: 18, to: 5 },
  { item: "Marble and granite blocks", from: 12, to: 5 },
  { item: "Drones (all, any specification)", from: null, to: 5 },
  { item: "Gyms and fitness centres (service)", from: 18, to: 5 },
  { item: "Packing paper, cartons, boxes and paper pulp moulded trays", from: null, to: 5 },

  // 18%
  { item: "Cement", from: 28, to: 18 },
  { item: "Two-wheelers up to and including 350cc", from: 28, to: 18 },
  { item: "Small cars", from: 28, to: 18 },
  { item: "Buses with seating for 10 or more persons", from: 28, to: 18 },
  { item: "Commercial goods vehicles (trucks, delivery vans)", from: 28, to: 18 },

  // 40%
  { item: "Tobacco products (cigarettes, cigars, cheroots and similar)", from: 28, to: 40 },
  { item: "Large cars (flat 40%, no cess)", from: null, to: 40 },
];

export const GST_ITEM_SOURCE = {
  label: "PIB factsheet: GST Reforms for a New Generation (20 Sep 2025)",
  url: "https://www.pib.gov.in/FactsheetDetails.aspx?Id=150302",
};

export function itemsAtRate(rate: GstItemRate): GstItem[] {
  return GST_ITEMS.filter((i) => i.to === rate);
}
