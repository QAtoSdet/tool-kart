"use client";

import { useId, useMemo, useState } from "react";
import { Input, Select } from "@/components/ui/Input";
import {
  GST_ITEMS,
  filterGstItems,
  type GstItemRate,
} from "@/lib/gst-items";

const RATE_OPTIONS: { value: GstItemRate | "all"; label: string }[] = [
  { value: "all", label: "All rates" },
  { value: 0, label: "0% (nil)" },
  { value: 3, label: "3% (gold & jewellery)" },
  { value: 5, label: "5%" },
  { value: 18, label: "18%" },
  { value: 40, label: "40%" },
];

function rateLabel(rate: GstItemRate): string {
  return rate === 0 ? "Nil" : `${rate}%`;
}

/**
 * Searchable GST rate finder. The full table is rendered on the server (this is a
 * client component, but Next.js still server-renders its initial HTML), so every
 * row is in the page for indexing; searching only hides rows in the browser.
 */
export function GstRateFinder() {
  const [query, setQuery] = useState("");
  const [rate, setRate] = useState<GstItemRate | "all">("all");
  const searchId = useId();
  const rateId = useId();

  const results = useMemo(
    () => filterGstItems(GST_ITEMS, query, rate),
    [query, rate],
  );
  const filtering = query.trim() !== "" || rate !== "all";

  return (
    <div>
      <div className="my-4 grid gap-3 sm:grid-cols-[1fr_12rem]">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={searchId}
            className="text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Search by item or HSN/SAC code
          </label>
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try cement, shampoo, 8415, pan masala…"
            autoComplete="off"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={rateId}
            className="text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            GST rate
          </label>
          <Select
            id={rateId}
            value={String(rate)}
            onChange={(e) =>
              setRate(
                e.target.value === "all"
                  ? "all"
                  : (Number(e.target.value) as GstItemRate),
              )
            }
          >
            {RATE_OPTIONS.map((option) => (
              <option key={String(option.value)} value={String(option.value)}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-slate-600 dark:text-slate-400">
        {filtering
          ? `${results.length} of ${GST_ITEMS.length} items match.`
          : `${GST_ITEMS.length} items listed.`}
        {filtering && results.length === 0
          ? " Nothing here matches — the rate depends on the exact HSN/SAC description in the official notification, so check that or your invoice."
          : ""}
      </p>

      <div tabIndex={0} className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
        <table className="w-full text-sm">
          <caption className="sr-only">
            GST rate by item, with HSN/SAC heading where the official source states one,
            the earlier rate, and the current rate.
          </caption>
          <thead className="bg-slate-50 text-left dark:bg-slate-800">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                Item
              </th>
              <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                HSN/SAC
              </th>
              <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                Earlier rate
              </th>
              <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                GST rate
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {results.map((row) => (
              <tr key={row.item}>
                <th
                  scope="row"
                  className="px-3 py-1.5 text-left font-normal text-slate-800 dark:text-slate-100"
                >
                  {row.item}
                  {row.effectiveFrom ? (
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      From {row.effectiveFrom}
                    </span>
                  ) : null}
                </th>
                <td className="px-3 py-1.5 text-slate-700 dark:text-slate-200">
                  {row.code ?? "—"}
                </td>
                <td className="px-3 py-1.5 text-slate-700 dark:text-slate-200">
                  {row.from === null ? "—" : `${row.from}%`}
                </td>
                <td className="px-3 py-1.5 font-medium text-slate-900 dark:text-white">
                  {rateLabel(row.to)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
