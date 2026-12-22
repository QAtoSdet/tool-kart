"use client";

import { useMemo, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import {
  analyzeText, convertCase, findReplace, keywordDensity, PLATFORM_LIMITS,
  readability, type CaseMode,
} from "@/lib/text-stats";

/** Every visible string, so the Hindi page reuses the same widget. */
export interface WordLabels {
  placeholder: string; ariaLabel: string;
  words: string; characters: string; noSpaces: string; visibleChars: string;
  sentences: string; paragraphs: string; uniqueWords: string;
  readingTime: string; speakingTime: string; min: string; sec: string;
  avgSentence: string; avgWord: string; wordsPerSentence: string; charsPerWord: string;
  readability: string; readabilityNote: string; readingEase: string; gradeLevel: string;
  readabilityUnavailable: string;
  keywordDensity: string; keywordNote: string; excludeStopWords: string;
  phrase: string; count: string; density: string; noKeywords: string;
  platformLimits: string; overBy: string; left: string;
  caseConverter: string; caseModes: Record<CaseMode, string>;
  find: string; replaceWith: string; replaceAll: string; replaced: string;
  clear: string; copyText: string; copied: string; openTxt: string; fileError: string;
}

export const ENGLISH_WORD_LABELS: WordLabels = {
  placeholder: "Type or paste your text here…",
  ariaLabel: "Text to analyze",
  words: "Words", characters: "Characters", noSpaces: "No spaces",
  visibleChars: "Visible chars", sentences: "Sentences", paragraphs: "Paragraphs",
  uniqueWords: "Unique words", readingTime: "Read time", speakingTime: "Speaking time",
  min: "min", sec: "sec",
  avgSentence: "Avg sentence", avgWord: "Avg word",
  wordsPerSentence: "words/sentence", charsPerWord: "chars/word",
  readability: "Readability (estimate)",
  readabilityNote: "Flesch Reading Ease / Flesch–Kincaid grade — formulas built for English prose, shown as an estimate only.",
  readingEase: "Reading ease (0–100, higher = easier)",
  gradeLevel: "Grade level (US school grade)",
  readabilityUnavailable: "Add at least 10 English words to see a readability estimate. Hindi/Devanagari text is counted above, but these English formulas do not apply to it.",
  keywordDensity: "Keyword density",
  keywordNote: "Most repeated words and two-word phrases. English stop words (the, and, of…) can be excluded; Hindi words are counted as written.",
  excludeStopWords: "Exclude English stop words",
  phrase: "Word / phrase", count: "Count", density: "Density",
  noKeywords: "No word repeats yet — density appears once a word is used at least twice.",
  platformLimits: "Character limits",
  overBy: "over by", left: "left",
  caseConverter: "Case converter",
  caseModes: { upper: "UPPERCASE", lower: "lowercase", title: "Title Case", sentence: "Sentence case", toggle: "tOGGLE" },
  find: "Find", replaceWith: "Replace with", replaceAll: "Replace all", replaced: "replaced",
  clear: "Clear", copyText: "Copy text", copied: "Copied!",
  openTxt: "Open a .txt file",
  fileError: "Could not read that file. Please choose a plain-text (.txt) file.",
};

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-center dark:bg-slate-800/60">
      <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

function fmtTime(seconds: number, labels: WordLabels): string {
  if (seconds < 60) return `${seconds} ${labels.sec}`;
  return `${Math.floor(seconds / 60)} ${labels.min} ${seconds % 60} ${labels.sec}`;
}

export function WordCounter({ labels = ENGLISH_WORD_LABELS }: { labels?: WordLabels }) {
  const [text, setText] = useState("");
  const [excludeStop, setExcludeStop] = useState(true);
  const [find, setFind] = useState("");
  const [replace, setReplace] = useState("");
  const [replacedMsg, setReplacedMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [fileError, setFileError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => analyzeText(text), [text]);
  const read = useMemo(() => readability(text), [text]);
  const keywords = useMemo(
    () => keywordDensity(text, { excludeStopWords: excludeStop }),
    [text, excludeStop],
  );

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      trackToolComplete("copy_result");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard may be blocked */ }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      setText(await file.text());
      setFileError("");
    } catch {
      setFileError(labels.fileError);
    }
  };

  const inputCls =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

  return (
    <div className="space-y-5">
      <label htmlFor="wc-text" className="sr-only">{labels.ariaLabel}</label>
      <textarea
        id="wc-text" rows={8} placeholder={labels.placeholder} value={text}
        onChange={(e) => setText(e.target.value)}
        className={`w-full ${inputCls}`}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setText("")}>{labels.clear}</Button>
        <Button type="button" variant="secondary" size="sm" onClick={copyText} disabled={!text}>
          {copied ? labels.copied : labels.copyText}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
          {labels.openTxt}
        </Button>
        <input
          ref={fileRef} type="file" accept=".txt,text/plain" className="hidden" aria-label={labels.openTxt}
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </div>
      {fileError ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{fileError}</p> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <Stat value={stats.words} label={labels.words} />
        <Stat value={stats.characters} label={labels.characters} />
        <Stat value={stats.charactersNoSpaces} label={labels.noSpaces} />
        <Stat value={stats.graphemes} label={labels.visibleChars} />
        <Stat value={stats.sentences} label={labels.sentences} />
        <Stat value={stats.paragraphs} label={labels.paragraphs} />
        <Stat value={stats.uniqueWords} label={labels.uniqueWords} />
        <Stat value={fmtTime(stats.readingSeconds, labels)} label={labels.readingTime} />
        <Stat value={fmtTime(stats.speakingSeconds, labels)} label={labels.speakingTime} />
        <Stat value={stats.avgWordsPerSentence ? stats.avgWordsPerSentence.toFixed(1) : 0} label={`${labels.avgSentence} (${labels.wordsPerSentence})`} />
        <Stat value={stats.avgWordLength ? stats.avgWordLength.toFixed(1) : 0} label={`${labels.avgWord} (${labels.charsPerWord})`} />
      </div>

      <section aria-label={labels.readability} className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{labels.readability}</h3>
        {read ? (
          <div className="grid grid-cols-2 gap-3">
            <Stat value={read.fleschReadingEase.toFixed(0)} label={labels.readingEase} />
            <Stat value={read.fleschKincaidGrade.toFixed(1)} label={labels.gradeLevel} />
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">{labels.readabilityUnavailable}</p>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">{labels.readabilityNote}</p>
      </section>

      <section aria-label={labels.keywordDensity} className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{labels.keywordDensity}</h3>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox" checked={excludeStop}
              onChange={(e) => setExcludeStop(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
            {labels.excludeStopWords}
          </label>
        </div>
        {keywords.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <th className="py-1 pr-2 font-medium">{labels.phrase}</th>
                <th className="py-1 pr-2 font-medium">{labels.count}</th>
                <th className="py-1 font-medium">{labels.density}</th>
              </tr>
            </thead>
            <tbody>
              {keywords.map((k) => (
                <tr key={k.phrase} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-1 pr-2">{k.phrase}</td>
                  <td className="py-1 pr-2">{k.count}</td>
                  <td className="py-1">{k.densityPercent.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">{labels.noKeywords}</p>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">{labels.keywordNote}</p>
      </section>

      <section aria-label={labels.platformLimits} className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{labels.platformLimits}</h3>
        <ul className="space-y-1 text-sm">
          {PLATFORM_LIMITS.map((p) => {
            const remaining = p.limit - stats.characters;
            return (
              <li key={p.id} className="flex flex-wrap justify-between gap-2">
                <span>{p.label} <span className="text-xs text-slate-500 dark:text-slate-400">({p.note})</span></span>
                <span className={remaining < 0 ? "font-semibold text-red-600 dark:text-red-400" : "text-slate-600 dark:text-slate-300"}>
                  {stats.characters}/{p.limit} · {remaining < 0 ? `${labels.overBy} ${-remaining}` : `${remaining} ${labels.left}`}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label={labels.caseConverter} className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{labels.caseConverter}</h3>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(labels.caseModes) as CaseMode[]).map((mode) => (
            <Button
              key={mode} type="button" variant="secondary" size="sm" disabled={!text}
              onClick={() => setText(convertCase(text, mode))}
            >
              {labels.caseModes[mode]}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-2 pt-2">
          <label className="text-sm text-slate-700 dark:text-slate-200">
            {labels.find}
            <input value={find} onChange={(e) => setFind(e.target.value)} className={`ml-2 ${inputCls}`} />
          </label>
          <label className="text-sm text-slate-700 dark:text-slate-200">
            {labels.replaceWith}
            <input value={replace} onChange={(e) => setReplace(e.target.value)} className={`ml-2 ${inputCls}`} />
          </label>
          <Button
            type="button" variant="secondary" size="sm" disabled={!find}
            onClick={() => {
              const r = findReplace(text, find, replace);
              setText(r.text);
              setReplacedMsg(`${r.replacements} ${labels.replaced}`);
            }}
          >
            {labels.replaceAll}
          </Button>
          {replacedMsg ? <span className="text-sm text-slate-500 dark:text-slate-400">{replacedMsg}</span> : null}
        </div>
      </section>
    </div>
  );
}
