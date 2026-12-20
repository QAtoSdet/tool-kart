import { describe, it, expect } from "vitest";
import { analyzeText } from "./text-stats";

describe("analyzeText", () => {
  it("returns zeros for empty text", () => {
    const s = analyzeText("");
    expect(s).toMatchObject({
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
    });
  });

  it("counts words and characters", () => {
    const s = analyzeText("Hello world");
    expect(s.words).toBe(2);
    expect(s.characters).toBe(11);
    expect(s.charactersNoSpaces).toBe(10);
  });

  it("counts sentences and paragraphs", () => {
    const text = "First sentence. Second one!\n\nA new paragraph here.";
    const s = analyzeText(text);
    expect(s.sentences).toBe(3);
    expect(s.paragraphs).toBe(2);
  });

  it("estimates reading time", () => {
    const words = Array.from({ length: 400 }, () => "word").join(" ");
    expect(analyzeText(words).readingTimeMinutes).toBe(2);
  });
});

import { countGraphemes, keywordDensity, readability, convertCase, findReplace } from "./text-stats";

describe("Devanagari / Hindi counting", () => {
  it("counts graphemes, not code units, for conjuncts and vowel signs", () => {
    // क्ष = क + ् + ष (3 code units, 1 visible character)
    expect("क्ष".length).toBe(3);
    expect(countGraphemes("क्ष")).toBe(1);
    expect(countGraphemes("हिंदी")).toBe(2); // हि + ंदी -> हिं + दी
    const s = analyzeText("मेरा नाम विकास है। मैं भारत में रहता हूँ।");
    expect(s.words).toBe(9);
    expect(s.sentences).toBe(2); // danda ends sentences
    expect(s.graphemes).toBeLessThan(s.characters);
  });
  it("keyword density works on Hindi text", () => {
    const d = keywordDensity("भारत एक बड़ा देश है। भारत की राजधानी दिल्ली है।");
    expect(d[0]).toMatchObject({ phrase: "भारत", count: 2 });
  });
  it("readability returns null for Hindi-only text (English formula)", () => {
    expect(readability("मेरा नाम विकास है। मैं भारत में रहता हूँ। यह एक परीक्षण वाक्य है।")).toBeNull();
  });
});

describe("readability and density (English)", () => {
  const easy = "The cat sat on the mat. The dog ran in the sun. We had fun all day long. It was a good day for us all.";
  it("simple text scores high reading ease, low grade", () => {
    const r = readability(easy)!;
    expect(r.fleschReadingEase).toBeGreaterThan(80);
    expect(r.fleschKincaidGrade).toBeLessThan(5);
  });
  it("density: repeated phrase share of words", () => {
    const d = keywordDensity("word counter tool word counter online word counter");
    const top = d.find((k) => k.phrase === "word counter")!;
    expect(top.count).toBe(3);
    expect(top.densityPercent).toBeCloseTo((3 * 2 * 100) / 8, 4);
  });
  it("stop-word toggle changes results", () => {
    const text = "the cat and the dog and the bird";
    const excluded = keywordDensity(text, { excludeStopWords: true });
    expect(excluded.some((k) => k.phrase === "the")).toBe(false);
    const included = keywordDensity(text, { excludeStopWords: false });
    expect(included.find((k) => k.phrase === "the")?.count).toBe(3);
  });
  it("speaking time slower than reading; unique/avg stats", () => {
    const s = analyzeText(Array.from({ length: 260 }, () => "word").join(" "));
    expect(s.speakingSeconds).toBe(120);
    expect(s.readingSeconds).toBe(78);
    expect(s.uniqueWords).toBe(1);
  });
});

describe("case converter and find/replace", () => {
  it("converts case modes", () => {
    expect(convertCase("hello world", "upper")).toBe("HELLO WORLD");
    expect(convertCase("hello world. bye now", "sentence")).toBe("Hello world. Bye now");
    expect(convertCase("hello world", "title")).toBe("Hello World");
  });
  it("find/replace counts replacements, case-insensitive by default", () => {
    expect(findReplace("Cat cat CAT", "cat", "dog")).toEqual({ text: "dog dog dog", replacements: 3 });
    expect(findReplace("Cat cat", "cat", "dog", { caseSensitive: true }).replacements).toBe(1);
  });
});
