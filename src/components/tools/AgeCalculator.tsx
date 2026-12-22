"use client";

import { trackShareLinkCopy } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { Field, Input } from "@/components/ui/Input";
import {
  addToDate, businessDaysBetween, calculateAge, checkEligibility, daysBetween,
  diffYMD, isAfter, parseDMYDate, parseISODate, signedDaysBetween, toDMY, toISO,
  todayLocal, turnsAgeOn, weekdayName,
  type AgeResult, type CalendarDate,
} from "@/lib/date-math";

/** Every visible string, so the Hindi page can reuse the widget. Plain data only. */
export interface AgeLabels {
  dob: string; dobTyped: string; dobTypedHint: string;
  asOf: string; asOfHint: string;
  errorDob: string; errorRef: string; errorOrder: string; errorNumber: string;
  agePrefix: string; ageSuffix: string;
  years: string; months: string; days: string; weeks: string; and: string;
  totalDays: string; totalWeeks: string; totalMonths: string; completedYears: string;
  daysToBirthday: string; nextBirthday: string; turns: string; bornOn: string;
  weekdays?: Record<string, string>;
  monthNames?: string[];
  copyResult: string; copyLink: string; copied: string;
  eligHeading: string; eligIntro: string; cutoff: string; cutoffHint: string;
  minAge: string; maxAge: string; optional: string; commonMinimums: string;
  ageOnPrefix: string; completedYearsSuffix: string;
  verdictYes: string; verdictNo: string; verdictNoLimits: string;
  minLabel: string; maxLabel: string; met: string; notMet: string;
  /** Template with {age} and {date} placeholders, e.g. "you turn {age} on {date}." */
  turnsAgeOn: string; eligNote: string;
  errorCutoffOrder: string; errorLimitOrder: string;
  addHeading: string; addIntro: string; baseDate: string;
  add: string; subtract: string; resultDate: string; monthEndNote: string;
  diffHeading: string; start: string; end: string;
  diffPrefix: string; diffSuffix: string; day: string; dayPlural: string;
  diffYmdLabel: string; inclusiveLabel: string;
  businessDaysLabel: string; businessDaysNote: string; errorDiff: string;
}

export const ENGLISH_AGE_LABELS: AgeLabels = {
  dob: "Date of birth",
  dobTyped: "Date of birth (type it)",
  dobTypedHint: "DD/MM/YYYY — for example 15/08/2001. Or pick from the calendar.",
  asOf: "Age as of",
  asOfHint: "Defaults to today. For a form, use the notice's cut-off date.",
  errorDob: "Please enter a real date of birth as DD/MM/YYYY — for example 15/08/2001. Dates like 31/04 or 29/02 in a non-leap year don't exist.",
  errorRef: "Please enter a valid reference date.",
  errorOrder: "Date of birth can't be after the reference date. Check both dates.",
  errorNumber: "Please enter whole numbers (0 or more) for years, months, weeks and days.",
  agePrefix: "You are", ageSuffix: "old.",
  years: "years", months: "months", days: "days", weeks: "weeks", and: "and",
  totalDays: "Total days", totalWeeks: "Total weeks", totalMonths: "Total months",
  completedYears: "Completed years",
  daysToBirthday: "Days to next birthday", nextBirthday: "Next birthday",
  turns: "turns", bornOn: "Born on a",
  copyResult: "Copy result", copyLink: "Copy shareable link", copied: "Copied!",
  eligHeading: "Eligibility check: age on a cut-off date",
  eligIntro: "Recruitment and exam notices fix age on a cut-off date, not today. Enter that date and the age limits from your notice — this checks completed years, the way notices count.",
  cutoff: "Cut-off date",
  cutoffHint: "The “age as on …” date printed in the notice.",
  minAge: "Minimum age (years)", maxAge: "Maximum age (years)",
  optional: "Optional", commonMinimums: "Common minimums:",
  ageOnPrefix: "Age on", completedYearsSuffix: "completed years",
  verdictYes: "Within the age limits you entered.",
  verdictNo: "Outside the age limits you entered.",
  verdictNoLimits: "Enter a minimum and/or maximum age to get a verdict.",
  minLabel: "Minimum", maxLabel: "Maximum", met: "met", notMet: "not met",
  turnsAgeOn: "you turn {age} on {date}.",
  eligNote: "How boundaries count here: turning the minimum age exactly on the cut-off date counts as meeting it. The maximum is met while your completed years are at or below it — up to the day before you turn one year more. If your notice gives “born between …” dates or age relaxation for your category, those rules prevail — always check the notice itself. No exam's limits are built in; the limits above are the ones you typed.",
  errorCutoffOrder: "Date of birth can't be after the cut-off date. Check both dates.",
  errorLimitOrder: "Minimum age can't be more than maximum age.",
  addHeading: "Add or subtract years, months, weeks, days",
  addIntro: "Find the date a fixed period after or before any date — deadlines, notice periods, “18 years before the cut-off”.",
  baseDate: "From date", add: "Add", subtract: "Subtract", resultDate: "Result",
  monthEndNote: "Month-end rule: adding a month to 31 January lands on 28/29 February (the last day of the shorter month), and 29 February plus one year lands on 28 February.",
  diffHeading: "Days between two dates",
  start: "Start date", end: "End date",
  diffPrefix: "There are", diffSuffix: "between these dates.",
  day: "day", dayPlural: "days",
  diffYmdLabel: "That is", inclusiveLabel: "Counting both end dates",
  businessDaysLabel: "Weekdays (Mon–Fri) in between",
  businessDaysNote: "Weekends only — public holidays differ by state and employer, so they are not subtracted.",
  errorDiff: "Please enter both dates as real calendar dates.",
};

