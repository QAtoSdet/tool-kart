/**
 * Shared progress-state copy (Overnight Batch 1, 23 Dec 2026).
 * Hindi strings are drafted, NOT native-reviewed — flagged for Vikas.
 */
export const PROGRESS_LABELS = {
  en: {
    cancel: "Cancel",
    cancelRemaining: "Cancel remaining",
    of: (done: number, total: number) => `${done} of ${total}`,
    percent: (pct: number) => `${pct}%`,
    /** Honest note for single-call operations that cannot be aborted mid-step. */
    discardNote:
      "Cancelling discards the result; work already started on your device may finish in the background.",
    cancelled: "Cancelled — nothing was downloaded.",
  },
  hi: {
    cancel: "रद्द करें",
    cancelRemaining: "बाकी रद्द करें",
    of: (done: number, total: number) => `${total} में से ${done}`,
    percent: (pct: number) => `${pct}%`,
    discardNote:
      "रद्द करने पर नतीजा छोड़ दिया जाएगा; डिवाइस पर शुरू हो चुका काम पीछे पूरा हो सकता है।",
    cancelled: "रद्द किया गया — कुछ डाउनलोड नहीं हुआ।",
  },
} as const;

export type ProgressLang = keyof typeof PROGRESS_LABELS;

/** Determinate progress reported by a loop that knows its total. */
export interface ProgressInfo {
  done: number;
  total: number;
}

export type ProgressCallback = (progress: ProgressInfo) => void;

/** Cooperative cancellation flag checked between units of work. */
export interface CancelFlag {
  cancelled: boolean;
}
