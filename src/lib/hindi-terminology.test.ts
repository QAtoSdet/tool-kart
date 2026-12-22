import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Hindi terminology consistency (Vikas accepted the backlog §9
 * recommendations on 20 Dec 2026): one term per concept in user-facing
 * Hindi copy. SEO keyword arrays, Hinglish blocks, comments and code
 * identifiers are excluded — search-term variants there are intentional.
 */
/**
 * Corpus is auto-discovered: every source file containing Devanagari,
 * wherever Hindi copy lives (hi routes, label libs such as
 * dev-labels-hi / salary-labels-hi / small-savings-labels-hi /
 * nps-gratuity-labels-hi / gst-invoice-labels-hi / gst-items-hi, and
 * bilingual components such as HealthCalculators). A hand-maintained
 * list went stale as new clusters shipped (evening audit 2026-12-21).
 * Hinglish blocks are excluded: Roman-script search phrasing there is
 * intentional and copyLines only keeps Devanagari lines anyway.
 */
const EXCLUDED = new Set(["src/lib/hinglish.ts"]);

function collect(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...collect(path));
    else if (/\.(ts|tsx)$/.test(entry) && !entry.includes(".test.")) out.push(path);
  }
  return out;
}

/** Lines that are user-facing Hindi copy (roughly): drop comments and keyword arrays. */
function copyLines(file: string): string[] {
  return readFileSync(join(process.cwd(), file), "utf8")
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*"))
        return false;
      if (/keywords?\s*[:=]/.test(line)) return false;
      return /[\u0900-\u097F]/.test(line);
    });
}

const FILES = collect("src").filter(
  (file) =>
    !EXCLUDED.has(file) &&
    /[\u0900-\u097F]/.test(readFileSync(join(process.cwd(), file), "utf8")),
);

/** Banned variants -> accepted term (backlog §9). */
const BANNED: Array<[string, string]> = [
  ["बैकग्राउंड", "पृष्ठभूमि"],
  ["अंकतालिका", "मार्कशीट"],
  ["करूँगा", "neutral imperative"],
  ["करूँगी", "neutral imperative"],
  ["सकता/सकती", "neutral imperative"],
  ["पहले से सेट", "प्रीसेट"],
  ["साइज़ ठीक करें", "साइज़ बदलें"],
  ["गणना करें", "निकालें"],
  ["Compress करें", "छोटा करें"],
  ["compress करें", "छोटा करें"],
  ["तस्वीर", "फ़ोटो"],
  // 21 Dec 2026 decisions (backlog §A6, all recommendations accepted):
  ["अपंगता", "दिव्यांगता"],
  ["पेस्लिप", "सैलरी स्लिप"],
  ["मान्यता", "धारणा/अनुमान (assumption)"],
  ["चेकलिस्ट", "जाँच-सूची"],
  // A2 exam/document decisions (22 Dec 2026):
  ["सही/गलत", "पास/फ़ेल for Pass/Fail"],
  ["विषय लौटाएँ", "व्यक्ति लौटाएँ (subject = person)"],
  ["किनारा (Margin)", "मार्जिन"],
  ["सफ़ेद की ओर समतल", "एकसार सफ़ेद कर"],
  ["सिर-ढकना", "सिर ढका हो तो"],
  ["गुणवत्ता खोजता", "गुणवत्ता की जाँच करता"],
  // A3 health decisions (22 Dec 2026): पढ़ता for reading text stays
  // legitimate (scanner/GSTIN); only the reading-as-result calques ban.
  ["दो पढ़त", "दो पैमाने"],
  ["पहली पढ़त", "पहला पैमाना"],
  ["ऊँचे पढ़ते हैं", "BMI ऊँचा आता है"],
  ["ग़लत पढ़ता है", "ग़लत नतीजा दे सकता है"],
  ["ग़लत पढ़ते हैं", "ग़लत नतीजा दे सकते हैं"],
  ["ऊँचा पढ़ता है", "ऊँचा नतीजा देता है"],
  ["बैठा काम", "ज़्यादातर बैठकर काम"],
  ["बैठे काम", "ज़्यादातर बैठकर काम"],
  ["पेट-मोटापा", "पेट का मोटापा"],
  ["बिना देखरेख", "बिना डॉक्टर/dietitian की निगरानी"],
  // A4 PDF/dev + A5 guides decisions (23 Dec 2026):
  ["मुझे पता पासवर्ड", "पता पासवर्ड हटाएँ"],
  ["अक्षर चलाता है", "अक्षरों के लिए है"],
  ["सुंदर बनाएँ", "Format करें"],
  ["किनारे से दूरी (Margin)", "मार्जिन (किनारे से दूरी)"],
  ["चुनाव साफ़ करें", "चुनाव हटाएँ"],
  ["Protect PDF टूल", "PDF पर पासवर्ड लगाएँ टूल"],
  ["5 तारीख़ के समापन", "5 तारीख़ का दिन ख़त्म होने के बाद"],
  ["compress-image-to-KB टूल", "फ़ोटो का साइज़ KB में कम करें टूल"],
];

