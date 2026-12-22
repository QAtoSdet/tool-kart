"use client";

/**
 * Consistent progress state for heavy on-device operations
 * (Overnight Batch 1, 23 Dec 2026).
 *
 * - Determinate (done/total known): real percentage from completed units
 *   of work — never a fake timer percentage.
 * - Indeterminate (total unknown): animated bar with NO aria-valuenow and
 *   no percentage text, so nothing claims progress we cannot measure.
 * - Cancel is optional and only rendered where the caller can honour it
 *   (between units of work, or by discarding the result — the caller
 *   passes `note` to say which, honestly).
 * - Reduced motion: animation/transition only under motion-safe.
 */
import { PROGRESS_LABELS, type ProgressLang } from "@/lib/progress-labels";

export function OperationProgress({
  label,
  done,
  total,
  onCancel,
  cancelLabel,
  note,
  lang = "en",
}: {
  /** What is happening, e.g. "Processing…" (already localised). */
  label: string;
  /** Completed units; omit (with total) for indeterminate. */
  done?: number;
  /** Total units; omit (with done) for indeterminate. */
  total?: number;
  onCancel?: () => void;
  cancelLabel?: string;
  /** Honest qualifier, e.g. what cancelling actually does. */
  note?: string;
  lang?: ProgressLang;
}) {
  const t = PROGRESS_LABELS[lang];
  const determinate =
    typeof done === "number" && typeof total === "number" && total > 0;
  const pct = determinate
    ? Math.max(0, Math.min(100, Math.round((done / total) * 100)))
    : null;

  return (
    <div className="space-y-2" data-operation-progress={determinate ? "determinate" : "indeterminate"}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p aria-live="polite" className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
          {determinate ? (
            <span className="tabular-nums text-slate-500 dark:text-slate-400">
              {" "}
              — {t.of(done, total)} ({t.percent(pct!)})
            </span>
          ) : null}
        </p>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {cancelLabel ?? t.cancel}
          </button>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        {...(determinate
          ? { "aria-valuenow": pct!, "aria-valuetext": `${t.of(done, total)} (${t.percent(pct!)})` }
          : {})}
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
      >
        {determinate ? (
          <div
            className="h-full rounded-full bg-blue-600 motion-safe:transition-[width] motion-safe:duration-300 dark:bg-blue-400"
            style={{ width: `${pct}%` }}
          />
        ) : (
          <div className="h-full w-1/3 rounded-full bg-blue-600 motion-safe:animate-pulse dark:bg-blue-400" />
        )}
      </div>
      {note ? <p className="text-xs text-slate-500 dark:text-slate-400">{note}</p> : null}
    </div>
  );
}
