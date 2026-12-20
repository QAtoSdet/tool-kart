/**
 * Text statistics — pure and unit-tested. Used by the word/character counter.
 *
 * Devanagari/Hindi correctness: character counts are grapheme-aware (a
 * conjunct like क्ष or a vowel sign like ि counts as part of one visible
 * character, via Intl.Segmenter where available), words split on whitespace,
 * and the Hindi danda (।) ends a sentence just like a full stop.
 */

export interface TextStats {
  /** Code units (String.length) — what most platform limits actually count. */
  characters: number;
  charactersNoSpaces: number;
  /** Visible characters (grapheme clusters); क्ष = 1, not 3. */
  graphemes: number;
  words: number;
  uniqueWords: number;
  sentences: number;
  paragraphs: number;
  /** Estimated reading time in minutes (200 wpm), rounded up, min 0. */
  readingTimeMinutes: number;
  readingSeconds: number;
  /** Estimated speaking time in seconds at ~130 wpm (presentations). */
  speakingSeconds: number;
  avgWordsPerSentence: number;
  avgWordLength: number;
}

const graphemeSegmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

export function countGraphemes(text: string): number {
  if (!text) return 0;
  if (graphemeSegmenter) return [...graphemeSegmenter.segment(text)].length;
  return [...text].length;
}

/** Word tokens: sequences of letters/marks/numbers (Devanagari-safe). */
export function tokenizeWords(text: string): string[] {
  return text.match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu) ?? [];
}

export function analyzeText(text: string): TextStats {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const graphemes = countGraphemes(text);
  const trimmed = text.trim();
  const words = trimmed === "" ? 0 : trimmed.split(/\s+/).length;
  const tokens = tokenizeWords(text.toLowerCase());
  const uniqueWords = new Set(tokens).size;
  const sentenceMatches = trimmed === "" ? [] : trimmed.match(/[^.!?।]+[.!?।]+/g);
  const sentences = sentenceMatches ? sentenceMatches.length : trimmed === "" ? 0 : 1;
  const paragraphs =
    trimmed === "" ? 0 : trimmed.split(/\n\s*\n/).filter((p) => p.trim() !== "").length;
  const readingTimeMinutes = words === 0 ? 0 : Math.ceil(words / 200);
  const readingSeconds = Math.round((words / 200) * 60);
  const speakingSeconds = Math.round((words / 130) * 60);
  const avgWordsPerSentence = sentences ? words / sentences : 0;
  const avgWordLength = tokens.length
    ? tokens.reduce((sum, t) => sum + countGraphemes(t), 0) / tokens.length
    : 0;
  return {
    characters, charactersNoSpaces, graphemes, words, uniqueWords, sentences, paragraphs,
    readingTimeMinutes, readingSeconds, speakingSeconds, avgWordsPerSentence, avgWordLength,
  };
}

/** Rough English syllable count for one word (vowel-group heuristic). */
export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]e|ed|es)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export interface Readability {
  fleschReadingEase: number;
  fleschKincaidGrade: number;
}

/**
 * Flesch / Flesch–Kincaid readability — built for English prose, so this
 * returns null when there are too few Latin-script words (e.g. Hindi text)
 * rather than printing a meaningless score. Always labelled an estimate.
 */
export function readability(text: string): Readability | null {
  const stats = analyzeText(text);
  const latinWords = tokenizeWords(text).filter((w) => /[A-Za-z]/.test(w));
  if (latinWords.length < 10 || stats.sentences === 0) return null;
  const syllables = latinWords.reduce((sum, w) => sum + countSyllables(w), 0);
  const wordsPerSentence = latinWords.length / stats.sentences;
  const syllablesPerWord = syllables / latinWords.length;
  const ease = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
  const grade = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;
  return {
    fleschReadingEase: Math.max(0, Math.min(100, ease)),
    fleschKincaidGrade: Math.max(0, grade),
  };
}

const STOP_WORDS = new Set(
  "the a an and or but if of at by for with to in on is are was were be been it its this that these those i you he she we they my your his her our their as from not no do does have has had will would can could should".split(" "),
);

export interface KeywordDensity {
  phrase: string;
  count: number;
  densityPercent: number;
}

/**
 * Most frequent 1-word and 2-word phrases with density. English stop words
 * can be excluded (default); Hindi words are counted as-is (no Hindi
 * stop-word list is applied — labelled in the UI).
 */
export function keywordDensity(
  text: string,
  options: { excludeStopWords?: boolean; limit?: number } = {},
): KeywordDensity[] {
  const exclude = options.excludeStopWords ?? true;
  const limit = options.limit ?? 10;
  const tokens = tokenizeWords(text.toLowerCase());
  if (tokens.length === 0) return [];
  const counts = new Map<string, { count: number; length: number }>();
  const add = (phrase: string, length: number) => {
    const entry = counts.get(phrase) ?? { count: 0, length };
    entry.count++;
    counts.set(phrase, entry);
  };
  tokens.forEach((token, i) => {
    if (!exclude || !STOP_WORDS.has(token)) add(token, 1);
    const next = tokens[i + 1];
    if (next && (!exclude || (!STOP_WORDS.has(token) && !STOP_WORDS.has(next))))
      add(`${token} ${next}`, 2);
  });
  return [...counts.entries()]
    .filter(([, v]) => v.count >= 2)
    .map(([phrase, v]) => ({
      phrase,
      count: v.count,
      densityPercent: (v.count * v.length * 100) / tokens.length,
    }))
    .sort((a, b) => b.count - a.count || b.densityPercent - a.densityPercent)
    .slice(0, limit);
}

export interface PlatformLimit {
  id: string;
  label: string;
  limit: number;
  note: string;
}

/**
 * Widely published, stable character limits. SMS: 160 GSM-7 characters per
 * segment (70 when the message needs Unicode, e.g. Hindi). X posts: 280.
 * Meta description ~160 is a display guideline, not a hard limit.
 */
export const PLATFORM_LIMITS: PlatformLimit[] = [
  { id: "sms", label: "SMS (one segment)", limit: 160, note: "70 per segment for Hindi/Unicode text" },
  { id: "x", label: "X (Twitter) post", limit: 280, note: "Standard free accounts" },
  { id: "meta", label: "Meta description", limit: 160, note: "Display guideline, not a hard limit" },
  { id: "instagram", label: "Instagram caption", limit: 2200, note: "Caption maximum" },
];

export type CaseMode = "upper" | "lower" | "title" | "sentence" | "toggle";

export function convertCase(text: string, mode: CaseMode): string {
  switch (mode) {
    case "upper": return text.toUpperCase();
    case "lower": return text.toLowerCase();
    case "title":
      return text.replace(/[\p{L}\p{M}]+/gu, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
    case "sentence":
      return text.toLowerCase().replace(/(^\s*[\p{L}])|([.!?।]\s+[\p{L}])/gu, (m) => m.toUpperCase());
    case "toggle":
      return [...text].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("");
  }
}

export function findReplace(
  text: string,
  find: string,
  replace: string,
  options: { caseSensitive?: boolean } = {},
): { text: string; replacements: number } {
  if (!find) return { text, replacements: 0 };
  const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(escaped, options.caseSensitive ? "g" : "gi");
  let replacements = 0;
  const out = text.replace(re, () => { replacements++; return replace; });
  return { text: out, replacements };
}
