import { describe, it, expect } from "vitest";
import { buildCgpaChart, CGPA_FORMULAS, cgpaToPercentage, formatPercentage, getChartColumns, getFormula } from "./cgpa";

const convert = (id: string, cgpa: number) => {
  const f = getFormula(id)!;
  return cgpaToPercentage(cgpa, f.offset, f.multiplier);
};
const pct = (id: string, cgpa: number) => {
  const r = convert(id, cgpa);
  if (!r.ok) throw new Error(r.error);
  return r.percentage;
};

describe("CGPA to percentage", () => {
  // Expected values are the worked examples published alongside each formula.
  it("CBSE: CGPA × 9.5 (8.4 → 79.8%, 8.0 → 76%, 10 → 95%)", () => {
    expect(pct("cbse", 8.4)).toBe(79.8);
    expect(pct("cbse", 8)).toBe(76);
    expect(pct("cbse", 10)).toBe(95);
  });

  it("VTU: 8.2 is 82% on the 2022 scheme but 74.5% on 2015–2021", () => {
    expect(pct("vtu-2022", 8.2)).toBe(82);
    expect(pct("vtu-2015-2021", 8.2)).toBe(74.5);
  });

  it("GTU: (CGPA − 0.5) × 10 (7.62 → 71.2%)", () => {
    expect(pct("gtu", 7.62)).toBe(71.2);
  });

  it("Anna University: CGPA × 10", () => {
    expect(pct("anna", 8.35)).toBe(83.5);
  });

  // Figures quoted in the "how to convert CGPA to percentage" guide.
  it("matches the guide's 8.2 comparison", () => {
    expect([pct("cbse", 8.2), pct("vtu-2022", 8.2), pct("vtu-2015-2021", 8.2), pct("gtu", 8.2)])
      .toEqual([77.9, 82, 74.5, 77]);
  });

  it("avoids floating-point noise", () => {
    expect(pct("cbse", 7.3)).toBe(69.35); // 7.3 × 9.5 = 69.35, not 69.34999…
  });

  it("clamps to 0–100 (a low CGPA can't go negative with an offset)", () => {
    expect(pct("vtu-2015-2021", 0.5)).toBe(0);
    expect(cgpaToPercentage(10, 0, 11)).toEqual({ ok: true, percentage: 100 });
  });

  it("supports a custom formula", () => {
    expect(cgpaToPercentage(8, 0.5, 10)).toEqual({ ok: true, percentage: 75 });
  });

  it.each([-1, 10.1, NaN])("rejects an out-of-range CGPA (%s)", (cgpa) => {
    expect(cgpaToPercentage(cgpa, 0, 9.5).ok).toBe(false);
  });

  it("rejects an invalid custom formula", () => {
    expect(cgpaToPercentage(8, 0, 0).ok).toBe(false);
    expect(cgpaToPercentage(8, -1, 10).ok).toBe(false);
  });

  it("every formula has a source and a unique id", () => {
    const ids = CGPA_FORMULAS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of CGPA_FORMULAS) expect(f.source.length).toBeGreaterThan(0);
  });
});

describe("CGPA chart (lib)", () => {
  const rows = buildCgpaChart();
  const row = (cgpa: number) => rows.find((r) => r.cgpa === cgpa)!;

  it("has one column per distinct formula, with VTU 2022 and Anna University sharing CGPA × 10", () => {
    const cols = getChartColumns();
    expect(cols.map((c) => c.formula)).toEqual([
      "CGPA × 9.5",
      "CGPA × 10",
      "(CGPA − 0.75) × 10",
      "(CGPA − 0.5) × 10",
    ]);
    expect(cols[1].names).toEqual(["VTU 2022", "Anna University"]);
    // Every formula in the registry appears in exactly one column.
    expect(cols.flatMap((c) => c.ids).sort()).toEqual(CGPA_FORMULAS.map((f) => f.id).sort());
  });

  it("covers 4.0 to 10.0 in exact 0.1 steps (61 rows, no floating-point drift)", () => {
    expect(rows).toHaveLength(61);
    expect(rows[0].cgpa).toBe(4);
    expect(rows[60].cgpa).toBe(10);
    expect(rows.map((r) => r.cgpa)).toEqual(Array.from({ length: 61 }, (_, i) => (40 + i) / 10));
  });

  // Hand-computed: CBSE ×9.5, ×10, (−0.75)×10, (−0.5)×10.
  it.each([
    [4.0, [38, 40, 32.5, 35]],
    [8.5, [80.75, 85, 77.5, 80]],
    [9.0, [85.5, 90, 82.5, 85]],
    [9.8, [93.1, 98, 90.5, 93]],
    [10, [95, 100, 92.5, 95]],
  ])("CGPA %s → CBSE / ×10 / VTU 2015–21 / GTU", (cgpa, expected) => {
    expect(row(cgpa as number).percentages).toEqual(expected);
  });

  it("never disagrees with the calculator function", () => {
    const cols = getChartColumns();
    for (const r of rows) {
      cols.forEach((c, i) => {
        const direct = cgpaToPercentage(r.cgpa, c.offset, c.multiplier);
        expect(direct.ok && direct.percentage).toBe(r.percentages[i]);
      });
    }
  });

  it("formats without trailing zeros", () => {
    expect(formatPercentage(80.75)).toBe("80.75");
    expect(formatPercentage(85)).toBe("85");
    expect(formatPercentage(79.8)).toBe("79.8");
    expect(formatPercentage(38.95)).toBe("38.95");
  });
});