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
  { enPath: "/tools/percentage-calculator", name: "प्रतिशत कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/tools/age-calculator", name: "उम्र कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/tools/compress-image-to-kb", name: "फ़ोटो का साइज़ KB में कम करें", lastModified: "2026-12-20" },
  { enPath: "/tools/signature-cleaner", name: "हस्ताक्षर साफ़ करें और साइज़ बदलें", lastModified: "2026-12-20" },
  { enPath: "/tools/emi-calculator", name: "EMI कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/tools/gst-calculator", name: "GST कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/guides/gst-rates-list-by-item", name: "GST दर सूची हिंदी में", lastModified: "2026-12-20" },
  { enPath: "/exams/ssc-chsl-photo-signature-size", name: "SSC हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-20" },
  { enPath: "/tools/merge-pdf", name: "PDF जोड़ें (Merge PDF)", lastModified: "2026-12-20" },
  { enPath: "/tools/split-pdf", name: "PDF अलग करें (Split PDF)", lastModified: "2026-12-20" },
  { enPath: "/tools/image-to-pdf", name: "Image से PDF बनाएँ", lastModified: "2026-12-20" },
  { enPath: "/tools/compress-pdf", name: "PDF को KB तक Compress करें", lastModified: "2026-12-20" },
  { enPath: "/guides/aadhaar-photo-update", name: "आधार फ़ोटो अपडेट: ऑनलाइन अपलोड क्यों नहीं होता", lastModified: "2026-12-20" },
  { enPath: "/tools/sip-calculator", name: "SIP कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/tools/income-tax-calculator", name: "आयकर कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/tools/interest-calculator", name: "FD, RD और ब्याज कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/tools/cgpa-to-percentage", name: "CGPA से प्रतिशत कैलकुलेटर", lastModified: "2026-12-20" },
  { enPath: "/tools/unit-converter", name: "यूनिट कन्वर्टर — बीघा, कट्ठा, गुंठा", lastModified: "2026-12-20" },
  { enPath: "/tools/qr-code-generator", name: "QR कोड बनाएँ — UPI, Wi-Fi", lastModified: "2026-12-20" },
  { enPath: "/tools/password-generator", name: "पासवर्ड बनाएँ (Password Generator)", lastModified: "2026-12-20" },
  { enPath: "/tools/word-counter", name: "शब्द और अक्षर गिनें (Word Counter)", lastModified: "2026-12-20" },
  // Batch 8 (20 Dec 2026): remaining tools + highest Hindi-demand exams.
  // Drafted Hindi, not native-reviewed — flagged for Vikas's review on return.
  { enPath: "/tools/image-compressor", name: "इमेज छोटी करें और साइज़ बदलें", lastModified: "2026-12-20" },
  { enPath: "/tools/image-format-converter", name: "PNG, JPG, WebP फ़ॉर्मेट बदलें", lastModified: "2026-12-20" },
  { enPath: "/tools/pdf-tools", name: "PDF टूल — जोड़ें, अलग करें, Compress करें", lastModified: "2026-12-20" },
  { enPath: "/exams/ssc-cgl-photo-signature-size", name: "SSC CGL फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-20" },
  { enPath: "/exams/rrb-ntpc-photo-signature-size", name: "RRB NTPC फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-20" },
  { enPath: "/exams/rrb-group-d-photo-signature-size", name: "RRB Group D फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-20" },
  { enPath: "/exams/ibps-sbi-photo-signature-size", name: "IBPS/SBI बैंक फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-20" },
  { enPath: "/exams/upsc-photo-signature-size", name: "UPSC फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-20" },
  { enPath: "/exams/ctet-photo-signature-size", name: "CTET फ़ोटो-हस्ताक्षर साइज़ हिंदी में", lastModified: "2026-12-20" },
];

export const hindiPath = (enPath: string) => `/hi${enPath}`;

export function getHindiRoutes(): string[] {
  return HINDI_PAGES.map((p) => hindiPath(p.enPath));
}

/** The Hindi page for an English path, or for a Hindi path itself. */
export function findHindiPage(path: string): HindiPage | undefined {
  const en = path.startsWith("/hi/") ? path.slice(3) : path;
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
