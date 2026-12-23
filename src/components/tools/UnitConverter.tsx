"use client";

import { trackShareLinkCopy } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  CATEGORIES, LAND_UNIT_SOURCES, convert, convertToAll, formatWithPrecision, getCategory,
} from "@/lib/unit-convert";

/** Every visible string, so the Hindi page reuses the same widget. */
export interface UnitLabels {
  category: string; from: string; to: string; valueToConvert: string;
  convertedResult: string; swapUnits: string; copyConverted: string; copied: string;
  precision: string; precisionAuto: string; decimals: string;
  allUnits: string; unit: string; landWarning: string; sources: string;
  categoryNames: Record<string, string>;
}

export const ENGLISH_UNIT_LABELS: UnitLabels = {
  category: "Category", from: "From", to: "To",
  valueToConvert: "Value to convert", convertedResult: "Converted result",
  swapUnits: "Swap units", copyConverted: "Copy converted value", copied: "Copied!",
  precision: "Decimal places", precisionAuto: "Auto", decimals: "decimals",
  allUnits: "In every unit", unit: "Unit",
  landWarning: "Land units like bigha and katha are NOT one national size — they change by state and sometimes by district. Pick the state-labelled unit that matches your land record or sale deed, and confirm with the local land-records office before relying on it for a purchase or registration.",
  sources: "Land-unit sources",
  categoryNames: {},
};

export function UnitConverter({ labels = ENGLISH_UNIT_LABELS }: { labels?: UnitLabels }) {
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const category = getCategory(categoryId)!;
  const [fromUnit, setFromUnit] = useState(category.units[0].id);
  const [toUnit, setToUnit] = useState(category.units[1]?.id ?? category.units[0].id);
  const [value, setValue] = useState("1");
  const [precision, setPrecision] = useState<string>("auto");
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const cat = q.get("cat");
    if (cat && getCategory(cat)) {
      const c = getCategory(cat)!;
      setCategoryId(cat);
      const f = q.get("from");
      const t = q.get("to");
      setFromUnit(f && c.units.some((u) => u.id === f) ? f : c.units[0].id);
      setToUnit(t && c.units.some((u) => u.id === t) ? t : (c.units[1]?.id ?? c.units[0].id));
    }
    const v = q.get("v");
    if (v !== null && Number.isFinite(Number(v))) setValue(v);
  }, []);

  const onCategoryChange = (id: string) => {
    const cat = getCategory(id)!;
    setCategoryId(id);
    // Area opens on the most-asked pair: sq ft -> sq m.
    if (id === "area") { setFromUnit("sqft"); setToUnit("sqm"); }
    else {
      setFromUnit(cat.units[0].id);
      setToUnit(cat.units[1]?.id ?? cat.units[0].id);
    }
  };

  const prec = precision === "auto" ? "auto" as const : Number(precision);
  const numeric = value.trim() === "" ? NaN : Number(value);
  const result = useMemo(() => {
    if (!Number.isFinite(numeric)) return "";
    const out = convert(categoryId, fromUnit, toUnit, numeric);
    return out === null ? "" : formatWithPrecision(out, prec);
  }, [categoryId, fromUnit, toUnit, numeric, prec]);

  const all = Number.isFinite(numeric) ? convertToAll(categoryId, fromUnit, numeric) : [];
  const fromDef = category.kind === "linear" ? category.units.find((u) => u.id === fromUnit) : undefined;
  const toDef = category.kind === "linear" ? category.units.find((u) => u.id === toUnit) : undefined;
  const notes = [fromDef?.note, toDef?.note].filter((n, i, a) => n && a.indexOf(n) === i) as string[];

  const swap = () => { setFromUnit(toUnit); setToUnit(fromUnit); };
  const copyLink = async () => {
    const q = new URLSearchParams({ cat: categoryId, from: fromUnit, to: toUnit, v: value });
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q}`);
      trackShareLinkCopy();
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch { /* clipboard may be blocked */ }
  };
  const btn = "inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={labels.category} htmlFor="category">
          <Select id="category" value={categoryId} onChange={(e) => onCategoryChange(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{labels.categoryNames[c.id] ?? c.label}</option>
            ))}
          </Select>
        </Field>
        <Field label={labels.precision} htmlFor="unit-precision">
          <Select id="unit-precision" value={precision} onChange={(e) => setPrecision(e.target.value)}>
            <option value="auto">{labels.precisionAuto}</option>
            {[0, 1, 2, 3, 4, 6].map((d) => (
              <option key={d} value={String(d)}>{d} {labels.decimals}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-3">
          <Field label={labels.from} htmlFor="from-unit">
            <Select id="from-unit" value={fromUnit} onChange={(e) => setFromUnit(e.target.value)}>
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </Select>
          </Field>
          <Input type="number" inputMode="decimal" aria-label={labels.valueToConvert}
            value={value} onChange={(e) => setValue(e.target.value)} />
        </div>

        <button type="button" onClick={swap} aria-label={labels.swapUnits}
          className="mb-2 h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800">
          ⇄
        </button>

        <div className="space-y-3">
          <Field label={labels.to} htmlFor="to-unit">
            <Select id="to-unit" value={toUnit} onChange={(e) => setToUnit(e.target.value)}>
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </Select>
          </Field>
          <div className="flex gap-2">
            <Input readOnly aria-label={labels.convertedResult} value={result} className="bg-slate-50 dark:bg-slate-900" />
            <CopyButton value={result} aria-label={labels.copyConverted} copiedLabel={labels.copied} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <CopyButton
          value={result ? `${value} ${category.units.find((u) => u.id === fromUnit)?.label} = ${result} ${category.units.find((u) => u.id === toUnit)?.label}` : ""}
          label={labels.copyConverted} copiedLabel={labels.copied} />
        <button type="button" onClick={copyLink} className={btn}>
          {linkCopied ? labels.copied : "Copy shareable link"}
        </button>
      </div>

      {categoryId === "area" ? (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
          {labels.landWarning}
        </p>
      ) : null}
      {notes.map((n) => (
        <p key={n} className="text-sm text-slate-600 dark:text-slate-400">{n}</p>
      ))}

      {all.length > 0 ? (
        <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          <h2 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">{labels.allUnits}</h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th scope="col" className="py-2 pr-4 font-semibold text-slate-900 dark:text-white">{labels.unit}</th>
                <th scope="col" className="py-2 font-semibold text-slate-900 dark:text-white">{labels.convertedResult}</th>
              </tr>
            </thead>
            <tbody>
              {all.map((row) => (
                <tr key={row.unitId} className="border-b border-slate-100 dark:border-slate-800">
                  <th scope="row" className="py-1.5 pr-4 font-normal text-slate-700 dark:text-slate-300">{row.label}</th>
                  <td className="py-1.5 font-medium text-slate-900 dark:text-white">{formatWithPrecision(row.value, prec)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {categoryId === "area" ? (
        <div className="text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold">{labels.sources}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {LAND_UNIT_SOURCES.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
