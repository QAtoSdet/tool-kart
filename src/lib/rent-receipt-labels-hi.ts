import type { RentReceiptLabels } from "@/components/tools/RentReceiptGenerator";

/**
 * Hindi labels for the rent receipt generator (22 Dec 2026).
 * Drafted Hindi, not native-reviewed — flagged for Vikas's review.
 * Loanword register per terminology decisions: टैक्स-मुक्त on tools,
 * रिजीम, रसीद, मकान मालिक. The receipt document itself stays in English
 * (employers expect it), with the amount in Hindi words as well.
 */
export const HINDI_RENT_LABELS: RentReceiptLabels = {
  tenantName: "किरायेदार का नाम (आप)",
  landlordName: "मकान मालिक का नाम",
  landlordPan: "मकान मालिक का PAN (वैकल्पिक)",
  landlordPanHint:
    "साल का किराया ₹1,00,000 से ज़्यादा हो तो नियोक्ता (employer) PAN माँगेंगे। यहाँ सिर्फ़ फ़ॉर्मेट जाँच होती है; अपलोड नहीं, लिंक में नहीं।",
  propertyAddress: "किराये के मकान का पता",
  landlordAddress: "मकान मालिक का पता (वैकल्पिक)",
  monthlyRent: "मासिक किराया (₹)",
  paymentMode: "भुगतान का तरीका",
  modeBank: "बैंक ट्रांसफ़र (NEFT/IMPS)",
  modeUpi: "UPI",
  modeCheque: "चेक",
  modeCash: "नकद (Cash)",
  startMonth: "पहला महीना",
  months: "रसीदों की संख्या (1–12)",
  changeMonth: "किराया बदलने का महीना (वैकल्पिक)",
  changedRent: "नया मासिक किराया (₹)",
  startNumber: "पहली रसीद का नंबर",
  printPdf: "प्रिंट / PDF सेव करें",
  saveDraft: "ड्राफ़्ट इस डिवाइस पर सेव करें",
  draftSaved: "ड्राफ़्ट इस ब्राउज़र में सेव हो गया।",
  clearDraft: "ड्राफ़्ट हटाएँ",
  draftPrivacy:
    "ड्राफ़्ट सिर्फ़ इस ब्राउज़र (localStorage) में रहते हैं — इस डिवाइस/ब्राउज़र का हर उपयोगकर्ता उन्हें खोल पाएगा। कुछ अपलोड नहीं होता।",
  noShareLink:
    "जानबूझकर शेयर लिंक नहीं है: नाम, PAN और पता URL में नहीं होने चाहिए। प्रिंट या PDF सेव करें।",
  honesty:
    "सिर्फ़ उस किराये के लिए जो आपने सच में दिया है। रसीद तभी मान्य है जब मकान मालिक उस पर हस्ताक्षर करें। बिना दिए किराये की रसीद बनाना, या मकान मालिक की जगह हस्ताक्षर करना, धोखाधड़ी है।",
  warnPanRequired:
    "साल का किराया ₹1,00,000 से ज़्यादा है और मकान मालिक का PAN नहीं डाला गया: नियोक्ता मकान मालिक का PAN माँगेंगे (PAN न हो तो मकान मालिक का नाम-पते वाला घोषणा-पत्र)।",
  warnPanInvalid: "मकान मालिक का PAN AAAAA9999A फ़ॉर्मेट से मेल नहीं खाता — हर अक्षर जाँचें।",
  warnTds:
    "मासिक किराया ₹50,000 से ज़्यादा है: किरायेदार के रूप में आपको किराये पर 2% TDS काटकर जमा/रिपोर्ट करना पड़ सकता है — पूरी रकम देने से पहले मौजूदा नियम जाँचें या CA से पूछें।",
  warnStampCash:
    "नकद किराया ₹5,000 से ज़्यादा है: हर रसीद के बॉक्स में ₹1 का रेवेन्यू स्टैम्प लगाएँ और मकान मालिक से उस पर हस्ताक्षर करवाएँ — नकद रसीदों पर नियोक्ता आमतौर पर यही माँगते हैं।",
  warnStamp:
    "₹5,000 से ज़्यादा की रसीद पर ₹1 स्टैम्प ड्यूटी लगती है (Indian Stamp Act): हर रसीद का बॉक्स ₹1 रेवेन्यू स्टैम्प के लिए है, जिस पर मकान मालिक हस्ताक्षर करें — अगर नियोक्ता स्टैम्प वाली रसीद माँगे।",
  noteOldRegime:
    "HRA का टैक्स-मुक्त हिस्सा सिर्फ़ पुराने रिजीम में मिलता है। नए रिजीम में इन रसीदों से टैक्स नहीं घटता — पहले HRA कैलकुलेटर से टैक्स-मुक्त हिस्सा जाँच लें।",
  annualTotal: "इन रसीदों का कुल किराया",
  preview: "रसीद का प्रीव्यू (A4 पर 2–3 रसीदें, डैश लाइन से काटें)",
  placeholderTenant: "आपका पूरा नाम",
  placeholderLandlord: "मकान मालिक का पूरा नाम",
  placeholderAddress: "फ़्लैट/मकान, गली, शहर, PIN",
};
