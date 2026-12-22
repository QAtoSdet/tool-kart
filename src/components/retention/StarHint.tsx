"use client";

import { useEffect, useState } from "react";
import {
  RETENTION_EVENT,
  getFavourites,
  hasSeenStarHint,
  markStarHintSeen,
} from "@/lib/retention";

/**
 * One-time explanation of the favourite star (retention batch): the star
 * was unexplained (UI/UX audit retention finding). Shown once, inline
 * next to the star on tool pages, only to visitors who have never
 * favourited anything; dismissed with × or permanently retired the
 * first time any tool is favourited. Inline text, never a tooltip
 * overlay or popup. Hindi drafted, not native-reviewed.
 */
const LABELS = {
  en: { text: "Tap the star to save this tool for next time", dismiss: "Dismiss hint" },
  hi: { text: "अगली बार के लिए टूल सेव करने को स्टार दबाएँ", dismiss: "संकेत हटाएँ" },
} as const;

export function StarHint({ lang = "en" }: { lang?: "en" | "hi" }) {
  const [visible, setVisible] = useState(false);
  const t = LABELS[lang];

  useEffect(() => {
    const sync = () => {
      if (hasSeenStarHint() || getFavourites().length > 0) {
        setVisible(false);
      } else {
        setVisible(true);
      }
    };
    sync();
    window.addEventListener(RETENTION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RETENTION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!visible) return null;

  return (
    <p
      data-star-hint
      className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-blue-50 px-3 py-1 text-xs text-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
    >
      <span>{t.text}</span>
      <button
        type="button"
        aria-label={t.dismiss}
        onClick={() => {
          markStarHintSeen();
          setVisible(false);
        }}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base leading-none hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-blue-900/50"
      >
        <span aria-hidden>×</span>
      </button>
    </p>
  );
}
