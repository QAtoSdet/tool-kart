/**
 * Hindi names for the GST rate-by-item list. Rates, earlier rates and sources all come from
 * `src/lib/gst-items.ts` (PIB factsheet, 20 Sep 2025) — this file only translates the item
 * names, so the Hindi page can never show a different rate from the English page.
 * A native Hindi speaker should review these names before merge (see docs/STATUS.md).
 */
import { GST_ITEMS, type GstItem, type GstItemRate } from "@/lib/gst-items";

export const GST_ITEM_NAMES_HI: Record<string, string> = {
  "UHT milk": "UHT दूध",
  "Pre-packaged and labelled chena / paneer": "पहले से पैक और लेबल वाला छेना / पनीर",
  "Pizza bread, khakhra, chapati / roti": "पिज़्ज़ा ब्रेड, खाखरा, चपाती / रोटी",
  "Paratha, parotta": "पराठा, परोटा",
  "Pencils, sharpeners, crayons": "पेंसिल, शार्पनर, क्रेयॉन",
  "Exercise books and graph books": "कॉपी और ग्राफ़ कॉपी",
  "Maps and charts": "नक्शे और चार्ट",
  Erasers: "रबर (इरेज़र)",
  "Pre-packaged tender coconut water": "पहले से पैक नारियल पानी",
  "Drinking water (20 litre bottles)": "पीने का पानी (20 लीटर बोतल)",
  "Sauces and condiments (curry paste, mayonnaise, mixed condiments)":
    "सॉस और मसाला पेस्ट (करी पेस्ट, मेयोनेज़ आदि)",
  "Sugar boiled confectionery and flavoured or coloured sugar, sugar cubes":
    "चीनी से बनी मिठास वाली चीज़ें, स्वाद/रंग वाली चीनी, चीनी के क्यूब",
  "Dried nuts (almonds, pistachios, Brazil nuts and similar)": "सूखे मेवे (बादाम, पिस्ता आदि)",
  "Dates, figs, pineapples, avocados, guavas, mangoes": "खजूर, अंजीर, अनानास, एवोकाडो, अमरूद, आम",
  "Butter, ghee and other dairy fats": "मक्खन, घी और अन्य डेयरी वसा",
  "Condensed milk, cheese": "कंडेंस्ड मिल्क, चीज़",
  "Jams, jellies, marmalades, purees, nut pastes": "जैम, जेली, मार्मलेड, प्यूरी, नट पेस्ट",
  "Preserved vegetables and pickles": "संरक्षित सब्ज़ियाँ और अचार",
  "Fruit and vegetable juices and drinks": "फलों और सब्ज़ियों के जूस और पेय",
  "Beverages containing milk, soya milk": "दूध वाले पेय, सोया मिल्क",
  "Preserved and processed meat and fish (sausages and similar)":
    "संरक्षित और प्रसंस्कृत मांस व मछली (सॉसेज आदि)",
  "Ice cream and edible ice": "आइसक्रीम और खाने वाली बर्फ़",
  "Plant-based milk drinks": "पौधों से बने दूध वाले पेय",
  "Soups and broths": "सूप और शोरबा",
  "Tea and coffee extracts, essences and concentrates": "चाय और कॉफ़ी के अर्क, एसेंस और सांद्र",
  "Chocolates and cocoa products (butter, powder)": "चॉकलेट और कोको उत्पाद (बटर, पाउडर)",
  "Sugar confectionery, pastry, cakes, biscuits and other bakers' wares":
    "चीनी की मिठास वाली चीज़ें, पेस्ट्री, केक, बिस्कुट और अन्य बेकरी सामान",
  "Footwear priced up to ₹2,500 per pair": "₹2,500 प्रति जोड़ी तक के जूते-चप्पल",
  "Ready-made apparel up to ₹2,500 per piece": "₹2,500 प्रति नग तक के तैयार कपड़े",
  "Man-made fibres": "मानव-निर्मित रेशे",
  "Man-made yarns": "मानव-निर्मित धागे",
  "Carpets and other floor coverings": "कालीन और अन्य फ़र्श आवरण",
  "Leather (chamois, composition leather, tanned or crusted)": "चमड़ा (शैमॉय, मिश्रित चमड़ा आदि)",
  "Toys and sports goods": "खिलौने और खेल का सामान",
  Bicycles: "साइकिल",
  "Spectacles and other vision correction products": "चश्मे और दृष्टि सुधार के अन्य उत्पाद",
  "Baby napkins, napkin liners and feeding bottles": "बच्चों के नैपकिन, लाइनर और फ़ीडिंग बोतल",
  Thermometers: "थर्मामीटर",
  "Marble and granite blocks": "संगमरमर और ग्रेनाइट के ब्लॉक",
  "Drones (all, any specification)": "ड्रोन (सभी प्रकार के)",
  "Gyms and fitness centres (service)": "जिम और फ़िटनेस सेंटर (सेवा)",
  "Packing paper, cartons, boxes and paper pulp moulded trays":
    "पैकिंग पेपर, कार्टन, डिब्बे और कागज़ की लुगदी की ट्रे",
  Cement: "सीमेंट",
  "Two-wheelers up to and including 350cc": "350cc तक के दोपहिया वाहन",
  "Small cars": "छोटी कारें",
  "Buses with seating for 10 or more persons": "10 या अधिक सीटों वाली बसें",
  "Commercial goods vehicles (trucks, delivery vans)": "व्यावसायिक माल वाहन (ट्रक, डिलीवरी वैन)",
  "Tobacco products (cigarettes, cigars, cheroots and similar)":
    "तंबाकू उत्पाद (सिगरेट, सिगार आदि)",
  "Large cars (flat 40%, no cess)": "बड़ी कारें (सीधा 40%, कोई उपकर नहीं)",
};

export interface GstItemHi extends GstItem {
  nameHi: string;
}

export function gstItemsHiAtRate(rate: GstItemRate): GstItemHi[] {
  return GST_ITEMS.filter((i) => i.to === rate).map((i) => ({
    ...i,
    nameHi: GST_ITEM_NAMES_HI[i.item] ?? i.item,
  }));
}
