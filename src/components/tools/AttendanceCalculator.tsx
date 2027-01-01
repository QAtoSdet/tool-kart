"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import { attendance } from "@/lib/attendance";

export interface AttendanceLabels {
  attended: string; total: string; target: string; remaining: string; remainingHint: string;
  yourAttendance: string; above: string; below: string; attendNext: string; canMiss: string;
  remainingPlan: string; impossible: string; copy: string; copied: string; invalid: string; note: string;
  classesWord: string;
}
export const ENGLISH_ATTENDANCE_LABELS: AttendanceLabels = {
  attended: "Classes attended", total: "Total classes held", target: "Target attendance (%)",
  remaining: "Classes remaining this term (optional)", remainingHint: "Fill this to know exactly how many of the remaining classes you must attend.",
  yourAttendance: "Your attendance", above: "You are at or above your target.",
  below: "You are below your target.", attendNext: "Attend the next", canMiss: "You can miss up to",
  remainingPlan: "Of the remaining classes, attend at least",
  impossible: "This target cannot be reached with the remaining classes — talk to your teacher/college about condonation or medical leave rules.",
  copy: "Copy result", copied: "Copied!", invalid: "Check the numbers: attended cannot be more than total, and target must be 1–100%.",
  note: "Runs in your browser — nothing is uploaded. Your college's own attendance rule (rounding, condonation, medical leave) is what finally counts.",
  classesWord: "classes",
};

export function AttendanceCalculator({ labels = ENGLISH_ATTENDANCE_LABELS }: { labels?: AttendanceLabels }) {
  const [attended, setAttended] = useState("30");
  const [total, setTotal] = useState("50");
  const [target, setTarget] = useState("75");
  const [remaining, setRemaining] = useState("");
  const r = attendance(Number(attended), Number(total), Number(target), remaining === "" ? undefined : Number(remaining));
  const summary = r ? `${labels.yourAttendance}: ${r.percent.toFixed(2)}% (${attended}/${total}). ${r.meetsTarget ? `${labels.canMiss} ${r.classesCanMiss} ${labels.classesWord}.` : `${labels.attendNext} ${r.classesToAttend} ${labels.classesWord}.`}` : "";
  return (
    <div className="space-y-5">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={labels.attended} htmlFor="att-attended"><Input id="att-attended" inputMode="numeric" value={attended} onChange={(e) => setAttended(e.target.value)} /></Field>
          <Field label={labels.total} htmlFor="att-total"><Input id="att-total" inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value)} /></Field>
          <Field label={labels.target} htmlFor="att-target"><Input id="att-target" inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value)} /></Field>
          <Field label={labels.remaining} htmlFor="att-remaining" hint={labels.remainingHint}><Input id="att-remaining" inputMode="numeric" value={remaining} onChange={(e) => setRemaining(e.target.value)} placeholder="40" /></Field>
        </div>
        {r ? (
          <div className="mt-5 space-y-2" aria-live="polite">
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{r.percent.toFixed(2)}%</p>
            <p>{r.meetsTarget ? labels.above : labels.below}</p>
            <p className="font-medium">{r.meetsTarget ? `${labels.canMiss} ${r.classesCanMiss} ${labels.classesWord}.` : `${labels.attendNext} ${r.classesToAttend} ${labels.classesWord}.`}</p>
            {remaining !== "" && (r.neededOfRemaining === null
              ? <p>{labels.impossible}</p>
              : <p>{labels.remainingPlan} {r.neededOfRemaining} / {remaining} {labels.classesWord}.</p>)}
            <CopyButton value={summary} label={labels.copy} copiedLabel={labels.copied} />
          </div>
        ) : <p className="mt-5" role="alert">{labels.invalid}</p>}
        <p className="mt-4 text-sm text-slate-500">{labels.note}</p>
      </Card>
    </div>
  );
}
