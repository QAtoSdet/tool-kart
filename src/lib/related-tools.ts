/**
 * Curated related-tools sets (Batch 9, platform).
 *
 * Before this, every tool page linked to all other tools ("MoreTools"
 * boilerplate): weak relevance for readers and diluted internal-link equity.
 * Each tool now links to six hand-picked neighbours — same job cluster first,
 * then the natural next step (e.g. compress-to-KB -> signature cleaner ->
 * image-to-PDF for a form upload), with priority pages (compress-to-KB, EMI,
 * GST, SIP, age, percentage) receiving links from many clusters.
 *
 * Invariants are pinned by related-tools.test.ts: every available tool has a
 * set of exactly RELATED_COUNT, no self-links, no duplicates, every slug
 * exists, and every tool receives at least three inbound related links.
 */
import { getAvailableTools, getToolBySlug, type Tool } from "./tools";
import { findHindiPage, hindiPath } from "./hindi";

export const RELATED_COUNT = 6;

export const RELATED_TOOLS: Record<string, string[]> = {
  // Image / form-photo cluster
  "image-compressor": ["compress-image-to-kb", "passport-size-photo", "image-format-converter", "signature-cleaner", "image-to-pdf", "age-calculator"],
  "compress-image-to-kb": ["white-background-photo", "passport-size-photo", "signature-cleaner", "image-compressor", "image-format-converter", "image-to-pdf"],
  "image-format-converter": ["compress-image-to-kb", "image-compressor", "passport-size-photo", "image-to-pdf", "signature-cleaner", "password-generator"],
  "signature-cleaner": ["white-background-photo", "compress-image-to-kb", "passport-size-photo", "image-compressor", "image-format-converter", "image-to-pdf"],
  "passport-size-photo": ["white-background-photo", "compress-image-to-kb", "signature-cleaner", "image-compressor", "image-format-converter", "image-to-pdf"],
  "white-background-photo": ["passport-size-photo", "compress-image-to-kb", "signature-cleaner", "image-compressor", "image-format-converter", "age-calculator"],
  // Documents cluster
  "pdf-tools": ["document-scanner", "merge-pdf", "split-pdf", "compress-pdf", "crop-pdf", "protect-pdf"],
  "merge-pdf": ["split-pdf", "compress-pdf", "image-to-pdf", "pdf-tools", "rotate-pdf", "add-page-numbers"],
  "split-pdf": ["merge-pdf", "compress-pdf", "pdf-tools", "crop-pdf", "pdf-to-jpg", "rotate-pdf"],
  "image-to-pdf": ["document-scanner", "pdf-to-jpg", "compress-pdf", "merge-pdf", "pdf-tools", "split-pdf"],
  "document-scanner": ["image-to-pdf", "compress-pdf", "pdf-to-jpg", "compress-image-to-kb", "pdf-tools", "merge-pdf"],
  "pdf-to-jpg": ["compress-image-to-kb", "image-to-pdf", "split-pdf", "compress-pdf", "pdf-tools", "image-format-converter"],
  "compress-pdf": ["document-scanner", "merge-pdf", "split-pdf", "image-to-pdf", "pdf-tools", "add-page-numbers"],
  "rotate-pdf": ["crop-pdf", "merge-pdf", "split-pdf", "pdf-tools", "compress-pdf", "watermark-pdf"],
  "add-page-numbers": ["watermark-pdf", "rotate-pdf", "merge-pdf", "pdf-tools", "split-pdf", "compress-pdf"],
  "watermark-pdf": ["protect-pdf", "add-page-numbers", "rotate-pdf", "merge-pdf", "pdf-tools", "compress-pdf"],
  // Generators / text
  "qr-code-generator": ["gst-invoice-generator", "password-generator", "word-counter", "url-encode-decode", "base64-encode-decode", "json-formatter"],
  "password-generator": ["qr-code-generator", "word-counter", "base64-encode-decode", "json-formatter", "url-encode-decode", "percentage-calculator"],
  "word-counter": ["json-formatter", "url-encode-decode", "password-generator", "attendance-calculator", "cgpa-to-percentage", "unit-converter"],
  // Calculators / students
  "age-calculator": ["bmi-calculator", "bmr-calculator", "percentage-calculator", "cgpa-to-percentage", "attendance-calculator", "unit-converter"],
  "percentage-calculator": ["bmi-calculator", "cgpa-to-percentage", "age-calculator", "gst-calculator", "unit-converter", "attendance-calculator"],
  "cgpa-to-percentage": ["bmr-calculator", "percentage-calculator", "age-calculator", "unit-converter", "word-counter", "attendance-calculator"],
  "unit-converter": ["percentage-calculator", "age-calculator", "attendance-calculator", "cgpa-to-percentage", "bmi-calculator", "gst-calculator"],
  // Finance cluster
  "emi-calculator": ["loan-eligibility-calculator", "interest-calculator", "sip-calculator", "salary-calculator", "income-tax-calculator", "number-to-words"],
  "gst-calculator": ["gst-invoice-generator", "percentage-calculator", "income-tax-calculator", "emi-calculator", "unit-converter", "sip-calculator"],
  "gst-invoice-generator": ["gst-calculator", "qr-code-generator", "income-tax-calculator", "percentage-calculator", "salary-calculator", "number-to-words"],
  "sip-calculator": ["ppf-calculator", "nps-calculator", "income-tax-calculator", "salary-calculator", "emi-calculator", "percentage-calculator"],
  "income-tax-calculator": ["salary-calculator", "gst-invoice-generator", "hra-calculator", "rent-receipt-generator", "sukanya-samriddhi-calculator", "sip-calculator"],
  "salary-calculator": ["epf-calculator", "hra-calculator", "rent-receipt-generator", "gratuity-calculator", "income-tax-calculator", "loan-eligibility-calculator"],
  "hra-calculator": ["rent-receipt-generator", "salary-calculator", "epf-calculator", "gratuity-calculator", "income-tax-calculator", "sip-calculator"],
  "rent-receipt-generator": ["hra-calculator", "salary-calculator", "income-tax-calculator", "gst-invoice-generator", "epf-calculator", "number-to-words"],
  "interest-calculator": ["ppf-calculator", "sukanya-samriddhi-calculator", "sip-calculator", "salary-calculator", "loan-eligibility-calculator", "emi-calculator"],
  "ppf-calculator": ["epf-calculator", "sukanya-samriddhi-calculator", "nps-calculator", "sip-calculator", "income-tax-calculator", "interest-calculator"],
  "sukanya-samriddhi-calculator": ["ppf-calculator", "nps-calculator", "income-tax-calculator", "interest-calculator", "percentage-calculator", "age-calculator"],
  "nps-calculator": ["epf-calculator", "ppf-calculator", "sip-calculator", "income-tax-calculator", "salary-calculator", "gratuity-calculator"],
  "gratuity-calculator": ["salary-calculator", "epf-calculator", "income-tax-calculator", "nps-calculator", "hra-calculator", "ppf-calculator"],
  // Batch E
  "epf-calculator": ["salary-calculator", "ppf-calculator", "nps-calculator", "gratuity-calculator", "income-tax-calculator", "sip-calculator"],
  "crop-pdf": ["rotate-pdf", "split-pdf", "compress-pdf", "pdf-tools", "protect-pdf", "add-page-numbers"],
  "protect-pdf": ["crop-pdf", "watermark-pdf", "merge-pdf", "pdf-tools", "split-pdf", "password-generator"],
  // Loan eligibility + ID-photo guides (21 Dec 2026)
  "loan-eligibility-calculator": ["emi-calculator", "salary-calculator", "interest-calculator", "income-tax-calculator", "sip-calculator", "percentage-calculator"],
  // Developer tools (21 Dec 2026)
  "json-formatter": ["base64-encode-decode", "url-encode-decode", "word-counter", "password-generator", "qr-code-generator", "unit-converter"],
  "base64-encode-decode": ["json-formatter", "url-encode-decode", "password-generator", "qr-code-generator", "word-counter", "image-format-converter"],
  "url-encode-decode": ["json-formatter", "base64-encode-decode", "qr-code-generator", "word-counter", "unit-converter", "password-generator"],
  // Health tools (21 Dec 2026)
  "bmi-calculator": ["bmr-calculator", "age-calculator", "unit-converter", "percentage-calculator", "cgpa-to-percentage", "word-counter"],
  "bmr-calculator": ["bmi-calculator", "age-calculator", "unit-converter", "percentage-calculator", "cgpa-to-percentage", "emi-calculator"],
  "attendance-calculator": ["percentage-calculator", "cgpa-to-percentage", "age-calculator", "word-counter", "unit-converter", "compress-image-to-kb"],
  // Number to words (25 Dec 2026): cheque/invoice cluster.
  "number-to-words": ["gst-invoice-generator", "rent-receipt-generator", "emi-calculator", "gst-calculator", "percentage-calculator", "unit-converter"],
};