const ENGLISH_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const num = (n: number) => n.toLocaleString("en-IN");

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

export function AgeCalculator({ labels = ENGLISH_AGE_LABELS }: { labels?: AgeLabels }) {
  const [dobText, setDobText] = useState("");
  const [dob, setDob] = useState("");
  const [asOf, setAsOf] = useState(toISO(todayLocal()));
  const [cutoff, setCutoff] = useState(toISO(todayLocal()));
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  // Shareable link: ?dob=2001-08-15&asof=2027-01-01&cutoff=…&min=18&max=27
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dobParam = params.get("dob");
    const parsedDob = dobParam ? parseISODate(dobParam) : null;
    if (dobParam && parsedDob) { setDob(dobParam); setDobText(toDMY(parsedDob)); }
    const asOfParam = params.get("asof");
    if (asOfParam && parseISODate(asOfParam)) setAsOf(asOfParam);
    const cutoffParam = params.get("cutoff");
    if (cutoffParam && parseISODate(cutoffParam)) setCutoff(cutoffParam);
    const minParam = params.get("min");
    if (minParam && /^\d{1,3}$/.test(minParam)) setMinAge(minParam);
    const maxParam = params.get("max");
    if (maxParam && /^\d{1,3}$/.test(maxParam)) setMaxAge(maxParam);
  }, []);

  const months = labels.monthNames ?? ENGLISH_MONTHS;
  const longDate = (d: CalendarDate) => `${d.day} ${months[d.month - 1]} ${d.year}`;
  const weekday = (d: CalendarDate) => labels.weekdays?.[weekdayName(d)] ?? weekdayName(d);

  const birth = dobText.trim() ? parseDMYDate(dobText) : parseISODate(dob);
  const ref = parseISODate(asOf);

  const { age, error }: { age: AgeResult | null; error: string | null } = useMemo(() => {
    if (!dobText.trim() && !dob) return { age: null, error: null };
    if (!birth) return { age: null, error: labels.errorDob };
    if (!ref) return { age: null, error: labels.errorRef };
    if (isAfter(birth, ref)) return { age: null, error: labels.errorOrder };
    return { age: calculateAge(birth, ref), error: null };
  }, [birth, ref, dobText, dob, labels]);

  const onDobText = (value: string) => {
    setDobText(value);
    const parsed = parseDMYDate(value);
    setDob(parsed ? toISO(parsed) : "");
  };
  const onDobPicker = (value: string) => {
    setDob(value);
    const parsed = parseISODate(value);
    setDobText(parsed ? toDMY(parsed) : "");
  };

  const copyShareLink = async () => {
    const params = new URLSearchParams();
    if (birth) params.set("dob", toISO(birth));
    if (asOf) params.set("asof", asOf);
    if (cutoff && cutoff !== asOf) params.set("cutoff", cutoff);
    if (minAge) params.set("min", minAge);
    if (maxAge) params.set("max", maxAge);
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${window.location.pathname}?${params.toString()}`,
      );
      trackShareLinkCopy();
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch { /* clipboard blocked; result copy remains */ }
  };

  const resultText = age
    ? `${labels.agePrefix} ${age.years} ${labels.years}, ${age.months} ${labels.months} ${labels.and} ${age.days} ${labels.days} ${labels.ageSuffix} (${labels.totalDays}: ${num(age.totalDays)}; ${labels.nextBirthday}: ${longDate(age.nextBirthdayDate)})`
    : "";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labels.dobTyped} htmlFor="dob-typed" hint={labels.dobTypedHint}>
          <Input id="dob-typed" type="text" inputMode="numeric" autoComplete="off"
            placeholder="15/08/2001" value={dobText} onChange={(e) => onDobText(e.target.value)} />
        </Field>
        <Field label={labels.dob} htmlFor="dob">
          <Input id="dob" type="date" value={dob} onChange={(e) => onDobPicker(e.target.value)} />
        </Field>
        <Field label={labels.asOf} htmlFor="asof" hint={labels.asOfHint}>
          <Input id="asof" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
        </Field>
      </div>

      {error ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}

      {age && birth ? (
        <Card>
          <div aria-live="polite">
            <p className="mb-4 text-center text-lg text-slate-700 dark:text-slate-200">
              {labels.agePrefix}{" "}
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {age.years} {labels.years}, {age.months} {labels.months} {labels.and} {age.days} {labels.days}
              </span>{" "}{labels.ageSuffix}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat value={num(age.years)} label={labels.completedYears} />
              <Stat value={num(age.totalMonths)} label={labels.totalMonths} />
              <Stat value={`${num(age.totalWeeks)}${age.weekRemainderDays ? ` + ${age.weekRemainderDays}` : ""}`} label={labels.totalWeeks} />
              <Stat value={num(age.totalDays)} label={labels.totalDays} />
              <Stat value={age.daysToNextBirthday} label={labels.daysToBirthday} />
              <Stat value={`${age.nextBirthdayDate.day}/${age.nextBirthdayDate.month}/${age.nextBirthdayDate.year}`}
                label={`${labels.nextBirthday} (${labels.turns} ${age.turningAge})`} />
              <Stat value={weekday(birth)} label={labels.bornOn} />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyButton value={resultText} label={labels.copyResult} copiedLabel={labels.copied} />
            <Button type="button" variant="secondary" size="sm" onClick={copyShareLink} aria-live="polite">
              {linkCopied ? labels.copied : labels.copyLink}
            </Button>
          </div>
        </Card>
      ) : null}

      <Eligibility labels={labels} birth={birth} cutoff={cutoff} setCutoff={setCutoff}
        minAge={minAge} setMinAge={setMinAge} maxAge={maxAge} setMaxAge={setMaxAge} longDate={longDate} />
      <AddSubtract labels={labels} longDate={longDate} weekday={weekday} />
      <DateDifference labels={labels} />
    </div>
  );
}

function parseLimit(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= 150 ? n : NaN;
}

function Eligibility({ labels, birth, cutoff, setCutoff, minAge, setMinAge, maxAge, setMaxAge, longDate }: {
  labels: AgeLabels; birth: CalendarDate | null;
  cutoff: string; setCutoff: (v: string) => void;
  minAge: string; setMinAge: (v: string) => void;
  maxAge: string; setMaxAge: (v: string) => void;
  longDate: (d: CalendarDate) => string;
}) {
  const [touched, setTouched] = useState(false);
  const cutoffDate = parseISODate(cutoff);
  const min = parseLimit(minAge);
  const max = parseLimit(maxAge);
  let error: string | null = null;
  if (Number.isNaN(min) || Number.isNaN(max)) error = labels.errorNumber;
  else if (min !== null && max !== null && min > max) error = labels.errorLimitOrder;
  else if (birth && cutoffDate && isAfter(birth, cutoffDate)) error = labels.errorCutoffOrder;
  else if (birth && !cutoffDate) error = labels.errorRef;

  const result = !error && birth && cutoffDate
    ? checkEligibility(birth, cutoffDate, { minYears: min, maxYears: max }) : null;
  const hasLimits = min !== null || max !== null;

  return (
    <Card>
      <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{labels.eligHeading}</h2>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{labels.eligIntro}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={labels.cutoff} htmlFor="cutoff" hint={labels.cutoffHint}>
          <Input id="cutoff" type="date" value={cutoff} onChange={(e) => { setTouched(true); setCutoff(e.target.value); }} />
        </Field>
        <Field label={`${labels.minAge} (${labels.optional})`} htmlFor="min-age">
          <Input id="min-age" type="number" inputMode="numeric" min={0} max={150}
            value={minAge} onChange={(e) => { setTouched(true); setMinAge(e.target.value); }} />
        </Field>
        <Field label={`${labels.maxAge} (${labels.optional})`} htmlFor="max-age">
          <Input id="max-age" type="number" inputMode="numeric" min={0} max={150}
            value={maxAge} onChange={(e) => { setTouched(true); setMaxAge(e.target.value); }} />
        </Field>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
        <span>{labels.commonMinimums}</span>
        {[18, 21, 25, 60].map((preset) => (
          <button key={preset} type="button" aria-pressed={minAge === String(preset)}
            onClick={() => { setTouched(true); setMinAge(String(preset)); }}
            className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
            {preset}
          </button>
        ))}
      </div>
      {error && (touched || minAge || maxAge) ? <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      {result && birth && cutoffDate ? (
        <div aria-live="polite" className="mt-4 space-y-2 text-slate-700 dark:text-slate-200">
          <p>
            {labels.ageOnPrefix} {longDate(cutoffDate)}:{" "}
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {result.age.years} {labels.years}, {result.age.months} {labels.months} {labels.and} {result.age.days} {labels.days}
            </span>{" "}({result.completedYears} {labels.completedYearsSuffix})
          </p>
          {hasLimits ? (
            <p className={result.eligible
              ? "font-semibold text-green-700 dark:text-green-400"
              : "font-semibold text-red-600 dark:text-red-400"}>
              {result.eligible ? "✓ " : "✗ "}{result.eligible ? labels.verdictYes : labels.verdictNo}
            </p>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">{labels.verdictNoLimits}</p>
          )}
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {min !== null && result.meetsMin !== null ? (
              <li>{labels.minLabel} {min}: {result.meetsMin ? labels.met : labels.notMet} — {labels.turnsAgeOn.replace("{age}", String(min)).replace("{date}", longDate(turnsAgeOn(birth, min)))}</li>
            ) : null}
            {max !== null && result.meetsMax !== null ? (
              <li>{labels.maxLabel} {max}: {result.meetsMax ? labels.met : labels.notMet} — {labels.turnsAgeOn.replace("{age}", String(max + 1)).replace("{date}", longDate(turnsAgeOn(birth, max + 1)))}</li>
            ) : null}
          </ul>
        </div>
      ) : null}
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{labels.eligNote}</p>
    </Card>
  );
}

function AddSubtract({ labels, longDate, weekday }: {
  labels: AgeLabels;
  longDate: (d: CalendarDate) => string;
  weekday: (d: CalendarDate) => string;
}) {
  const [base, setBase] = useState(toISO(todayLocal()));
  const [mode, setMode] = useState<"add" | "subtract">("add");
  const [parts, setParts] = useState({ years: "", months: "", weeks: "", days: "" });
  const baseDate = parseISODate(base);
  const values = Object.values(parts).map((v) => (v.trim() === "" ? 0 : Number(v)));
  const numbersValid = values.every((n) => Number.isInteger(n) && n >= 0 && n <= 10000);
  const anyEntered = Object.values(parts).some((v) => v.trim() !== "");
  const sign = mode === "add" ? 1 : -1;
  const result = baseDate && numbersValid && anyEntered
    ? addToDate(baseDate, {
        years: sign * (Number(parts.years) || 0),
        months: sign * (Number(parts.months) || 0),
        weeks: sign * (Number(parts.weeks) || 0),
        days: sign * (Number(parts.days) || 0),
      })
    : null;

  const field = (key: keyof typeof parts, label: string) => (
    <Field label={label} htmlFor={`offset-${key}`}>
      <Input id={`offset-${key}`} type="number" inputMode="numeric" min={0}
        value={parts[key]} onChange={(e) => setParts((p) => ({ ...p, [key]: e.target.value }))} />
    </Field>
  );

  return (
    <Card>
      <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{labels.addHeading}</h2>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">{labels.addIntro}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labels.baseDate} htmlFor="offset-base">
          <Input id="offset-base" type="date" value={base} onChange={(e) => setBase(e.target.value)} />
        </Field>
        <div className="flex items-end gap-2" role="group" aria-label={`${labels.add} / ${labels.subtract}`}>
          {(["add", "subtract"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
              className={mode === m
                ? "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                : "rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"}>
              {m === "add" ? labels.add : labels.subtract}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {field("years", labels.years)}{field("months", labels.months)}
        {field("weeks", labels.weeks)}{field("days", labels.days)}
      </div>
      {!numbersValid ? <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{labels.errorNumber}</p> : null}
      {result ? (
        <p aria-live="polite" className="mt-4 text-slate-700 dark:text-slate-200">
          {labels.resultDate}:{" "}
          <span className="font-bold text-blue-600 dark:text-blue-400">{longDate(result)} ({weekday(result)})</span>{" "}
          <CopyButton value={`${longDate(result)} (${toDMY(result)})`} label={labels.copyResult} copiedLabel={labels.copied} />
        </p>
      ) : null}
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{labels.monthEndNote}</p>
    </Card>
  );
}

function DateDifference({ labels }: { labels: AgeLabels }) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const a = parseISODate(start);
  const b = parseISODate(end);
  const bothEntered = Boolean(start && end);
  const diff = a && b ? daysBetween(a, b) : null;
  const ordered = a && b ? (signedDaysBetween(a, b) >= 0 ? ([a, b] as const) : ([b, a] as const)) : null;
  const ymd = ordered ? diffYMD(ordered[0], ordered[1]) : null;
  const business = ordered ? businessDaysBetween(ordered[0], ordered[1]) : null;

  return (
    <Card>
      <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">{labels.diffHeading}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labels.start} htmlFor="start">
          <Input id="start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </Field>
        <Field label={labels.end} htmlFor="end">
          <Input id="end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </Field>
      </div>
      {bothEntered && diff === null ? (
        <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{labels.errorDiff}</p>
      ) : null}
      {diff !== null && ymd && business !== null ? (
        <div aria-live="polite" className="mt-4 space-y-1 text-slate-700 dark:text-slate-200">
          <p>
            {labels.diffPrefix}{" "}
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {num(diff)} {diff === 1 ? labels.day : labels.dayPlural}
            </span>{" "}{labels.diffSuffix}
          </p>
          <p className="text-sm">
            {labels.diffYmdLabel} {ymd.years} {labels.years}, {ymd.months} {labels.months} {labels.and} {ymd.days} {labels.days}
            {" · "}{labels.totalWeeks}: {num(Math.floor(diff / 7))}{diff % 7 ? ` + ${diff % 7}` : ""}
            {" · "}{labels.inclusiveLabel}: {num(diff + 1)} {labels.dayPlural}
          </p>
          <p className="text-sm">{labels.businessDaysLabel}: {num(business)}. {labels.businessDaysNote}</p>
        </div>
      ) : null}
    </Card>
  );
}
