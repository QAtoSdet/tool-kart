/**
 * Hindi names for the GST rate-by-item list. Rates, earlier rates and sources all come from
 * `src/lib/gst-items.ts` — this file only translates the item names, so the Hindi page can
 * never show a different rate from the English page.
 *
 * Merge-order independence with PR #1 (GST rates finder): the map deliberately covers BOTH
 * the current-main dataset (49 rows) and PR #1's expanded/renamed dataset (82 rows), so this
 * PR works whether it merges before or after PR #1. The 42 names in
 * `GST_ITEM_NAMES_HI_PR1_DRAFT` are for rows that only exist in PR #1's dataset; they are
 * drafted, NOT native-reviewed. A native Hindi speaker should review all of these names
 * before merge (see docs/STATUS.md). Once PR #1 has merged, the nine legacy current-main
 * names that PR #1 renamed can be removed in a cleanup.
 */
import { GST_ITEMS, type GstItem, type GstItemRate } from "@/lib/gst-items";

/** Names for the 49 rows in the current-main dataset. */
export const GST_ITEM_NAMES_HI_CURRENT_MAIN: Record<string, string> = {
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
  "Large cars (flat 40%, no cess)": "बड़ी कारें — सीधा 40%, कोई उपकर (सेस) नहीं",
};

/**
 * Drafted Hindi names for the 42 new/renamed rows in PR #1's expanded dataset.
 * Drafted, not native-reviewed — native Hindi review required before merge.
 */
export const GST_ITEM_NAMES_HI_PR1_DRAFT: Record<string, string> = {
  "Paratha, parotta and other Indian breads": "पराठा, परोटा और अन्य भारतीय रोटियाँ",
  "33 specified lifesaving drugs and medicines": "33 निर्दिष्ट जीवनरक्षक दवाएँ",
  "3 specified drugs for cancer, rare and severe chronic diseases": "कैंसर, दुर्लभ और गंभीर पुरानी बीमारियों की 3 निर्दिष्ट दवाएँ",
  "Psyllium seeds (isabgol), fresh, chilled, frozen or dried": "इसबगोल के बीज (ताज़े, ठंडे, जमे या सूखे)",
  "Gold, silver, platinum and pearls": "सोना, चाँदी, प्लैटिनम और मोती",
  "Articles of jewellery": "आभूषण",
  "Pasta and noodles": "पास्ता और नूडल्स",
  "Namkeens, bhujia and mixtures": "नमकीन, भुजिया और मिक्सचर",
  "Butter, ghee and dairy spreads": "मक्खन, घी और डेयरी स्प्रेड",
  "Hair oil and shampoo": "बालों का तेल और शैम्पू",
  "Toothpaste and dental floss": "टूथपेस्ट और डेंटल फ्लॉस",
  "Toilet soap bars (other than industrial soap)": "नहाने का साबुन (औद्योगिक साबुन छोड़कर)",
  "Talcum powder and face powder": "टैल्कम पाउडर और फेस पाउडर",
  "Shaving cream, shaving lotion and aftershave": "शेविंग क्रीम, शेविंग लोशन और आफ्टरशेव",
  "Other drugs and medicines": "अन्य दवाएँ",
  "Diagnostic kits and reagents, glucometers, gauze and bandages": "डायग्नोस्टिक किट, ग्लूकोमीटर, गॉज़ और पट्टियाँ",
  "Apparel and made-up textiles up to ₹2,500 per piece": "₹2,500 प्रति पीस तक के कपड़े और बने-बनाए वस्त्र",
  "Tractors": "ट्रैक्टर",
  "Tractor tyres and tubes": "ट्रैक्टर के टायर और ट्यूब",
  "Retreaded tractor tyres": "रीट्रेड किए गए ट्रैक्टर टायर",
  "Hotel accommodation up to ₹7,500 per unit per day": "₹7,500 प्रति यूनिट प्रति दिन तक होटल में ठहरना",
  "Gyms, health clubs, salons, barbers and yoga centres (services)": "जिम, हेल्थ क्लब, सैलून, नाई और योग केंद्र (सेवाएँ)",
  "Delivery services for goods ordered through an e-commerce operator (no input tax credit)": "ई-कॉमर्स ऑपरेटर से मँगाए सामान की डिलीवरी सेवा (इनपुट टैक्स क्रेडिट नहीं)",
  "Air-conditioning machines": "एयर-कंडीशनर (AC)",
  "Television sets": "टेलीविज़न (TV)",
  "Dishwashing machines": "डिशवॉशर मशीनें",
  "Small cars (petrol up to 1200 cc or diesel up to 1500 cc, length up to 4000 mm)": "छोटी कारें (पेट्रोल 1200 cc तक या डीज़ल 1500 cc तक, लंबाई 4000 mm तक)",
  "Motorcycles up to and including 350 cc": "350 cc तक की मोटरसाइकिलें",
  "Buses, goods vehicles and ambulances": "बसें, माल वाहन और एम्बुलेंस",
  "Parts of motor vehicles (auto parts)": "मोटर वाहनों के पुर्ज़े (ऑटो पार्ट्स)",
  "Biris (bidis)": "बीड़ी",
  "Coal, lignite and peat": "कोयला, लिग्नाइट और पीट",
  "Apparel and made-up textiles above ₹2,500 per piece": "₹2,500 प्रति पीस से ऊपर के कपड़े और बने-बनाए वस्त्र",
  "Sublimation paper": "सब्लिमेशन पेपर",
  "Sugared or flavoured aerated waters (aerated / carbonated drinks)": "मीठे या स्वाद वाले सोडा पेय (कार्बोनेटेड ड्रिंक)",
  "Motorcycles above 350 cc": "350 cc से ऊपर की मोटरसाइकिलें",
  "Motor cars other than small cars (large cars, flat 40%, no cess)": "छोटी कारों के अलावा अन्य कारें — बड़ी कारें, सीधा 40%, कोई उपकर (सेस) नहीं",
  "Pan masala": "पान मसाला",
  "Unmanufactured tobacco and tobacco refuse (other than tobacco leaves)": "अनिर्मित तंबाकू और तंबाकू का कचरा (तंबाकू के पत्ते छोड़कर)",
  "Cigars, cheroots, cigarillos and cigarettes": "सिगार, चेरूट, सिगरिलो और सिगरेट",
  "Other manufactured tobacco (chewing tobacco, zarda and similar, other than biris)": "अन्य निर्मित तंबाकू (चबाने वाला तंबाकू, ज़र्दा आदि, बीड़ी छोड़कर)",
  "Tobacco / nicotine products for inhalation without combustion": "बिना जलाए साँस से लिए जाने वाले तंबाकू / निकोटीन उत्पाद",
};

/** Union of both datasets: every row renders in Hindi in either merge order. */
export const GST_ITEM_NAMES_HI: Record<string, string> = {
  ...GST_ITEM_NAMES_HI_CURRENT_MAIN,
  ...GST_ITEM_NAMES_HI_PR1_DRAFT,
};

export interface GstItemHi extends GstItem {
  nameHi: string;
}

/** Includes 3% (gold/jewellery in PR #1) even before PR #1 adds it to GstItemRate. */
export type GstItemRateHi = GstItemRate | 3;

export function gstItemsHiAtRate(rate: GstItemRateHi): GstItemHi[] {
  return GST_ITEMS.filter((i) => i.to === rate).map((i) => ({
    ...i,
    nameHi: GST_ITEM_NAMES_HI[i.item] ?? i.item,
  }));
}
