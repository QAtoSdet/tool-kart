/**
 * CGPA → percentage conversion for Indian boards and universities. Pure and tested.
 *
 * Every formula here has the shape  percentage = (CGPA − offset) × multiplier,
 * which covers both forms universities use ("CGPA × 9.5" and "(CGPA − 0.5) × 10").
 *
 * Only formulas traceable to an official document are listed. Add a new one only with a
 * source — a wrong formula on a job or admission form can cost a student.
 */

export interface CgpaFormula {
  id: string;
  /** Name shown in the selector. */
  label: string;
  /** Short name for table headings and links, e.g. "VTU 2022". */
  short: string;
  offset: number;
  multiplier: number;
  /** Human-readable formula, e.g. "CGPA × 9.5". */
  formula: string;
  /** Where the formula comes from (shown to the user). */
  source: string;
}

export const CGPA_FORMULAS: CgpaFormula[] = [
  {
    id: "cbse",
    label: "CBSE (Class 10 / 12)",
    short: "CBSE",
    offset: 0,
    multiplier: 9.5,
    formula: "CGPA × 9.5",
    source: "CBSE Circular No. 24 (2010)",
  },
  {
    id: "vtu-2022",
    label: "VTU — 2022 scheme (codes starting with B)",
    short: "VTU 2022",
    offset: 0,
    multiplier: 10,
    formula: "CGPA × 10",
    source: "VTU B.E./B.Tech 2022 regulations",
  },
  {
    id: "vtu-2015-2021",
    label: "VTU — 2015 to 2021 schemes",
    short: "VTU 2015–2021",
    offset: 0.75,
    multiplier: 10,
    formula: "(CGPA − 0.75) × 10",
    source: "VTU B.E./B.Tech regulations (2015–2021 schemes)",
  },
  {
    id: "gtu",
    label: "GTU (Gujarat Technological University)",
    short: "GTU",
    offset: 0.5,
    multiplier: 10,
    formula: "(CGPA − 0.5) × 10",
    source: "GTU Academic Council Notification 1/2012",
  },
  {
    id: "anna",
    label: "Anna University",
    short: "Anna University",
    offset: 0,
    multiplier: 10,
    formula: "CGPA × 10",
    source: "Anna University, Office of the Controller of Examinations",
  },
];

export function getFormula(id: string): CgpaFormula | undefined {
  return CGPA_FORMULAS.find((f) => f.id === id);
}

export const MAX_CGPA = 10;

export type CgpaResult = { ok: true; percentage: number } | { ok: false; error: string };

/** Convert a CGPA (0–10) to a percentage, clamped to 0–100 and rounded to 2 decimals. */
export function cgpaToPercentage(cgpa: number, offset: number, multiplier: number): CgpaResult {
  if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > MAX_CGPA) {
    return { ok: false, error: `Enter a CGPA between 0 and ${MAX_CGPA}.` };
  }
  if (!Number.isFinite(multiplier) || multiplier <= 0 || !Number.isFinite(offset) || offset < 0) {
    return { ok: false, error: "Enter a valid formula (multiplier above 0, offset 0 or more)." };
  }
  const raw = (cgpa - offset) * multiplier;
  const clamped = Math.min(100, Math.max(0, raw));
  return { ok: true, percentage: Math.round(clamped * 100) / 100 };
}

// ---------------------------------------------------------------------------
// Conversion chart (a crawlable table for searches like "8.5 CGPA in percentage")
// ---------------------------------------------------------------------------

export interface CgpaChartColumn {
  /** The shared formula, e.g. "CGPA × 10". */
  formula: string;
  /** Formula ids that use it. */
  ids: string[];
  /** Short names of the boards/schemes that use it, e.g. ["VTU 2022", "Anna University"]. */
  names: string[];
  offset: number;
  multiplier: number;
}

/**
 * One column per distinct formula, so boards that share a formula (VTU 2022 and Anna University
 * both use CGPA × 10) share a column instead of repeating identical numbers.
 */
export function getChartColumns(): CgpaChartColumn[] {
  const columns: CgpaChartColumn[] = [];
  for (const f of CGPA_FORMULAS) {
    const existing = columns.find((c) => c.offset === f.offset && c.multiplier === f.multiplier);
    if (existing) {
      existing.ids.push(f.id);
      existing.names.push(f.short);
    } else {
      columns.push({
        formula: f.formula,
        ids: [f.id],
        names: [f.short],
        offset: f.offset,
        multiplier: f.multiplier,
      });
    }
  }
  return columns;
}

export interface CgpaChartRow {
  cgpa: number;
  /** Percentage per column, in the same order as `getChartColumns()`. */
  percentages: number[];
}

/**
 * Chart rows for CGPA from `from` to `to` in `step` steps (default 4.0 to 10.0 in 0.1). Counts in
 * whole steps so 0.1 + 0.1 + … never drifts (e.g. to 8.299999). Values come from
 * `cgpaToPercentage`, so the chart can never disagree with the calculator.
 */
export function buildCgpaChart(
  from = 4,
  to = MAX_CGPA,
  step = 0.1,
  /** Columns to compute, e.g. only one board's formulas. Defaults to every formula. */
  columns: CgpaChartColumn[] = getChartColumns(),
): CgpaChartRow[] {
  const decimals = 2;
  const scale = 10 ** decimals;
  const start = Math.round(from * scale);
  const end = Math.round(to * scale);
  const inc = Math.round(step * scale);
  const rows: CgpaChartRow[] = [];
  for (let n = start; n <= end; n += inc) {
    const cgpa = n / scale;
    const percentages = columns.map((c) => {
      const r = cgpaToPercentage(cgpa, c.offset, c.multiplier);
      return r.ok ? r.percentage : 0;
    });
    rows.push({ cgpa, percentages });
  }
  return rows;
}

