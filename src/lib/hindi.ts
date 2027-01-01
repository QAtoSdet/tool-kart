/**
 * Hindi versions of existing pages. Each Hindi page lives at `/hi<englishPath>` and is linked to
 * its English page with hreflang (in both pages' <head> and in the sitemap), so Google can show
 * the right language to each searcher instead of treating them as duplicates.
 *
 * Adding a Hindi page: add an entry here and create the route under src/app/hi/. Metadata,
 * sitemap and routes pick it up automatically.
 */

export interface HindiPage {
  /** Path of the English original, e.g. "/tools/percentage-calculator". */
  enPath: string;
  /** Short Hindi name, used as link text on the homepage and the English page. */
  name: string;
  /** ISO date the Hindi page was last changed (sitemap <lastmod>). */
  lastModified: string;
}

export const HINDI_PAGES: HindiPage[] = [
  // Hindi homepage (Overnight Batch 1, 23 Dec 2026): drafted Hindi, not
  // native-reviewed. enPath "/" maps to "/hi" (see hindiPath below).
  { enPath: "/", name: "हिंदी होमपेज — सभी टूल हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/tools/percentage-calculator", name: "प्रतिशत कैलकुलेटर", lastModified: "2026-12-31" },
  { enPath: "/tools/age-calculator", name: "उम्र कैलकुलेटर", lastModified: "2026-12-31" },
  { enPath: "/tools/compress-image-to-kb", name: "फ़ोटो का साइज़ KB में कम करें", lastModified: "2026-12-23" },
  { enPath: "/tools/signature-cleaner", name: "हस्ताक्षर साफ़ करें और साइज़ बदलें", lastModified: "2026-12-31" },
  // Overnight Batch 1 (20 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/passport-size-photo", name: "पासपोर्ट साइज़ फ़ोटो बनाएँ और प्रिंट शीट", lastModified: "2026-12-23" },
  // Overnight Batch 2 (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/ppf-calculator", name: "PPF कैलकुलेटर", lastModified: "2027-01-01" },
  { enPath: "/tools/sukanya-samriddhi-calculator", name: "सुकन्या समृद्धि (SSY) कैलकुलेटर", lastModified: "2027-01-01" },
  { enPath: "/tools/emi-calculator", name: "EMI कैलकुलेटर", lastModified: "2026-12-23" },
  { enPath: "/tools/gst-calculator", name: "GST कैलकुलेटर", lastModified: "2026-12-23" },
  // 21 Dec 2026: drafted Hindi, not native-reviewed.
  { enPath: "/tools/gst-invoice-generator", name: "GST इनवॉइस जनरेटर", lastModified: "2026-12-23" },
  { enPath: "/guides/gst-rates-list-by-item", name: "GST दर सूची हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/exams/ssc-chsl-photo-signature-size", name: "SSC हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/tools/merge-pdf", name: "PDF जोड़ें (Merge PDF)", lastModified: "2026-12-31" },
  { enPath: "/tools/split-pdf", name: "PDF अलग करें (Split PDF)", lastModified: "2026-12-31" },
  { enPath: "/tools/image-to-pdf", name: "Image से PDF बनाएँ", lastModified: "2026-12-31" },
  // Overnight Batch 3 (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/pdf-to-jpg", name: "PDF से JPG बनाएँ", lastModified: "2026-12-31" },
  // Document scanner (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/document-scanner", name: "डॉक्यूमेंट स्कैनर — फ़ोन से PDF स्कैन", lastModified: "2026-12-31" },
  // White-background photo (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/white-background-photo", name: "सफ़ेद पृष्ठभूमि फ़ोटो बनाएँ", lastModified: "2026-12-31" },
  // PDF batch 2 (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/rotate-pdf", name: "PDF पेज घुमाएँ (Rotate PDF)", lastModified: "2026-12-23" },
  { enPath: "/tools/add-page-numbers", name: "PDF में पेज नंबर लगाएँ", lastModified: "2026-12-23" },
  { enPath: "/tools/watermark-pdf", name: "PDF पर वॉटरमार्क लगाएँ", lastModified: "2026-12-23" },
  { enPath: "/tools/compress-pdf", name: "PDF को KB तक छोटा करें", lastModified: "2026-12-31" },
  { enPath: "/guides/aadhaar-photo-update", name: "आधार फ़ोटो अपडेट: ऑनलाइन अपलोड क्यों नहीं होता", lastModified: "2027-01-01" },
  { enPath: "/tools/sip-calculator", name: "SIP कैलकुलेटर", lastModified: "2026-12-23" },
  { enPath: "/tools/income-tax-calculator", name: "आयकर कैलकुलेटर", lastModified: "2026-12-31" },
  // Overnight Batch 4 (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/salary-calculator", name: "सैलरी कैलकुलेटर — CTC से इन-हैंड", lastModified: "2026-12-23" },
  { enPath: "/tools/hra-calculator", name: "HRA कैलकुलेटर", lastModified: "2026-12-23" },
  // NPS + gratuity (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/nps-calculator", name: "NPS कैलकुलेटर", lastModified: "2026-12-23" },
  { enPath: "/tools/gratuity-calculator", name: "ग्रेच्युटी कैलकुलेटर", lastModified: "2026-12-23" },
  { enPath: "/tools/interest-calculator", name: "FD, RD और ब्याज कैलकुलेटर", lastModified: "2026-12-23" },
  { enPath: "/tools/cgpa-to-percentage", name: "CGPA से प्रतिशत कैलकुलेटर", lastModified: "2026-12-23" },
  { enPath: "/tools/unit-converter", name: "यूनिट कन्वर्टर — बीघा, कट्ठा, गुंठा", lastModified: "2026-12-23" },
  { enPath: "/tools/qr-code-generator", name: "QR कोड बनाएँ — UPI, Wi-Fi", lastModified: "2026-12-23" },
  { enPath: "/tools/password-generator", name: "पासवर्ड बनाएँ (Password Generator)", lastModified: "2026-12-23" },
  { enPath: "/tools/word-counter", name: "शब्द और अक्षर गिनें (Word Counter)", lastModified: "2026-12-23" },
  // Batch 8 (20 Dec 2026): remaining tools + highest Hindi-demand exams.
  // Drafted Hindi, not native-reviewed — flagged for Vikas's review on return.
  { enPath: "/tools/image-compressor", name: "इमेज छोटी करें और साइज़ बदलें", lastModified: "2026-12-31" },
  { enPath: "/tools/image-format-converter", name: "PNG, JPG, WebP फ़ॉर्मेट बदलें", lastModified: "2026-12-23" },
  { enPath: "/tools/pdf-tools", name: "PDF टूल — जोड़ें, अलग करें, छोटा करें", lastModified: "2026-12-31" },
  { enPath: "/exams/ssc-cgl-photo-signature-size", name: "SSC CGL फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-23" },
  { enPath: "/exams/rrb-ntpc-photo-signature-size", name: "RRB NTPC फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-23" },
  { enPath: "/exams/rrb-group-d-photo-signature-size", name: "RRB Group D फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/exams/ibps-sbi-photo-signature-size", name: "IBPS/SBI बैंक फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/exams/upsc-photo-signature-size", name: "UPSC फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/exams/ctet-photo-signature-size", name: "CTET फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-23" },
  // Final batch (20 Dec 2026): remaining exams (12/12) + all guides (11/11).
  // Drafted Hindi, not native-reviewed — flagged for Vikas's review on return.
  { enPath: "/exams/jee-main-photo-signature-size", name: "JEE Main फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/exams/neet-ug-photo-signature-size", name: "NEET UG फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/exams/keam-photo-signature-size", name: "KEAM फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/exams/nicl-ao-photo-signature-size", name: "NICL AO फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/exams/tnpsc-group-4-photo-signature-size", name: "TNPSC Group 4 फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  { enPath: "/guides/gst-rates-in-india-explained", name: "भारत में GST दरें हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/how-to-calculate-emi", name: "EMI कैसे निकालें हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/old-vs-new-tax-regime", name: "पुरानी बनाम नई कर व्यवस्था हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/how-to-convert-cgpa-to-percentage", name: "CGPA से प्रतिशत फ़ॉर्मूला हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/sip-vs-lump-sum", name: "SIP बनाम एकमुश्त निवेश हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/simple-vs-compound-interest", name: "साधारण बनाम चक्रवृद्धि ब्याज हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/merge-and-split-pdf-for-online-forms", name: "PDF जोड़ें और अलग करें हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/compress-image-to-50kb-100kb", name: "फ़ोटो 50 KB / 100 KB कैसे करें हिंदी में", lastModified: "2027-01-01" },
  { enPath: "/guides/jpg-vs-png-vs-webp", name: "JPG बनाम PNG बनाम WebP हिंदी में", lastModified: "2027-01-01" },
  // Batch C guides (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/guides/ppf-vs-sukanya-samriddhi", name: "PPF बनाम सुकन्या समृद्धि गाइड", lastModified: "2027-01-01" },
  { enPath: "/guides/hra-exemption-and-rent-declaration", name: "HRA छूट और किराया घोषणा गाइड", lastModified: "2027-01-01" },
  { enPath: "/guides/nps-new-exit-rules-80-20", name: "NPS नए निकासी नियम (80:20) गाइड", lastModified: "2027-01-01" },
  { enPath: "/guides/passport-size-photo-printing-guide", name: "पासपोर्ट साइज़ फ़ोटो प्रिंट गाइड", lastModified: "2027-01-01" },
  // Batch E (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/epf-calculator", name: "EPF कैलकुलेटर — PF बैलेंस कितना होगा", lastModified: "2026-12-31" },
  { enPath: "/tools/crop-pdf", name: "PDF क्रॉप करें (Crop PDF)", lastModified: "2026-12-31" },
  { enPath: "/tools/protect-pdf", name: "PDF पर पासवर्ड लगाएँ (Protect PDF)", lastModified: "2026-12-23" },
  // Loan eligibility + voter/DL photo guides (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/loan-eligibility-calculator", name: "लोन पात्रता कैलकुलेटर — सैलरी पर कितना लोन", lastModified: "2026-12-23" },
  { enPath: "/guides/voter-id-photo-size", name: "मतदाता पहचान पत्र फ़ोटो साइज़ (Form 6) गाइड", lastModified: "2027-01-01" },
  { enPath: "/guides/driving-licence-photo-size", name: "ड्राइविंग लाइसेंस फ़ोटो साइज़ (Sarathi) गाइड", lastModified: "2027-01-01" },
  // Developer tools (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/json-formatter", name: "JSON Formatter — JSON सही करें और जाँचें", lastModified: "2026-12-23" },
  { enPath: "/tools/base64-encode-decode", name: "Base64 Encode / Decode हिंदी में", lastModified: "2026-12-23" },
  { enPath: "/tools/url-encode-decode", name: "URL Encode / Decode हिंदी में", lastModified: "2026-12-23" },
  // Health tools (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/bmi-calculator", name: "BMI कैलकुलेटर — भारतीय कट-ऑफ़ के साथ", lastModified: "2026-12-23" },
  { enPath: "/tools/bmr-calculator", name: "BMR और TDEE कैलकुलेटर — रोज़ की calorie", lastModified: "2026-12-23" },
  // Rent receipt generator (22 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/rent-receipt-generator", name: "किराया रसीद बनाएँ — HRA के लिए", lastModified: "2026-12-31" },
  // Number to words (25 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/tools/attendance-calculator", name: "Attendance कैलकुलेटर — 75% कितनी क्लास", lastModified: "2027-01-01" },
  { enPath: "/tools/number-to-words", name: "संख्या को शब्दों में बदलें", lastModified: "2026-12-31" },
  // CUET PG exam page (29 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/exams/cuet-pg-photo-signature-size", name: "CUET PG फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-31" },
  // UP Police Constable exam page (1 Jan 2027): drafted Hindi, not native-reviewed.
  { enPath: "/exams/up-police-constable-photo-signature-size", name: "UP Police हस्ताक्षर साइज़ हिंदी में", lastModified: "2027-01-01" },
  // Hindi legal/info pages (21 Dec 2026): drafted Hindi, not native-reviewed.
  { enPath: "/about", name: "हमारे बारे में", lastModified: "2027-01-01" },
  { enPath: "/privacy", name: "गोपनीयता नीति", lastModified: "2027-01-01" },
  { enPath: "/terms", name: "उपयोग की शर्तें", lastModified: "2027-01-01" },
];

/** Hindi path for an English path; the homepage "/" maps to "/hi", not "/hi/". */
export const hindiPath = (enPath: string) => (enPath === "/" ? "/hi" : `/hi${enPath}`);

export function getHindiRoutes(): string[] {
  return HINDI_PAGES.map((p) => hindiPath(p.enPath));
}

/** The Hindi page for an English path, or for a Hindi path itself. */
export function findHindiPage(path: string): HindiPage | undefined {
  const en = path === "/hi" ? "/" : path.startsWith("/hi/") ? path.slice(3) : path;
  return HINDI_PAGES.find((p) => p.enPath === en);
}

/**
 * hreflang alternates (site-relative) for a page that has both languages, else undefined.
 * English is also the x-default for searchers in any other language.
 */
export function languageAlternates(path: string): Record<string, string> | undefined {
  const page = findHindiPage(path);
  if (!page) return undefined;
  return { en: page.enPath, hi: hindiPath(page.enPath), "x-default": page.enPath };
}