/**
 * Register split (21 Dec 2026): tool pages and tool label libs use spoken
 * loanwords (रिजीम, टैक्स-योग्य/टैक्स-मुक्त, वोटर ID); guides and the Hindi
 * legal pages use formal Hindi (कर व्यवस्था with a (रिजीम) bracket at first
 * use, कर-योग्य/कर-मुक्त, मतदाता पहचान पत्र). src/lib/hindi.ts is the page
 * registry — it names both registers, so it is in neither set.
 */
const GUIDE_FILES = FILES.filter(
  (file) =>
    file === "src/lib/hindi-guides.ts" ||
    file.startsWith("src/app/hi/guides/") ||
    file.startsWith("src/app/hi/about/") ||
    file.startsWith("src/app/hi/privacy/") ||
    file.startsWith("src/app/hi/terms/"),
);
const TOOL_FILES = FILES.filter(
  (file) => !GUIDE_FILES.includes(file) && file !== "src/lib/hindi.ts",
);

/**
 * Pattern bans with justified allowlists. An allowlisted line is a
 * legitimate use, not drift:
 * - "रिटायरमेंट बचत व्यवस्था": व्यवस्था as generic "system" (NPS), not the
 *   tax regime.
 * - "(वोटर ID)": first-use bracket in the voter guide, formal term first.
 * - "साइज़ का अंदाज़ा" / "साइज़ का सौदा": का agrees with अंदाज़ा/सौदा, not साइज़.
 * - "Form 6 चाहता है": inanimate subject, grammatical gender of the form.
 * कीमत (price) stays for GST/MRP/unit-price contexts; only the value
 * senses below are banned (मूल्य is the value word). आप सकते हैं / आप चाहते
 * हैं and plural subjects (उम्मीदवार … सकते हैं) are the neutral respectful
 * forms and are allowed; सकता है/सकती है agreeing with an inanimate noun
 * (फ़ाइल, दर, टूल) is ordinary agreement and is allowed.
 */
