/**
 * Batch image compress/convert planning (Batch E, 21 Dec 2026).
 * Pure helpers so the sequential processor and its honest per-file failures
 * are testable without canvas. Processing itself reuses compressImage().
 */
import {
  MAX_IMAGE_BYTES,
  outputFileName,
  validateImageFile,
  type OutputFormat,
} from "./image-compression";

/** Cap per batch: sequential decoding bounds memory on low-end phones. */
export const MAX_BATCH_IMAGES = 20;

export interface BatchPlanItem {
  file: File;
  /** Why this file cannot be processed, or null when it can. */
  problem: "empty" | "too-large" | "unsupported" | "over-cap" | null;
}

export function planBatch(files: File[], cap = MAX_BATCH_IMAGES): BatchPlanItem[] {
  return files.map((file, i) => ({
    file,
    problem: i >= cap ? "over-cap" : validateImageFile(file),
  }));
}

export type BatchStatus = "ready" | "working" | "done" | "error" | "skipped" | "cancelled";

export interface BatchOutcome<T> {
  file: File;
  status: BatchStatus;
  result?: T;
  error?: string;
}

/**
 * Run `process` one file at a time (never in parallel — several phone photos
 * decoded at once can exhaust memory). A failure is recorded for that file
 * and the batch continues; `onUpdate` receives a fresh snapshot each change.
 */
export async function processBatchSequentially<T>(
  plan: BatchPlanItem[],
  process: (file: File) => Promise<T>,
  onUpdate?: (outcomes: BatchOutcome<T>[]) => void,
  problemMessage?: (item: BatchPlanItem) => string,
  /** Cooperative cancel: checked between files; the file already
   *  processing finishes, the rest are marked "cancelled". */
  cancelFlag?: { cancelled: boolean },
): Promise<BatchOutcome<T>[]> {
  const outcomes: BatchOutcome<T>[] = plan.map((item) => ({
    file: item.file,
    status: item.problem ? "skipped" : "ready",
    error: item.problem ? problemMessage?.(item) : undefined,
  }));
  const emit = () => onUpdate?.(outcomes.map((o) => ({ ...o })));
  emit();
  for (let i = 0; i < plan.length; i++) {
    if (plan[i].problem) continue;
    if (cancelFlag?.cancelled) {
      outcomes[i] = { ...outcomes[i], status: "cancelled" };
      emit();
      continue;
    }
    outcomes[i] = { ...outcomes[i], status: "working" };
    emit();
    try {
      const result = await process(plan[i].file);
      outcomes[i] = { ...outcomes[i], status: "done", result };
    } catch (e) {
      outcomes[i] = {
        ...outcomes[i],
        status: "error",
        error: e instanceof Error ? e.message : "failed",
      };
    }
    emit();
  }
  return outcomes;
}

export interface BatchSummary {
  done: number;
  failed: number;
  skipped: number;
  originalBytes: number;
  outputBytes: number;
  savedPercent: number;
}

export function summariseBatch(
  rows: { status: BatchStatus; originalBytes: number; outputBytes?: number }[],
): BatchSummary {
  const doneRows = rows.filter((r) => r.status === "done");
  const originalBytes = doneRows.reduce((s, r) => s + r.originalBytes, 0);
  const outputBytes = doneRows.reduce((s, r) => s + (r.outputBytes ?? 0), 0);
  return {
    done: doneRows.length,
    failed: rows.filter((r) => r.status === "error").length,
    skipped: rows.filter((r) => r.status === "skipped").length,
    originalBytes,
    outputBytes,
    savedPercent:
      originalBytes > 0 ? Math.round(((originalBytes - outputBytes) / originalBytes) * 100) : 0,
  };
}

/** Max-dimension presets offered in the batch panel (0 = keep original). */
export const BATCH_MAX_DIMENSIONS = [0, 2560, 1920, 1280, 800] as const;

export function batchOutputName(inputName: string, format: OutputFormat): string {
  return outputFileName(inputName, format);
}

export { MAX_IMAGE_BYTES };
