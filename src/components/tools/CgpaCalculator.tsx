"use client";

import { trackShareLinkCopy } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  CGPA_FORMULAS,
  cgpaToPercentage,
  cumulativeCgpa,
  getFormula,
  neededSgpa,
  percentageToCgpa,
  semesterSgpa,
} from "@/lib/cgpa";

const CUSTOM = "custom";
const trim = (n: number) => String(Math.round(n * 100) / 100);

/** Every visible string, so the Hindi page reuses the same widget. */
export interface CgpaLabels {
  cgpa: string; board: string; customOption: string; customHelp: string;
  subtract: string; subtractHint: string; multiply: string;
  equivalent: string; source: string; copyPercentage: string; copied: string;
  copyLink: string; note: string;
  reverseHeading: string; reverseHelp: string; percentage: string; reverseResult: string;
  builderHeading: string; builderHelp: string; semester: string; subject: string;
  credits: string; gradePoint: string; addSubject: string; remove: string;
  addSemester: string; sgpa: string; cumulative: string; totalCredits: string;
  copyResult: string;
  targetHeading: string; targetHelp: string; currentCgpa: string; creditsDone: string;
  targetCgpa: string; nextCredits: string; needed: string;
  alreadyMet: string; impossible: string;
}

export const ENGLISH_CGPA_LABELS: CgpaLabels = {
  cgpa: "Your CGPA (out of 10)", board: "Board or university",
  customOption: "Other — enter my university's formula",
  customHelp: "Use the formula printed on your marksheet or in your university's regulations, in the form (CGPA − subtract) × multiply.",
  subtract: "Subtract from CGPA", subtractHint: "Use 0 if there is none.", multiply: "Multiply by",
  equivalent: "Equivalent percentage", source: "Source", copyPercentage: "Copy percentage",
  copied: "Copied!", copyLink: "Copy shareable link",
  note: "If your marksheet or college states a different formula, that one is what counts. Autonomous colleges sometimes follow their own rules. A calculator result is not a conversion certificate.",
  reverseHeading: "Percentage to CGPA (reverse)",
  reverseHelp: "Uses the same board formula selected above, in reverse. If the percentage is higher than that formula can ever produce, the calculator says so instead of inventing a CGPA above 10.",
  percentage: "Your percentage", reverseResult: "Equivalent CGPA",
  builderHeading: "Semester CGPA builder (credit-weighted)",
  builderHelp: "Add each subject's credits and grade point. SGPA = Σ(credits × grade point) ÷ Σcredits for the semester; CGPA weights each semester by its total credits. Grade points are on a 10-point scale — use the points your marksheet awards.",
  semester: "Semester", subject: "Subject", credits: "Credits", gradePoint: "Grade point",
  addSubject: "Add subject", remove: "Remove", addSemester: "Add semester",
  sgpa: "SGPA", cumulative: "Cumulative CGPA", totalCredits: "total credits",
  copyResult: "Copy result",
  targetHeading: "Target CGPA: what SGPA do I need next semester?",
  targetHelp: "Enter your current CGPA, credits completed so far, your target, and next semester's credits.",
  currentCgpa: "Current CGPA", creditsDone: "Credits completed", targetCgpa: "Target CGPA",
  nextCredits: "Next semester credits", needed: "SGPA needed next semester",
  alreadyMet: "Your target is already secured — even a 0 next semester keeps you at or above it. (Still check any minimum-SGPA rule your college has.)",
  impossible: "That target cannot be reached next semester even with a perfect 10 SGPA. Lower the target or spread it over more semesters.",
};

interface SubjectRow { credits: string; gradePoint: string }
interface SemesterRow { subjects: SubjectRow[] }

const defaultSemesters = (): SemesterRow[] => [
  { subjects: [
    { credits: "4", gradePoint: "9" },
    { credits: "4", gradePoint: "8" },
    { credits: "3", gradePoint: "10" },
    { credits: "2", gradePoint: "7" },
  ]},
  { subjects: [
    { credits: "4", gradePoint: "8" },
    { credits: "3", gradePoint: "9" },
    { credits: "3", gradePoint: "8" },
  ]},
];

