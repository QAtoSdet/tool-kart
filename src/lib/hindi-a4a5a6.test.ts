import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Hindi A4 (PDF/dev) + A5 (guides) + A6 (UI/retention) wording fixes
 * and FAQ parity (overnight batch 2, 23 Dec 2026, standing approval).
 * Wording only: no figure, spec, limit or formula changed. Hindi
 * drafted, not native-reviewed.
 */
const src = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const faqCount = (path: string) => (src(path).match(/question:\s*"/g) ?? []).length;

describe("Hindi A4 PDF/dev pins", () => {
  it("protect/preview/margin/clear wording", () => {
    const edit = src("src/components/tools/PdfEditTools.tsx");
    expect(edit).toContain("पता पासवर्ड हटाएँ");
    expect(edit).not.toContain("मुझे पता पासवर्ड");
    expect(edit).toContain("झलक (पहला पेज — सिर्फ़ अंदाज़ा)");
    expect(edit).toContain("झलक में पहला पेज दिखता है — सिर्फ़ अंदाज़े के लिए।");
    expect(edit).toContain('margin: "मार्जिन (किनारे से दूरी)"');
    expect(edit).toContain("ज़्यादा मार्जिन से नंबर किनारे से दूर जाते हैं");
    expect(edit).toContain('mode: "क्या करना है?"');
    expect(edit).toContain('clear: "चुनाव हटाएँ"');
    expect(edit).toContain("ढक या हटा सकता है");
    expect(edit).not.toContain("ढक या हटा सके");
    expect(edit).not.toContain("कृपया दूसरी फ़ाइल");
  });

  it("pdf labels: charset, clear, singular count, Hindi tool name", () => {
    const labels = src("src/lib/pdf-labels.ts");
    expect(labels).toContain("सिर्फ़ English/Latin अक्षरों के लिए है");
    expect(labels).not.toContain("अक्षर चलाता है");
    expect(labels).toContain('clearSelection: "चुनाव हटाएँ"');
    expect(labels).toContain('"1 पेज चुना गया"');
    expect(labels).toContain("PDF पर पासवर्ड लगाएँ टूल");
    expect(labels).not.toContain("Protect PDF टूल");
  });

  it("dev tools: title, button, honesty grammar, danda, register", () => {
    expect(src("src/app/hi/tools/json-formatter/page.tsx")).toContain(
      "JSON Formatter — JSON format करें और जाँचें",
    );
    expect(src("src/lib/dev-labels-hi.ts")).toContain('format: "Format करें"');
    expect(src("src/lib/dev-labels-hi.ts")).not.toContain("सुंदर बनाएँ");
    const b64 = src("src/app/hi/tools/base64-encode-decode/page.tsx");
    expect(b64).toContain("क्या इससे password छिपेगा?");
    expect(b64).toContain("वापस बदला जा सकता है");
    // honesty warning unchanged in strength
    expect(b64).toContain("आधार नंबर को Base64 करके सुरक्षित बिल्कुल न समझें");
    const url = src("src/app/hi/tools/url-encode-decode/page.tsx");
    expect(url).toContain("utm वाले tracking parameter हटाएँ");
    expect(url).toContain("वरना link टूट जाता है");
    expect(url).not.toContain("कचरा");
  });

  it("Hinglish names the actual Hindi buttons", () => {
    const h = src("src/lib/hinglish.ts");
    expect(h).toContain("'बदलें' dabayein");
    expect(h).toContain("'सभी पेज 90° घुमाएँ' dabayein");
    expect(h).toContain("'पेज नंबर लगाएँ' dabayein");
    expect(h).toContain("'पहला पेज छोड़ें' wala option chunein");
    expect(h).toContain("'वॉटरमार्क लगाएँ' dabakar");
    expect(h).toContain("'पूरे पेज पर दोहराया हुआ (Tile)' chunein");
    expect(h).not.toContain("'Rotate all pages'");
    expect(h).not.toContain("'Add page numbers'");
    expect(h).not.toContain("'Skip the first page'");
    expect(h).not.toContain("'Add watermark'");
  });
});

describe("Hindi A5 guide pins", () => {
  it("brackets, raw slug gone, money phrasing, figures intact", () => {
    const g = src("src/lib/hindi-guides.ts");
    expect(g).toContain("payroll (वेतन विभाग)");
    expect(g).toContain("payslip (सैलरी स्लिप)");
    expect(g).toContain("All Citizen (सभी नागरिक)");
    expect(g).toContain("landscape — आड़ी शीट");
    expect(g).toContain("portrait (खड़ी शीट)");
    expect(g).toContain("5 तारीख़ का दिन ख़त्म होने के बाद से महीने के अंत तक");
    expect(g).not.toContain("5 तारीख़ के समापन");
    expect(g).not.toContain("compress-image-to-KB टूल");
    expect(g).not.toContain("प्रतिद्वंद्वी");
    expect(g).not.toContain("चेकलिस्ट");
    // unchanged figures/specs
    expect(g).toContain("PPF 7.1%");
    expect(g).toContain("35 × 45 mm");
    expect(g).toContain("80% तक एकमुश्त");
  });
});

describe("Hindi A6 UI/retention + footer pins", () => {
  it("retention clarifier, clear label, iOS offline scope", () => {
    const r = src("src/components/retention/RetentionSection.tsx");
    expect(r).toContain("सिर्फ़ टूल के नाम इसी डिवाइस पर सेव होते हैं");
    expect(r).toContain('clear: "हाल की सूची हटाएँ"');
    const i = src("src/components/retention/InstallPrompt.tsx");
    expect(i).toContain("पहले खोले गए टूल ऑफ़लाइन भी खुलेंगे।");
    expect(i).not.toContain("चुनें। टूल ऑफ़लाइन भी खुलेंगे।");
  });

  it("footer localises headings, tool names and links on Hindi pages", () => {
    const f = src("src/components/layout/FooterNav.tsx");
    expect(f).toContain("सभी टूल इस्तेमाल करने के लिए मुफ़्त हैं।");
    expect(f).toContain("`/hi/tools/${tool.slug}`");
    expect(f).toContain("(अंग्रेज़ी में)");
    expect(src("src/components/layout/Footer.tsx")).toContain("FooterToolsNav");
  });
});

describe("Hindi FAQ parity (audit-flagged thin pages)", () => {
  const pairs: Array<[string, number, number]> = [
    // slug, EN count, Hindi count after parity batch
    ["merge-pdf", 6, 6],
    ["split-pdf", 6, 6],
    ["cgpa-to-percentage", 9, 9],
    ["sip-calculator", 13, 10],
    ["nps-calculator", 8, 8],
    ["ppf-calculator", 9, 9],
    ["salary-calculator", 8, 8],
    ["hra-calculator", 8, 8],
  ];
  it.each(pairs)("%s EN/Hindi FAQ counts", (slug, en, hi) => {
    expect(faqCount(`src/app/tools/${slug}/page.tsx`)).toBe(en);
    expect(faqCount(`src/app/hi/tools/${slug}/page.tsx`)).toBe(hi);
  });

  it("mirrored answers keep the English figures", () => {
    expect(src("src/app/hi/tools/cgpa-to-percentage/page.tsx")).toContain("(CGPA − 0.75) × 10");
    expect(src("src/app/hi/tools/ppf-calculator/page.tsx")).toContain("₹39,44,599");
    expect(src("src/app/hi/tools/hra-calculator/page.tsx")).toContain("₹3,00,000");
    expect(src("src/app/hi/tools/salary-calculator/page.tsx")).toContain("4.81%");
    expect(src("src/app/hi/tools/nps-calculator/page.tsx")).toContain("₹28,492");
  });
});
