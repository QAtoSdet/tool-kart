/**
 * Curated "next step" workflow chains (retention batch, 2026-12-22).
 *
 * Related tools (related-tools.ts) answer "what else is like this?";
 * next steps answer "I just finished this job — what do I do next?"
 * e.g. compress a photo -> make it a PDF -> compress the PDF for upload;
 * salary -> rent receipts -> HRA exemption. Two or three cards per tool,
 * each with a one-line reason in English and Hindi (Hindi drafted, not
 * native-reviewed). Invariants pinned by next-steps.test.ts: every
 * available tool has 2–3 steps, no self-links, no duplicates, every
 * target exists and is available.
 */
import { getToolBySlug } from "./tools";
import { findHindiPage, hindiPath } from "./hindi";
import { HINDI_TOOL_DESCRIPTIONS } from "./related-tools";

export interface NextStep {
  slug: string;
  /** Why this follows, English. */
  reason: string;
  /** Why this follows, Hindi (drafted). */
  reasonHi: string;
}

const step = (slug: string, reason: string, reasonHi: string): NextStep => ({
  slug,
  reason,
  reasonHi,
});

export const NEXT_STEPS: Record<string, NextStep[]> = {
  // Image / form-photo workflow
  "image-compressor": [
    step("compress-image-to-kb", "Need an exact KB limit for a form?", "फ़ॉर्म के लिए तय KB सीमा चाहिए?"),
    step("image-to-pdf", "Put the photos into one PDF", "फ़ोटो को एक PDF में रखें"),
    step("image-format-converter", "Change JPG/PNG/WebP format", "JPG/PNG/WebP फ़ॉर्मेट बदलें"),
  ],
  "compress-image-to-kb": [
    step("signature-cleaner", "Now clean and size your signature", "अब हस्ताक्षर साफ़ करके साइज़ बदलें"),
    step("image-to-pdf", "Combine documents into one PDF", "दस्तावेज़ों को एक PDF में जोड़ें"),
    step("white-background-photo", "Make the background white first", "पहले पृष्ठभूमि सफ़ेद करें"),
  ],
  "image-format-converter": [
    step("compress-image-to-kb", "Shrink it under a KB limit", "KB सीमा से नीचे छोटा करें"),
    step("image-to-pdf", "Turn images into a PDF", "इमेज को PDF में बदलें"),
  ],
  "signature-cleaner": [
    step("compress-image-to-kb", "Size your photo to the same form's limit", "उसी फ़ॉर्म की सीमा पर फ़ोटो का साइज़ बदलें"),
    step("white-background-photo", "White background for your photo too", "फ़ोटो की पृष्ठभूमि भी सफ़ेद करें"),
  ],
  "passport-size-photo": [
    step("compress-image-to-kb", "Fit the upload KB limit", "अपलोड KB सीमा में फ़िट करें"),
    step("white-background-photo", "Clean up the background", "पृष्ठभूमि साफ़ करें"),
    step("signature-cleaner", "Prepare your signature next", "अब हस्ताक्षर तैयार करें"),
  ],
  "white-background-photo": [
    step("passport-size-photo", "Make a passport-size print sheet", "पासपोर्ट साइज़ प्रिंट शीट बनाएँ"),
    step("compress-image-to-kb", "Fit the form's KB limit", "फ़ॉर्म की KB सीमा में फ़िट करें"),
  ],
  // Documents workflow
  "pdf-tools": [
    step("document-scanner", "Scan a paper document to PDF", "कागज़ी दस्तावेज़ स्कैन करके PDF बनाएँ"),
    step("compress-pdf", "Shrink a PDF for upload", "अपलोड के लिए PDF छोटा करें"),
  ],
  "merge-pdf": [
    step("compress-pdf", "Now shrink the merged PDF for upload", "अब जुड़ी PDF अपलोड के लिए छोटी करें"),
    step("add-page-numbers", "Add page numbers", "पेज नंबर लगाएँ"),
    step("protect-pdf", "Password-protect it before sharing", "शेयर करने से पहले पासवर्ड लगाएँ"),
  ],
  "split-pdf": [
    step("merge-pdf", "Recombine the pages you need", "ज़रूरी पेज फिर से जोड़ें"),
    step("compress-pdf", "Shrink each part for upload", "हर हिस्सा अपलोड के लिए छोटा करें"),
  ],
  "image-to-pdf": [
    step("compress-pdf", "Shrink the PDF under the upload limit", "PDF को अपलोड सीमा से नीचे छोटा करें"),
    step("merge-pdf", "Merge it with other PDFs", "इसे दूसरी PDF के साथ जोड़ें"),
    step("add-page-numbers", "Add page numbers", "पेज नंबर लगाएँ"),
  ],
  "document-scanner": [
    step("compress-pdf", "Shrink the scan for upload", "स्कैन अपलोड के लिए छोटा करें"),
    step("merge-pdf", "Merge scans into one file", "स्कैन को एक फ़ाइल में जोड़ें"),
    step("image-to-pdf", "Photos to PDF instead", "फ़ोटो से PDF बनाएँ"),
  ],
  "pdf-to-jpg": [
    step("compress-image-to-kb", "Shrink a page image to a KB limit", "पेज इमेज KB सीमा तक छोटी करें"),
    step("image-to-pdf", "Turn images back into a PDF", "इमेज को फिर PDF में बदलें"),
  ],
  "compress-pdf": [
    step("merge-pdf", "Merge before you upload", "अपलोड से पहले जोड़ें"),
    step("protect-pdf", "Add a password before sharing", "शेयर करने से पहले पासवर्ड लगाएँ"),
  ],
  "rotate-pdf": [
    step("crop-pdf", "Trim the page edges", "पेजों के किनारे काटें"),
    step("add-page-numbers", "Add page numbers", "पेज नंबर लगाएँ"),
  ],
  "add-page-numbers": [
    step("watermark-pdf", "Add a DRAFT/COPY watermark", "DRAFT/COPY वॉटरमार्क लगाएँ"),
    step("compress-pdf", "Shrink it for upload", "अपलोड के लिए छोटा करें"),
  ],
  "watermark-pdf": [
    step("protect-pdf", "Password-protect the final copy", "अंतिम प्रति पर पासवर्ड लगाएँ"),
    step("compress-pdf", "Shrink it for sharing", "शेयर करने के लिए छोटा करें"),
  ],
  "crop-pdf": [
    step("rotate-pdf", "Straighten rotated pages", "घूमे पेज सीधे करें"),
    step("compress-pdf", "Shrink it for upload", "अपलोड के लिए छोटा करें"),
  ],
  "protect-pdf": [
    step("watermark-pdf", "Mark it DRAFT or COPY", "DRAFT या COPY लिखें"),
    step("password-generator", "Generate a strong PDF password", "मज़बूत PDF पासवर्ड बनाएँ"),
  ],
  // Generators / text
  "qr-code-generator": [
    step("gst-invoice-generator", "Put a UPI QR on your invoice", "इनवॉइस पर UPI QR लगाएँ"),
    step("password-generator", "Make a strong password too", "मज़बूत पासवर्ड भी बनाएँ"),
  ],
  "password-generator": [
    step("protect-pdf", "Use it to lock a PDF", "इससे PDF लॉक करें"),
    step("qr-code-generator", "Share Wi-Fi by QR code", "Wi-Fi QR कोड से शेयर करें"),
  ],
  "word-counter": [
    step("json-formatter", "Format JSON text", "JSON टेक्स्ट format करें"),
    step("percentage-calculator", "Work out marks percentage", "मार्क्स का प्रतिशत निकालें"),
  ],
  // Calculators / students
  "age-calculator": [
    step("compress-image-to-kb", "Prepare your form photo", "फ़ॉर्म की फ़ोटो तैयार करें"),
    step("percentage-calculator", "Marks percentage next", "अब मार्क्स का प्रतिशत"),
  ],
  "percentage-calculator": [
    step("cgpa-to-percentage", "Convert CGPA to percentage", "CGPA को प्रतिशत में बदलें"),
    step("gst-calculator", "Add or remove GST", "GST जोड़ें या हटाएँ"),
  ],
  "attendance-calculator": [
    step("percentage-calculator", "Marks percentage next", "अब मार्क्स का प्रतिशत"),
    step("cgpa-to-percentage", "Convert CGPA to percentage", "CGPA को प्रतिशत में बदलें"),
  ],
  "cgpa-to-percentage": [
    step("attendance-calculator", "Check your 75% attendance plan", "75% attendance का प्लान देखें"),
    step("percentage-calculator", "Percentage change and discount", "प्रतिशत बदलाव और डिस्काउंट"),
    step("age-calculator", "Check age on a cut-off date", "कट-ऑफ़ तारीख़ पर उम्र जानें"),
  ],
  "unit-converter": [
    step("percentage-calculator", "Percentage calculations", "प्रतिशत की गणना"),
    step("bmi-calculator", "Check BMI from height and weight", "लंबाई-वज़न से BMI जानें"),
  ],
  // Finance workflow
  "emi-calculator": [
    step("loan-eligibility-calculator", "How much loan can you get?", "कितना लोन मिल सकता है?"),
    step("salary-calculator", "Check it against your take-home pay", "इन-हैंड सैलरी से तुलना करें"),
    step("number-to-words", "Write the amount in words for a cheque or form", "चेक या फ़ॉर्म के लिए रकम शब्दों में लिखें"),
  ],
  "gst-calculator": [
    step("gst-invoice-generator", "Now make the GST invoice", "अब GST इनवॉइस बनाएँ"),
    step("percentage-calculator", "Discount and percentage change", "डिस्काउंट और प्रतिशत बदलाव"),
  ],
  "gst-invoice-generator": [
    step("gst-calculator", "Check the GST amount", "GST रकम जाँचें"),
    step("qr-code-generator", "UPI QR for payment", "भुगतान के लिए UPI QR"),
    step("number-to-words", "Amount in words for the cheque that pays it", "भुगतान वाले चेक के लिए रकम शब्दों में"),
  ],
  "sip-calculator": [
    step("ppf-calculator", "Compare with PPF", "PPF से तुलना करें"),
    step("nps-calculator", "Retirement corpus with NPS", "NPS से रिटायरमेंट कॉर्पस"),
    step("income-tax-calculator", "Tax on your income", "आय पर टैक्स जानें"),
  ],
  "income-tax-calculator": [
    step("salary-calculator", "CTC to monthly take-home", "CTC से मासिक इन-हैंड"),
    step("hra-calculator", "HRA exemption amount", "HRA छूट की रकम"),
    step("rent-receipt-generator", "Rent receipts for HRA proof", "HRA सबूत के लिए किराया रसीदें"),
  ],
  "salary-calculator": [
    step("rent-receipt-generator", "Rent receipts for HRA proof", "HRA सबूत के लिए किराया रसीदें"),
    step("hra-calculator", "How much HRA is tax-free?", "कितना HRA टैक्स-मुक्त है?"),
    step("epf-calculator", "Your PF balance at retirement", "रिटायरमेंट पर PF बैलेंस"),
  ],
  "hra-calculator": [
    step("rent-receipt-generator", "Generate the rent receipts", "किराया रसीदें बनाएँ"),
    step("income-tax-calculator", "Old vs new regime with HRA", "HRA के साथ पुराना बनाम नया रिजीम"),
  ],
  "rent-receipt-generator": [
    step("hra-calculator", "Check your tax-free HRA amount", "टैक्स-मुक्त HRA रकम जाँचें"),
    step("salary-calculator", "Take-home salary after tax", "टैक्स के बाद इन-हैंड सैलरी"),
    step("number-to-words", "Rent amount in words for a cheque", "चेक के लिए किराया रकम शब्दों में"),
  ],
  "interest-calculator": [
    step("ppf-calculator", "PPF maturity amount", "PPF मैच्योरिटी रकम"),
    step("sip-calculator", "SIP returns compared", "SIP रिटर्न की तुलना"),
  ],
  "ppf-calculator": [
    step("sukanya-samriddhi-calculator", "SSY for a daughter's future", "बेटी के भविष्य के लिए SSY"),
    step("nps-calculator", "NPS retirement corpus", "NPS रिटायरमेंट कॉर्पस"),
    step("epf-calculator", "EPF balance and EPS share", "EPF बैलेंस और EPS हिस्सा"),
  ],
  "sukanya-samriddhi-calculator": [
    step("ppf-calculator", "Compare with PPF", "PPF से तुलना करें"),
    step("age-calculator", "Age on a future date", "आगे की तारीख़ पर उम्र"),
  ],
  "nps-calculator": [
    step("epf-calculator", "EPF plus EPS pension", "EPF और EPS पेंशन"),
    step("gratuity-calculator", "Gratuity at retirement", "रिटायरमेंट पर ग्रेच्युटी"),
    step("ppf-calculator", "PPF as the safe part", "सुरक्षित हिस्से के लिए PPF"),
  ],
  "gratuity-calculator": [
    step("epf-calculator", "PF balance at exit", "निकलते समय PF बैलेंस"),
    step("salary-calculator", "Take-home pay today", "आज की इन-हैंड सैलरी"),
  ],
  "epf-calculator": [
    step("nps-calculator", "Add NPS for retirement", "रिटायरमेंट के लिए NPS जोड़ें"),
    step("gratuity-calculator", "Gratuity amount", "ग्रेच्युटी की रकम"),
    step("ppf-calculator", "PPF maturity", "PPF मैच्योरिटी"),
  ],
  "loan-eligibility-calculator": [
    step("emi-calculator", "EMI for that loan amount", "उस लोन रकम की EMI"),
    step("salary-calculator", "Take-home pay check", "इन-हैंड सैलरी जाँचें"),
  ],
  // Developer workflow
  "json-formatter": [
    step("base64-encode-decode", "Encode it as Base64", "इसे Base64 में बदलें"),
    step("url-encode-decode", "URL-encode a value", "वैल्यू URL-encode करें"),
  ],
  "base64-encode-decode": [
    step("json-formatter", "Format decoded JSON", "decode किया JSON format करें"),
    step("url-encode-decode", "URL-safe encoding next", "अब URL-safe encoding"),
  ],
  "url-encode-decode": [
    step("json-formatter", "Format the JSON payload", "JSON payload format करें"),
    step("base64-encode-decode", "Base64 encode/decode", "Base64 encode/decode"),
  ],
  // Health workflow
  "bmi-calculator": [
    step("bmr-calculator", "Daily calorie needs (BMR/TDEE)", "रोज़ की calorie ज़रूरत (BMR/TDEE)"),
    step("unit-converter", "Convert height and weight units", "लंबाई-वज़न की यूनिट बदलें"),
  ],
  "bmr-calculator": [
    step("bmi-calculator", "BMI on Indian and WHO scales", "भारतीय और WHO पैमाने पर BMI"),
    step("percentage-calculator", "Macro percentages", "मैक्रो प्रतिशत"),
  ],
  // Number to words (25 Dec 2026)
  "number-to-words": [
    step("gst-invoice-generator", "Now make the GST invoice", "अब GST इनवॉइस बनाएँ"),
    step("rent-receipt-generator", "Rent receipts with amount in words", "रकम शब्दों में वाली किराया रसीदें"),
    step("emi-calculator", "EMI for that loan amount", "उस लोन रकम की EMI"),
  ],
};

export interface NextStepLink {
  slug: string;
  href: string;
  name: string;
  description: string;
  reason: string;
}

/** Next-step cards for a slug, resolved for English or Hindi pages. */
export function getNextSteps(currentSlug: string, lang: "en" | "hi" = "en"): NextStepLink[] {
  const steps = NEXT_STEPS[currentSlug] ?? [];
  const links: NextStepLink[] = [];
  for (const s of steps) {
    const tool = getToolBySlug(s.slug);
    if (!tool || !tool.available || s.slug === currentSlug) continue;
    if (lang === "hi") {
      const hindi = findHindiPage(`/tools/${s.slug}`);
      links.push({
        slug: s.slug,
        href: hindi ? hindiPath(hindi.enPath) : `/tools/${s.slug}`,
        name: hindi?.name ?? tool.name,
        description: HINDI_TOOL_DESCRIPTIONS[s.slug] ?? tool.description,
        reason: s.reasonHi,
      });
    } else {
      links.push({
        slug: s.slug,
        href: `/tools/${s.slug}`,
        name: tool.name,
        description: tool.description,
        reason: s.reason,
      });
    }
  }
  return links;
}
