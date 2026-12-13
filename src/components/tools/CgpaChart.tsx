import { buildCgpaChart, formatPercentage, getChartColumns } from "@/lib/cgpa";

/**
 * Plain HTML chart of CGPA 4.0–10.0 against every formula we support. It is a server component
 * (no JavaScript sent) and every number comes from `cgpaToPercentage`, the same function the
 * calculator uses. People search for exact values ("8.5 CGPA in percentage"); this answers them
 * on the page, with the right formula per board.
 */
export function CgpaChart({
  formulaIds,
  heading = "CGPA to percentage chart (4.0 to 10.0)",
  intro,
}: {
  /** Show only the columns for these formulas (a board page). Default: every formula. */
  formulaIds?: string[];
  heading?: string;
  /** Text under the heading. Default: how to read the multi-board chart. */
  intro?: string;
} = {}) {
  const columns = getChartColumns().filter((c) => !formulaIds || c.ids.some((id) => formulaIds.includes(id)));
  const rows = buildCgpaChart(4, 10, 0.1, columns);
  const at85 = rows.find((r) => r.cgpa === 8.5)!.percentages;

  return (
    <section aria-labelledby="cgpa-chart-heading" className="space-y-3">
      <h2 id="cgpa-chart-heading" className="text-xl font-semibold text-slate-900 dark:text-white">
        {heading}
      </h2>
      <p>
        {intro ??
          (at85.length < 2
            ? `Find your CGPA in the first column and read across for the percentage. For 8.5 CGPA, this formula gives ${formatPercentage(at85[0])}%.`
            : `Find your CGPA in the first column and read across to your board or university. The columns are different because each institution publishes its own formula. For CBSE, 8.5 CGPA is ${formatPercentage(at85[0])}%; for a university that uses CGPA × 10, it is ${formatPercentage(at85[1])}%.`)}
      </p>
      <div
        role="region"
        aria-label="CGPA to percentage chart, scrollable"
        tabIndex={0}
        className="max-h-96 overflow-auto rounded-lg border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700"
      >
        <table className="w-full text-sm">
          <caption className="sr-only">
            CGPA converted to percentage using the{" "}
            {Array.from(
              new Set(
                columns.flatMap((c) => c.names.filter((_, i) => !formulaIds || formulaIds.includes(c.ids[i]))),
              ),
            ).join(", ")}{" "}
            {formulaIds && formulaIds.length === 1 ? "formula" : "formulas"}
          </caption>
          <thead className="sticky top-0 bg-slate-50 text-left dark:bg-slate-800">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                CGPA
              </th>
              {columns.map((c) => (
                <th key={c.formula} scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                  {c.names.filter((_, i) => !formulaIds || formulaIds.includes(c.ids[i])).join(" / ")}
                  <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                    {c.formula}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.cgpa}>
                <th scope="row" className="px-3 py-1.5 text-left font-medium text-slate-900 dark:text-white">
                  {r.cgpa.toFixed(1)}
                </th>
                {r.percentages.map((p, i) => (
                  <td key={columns[i].formula} className="px-3 py-1.5 text-slate-700 dark:text-slate-200">
                    {formatPercentage(p)}%
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Percentages are rounded to two decimals. If your university isn&apos;t listed, use the
        calculator&apos;s &quot;Other&quot; option with the formula printed on your marksheet.
      </p>
    </section>
  );
}
