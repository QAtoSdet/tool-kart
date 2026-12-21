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
  });
});