/** 80.75 → "80.75", 85 → "85", 79.8 → "79.8" (no trailing zeros). */
export function formatPercentage(p: number): string {
  return String(Number(p.toFixed(2)));
}

// ---------------------------------------------------------------------------
// Reverse conversion, credit-weighted builder and target planning (Batch 6)
// ---------------------------------------------------------------------------

export type PercentageToCgpaResult =
  | { ok: true; cgpa: number }
  | { ok: false; error: string };

/**
 * Exact inverse of cgpaToPercentage: CGPA = percentage ÷ multiplier + offset.
 * Rejects percentages the chosen formula can never produce (e.g. above 95
 * under CBSE × 9.5) instead of silently returning a CGPA above 10.
 */
export function percentageToCgpa(
  percentage: number,
  offset: number,
  multiplier: number,
): PercentageToCgpaResult {
  if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
    return { ok: false, error: "Enter a percentage between 0 and 100." };
  }
  if (!Number.isFinite(multiplier) || multiplier <= 0 || !Number.isFinite(offset) || offset < 0) {
    return { ok: false, error: "Enter a valid formula (multiplier above 0, offset 0 or more)." };
  }
  const cgpa = percentage / multiplier + offset;
  if (cgpa > MAX_CGPA + 1e-9) {
    const maxPct = Math.round((MAX_CGPA - offset) * multiplier * 100) / 100;
    return {
      ok: false,
      error: `This formula's highest possible percentage is ${maxPct}% (at CGPA 10), so ${percentage}% cannot come from it. Check the board or formula.`,
    };
  }
  return { ok: true, cgpa: Math.round(Math.min(MAX_CGPA, cgpa) * 100) / 100 };
}

export interface SubjectGrade {
  credits: number;
  gradePoint: number;
}

export type WeightedResult =
  | { ok: true; value: number; totalCredits: number }
  | { ok: false; error: string };

function weightedAverage(rows: { credits: number; points: number }[], pointLabel: string): WeightedResult {
  if (rows.length === 0) return { ok: false, error: "Add at least one row." };
  let creditSum = 0;
  let weighted = 0;
  for (const r of rows) {
    if (!Number.isFinite(r.credits) || r.credits <= 0) {
      return { ok: false, error: "Every row needs credits above 0." };
    }
    if (!Number.isFinite(r.points) || r.points < 0 || r.points > MAX_CGPA) {
      return { ok: false, error: `Every ${pointLabel} must be between 0 and ${MAX_CGPA}.` };
    }
    creditSum += r.credits;
    weighted += r.credits * r.points;
  }
  return { ok: true, value: Math.round((weighted / creditSum) * 100) / 100, totalCredits: creditSum };
}

/** SGPA for one semester: Σ(credits × grade point) ÷ Σcredits. */
export function semesterSgpa(subjects: SubjectGrade[]): WeightedResult {
  return weightedAverage(
    subjects.map((s) => ({ credits: s.credits, points: s.gradePoint })),
    "grade point",
  );
}

export interface SemesterSummary {
  credits: number;
  sgpa: number;
}

/** Cumulative CGPA across semesters: Σ(semester credits × SGPA) ÷ Σcredits. */
export function cumulativeCgpa(semesters: SemesterSummary[]): WeightedResult {
  return weightedAverage(
    semesters.map((s) => ({ credits: s.credits, points: s.sgpa })),
    "SGPA",
  );
}

export type NeededSgpaResult =
  | { ok: true; needed: number; status: "already-met" | "achievable" | "impossible" }
  | { ok: false; error: string };

/**
 * SGPA needed next semester to reach a target CGPA:
 * needed = (target × (done + next) − current × done) ÷ next.
 * Status says plainly when the target is already secured even with 0, or
 * unreachable even with a perfect 10 — no false hope, no silent clamp.
 */
export function neededSgpa(input: {
  currentCgpa: number;
  creditsDone: number;
  targetCgpa: number;
  nextCredits: number;
}): NeededSgpaResult {
  const { currentCgpa, creditsDone, targetCgpa, nextCredits } = input;
  if (!Number.isFinite(currentCgpa) || currentCgpa < 0 || currentCgpa > MAX_CGPA) {
    return { ok: false, error: `Enter your current CGPA between 0 and ${MAX_CGPA}.` };
  }
  if (!Number.isFinite(targetCgpa) || targetCgpa < 0 || targetCgpa > MAX_CGPA) {
    return { ok: false, error: `Enter a target CGPA between 0 and ${MAX_CGPA}.` };
  }
  if (!Number.isFinite(creditsDone) || creditsDone < 0) {
    return { ok: false, error: "Credits completed cannot be negative." };
  }
  if (!Number.isFinite(nextCredits) || nextCredits <= 0) {
    return { ok: false, error: "Next semester's credits must be above 0." };
  }
  const needed =
    (targetCgpa * (creditsDone + nextCredits) - currentCgpa * creditsDone) / nextCredits;
  const rounded = Math.round(needed * 100) / 100;
  const status = needed <= 0 ? "already-met" : needed > MAX_CGPA ? "impossible" : "achievable";
  return { ok: true, needed: rounded, status };
}
