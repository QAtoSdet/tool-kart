"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  adjustByPercent, discountFromPercent, discountFromPrices, divisionBandFor,
  marksNeeded, marksPercentage, percentChange, percentDifference, percentOf, trim, whatPercent,
} from "@/lib/percentage";
import { copyText, enumParam, numericParam, shareUrl } from "@/lib/share-state";

/** Every visible string in the calculator, so the Hindi page can reuse the same widget. */
export interface PercentageLabels {
  ofHeading: string; percent: string; value: string; percentOfJoiner: string;
  whatHeading: string; x: string; y: string; ofJoiner: string;
  changeHeading: string; from: string; to: string; toJoiner: string;
  copy: string; copied: string; copyResult: string;
  marksHeading: string; marksHelp: string; subject: string; obtained: string; total: string;
  addSubject: string; remove: string; overall: string; divisionNote: string;
  divisionDistinction: string; divisionFirst: string; divisionSecond: string;
  divisionThird: string; divisionPassRange: string; divisionBelowPass: string;
  neededHeading: string; targetPercent: string; marksNeededText: string;
  discountHeading: string; mrp: string; percentOff: string; sellingPrice: string;
  discountAmount: string; youPay: string; gstNote: string; gstLinkText: string; gstHref: string;
  adjustHeading: string; increase: string; decrease: string; result: string;
  differenceHeading: string; differenceHelp: string; firstValue: string; secondValue: string;
  invalid: string;
  copyLink: string; shareNote: string;
}