/**
 * Short Hindi descriptions for related-tool cards on Hindi pages.
 * Drafted Hindi, not native-reviewed — flagged for Vikas's review (Batch 9).
 * Names come from HINDI_PAGES in hindi.ts (single source of truth).
 */
export const HINDI_TOOL_DESCRIPTIONS: Record<string, string> = {
  "image-compressor": "JPG, PNG, WebP इमेज ब्राउज़र में छोटी करें — अपलोड नहीं।",
  "compress-image-to-kb": "फ़ोटो को 20, 50, 100 KB या किसी भी साइज़ से नीचे लाएँ।",
  "image-format-converter": "JPG, PNG, WebP फ़ॉर्मेट ब्राउज़र में बदलें।",
  "signature-cleaner": "हस्ताक्षर की पृष्ठभूमि सफ़ेद करें और साइज़ बदलें।",
  "passport-size-photo": "35 × 45 mm पासपोर्ट साइज़ फ़ोटो और प्रिंट शीट बनाएँ।",
  "white-background-photo": "फ़ोटो की पृष्ठभूमि सफ़ेद करें — परीक्षा फ़ॉर्म के लिए, बिना अपलोड।",
  "pdf-tools": "PDF जोड़ें, अलग करें, KB तक छोटा करें — बिना अपलोड।",
  "merge-pdf": "कई PDF को एक फ़ाइल में जोड़ें, पेज क्रम बदलें।",
  "split-pdf": "PDF से पेज निकालें या हिस्सों में बाँटें।",
  "image-to-pdf": "फ़ोटो और स्कैन को एक PDF में बदलें।",
  "document-scanner": "कैमरे से दस्तावेज़ स्कैन करके साफ़ PDF बनाएँ — बिना अपलोड।",
  "pdf-to-jpg": "PDF के पेज JPG/PNG इमेज में बदलें — बिना अपलोड।",
  "compress-pdf": "PDF को 100, 200 या 500 KB सीमा से नीचे लाएँ।",
  "rotate-pdf": "PDF के पेज 90, 180 या 270 डिग्री घुमाएँ — बिना अपलोड।",
  "add-page-numbers": "PDF में पेज नंबर लगाएँ — जगह, फ़ॉर्मेट और कवर पेज विकल्प।",
  "watermark-pdf": "PDF पर DRAFT/COPY टेक्स्ट या लोगो वॉटरमार्क लगाएँ।",
  "qr-code-generator": "UPI, Wi-Fi, संपर्क और लिंक के QR कोड बनाएँ।",
  "age-calculator": "जन्मतिथि से सही उम्र और कट-ऑफ़ तारीख़ पर उम्र जानें।",
  "emi-calculator": "लोन EMI, प्रीपेमेंट और ब्याज निकालें।",
  "unit-converter": "बीघा, कट्ठा, गुंठा, एकड़ समेत यूनिट बदलें।",
  "gst-calculator": "GST जोड़ें या हटाएँ, CGST/SGST या IGST के साथ।",
  "gst-invoice-generator": "GST टैक्स इनवॉइस बनाएँ — CGST/SGST या IGST, प्रिंट/PDF।",
  "sip-calculator": "SIP, स्टेप-अप और लक्ष्य निकालें।",
  "income-tax-calculator": "नए और पुराने टैक्स रिजीम की तुलना करें।",
  "salary-calculator": "CTC से हर महीने की इन-हैंड सैलरी जानें।",
  "hra-calculator": "HRA का टैक्स-मुक्त हिस्सा तीन सीमाओं से जानें।",
  "rent-receipt-generator": "HRA के लिए 1–12 महीने की किराया रसीदें बनाएँ — प्रिंट/PDF।",
  "interest-calculator": "FD, RD और साधारण/चक्रवृद्धि ब्याज जानें।",
  "percentage-calculator": "मार्क्स, डिस्काउंट और प्रतिशत बदलाव निकालें।",
  "cgpa-to-percentage": "CBSE, VTU, GTU, Anna फ़ॉर्मूले से प्रतिशत निकालें।",
  "word-counter": "शब्द, अक्षर और पढ़ने का समय गिनें — हिंदी सही गिनती।",
  "ppf-calculator": "PPF मैच्योरिटी, ब्याज और 15 साल का हिसाब जानें।",
  "nps-calculator": "NPS कॉर्पस, लंप सम, एन्युटी और पेंशन जानें।",
  "gratuity-calculator": "ग्रेच्युटी, 5 साल का नियम और टैक्स-मुक्त हिस्सा जानें।",
  "sukanya-samriddhi-calculator": "सुकन्या समृद्धि में 21 साल पर कितना मिलेगा, जानें।",
  "password-generator": "मज़बूत पासवर्ड और पासफ़्रेज़ ब्राउज़र में बनाएँ।",
  "epf-calculator": "EPF बैलेंस, EPS हिस्सा और VPF का हिसाब जानें।",
  "crop-pdf": "PDF के पेजों के किनारे काटें — बिना अपलोड।",
  "protect-pdf": "PDF पर पासवर्ड लगाएँ या पता पासवर्ड हटाएँ।",
  "loan-eligibility-calculator": "सैलरी पर कितना लोन मिलेगा — FOIR से पात्रता जानें।",
  "json-formatter": "JSON format, validate और minify करें — गलती की पंक्ति समेत, बिना upload।",
  "base64-encode-decode": "Text और फ़ाइल Base64 में बदलें और वापस — हिंदी/emoji सही, बिना upload।",
  "url-encode-decode": "URL encode/decode करें और query parameters बदलें — बिना upload।",
  "bmi-calculator": "BMI WHO और भारतीय (23/25) कट-ऑफ़ दोनों में देखें — बिना upload।",
  "bmr-calculator": "BMR, TDEE और रोज़ की calorie ज़रूरत जानें — बिना upload।",
  "number-to-words": "संख्या और रकम शब्दों में बदलें — लाख, करोड़, चेक वाली लिखावट।",
  "attendance-calculator": "75% के लिए कितनी क्लास और कितनी छोड़ सकते हैं, जानें।",
};

