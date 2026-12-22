"use client";

import { useCallback, useEffect, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import {
  generateBulk, generatePassphrase, generatePassword, passphraseEntropyBits,
  passwordEntropyBits, strengthFromBits,
  type PassphraseOptions, type PasswordOptions,
} from "@/lib/password";

/** Every visible string, so the Hindi page reuses the same widget. */
export interface PasswordLabels {
  randomTab: string; passphraseTab: string;
  copy: string; copied: string; regenerate: string; selectOne: string;
  length: string; uppercase: string; lowercase: string; numbers: string; symbols: string;
  excludeAmbiguous: string;
  words: string; separator: string; capitalise: string; addNumber: string; addSymbol: string;
  strength: string; bitsOfEntropy: string; strengthNames: Record<string, string>;
  entropyNote: string; privacyNote: string;
  bulk: string; bulkCount: string; generateBulk: string; copyAll: string;
}

export const ENGLISH_PASSWORD_LABELS: PasswordLabels = {
  randomTab: "Random password", passphraseTab: "Passphrase (words)",
  copy: "Copy", copied: "Copied!", regenerate: "Generate new password",
  selectOne: "Select at least one character type",
  length: "Length", uppercase: "Uppercase (A-Z)", lowercase: "Lowercase (a-z)",
  numbers: "Numbers (0-9)", symbols: "Symbols (!@#…)",
  excludeAmbiguous: "Exclude look-alikes (0 O 1 l I)",
  words: "Words", separator: "Separator", capitalise: "Capitalise each word",
  addNumber: "Add a number", addSymbol: "Add a symbol",
  strength: "Strength", bitsOfEntropy: "bits of entropy",
  strengthNames: { Weak: "Weak", Fair: "Fair", Strong: "Strong", "Very strong": "Very strong" },
  entropyNote:
    "Entropy is exact for a generated password: length × log₂(character pool), or 8 bits per passphrase word (256-word list). Capitalising and the separator add no entropy. Aim for 70+ bits for important accounts; use a unique password everywhere.",
  privacyNote:
    "Generated on your device with your browser's secure random generator (crypto.getRandomValues). Never stored, never sent anywhere.",
  bulk: "Bulk generate", bulkCount: "How many (max 50)", generateBulk: "Generate list", copyAll: "Copy all",
};

const strengthColor: Record<string, string> = {
  Weak: "text-red-600 dark:text-red-400",
  Fair: "text-amber-700 dark:text-amber-400",
  Strong: "text-blue-600 dark:text-blue-400",
  "Very strong": "text-green-700 dark:text-green-400",
};

export function PasswordGenerator({ labels = ENGLISH_PASSWORD_LABELS }: { labels?: PasswordLabels }) {
  const [mode, setMode] = useState<"random" | "passphrase">("random");
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true,
    excludeAmbiguous: false,
  });
  const [phrase, setPhrase] = useState<PassphraseOptions>({
    words: 6, separator: "-", capitalise: true, addNumber: true, addSymbol: false,
  });
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [bulkCount, setBulkCount] = useState(10);
  const [bulkList, setBulkList] = useState<string[]>([]);

  const make = useCallback(
    () => (mode === "random" ? generatePassword(options) : generatePassphrase(phrase)),
    [mode, options, phrase],
  );

  useEffect(() => {
    setPassword(make());
    setCopied(false);
  }, [make]);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      trackToolComplete("copy_result");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard may be blocked */ }
  };

  const noneSelected = mode === "random" &&
    !options.uppercase && !options.lowercase && !options.numbers && !options.symbols;
  const bits = mode === "random" ? passwordEntropyBits(options) : passphraseEntropyBits(phrase);
  const strength = strengthFromBits(bits);

  const checkbox = (
    checked: boolean, onChange: () => void, label: string,
  ) => (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-blue-600" />
      {label}
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="flex gap-2" role="tablist" aria-label="Password type">
        {([["random", labels.randomTab], ["passphrase", labels.passphraseTab]] as const).map(([m, label]) => (
          <button
            key={m} type="button" role="tab" aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={
              mode === m
                ? "inline-flex min-h-11 items-center rounded-full bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                : "inline-flex min-h-11 items-center rounded-full border border-slate-300 px-3 py-1.5 text-sm text-slate-700 dark:border-slate-600 dark:text-slate-200"
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 p-3 dark:border-slate-600 dark:bg-slate-800">
        <output className="flex-1 break-all font-mono text-lg text-slate-900 dark:text-white">
          {password || (noneSelected ? labels.selectOne : "")}
        </output>
        <Button type="button" variant="secondary" size="sm" onClick={() => copyText(password)} disabled={!password}>
          {copied ? labels.copied : labels.copy}
        </Button>
        <Button type="button" size="sm" onClick={() => { setPassword(make()); setCopied(false); }} aria-label={labels.regenerate}>
          ↻
        </Button>
      </div>

      {mode === "random" ? (
        <>
          <div>
            <label htmlFor="pw-len" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>{labels.length}</span><span>{options.length}</span>
            </label>
            <input
              id="pw-len" type="range" min={6} max={64} value={options.length}
              onChange={(e) => setOptions((o) => ({ ...o, length: Number(e.target.value) }))}
              className="mt-2 w-full accent-blue-600"
            />
          </div>
          <fieldset className="grid grid-cols-2 gap-3">
            <legend className="sr-only">{labels.length}</legend>
            {checkbox(options.uppercase, () => setOptions((o) => ({ ...o, uppercase: !o.uppercase })), labels.uppercase)}
            {checkbox(options.lowercase, () => setOptions((o) => ({ ...o, lowercase: !o.lowercase })), labels.lowercase)}
            {checkbox(options.numbers, () => setOptions((o) => ({ ...o, numbers: !o.numbers })), labels.numbers)}
            {checkbox(options.symbols, () => setOptions((o) => ({ ...o, symbols: !o.symbols })), labels.symbols)}
            {checkbox(!!options.excludeAmbiguous, () => setOptions((o) => ({ ...o, excludeAmbiguous: !o.excludeAmbiguous })), labels.excludeAmbiguous)}
          </fieldset>
        </>
      ) : (
        <>
          <div>
            <label htmlFor="pw-words" className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>{labels.words}</span><span>{phrase.words}</span>
            </label>
            <input
              id="pw-words" type="range" min={3} max={12} value={phrase.words}
              onChange={(e) => setPhrase((p) => ({ ...p, words: Number(e.target.value) }))}
              className="mt-2 w-full accent-blue-600"
            />
          </div>
          <div className="flex items-center gap-3 text-sm">
            <label htmlFor="pw-sep" className="font-medium text-slate-700 dark:text-slate-200">{labels.separator}</label>
            <select
              id="pw-sep" value={phrase.separator}
              onChange={(e) => setPhrase((p) => ({ ...p, separator: e.target.value }))}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-600 dark:bg-slate-800"
            >
              <option value="-">- (hyphen)</option>
              <option value=".">. (dot)</option>
              <option value="_">_ (underscore)</option>
              <option value=" ">space</option>
              <option value="">none</option>
            </select>
          </div>
          <fieldset className="grid grid-cols-2 gap-3">
            <legend className="sr-only">{labels.passphraseTab}</legend>
            {checkbox(phrase.capitalise, () => setPhrase((p) => ({ ...p, capitalise: !p.capitalise })), labels.capitalise)}
            {checkbox(phrase.addNumber, () => setPhrase((p) => ({ ...p, addNumber: !p.addNumber })), labels.addNumber)}
            {checkbox(phrase.addSymbol, () => setPhrase((p) => ({ ...p, addSymbol: !p.addSymbol })), labels.addSymbol)}
          </fieldset>
        </>
      )}

      <p className="text-sm text-slate-600 dark:text-slate-400">
        {labels.strength}:{" "}
        <span className={`font-semibold ${strengthColor[strength]}`}>{labels.strengthNames[strength]}</span>{" "}
        · {bits.toFixed(1)} {labels.bitsOfEntropy}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.entropyNote}</p>

      <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{labels.bulk}</h3>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm text-slate-700 dark:text-slate-200">
            {labels.bulkCount}
            <input
              type="number" min={1} max={50} value={bulkCount}
              onChange={(e) => setBulkCount(Number(e.target.value))}
              className="ml-2 w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-600 dark:bg-slate-800"
            />
          </label>
          <Button type="button" variant="secondary" size="sm" onClick={() => setBulkList(generateBulk(bulkCount, make))}>
            {labels.generateBulk}
          </Button>
          {bulkList.length > 0 && (
            <Button type="button" variant="secondary" size="sm" onClick={() => copyText(bulkList.join("\n"))}>
              {copied ? labels.copied : labels.copyAll}
            </Button>
          )}
        </div>
        {bulkList.length > 0 && (
          <ol className="max-h-64 space-y-1 overflow-auto rounded-lg bg-slate-50 p-3 font-mono text-sm dark:bg-slate-800/60">
            {bulkList.map((p, i) => <li key={i} className="break-all">{p}</li>)}
          </ol>
        )}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.privacyNote}</p>
    </div>
  );
}