export const ENGLISH_PERCENTAGE_LABELS: PercentageLabels = {
  ofHeading: "What is X% of a number?", percent: "Percent", value: "Value", percentOfJoiner: "% of",
  whatHeading: "X is what percent of Y?", x: "X", y: "Y", ofJoiner: "of",
  changeHeading: "Percentage increase / decrease", from: "From", to: "To", toJoiner: "to",
  copy: "Copy", copied: "Copied!", copyResult: "Copy result",
  marksHeading: "Marks percentage (subject-wise)",
  marksHelp: "Add each subject's obtained and total marks. The overall percentage sums all marks first — averaging subject percentages is wrong when subjects have different totals.",
  subject: "Subject", obtained: "Obtained", total: "Total",
  addSubject: "Add subject", remove: "Remove", overall: "Overall",
  divisionNote: "Division bands are the common convention in India; your board or university's own pass mark and division rules are what count.",
  divisionDistinction: "Distinction (75% and above, common convention)",
  divisionFirst: "First division (60% and above)",
  divisionSecond: "Second division (50% to below 60%)",
  divisionThird: "Third division (40% to below 50%)",
  divisionPassRange: "Pass range in many boards (33% to below 40%) — check your board's pass mark",
  divisionBelowPass: "Below 33% — below the pass mark in most boards; check your board's rule",
  neededHeading: "How many marks do I need?",
  targetPercent: "Target percentage", marksNeededText: "marks needed out of",
  discountHeading: "Discount: MRP to selling price", mrp: "MRP (₹)",
  percentOff: "% off", sellingPrice: "Selling price (₹)",
  discountAmount: "Discount", youPay: "You pay",
  gstNote: "MRP is usually GST-inclusive. To see the GST inside a price, use the",
  gstLinkText: "GST calculator (remove GST)", gstHref: "/tools/gst-calculator",
  adjustHeading: "Increase / decrease a value by a percent",
  increase: "Increase", decrease: "Decrease", result: "Result",
  differenceHeading: "Percentage difference between two values",
  differenceHelp: "Difference ÷ average of the two values × 100. Use this when neither value is the original; use increase/decrease above when one value came first.",
  firstValue: "First value", secondValue: "Second value",
  invalid: "Check the numbers — totals must be above 0 and obtained marks cannot exceed the total.",
  copyLink: "Copy shareable link",
  shareNote: "The link contains only the numbers above — nothing else.",
};

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export function PercentageCalculator({ labels = ENGLISH_PERCENTAGE_LABELS }: { labels?: PercentageLabels }) {
  const [p1, setP1] = useState("15");
  const [v1, setV1] = useState("200");
  const [x2, setX2] = useState("30");
  const [y2, setY2] = useState("200");
  const [oldV, setOldV] = useState("200");
  const [newV, setNewV] = useState("250");

  const [marks, setMarks] = useState([
    { obtained: "85", total: "100" },
    { obtained: "72", total: "100" },
    { obtained: "45", total: "50" },
  ]);
  const [neededTotal, setNeededTotal] = useState("500");
  const [neededTarget, setNeededTarget] = useState("90");

  const [mrp, setMrp] = useState("1999");
  const [off, setOff] = useState("40");
  const [selling, setSelling] = useState("");
  const [discountMode, setDiscountMode] = useState<"percent" | "price">("percent");

  const [adjValue, setAdjValue] = useState("1000");
  const [adjPercent, setAdjPercent] = useState("18");
  const [adjDir, setAdjDir] = useState<"increase" | "decrease">("increase");

  const [diffA, setDiffA] = useState("80");
  const [diffB, setDiffB] = useState("100");
  const [linkCopied, setLinkCopied] = useState(false);

  // Shareable state (Batch 9): reopen with the sender's numbers. Opt-in
  // copy-link only; history is never auto-written.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const set = (key: string, fn: (v: string) => void) => {
      const v = numericParam(q, key);
      if (v) fn(v);
    };
    set("p", setP1); set("v", setV1); set("x", setX2); set("y", setY2);
    set("old", setOldV); set("new", setNewV);
    set("nt", setNeededTotal); set("ng", setNeededTarget);
    set("mrp", setMrp); set("off", setOff); set("sp", setSelling);
    set("adj", setAdjValue); set("adjp", setAdjPercent);
    set("da", setDiffA); set("db", setDiffB);
    const dm = enumParam(q, "dm", ["percent", "price"] as const);
    if (dm) setDiscountMode(dm);
    const dir = enumParam(q, "dir", ["increase", "decrease"] as const);
    if (dir) setAdjDir(dir);
    const marksParam = q.get("marks");
    if (marksParam) {
      const parsed = marksParam.split(",").slice(0, 20).map((pair) => {
        const [obtained, total] = pair.split(":");
        return { obtained: obtained ?? "", total: total ?? "" };
      }).filter((m) => Number.isFinite(Number(m.obtained)) && Number.isFinite(Number(m.total)) && m.obtained !== "" && m.total !== "");
      if (parsed.length > 0) setMarks(parsed);
    }
  }, []);

  const copyLink = async () => {
    const ok = await copyText(shareUrl({
      p: p1, v: v1, x: x2, y: y2, old: oldV, new: newV,
      marks: marks.map((m) => `${m.obtained}:${m.total}`).join(","),
      nt: neededTotal, ng: neededTarget, mrp, off, sp: selling, dm: discountMode,
      adj: adjValue, adjp: adjPercent, dir: adjDir, da: diffA, db: diffB,
    }));
    setLinkCopied(ok);
  };

  const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
  const r1 = Number.isFinite(num(p1)) && Number.isFinite(num(v1)) ? percentOf(num(p1), num(v1)) : null;
  const r2 = whatPercent(num(x2), num(y2));
  const r3 = percentChange(num(oldV), num(newV));
  const r1Text = r1 === null ? "" : trim(r1);
  const r2Text = r2 === null || !Number.isFinite(r2) ? "" : `${trim(r2)}%`;
  const r3Text = r3 === null || !Number.isFinite(r3) ? "" : `${r3 > 0 ? "+" : ""}${trim(r3)}%`;

  const marksResult = marksPercentage(marks.map((m) => ({ obtained: num(m.obtained), total: num(m.total) })));
  const needed = marksNeeded(num(neededTotal), num(neededTarget));
  const discount = discountMode === "percent"
    ? discountFromPercent(num(mrp), num(off))
    : discountFromPrices(num(mrp), num(selling));
  const adjusted = adjustByPercent(num(adjValue), num(adjPercent), adjDir);
  const diff = percentDifference(num(diffA), num(diffB));

  const copyProps = { label: labels.copy, copiedLabel: labels.copied, "aria-label": labels.copyResult };
  const btn = "inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";
  const toggle = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
      active ? "border-blue-600 bg-blue-600 text-white"
        : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"}`;
  const big = "font-bold text-blue-600 dark:text-blue-400";
  const err = "mt-2 text-sm text-red-600 dark:text-red-400";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-xs text-slate-500 dark:text-slate-400">{labels.shareNote}</span>
        <button type="button" onClick={copyLink} className={btn}>
          {linkCopied ? labels.copied : labels.copyLink}
        </button>
      </div>
      <Card>
        <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">{labels.ofHeading}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.percent} htmlFor="p1">
            <Input id="p1" type="number" inputMode="decimal" className="w-28" value={p1} onChange={(e) => setP1(e.target.value)} />
          </Field>
          <span className="pb-2.5 text-slate-500">{labels.percentOfJoiner}</span>
          <Field label={labels.value} htmlFor="v1">
            <Input id="v1" type="number" inputMode="decimal" className="w-32" value={v1} onChange={(e) => setV1(e.target.value)} />
          </Field>
          <p className="pb-2 text-slate-700 dark:text-slate-200">= <span className={big}>{r1Text || "—"}</span></p>
          <CopyButton value={r1Text} {...copyProps} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">{labels.whatHeading}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.x} htmlFor="x2">
            <Input id="x2" type="number" inputMode="decimal" className="w-28" value={x2} onChange={(e) => setX2(e.target.value)} />
          </Field>
          <span className="pb-2.5 text-slate-500">{labels.ofJoiner}</span>
          <Field label={labels.y} htmlFor="y2">
            <Input id="y2" type="number" inputMode="decimal" className="w-32" value={y2} onChange={(e) => setY2(e.target.value)} />
          </Field>
          <p className="pb-2 text-slate-700 dark:text-slate-200">= <span className={big}>{r2Text || "—"}</span></p>
          <CopyButton value={r2Text} {...copyProps} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-base font-semibold text-slate-900 dark:text-white">{labels.marksHeading}</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{labels.marksHelp}</p>
        <div className="space-y-2">
          {marks.map((m, i) => (
            <div key={i} className="flex flex-wrap items-end gap-2">
              <span className="pb-2 text-sm text-slate-500">{labels.subject} {i + 1}</span>
              <Field label={labels.obtained} htmlFor={`marks-obt-${i}`}>
                <Input id={`marks-obt-${i}`} type="number" min={0} inputMode="decimal" className="w-28" value={m.obtained}
                  onChange={(e) => setMarks((prev) => prev.map((x, j) => j === i ? { ...x, obtained: e.target.value } : x))} />
              </Field>
              <Field label={labels.total} htmlFor={`marks-tot-${i}`}>
                <Input id={`marks-tot-${i}`} type="number" min={0} inputMode="decimal" className="w-28" value={m.total}
                  onChange={(e) => setMarks((prev) => prev.map((x, j) => j === i ? { ...x, total: e.target.value } : x))} />
              </Field>
              {marks.length > 1 ? (
                <button type="button" className={btn} aria-label={`${labels.remove} ${labels.subject.toLowerCase()} ${i + 1}`}
                  onClick={() => setMarks((prev) => prev.filter((_, j) => j !== i))}>{labels.remove}</button>
              ) : null}
            </div>
          ))}
        </div>
        <button type="button" className={`${btn} mt-3`}
          onClick={() => setMarks((prev) => [...prev, { obtained: "", total: "100" }])}>{labels.addSubject}</button>
        {marksResult.ok ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-slate-700 dark:text-slate-200">
              {labels.overall}: {marksResult.obtained}/{marksResult.total} ={" "}
              <span className={`text-xl ${big}`}>{trim(marksResult.percentage)}%</span>
            </p>
            <CopyButton value={`${marksResult.obtained}/${marksResult.total} = ${trim(marksResult.percentage)}%`} {...copyProps} />
            <p className="w-full text-sm text-slate-600 dark:text-slate-400">
              {{
                distinction: labels.divisionDistinction,
                first: labels.divisionFirst,
                second: labels.divisionSecond,
                third: labels.divisionThird,
                "pass-range": labels.divisionPassRange,
                "below-pass": labels.divisionBelowPass,
              }[divisionBandFor(marksResult.percentage) ?? "below-pass"]}. {labels.divisionNote}
            </p>
          </div>
        ) : <p className={err}>{labels.invalid}</p>}

        <h3 className="mb-2 mt-5 text-sm font-semibold text-slate-900 dark:text-white">{labels.neededHeading}</h3>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.total} htmlFor="needed-total">
            <Input id="needed-total" type="number" min={0} inputMode="decimal" className="w-28" value={neededTotal} onChange={(e) => setNeededTotal(e.target.value)} />
          </Field>
          <Field label={labels.targetPercent} htmlFor="needed-target">
            <Input id="needed-target" type="number" min={0} max={100} inputMode="decimal" className="w-28" value={neededTarget} onChange={(e) => setNeededTarget(e.target.value)} />
          </Field>
          <p className="pb-2 text-slate-700 dark:text-slate-200">
            = <span className={big}>{needed === null ? "—" : trim(needed)}</span> {labels.marksNeededText} {neededTotal}
          </p>
          {needed !== null ? <CopyButton value={`${trim(needed)} ${labels.marksNeededText} ${neededTotal} (${neededTarget}%)`} {...copyProps} /> : null}
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">{labels.discountHeading}</h2>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={labels.discountHeading}>
          <button type="button" aria-pressed={discountMode === "percent"} className={toggle(discountMode === "percent")}
            onClick={() => setDiscountMode("percent")}>{labels.percentOff}</button>
          <button type="button" aria-pressed={discountMode === "price"} className={toggle(discountMode === "price")}
            onClick={() => setDiscountMode("price")}>{labels.sellingPrice}</button>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.mrp} htmlFor="discount-mrp">
            <Input money id="discount-mrp" type="number" min={0} inputMode="decimal" className="w-32" value={mrp} onChange={(e) => setMrp(e.target.value)} />
          </Field>
          {discountMode === "percent" ? (
            <Field label={labels.percentOff} htmlFor="discount-off">
              <Input id="discount-off" type="number" min={0} max={100} inputMode="decimal" className="w-28" value={off} onChange={(e) => setOff(e.target.value)} />
            </Field>
          ) : (
            <Field label={labels.sellingPrice} htmlFor="discount-selling">
              <Input money id="discount-selling" type="number" min={0} inputMode="decimal" className="w-32" value={selling} onChange={(e) => setSelling(e.target.value)} />
            </Field>
          )}
        </div>
        {discount.ok ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-slate-700 dark:text-slate-200">
              {labels.discountAmount}: <span className={big}>{inr(discount.discountAmount)}</span>{" "}
              ({trim(discount.percentOff)}%) · {labels.youPay}:{" "}
              <span className={`text-xl ${big}`}>{inr(discount.sellingPrice)}</span>
            </p>
            <CopyButton value={`${labels.mrp} ${inr(num(mrp))}, ${trim(discount.percentOff)}% off: ${labels.youPay} ${inr(discount.sellingPrice)}`} {...copyProps} />
          </div>
        ) : <p className={err}>{discount.error}</p>}
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {labels.gstNote}{" "}
          <Link href={labels.gstHref} className="text-blue-600 underline dark:text-blue-400">{labels.gstLinkText}</Link>.
        </p>
      </Card>

      <Card>
        <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">{labels.changeHeading}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.from} htmlFor="oldV">
            <Input id="oldV" type="number" inputMode="decimal" className="w-28" value={oldV} onChange={(e) => setOldV(e.target.value)} />
          </Field>
          <span className="pb-2.5 text-slate-500">{labels.toJoiner}</span>
          <Field label={labels.to} htmlFor="newV">
            <Input id="newV" type="number" inputMode="decimal" className="w-32" value={newV} onChange={(e) => setNewV(e.target.value)} />
          </Field>
          <p className="pb-2 text-slate-700 dark:text-slate-200">= <span className={big}>{r3Text || "—"}</span></p>
          <CopyButton value={r3Text} {...copyProps} />
        </div>

        <h3 className="mb-2 mt-5 text-sm font-semibold text-slate-900 dark:text-white">{labels.adjustHeading}</h3>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={labels.adjustHeading}>
          <button type="button" aria-pressed={adjDir === "increase"} className={toggle(adjDir === "increase")}
            onClick={() => setAdjDir("increase")}>{labels.increase}</button>
          <button type="button" aria-pressed={adjDir === "decrease"} className={toggle(adjDir === "decrease")}
            onClick={() => setAdjDir("decrease")}>{labels.decrease}</button>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.value} htmlFor="adj-value">
            <Input id="adj-value" type="number" inputMode="decimal" className="w-32" value={adjValue} onChange={(e) => setAdjValue(e.target.value)} />
          </Field>
          <Field label={labels.percent} htmlFor="adj-percent">
            <Input id="adj-percent" type="number" min={0} inputMode="decimal" className="w-28" value={adjPercent} onChange={(e) => setAdjPercent(e.target.value)} />
          </Field>
          {adjusted.ok ? (
            <>
              <p className="pb-2 text-slate-700 dark:text-slate-200">
                {labels.result}: <span className={`text-xl ${big}`}>{trim(adjusted.result)}</span>{" "}
                <span className="text-sm text-slate-500">({adjDir === "increase" ? "+" : "−"}{trim(adjusted.changeAmount)})</span>
              </p>
              <CopyButton value={trim(adjusted.result)} {...copyProps} />
            </>
          ) : null}
        </div>
        {!adjusted.ok ? <p className={err}>{adjusted.error}</p> : null}
      </Card>

      <Card>
        <h2 className="mb-1 text-base font-semibold text-slate-900 dark:text-white">{labels.differenceHeading}</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{labels.differenceHelp}</p>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={labels.firstValue} htmlFor="diff-a">
            <Input id="diff-a" type="number" inputMode="decimal" className="w-28" value={diffA} onChange={(e) => setDiffA(e.target.value)} />
          </Field>
          <Field label={labels.secondValue} htmlFor="diff-b">
            <Input id="diff-b" type="number" inputMode="decimal" className="w-28" value={diffB} onChange={(e) => setDiffB(e.target.value)} />
          </Field>
          <p className="pb-2 text-slate-700 dark:text-slate-200">
            = <span className={big}>{diff === null ? "—" : `${trim(diff)}%`}</span>
          </p>
          <CopyButton value={diff === null ? "" : `${trim(diff)}%`} {...copyProps} />
        </div>
      </Card>
    </div>
  );
}