export function CgpaCalculator({
  initialFormulaId,
  labels = ENGLISH_CGPA_LABELS,
}: { initialFormulaId?: string; labels?: CgpaLabels } = {}) {
  const [cgpa, setCgpa] = useState("8.2");
  const [formulaId, setFormulaId] = useState(
    initialFormulaId && getFormula(initialFormulaId) ? initialFormulaId : CGPA_FORMULAS[0].id,
  );
  const [customOffset, setCustomOffset] = useState("0");
  const [customMultiplier, setCustomMultiplier] = useState("10");
  const [reversePct, setReversePct] = useState("85");
  const [semesters, setSemesters] = useState<SemesterRow[]>(defaultSemesters);
  const [curCgpa, setCurCgpa] = useState("8.0");
  const [creditsDone, setCreditsDone] = useState("60");
  const [targetCgpa, setTargetCgpa] = useState("8.5");
  const [nextCredits, setNextCredits] = useState("20");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get("cgpa");
    if (c !== null && Number.isFinite(Number(c))) setCgpa(c);
    const f = q.get("formula");
    if (f !== null && (getFormula(f) || f === CUSTOM)) setFormulaId(f);
  }, []);

  const isCustom = formulaId === CUSTOM;
  const preset = getFormula(formulaId);
  const offset = isCustom ? Number(customOffset) : preset!.offset;
  const multiplier = isCustom ? Number(customMultiplier) : preset!.multiplier;
  const formulaText = isCustom
    ? offset > 0 ? `(CGPA − ${trim(offset)}) × ${trim(multiplier)}` : `CGPA × ${trim(multiplier)}`
    : preset!.formula;

  const result = useMemo(
    () => (cgpa.trim() === "" ? null : cgpaToPercentage(Number(cgpa), offset, multiplier)),
    [cgpa, offset, multiplier],
  );
  const percentText = result?.ok ? `${result.percentage}%` : "";
  const reverse = reversePct.trim() === "" ? null : percentageToCgpa(Number(reversePct), offset, multiplier);

  const semesterResults = semesters.map((sem) =>
    semesterSgpa(sem.subjects.map((s) => ({ credits: Number(s.credits), gradePoint: Number(s.gradePoint) }))),
  );
  const cumulative = semesterResults.every((r) => r.ok)
    ? cumulativeCgpa(semesterResults.map((r) => (r.ok ? { credits: r.totalCredits, sgpa: r.value } : { credits: 0, sgpa: 0 })))
    : null;
  const builderError = semesterResults.find((r) => !r.ok);

  const target = neededSgpa({
    currentCgpa: Number(curCgpa), creditsDone: Number(creditsDone),
    targetCgpa: Number(targetCgpa), nextCredits: Number(nextCredits),
  });

  const copyLink = async () => {
    const q = new URLSearchParams({ cgpa, formula: formulaId });
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q}`);
      trackShareLinkCopy();
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch { /* clipboard may be blocked */ }
  };

  const updateSubject = (si: number, ri: number, patch: Partial<SubjectRow>) =>
    setSemesters((prev) => prev.map((sem, i) => i !== si ? sem : {
      subjects: sem.subjects.map((s, j) => (j === ri ? { ...s, ...patch } : s)),
    }));

  const btn = "inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labels.cgpa} htmlFor="cgpa">
          <Input id="cgpa" type="number" min={0} max={10} step="0.01" inputMode="decimal"
            value={cgpa} onChange={(e) => setCgpa(e.target.value)} />
        </Field>
        <Field label={labels.board} htmlFor="cgpa-formula">
          <Select id="cgpa-formula" value={formulaId} onChange={(e) => setFormulaId(e.target.value)}>
            {CGPA_FORMULAS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
            <option value={CUSTOM}>{labels.customOption}</option>
          </Select>
        </Field>
      </div>

      {isCustom ? (
        <div className="grid gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-2 dark:border-slate-700">
          <p className="text-sm text-slate-600 sm:col-span-2 dark:text-slate-400">{labels.customHelp}</p>
          <Field label={labels.subtract} htmlFor="cgpa-offset" hint={labels.subtractHint}>
            <Input id="cgpa-offset" type="number" min={0} step="0.05" inputMode="decimal"
              value={customOffset} onChange={(e) => setCustomOffset(e.target.value)} />
          </Field>
          <Field label={labels.multiply} htmlFor="cgpa-multiplier">
            <Input id="cgpa-multiplier" type="number" min={0} step="0.1" inputMode="decimal"
              value={customMultiplier} onChange={(e) => setCustomMultiplier(e.target.value)} />
          </Field>
        </div>
      ) : null}

      {result && !result.ok ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{result.error}</p>
      ) : null}

      {result?.ok ? (
        <div className="rounded-lg bg-slate-50 p-5 text-center dark:bg-slate-800/60">
          <p className="text-sm text-slate-600 dark:text-slate-400">{labels.equivalent}</p>
          <p role="status" className="mt-1 text-4xl font-bold text-blue-600 dark:text-blue-400">{percentText}</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {formulaText.replace("CGPA", cgpa)} = {percentText}
          </p>
          {!isCustom ? (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{labels.source}: {preset!.source}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <CopyButton value={`${cgpa} CGPA = ${percentText} (${formulaText})`} label={labels.copyPercentage} copiedLabel={labels.copied} />
            <button type="button" onClick={copyLink} className={btn}>
              {linkCopied ? labels.copied : labels.copyLink}
            </button>
          </div>
        </div>
      ) : null}

      <Card>
        <h2 className="mb-1 text-base font-semibold text-slate-900 dark:text-white">{labels.reverseHeading}</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{labels.reverseHelp}</p>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.percentage} htmlFor="cgpa-reverse-pct">
            <Input id="cgpa-reverse-pct" type="number" min={0} max={100} step="0.01" inputMode="decimal"
              className="w-32" value={reversePct} onChange={(e) => setReversePct(e.target.value)} />
          </Field>
          {reverse?.ok ? (
            <>
              <p className="pb-2 text-slate-700 dark:text-slate-200">
                {labels.reverseResult}:{" "}
                <span className="font-bold text-blue-600 dark:text-blue-400">{trim(reverse.cgpa)}</span>
              </p>
              <CopyButton value={`${reversePct}% = ${trim(reverse.cgpa)} CGPA (${formulaText})`} label={labels.copyResult} copiedLabel={labels.copied} />
            </>
          ) : null}
        </div>
        {reverse && !reverse.ok ? (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{reverse.error}</p>
        ) : null}
      </Card>

      <Card>
        <h2 className="mb-1 text-base font-semibold text-slate-900 dark:text-white">{labels.builderHeading}</h2>
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{labels.builderHelp}</p>
        <div className="space-y-5">
          {semesters.map((sem, si) => (
            <div key={si} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {labels.semester} {si + 1}
                  {semesterResults[si].ok ? (
                    <span className="ml-2 font-normal text-slate-600 dark:text-slate-400">
                      {labels.sgpa}: <strong className="text-blue-600 dark:text-blue-400">
                        {semesterResults[si].ok ? trim((semesterResults[si] as { value: number }).value) : ""}
                      </strong>
                    </span>
                  ) : null}
                </h3>
                {semesters.length > 1 ? (
                  <button type="button" className={btn}
                    onClick={() => setSemesters((prev) => prev.filter((_, i) => i !== si))}>
                    {labels.remove} {labels.semester.toLowerCase()} {si + 1}
                  </button>
                ) : null}
              </div>
              <div className="space-y-2">
                {sem.subjects.map((s, ri) => (
                  <div key={ri} className="flex flex-wrap items-end gap-2">
                    <span className="pb-2 text-sm text-slate-500">{labels.subject} {ri + 1}</span>
                    <Field label={labels.credits} htmlFor={`sem${si}-sub${ri}-credits`}>
                      <Input id={`sem${si}-sub${ri}-credits`} type="number" min={0} step="0.5" inputMode="decimal"
                        className="w-24" value={s.credits}
                        onChange={(e) => updateSubject(si, ri, { credits: e.target.value })} />
                    </Field>
                    <Field label={labels.gradePoint} htmlFor={`sem${si}-sub${ri}-gp`}>
                      <Input id={`sem${si}-sub${ri}-gp`} type="number" min={0} max={10} step="0.1" inputMode="decimal"
                        className="w-24" value={s.gradePoint}
                        onChange={(e) => updateSubject(si, ri, { gradePoint: e.target.value })} />
                    </Field>
                    {sem.subjects.length > 1 ? (
                      <button type="button" className={btn} aria-label={`${labels.remove} ${labels.subject.toLowerCase()} ${ri + 1}, ${labels.semester.toLowerCase()} ${si + 1}`}
                        onClick={() => setSemesters((prev) => prev.map((x, i) => i !== si ? x : { subjects: x.subjects.filter((_, j) => j !== ri) }))}>
                        {labels.remove}
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
              <button type="button" className={`${btn} mt-3`}
                onClick={() => setSemesters((prev) => prev.map((x, i) => i !== si ? x : { subjects: [...x.subjects, { credits: "3", gradePoint: "8" }] }))}>
                {labels.addSubject}
              </button>
            </div>
          ))}
        </div>
        <button type="button" className={`${btn} mt-4`}
          onClick={() => setSemesters((prev) => [...prev, { subjects: [{ credits: "4", gradePoint: "8" }] }])}>
          {labels.addSemester}
        </button>
        {builderError && !builderError.ok ? (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">{builderError.error}</p>
        ) : cumulative?.ok ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-slate-700 dark:text-slate-200">
              {labels.cumulative}:{" "}
              <span className="text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">{trim(cumulative.value)}</span>{" "}
              <span className="text-sm text-slate-500">({cumulative.totalCredits} {labels.totalCredits})</span>
            </p>
            <CopyButton
              value={`${labels.cumulative}: ${trim(cumulative.value)} (${cumulative.totalCredits} ${labels.totalCredits})`}
              label={labels.copyResult} copiedLabel={labels.copied} />
          </div>
        ) : null}
      </Card>

      <Card>
        <h2 className="mb-1 text-base font-semibold text-slate-900 dark:text-white">{labels.targetHeading}</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{labels.targetHelp}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={labels.currentCgpa} htmlFor="target-current">
            <Input id="target-current" type="number" min={0} max={10} step="0.01" inputMode="decimal" value={curCgpa} onChange={(e) => setCurCgpa(e.target.value)} />
          </Field>
          <Field label={labels.creditsDone} htmlFor="target-done">
            <Input id="target-done" type="number" min={0} step="1" inputMode="decimal" value={creditsDone} onChange={(e) => setCreditsDone(e.target.value)} />
          </Field>
          <Field label={labels.targetCgpa} htmlFor="target-goal">
            <Input id="target-goal" type="number" min={0} max={10} step="0.01" inputMode="decimal" value={targetCgpa} onChange={(e) => setTargetCgpa(e.target.value)} />
          </Field>
          <Field label={labels.nextCredits} htmlFor="target-next">
            <Input id="target-next" type="number" min={0} step="1" inputMode="decimal" value={nextCredits} onChange={(e) => setNextCredits(e.target.value)} />
          </Field>
        </div>
        {target.ok ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-slate-700 dark:text-slate-200">
              {labels.needed}:{" "}
              <span className="text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                {target.status === "already-met" ? "0" : trim(target.needed)}
              </span>
            </p>
            <CopyButton value={`${labels.needed}: ${target.status === "already-met" ? "0" : trim(target.needed)}`} label={labels.copyResult} copiedLabel={labels.copied} />
            {target.status === "already-met" ? <p className="w-full text-sm text-slate-600 dark:text-slate-400">{labels.alreadyMet}</p> : null}
            {target.status === "impossible" ? <p className="w-full text-sm text-red-600 dark:text-red-400">{labels.impossible}</p> : null}
          </div>
        ) : (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">{target.error}</p>
        )}
      </Card>

      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.note}</p>
    </div>
  );
}
