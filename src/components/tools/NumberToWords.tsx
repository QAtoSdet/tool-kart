"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  numberToWords,
  type NumberSystem,
  type NumberToWordsError,
  type WordsMode,
} from "@/lib/number-to-words";

/** Every visible string in the tool, so the Hindi page can reuse the same widget. */
export interface NumberToWordsLabels {
  amount: string;
  amountHint: string;
  modeRupees: string;
  modePlain: string;
  systemIndian: string;
  systemInternational: string;
  resultHeading: string;
  otherSystemIndian: string;
  otherSystemInternational: string;
  examples: string;
  copy: string;
  copied: string;
  copyResult: string;
  privacyNote: string;
  errors: Record<NumberToWordsError, string>;
}

export const ENGLISH_NUMBER_TO_WORDS_LABELS: NumberToWordsLabels = {
  amount: "Number / amount",
  amountHint: "Type or paste a number — commas and ₹ are fine. Words update as you type.",
  modeRupees: "Rupees & paise (cheque / invoice)",
  modePlain: "Plain number",
  systemIndian: "Indian (lakh, crore)",
  systemInternational: "International (million, billion)",
  resultHeading: "In words",
  otherSystemIndian: "Indian system",
  otherSystemInternational: "International system",
  examples: "Try:",
  copy: "Copy",
  copied: "Copied!",
  copyResult: "Copy result",
  privacyNote:
    "Everything runs in your browser — the amount is never uploaded, and there is deliberately no share link carrying it.",
  errors: {
    empty: "Type a number above to see it in words.",
    invalid: "That does not look like a number — digits, one decimal point and an optional minus only.",
    "too-large": "That number is too large to word reliably (over 18 digits). Split it or check the amount.",
    "too-many-decimals": "Too many decimal digits — at most 10 after the point in plain mode.",
    "paise-decimals":
      "Paise has at most two decimal digits. Round the amount to the nearest paisa first — this tool will not round money for you.",
  },
};

const EXAMPLES = ["100000", "123456.78", "10000000", "500.50"];

export function NumberToWords({
  labels = ENGLISH_NUMBER_TO_WORDS_LABELS,
}: {
  labels?: NumberToWordsLabels;
}) {
  const [value, setValue] = useState("123456.78");
  const [mode, setMode] = useState<WordsMode>("rupees");
  const [system, setSystem] = useState<NumberSystem>("indian");

  const result = numberToWords(value, system, mode);
  const otherSystem: NumberSystem = system === "indian" ? "international" : "indian";
  const other = numberToWords(value, otherSystem, mode);
  const showOther = result.ok && other.ok && other.words !== result.words;

  const toggle = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
      active
        ? "border-blue-600 bg-blue-600 text-white"
        : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
    }`;
  const chip =
    "inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

  return (
    <div className="space-y-5">
      <Card>
        <Field label={labels.amount} htmlFor="number-to-words-input" hint={labels.amountHint}>
          <Input
            money
            id="number-to-words-input"
            className="w-full max-w-sm text-base"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="1,00,000"
          />
        </Field>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={labels.modeRupees}>
          <button
            type="button"
            aria-pressed={mode === "rupees"}
            className={toggle(mode === "rupees")}
            onClick={() => setMode("rupees")}
          >
            {labels.modeRupees}
          </button>
          <button
            type="button"
            aria-pressed={mode === "plain"}
            className={toggle(mode === "plain")}
            onClick={() => setMode("plain")}
          >
            {labels.modePlain}
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={labels.systemIndian}>
          <button
            type="button"
            aria-pressed={system === "indian"}
            className={toggle(system === "indian")}
            onClick={() => setSystem("indian")}
          >
            {labels.systemIndian}
          </button>
          <button
            type="button"
            aria-pressed={system === "international"}
            className={toggle(system === "international")}
            onClick={() => setSystem("international")}
          >
            {labels.systemInternational}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-500 dark:text-slate-400">{labels.examples}</span>
          {EXAMPLES.map((example) => (
            <button key={example} type="button" className={chip} onClick={() => setValue(example)}>
              {example}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">
          {labels.resultHeading}
          {result.ok ? (
            <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
              {result.grouped}
            </span>
          ) : null}
        </h2>
        {result.ok ? (
          <>
            <p className="text-lg font-semibold leading-relaxed text-blue-700 dark:text-blue-300">
              {result.words}
            </p>
            <div className="mt-3">
              <CopyButton
                value={result.words}
                label={labels.copy}
                copiedLabel={labels.copied}
                aria-label={labels.copyResult}
              />
            </div>
            {showOther ? (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                {otherSystem === "indian" ? labels.otherSystemIndian : labels.otherSystemInternational}
                : {other.words}
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {labels.errors[result.error]}
          </p>
        )}
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{labels.privacyNote}</p>
      </Card>
    </div>
  );
}
