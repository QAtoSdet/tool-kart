import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Hindi A2 exam/document wording fixes (accepted 2026-12-22, 29 items):
 * pins corrected phrasings; specs unchanged. Hindi drafted, not
 * native-reviewed.
 */
const src = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("Hindi A2 exam/document pins", () => {
  it("passport: whitening, light background, orientation brackets, crop size", () => {
    const hi = src("src/app/hi/tools/passport-size-photo/page.tsx");
    expect(hi).toContain("एकसार सफ़ेद");
    expect(hi).not.toContain("समतल कर");
    expect(hi).toContain("पृष्ठभूमि हल्की रखें");
    expect(hi).toContain("खड़ी (Portrait)");
    expect(hi).toContain("आड़ी (Landscape)");
    expect(hi).not.toContain("क्रॉप आकार");
  });

  it("Pass/Fail is पास/फ़ेल, not सही/गलत", () => {
    expect(src("src/lib/image-to-kb-labels-hi.ts")).toContain('pass: "पास"');
    expect(src("src/lib/image-to-kb-labels-hi.ts")).toContain('fail: "फ़ेल"');
    expect(src("src/components/tools/PassportPhotoTool.tsx")).toContain('pass: "पास"');
    expect(src("src/components/tools/PassportPhotoTool.tsx")).not.toContain("गलत (Fail)");
  });

  it("white-background: no overclaim, व्यक्ति not विषय, brush/controls renamed", () => {
    const labels = src("src/lib/white-background-labels.ts");
    expect(labels).toContain("और पृष्ठभूमि मिटाएँ");
    expect(labels).toContain("व्यक्ति लौटाएँ");
    expect(labels).toContain("हटाने की तीव्रता");
    expect(labels).toContain("किनारे की कोमलता");
    expect(labels).toContain("हो सकता है आप किनारों को छू रहे हों");
    const hi = src("src/app/hi/tools/white-background-photo/page.tsx");
    expect(hi).toContain("सादी पृष्ठभूमि वाली ज़्यादातर फ़ोटो पर");
    expect(hi).not.toContain("किसी भी सादी-पृष्ठभूमि वाली फ़ोटो");
  });

  it("scanner: मार्जिन, बेहतर बनाएँ (Enhance), distinct Replace, गहरा पेज, Hinglish", () => {
    const labels = src("src/lib/document-scanner-labels.ts");
    expect(labels).toContain("मार्जिन");
    expect(labels).toContain("बेहतर बनाएँ (Enhance)");
    expect(labels).toContain("बदलकर रखें");
    expect(labels).toContain("गहरा लग रहा है");
    expect(labels).not.toContain("अंधेरा");
    expect(src("src/lib/hinglish.ts")).toContain("gehre rang ki mez");
    expect(src("src/lib/pdf-labels.ts")).toContain("मार्जिन (Margin)");
  });

  it("voter guide: photo phrasing, वोटर ID headings, compress/resize glossed, no preset honesty", () => {
    const guides = src("src/lib/hindi-guides.ts");
    expect(guides).toContain("फ़ोटो सफ़ेद पृष्ठभूमि पर लें");
    expect(guides).toContain("फ़ोटो में आप जैसे दिखते हैं, वैसे ही दिखने चाहिए");
    expect(guides).toContain('title: "वोटर ID फ़ोटो साइज़');
    expect(guides).toContain("मतदाता पहचान पत्र (वोटर ID) का कोई प्रीसेट नहीं है");
    expect(guides).toContain("छोटा करें (Compress)");
    expect(guides).toContain("साइज़ बदलें (Resize)");
    expect(guides).toContain("मनगढ़ंत विनिर्देश ही होगा");
  });

  it("driving-licence guide: सिर ढका, true colour sentence, पट्टी, गुणवत्ता, padding, चरण; specs intact", () => {
    const guides = src("src/lib/hindi-guides.ts");
    expect(guides).toContain("सिर ढका हो तो");
    expect(guides).not.toContain("सिर-ढकना");
    expect(guides).toContain("स्कैन असली रंगों (true colour) में करें");
    expect(guides).toContain("हस्ताक्षर वाली पट्टी");
    expect(guides).toContain("गुणवत्ता की जाँच करता है");
    expect(guides).not.toContain("गुणवत्ता खोजता");
    expect(guides).toContain("बताई गई खाली जगह (padding)");
    expect(guides).toContain("आवेदन के चरण");
    expect(guides).toContain("420 × 525");
    expect(guides).toContain("256 × 64");
    expect(guides).toContain("10–20 KB");
  });

  it("compress Sarathi paragraph: neutral, पुष्ट, दिशानिर्देश", () => {
    const hi = src("src/app/hi/tools/compress-image-to-kb/page.tsx");
    expect(hi).toContain("आवेदन के लिए है?");
    expect(hi).toContain("आधिकारिक रूप से पुष्ट नहीं है");
    expect(hi).not.toContain("सत्यापित रूप से नहीं मिली");
    expect(src("src/lib/image-presets.ts")).not.toContain("उसी गाइडलाइन के अनुसार");
  });
});