export interface RelatedToolLink {
  slug: string;
  href: string;
  name: string;
  description: string;
}

/** Curated related tools for a slug, resolved for English or Hindi pages. */
export function getRelatedTools(currentSlug: string, lang: "en" | "hi" = "en"): RelatedToolLink[] {
  const slugs = RELATED_TOOLS[currentSlug] ?? [];
  const links: RelatedToolLink[] = [];
  for (const slug of slugs) {
    const tool: Tool | undefined = getToolBySlug(slug);
    if (!tool || !tool.available || slug === currentSlug) continue;
    if (lang === "hi") {
      const hindi = findHindiPage(`/tools/${slug}`);
      links.push({
        slug,
        href: hindi ? hindiPath(hindi.enPath) : `/tools/${slug}`,
        name: hindi?.name ?? tool.name,
        description: HINDI_TOOL_DESCRIPTIONS[slug] ?? tool.description,
      });
    } else {
      links.push({ slug, href: `/tools/${slug}`, name: tool.name, description: tool.description });
    }
  }
  return links;
}

/** Inbound related-link count per tool (used by tests to guard equity spread). */
export function relatedInboundCounts(): Map<string, number> {
  const counts = new Map<string, number>(getAvailableTools().map((t) => [t.slug, 0]));
  for (const targets of Object.values(RELATED_TOOLS)) {
    for (const slug of targets) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  return counts;
}