const PATTERN_BANS: Array<{
  name: string;
  files: string[];
  pattern: RegExp;
  allow?: string[];
}> = [
  { name: "व्यवस्था for tax regime on tools (use रिजीम)", files: TOOL_FILES, pattern: /व्यवस्था/, allow: ["रिटायरमेंट बचत व्यवस्था"] },
  { name: "कर-योग्य/कर-मुक्त on tools (use टैक्स-योग्य/टैक्स-मुक्त)", files: TOOL_FILES, pattern: /(?<!आय)कर[- ]योग्य|(?<!आय)कर[- ]मुक्त/ },
  { name: "टैक्स-योग्य/टैक्स-मुक्त in guides (use कर-योग्य/कर-मुक्त)", files: GUIDE_FILES, pattern: /टैक्स[- ]योग्य|टैक्स[- ]मुक्त/ },
  { name: "वोटर ID in guide body (headings/questions + first-use bracket allowed, A2 22 Dec 2026)", files: GUIDE_FILES, pattern: /वोटर ID/, allow: ["(वोटर ID)", "title:", "metaTitle:", "question:"] },
  { name: "मतदाता पहचान पत्र on tools (use वोटर ID)", files: TOOL_FILES, pattern: /मतदाता पहचान पत्र/ },
  { name: "प्रीपे without मेंट (use प्रीपेमेंट)", files: FILES, pattern: /प्रीपे(?!मेंट)/ },
  { name: "कीमत for value (use मूल्य; कीमत = price stays)", files: FILES, pattern: /संपत्ति की कीमत|रुपयों में कीमत|अब कीमत/ },
  { name: "masculine साइज़ (साइज़ is feminine)", files: FILES, pattern: /साइज़ (कितना|बदलेगा|बड़ा है)|(छपा|छोटा|नया) साइज़/ },
  { name: "साइज़ का agreeing with साइज़ (use साइज़ की)", files: FILES, pattern: /साइज़ का(?=\s)/, allow: ["साइज़ का अंदाज़ा", "साइज़ का सौदा"] },
  {
    name: "gendered generic person (neutral imperative / respectful plural)",
    files: FILES,
    pattern:
      /(अभिभावक|नियोक्ता|ग्राहक|ऋणदाता|dietitian)[^।"]{0,50}(सकता है|चाहता है|माँगेगा|करेगा|डालेगा|चलाता है|खोलता है|देता है|रखता है|करता है)/,
  },
  {
    name: "कोई भी/कौन/उपयोगकर्ता + सकता है (neutral rewrite)",
    files: FILES,
    pattern: /कोई भी[^।"]{0,30}(खोल|बदल|हटा|ढक|कर) सकता है|कौन खोल सकता है|उपयोगकर्ता[^।"]{0,30}सकता है/,
  },
  {
    name: "बैंक singular masculine (respectful plural)",
    files: FILES,
    pattern: /बैंक[^।"]{0,40}(रख सकता है|काट सकता है|कर सकता है|देता है|रखता है|चाहते हैं)/,
  },
  {
    name: "second-person masculine रहे हैं/हों (neutral imperative)",
    files: FILES,
    pattern: /(कर|जाँच|सोच) रहे (हैं|हों)|रहे हो सकते हैं|खुद नियंत्रण चाहते हैं/,
  },
  { name: "चाहता है/चाहती है generic", files: FILES, pattern: /चाहता है|चाहती है/, allow: ["Form 6 चाहता है"] },
];

describe("Hindi terminology consistency", () => {
  it("scans a meaningful corpus", () => {
    expect(FILES.length).toBeGreaterThan(80);
  });

  for (const [banned, accepted] of BANNED) {
    it(`does not use "${banned}" (use ${accepted})`, () => {
      const hits: string[] = [];
      for (const file of FILES) {
        for (const line of copyLines(file)) {
          if (line.includes(banned)) hits.push(`${file}: ${line.trim().slice(0, 90)}`);
        }
      }
      expect(hits).toEqual([]);
    });
  }

  for (const ban of PATTERN_BANS) {
    it(`does not use ${ban.name}`, () => {
      const hits: string[] = [];
      for (const file of ban.files) {
        for (const line of copyLines(file)) {
          if (ban.pattern.test(line) && !(ban.allow ?? []).some((a) => line.includes(a)))
            hits.push(`${file}: ${line.trim().slice(0, 90)}`);
        }
      }
      expect(hits).toEqual([]);
    });
  }

  it("finance guides carry first-use loanword brackets", () => {
    const guides = readFileSync(join(process.cwd(), "src/lib/hindi-guides.ts"), "utf8");
    for (const term of [
      "कर व्यवस्था (रिजीम)",
      "मानक कटौती (स्टैंडर्ड डिडक्शन)",
      "उपकर (सेस)",
      "अधिभार (सरचार्ज)",
      "चक्रवृद्धि ब्याज (कंपाउंड ब्याज)",
      "प्रीपेमेंट (समय से पहले भुगतान)",
    ]) {
      expect(guides, term).toContain(term);
    }
    // कर व्यवस्था (रिजीम) bracket at first use in each guide that mentions
    // the regime: old-vs-new title, PPF-vs-SSY and HRA guides.
    expect(guides.split("कर व्यवस्था (रिजीम)").length - 1).toBeGreaterThanOrEqual(3);
    // Voter guide: formal term first, loanword in brackets at first use.
    expect(guides).toContain("मतदाता पहचान पत्र (वोटर ID)");
  });
});
