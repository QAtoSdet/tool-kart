/**
 * Pass/fail checklist for a processed form image, checked against the spec the
 * user picked (exam preset or exam-page upload rules). Pure logic so the same
 * verdicts render in English and Hindi and are unit-testable; the component
 * supplies the localised wording.
 *
 * Size verdicts use the same byte conventions as the compressor: the maximum
 * is checked at 1 KB = 1,000 bytes and the minimum at 1 KB = 1,024 bytes, so
 * a pass here passes whichever way the portal counts.
 */
import { BYTES_PER_KB, MIN_BYTES_PER_KB } from "./image-compression";

export interface ChecklistSpec {
  /** Minimum file size in KB; 0 or undefined = no minimum. */
  minKb?: number;
  /** Maximum file size in KB. */
  maxKb: number;
  /** Exact pixel size the notice states, when it states one. */
  exactWidth?: number;
  exactHeight?: number;
}

export interface ChecklistResult {
  sizeBytes: number;
  width: number;
  height: number;
  /** Output MIME type, e.g. "image/jpeg". */
  format: string;
}

export type ChecklistRowId = "size" | "dimensions" | "format";

export interface ChecklistRow {
  id: ChecklistRowId;
  pass: boolean;
}

export function buildChecklist(spec: ChecklistSpec, result: ChecklistResult): ChecklistRow[] {
  const minBytes = (spec.minKb ?? 0) * MIN_BYTES_PER_KB;
  const maxBytes = spec.maxKb * BYTES_PER_KB;
  const rows: ChecklistRow[] = [
    { id: "size", pass: result.sizeBytes >= minBytes && result.sizeBytes <= maxBytes },
  ];
  if (spec.exactWidth && spec.exactHeight) {
    rows.push({
      id: "dimensions",
      pass: result.width === spec.exactWidth && result.height === spec.exactHeight,
    });
  }
  rows.push({ id: "format", pass: result.format === "image/jpeg" });
  return rows;
}

export function checklistAllPass(rows: ChecklistRow[]): boolean {
  return rows.every((r) => r.pass);
}
