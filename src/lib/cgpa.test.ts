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
import { percentageToCgpa, semesterSgpa, cumulativeCgpa, neededSgpa } from "./cgpa";

describe("percentageToCgpa (reverse)", () => {
  it("inverts CBSE x9.5", () => {
    expect(percentageToCgpa(85.5, 0, 9.5)).toEqual({ ok: true, cgpa: 9 });
  });
  it("inverts GTU (CGPA-0.5)x10", () => {
    expect(percentageToCgpa(77, 0.5, 10)).toEqual({ ok: true, cgpa: 8.2 });
  });
  it("rejects a percentage above the formula maximum instead of CGPA > 10", () => {
    const r = percentageToCgpa(98, 0, 9.5);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/95%/);
  });
  it("round-trips with cgpaToPercentage", () => {
    const fwd = cgpaToPercentage(8.2, 0.75, 10);
    expect(fwd.ok && percentageToCgpa(fwd.percentage, 0.75, 10)).toEqual({ ok: true, cgpa: 8.2 });
  });
});

describe("credit-weighted builder", () => {
  it("weights subjects by credits for SGPA", () => {
    // (4*9 + 4*8 + 3*10 + 2*7) / 13 = 112/13 = 8.62
    expect(semesterSgpa([
      { credits: 4, gradePoint: 9 }, { credits: 4, gradePoint: 8 },
      { credits: 3, gradePoint: 10 }, { credits: 2, gradePoint: 7 },
    ])).toEqual({ ok: true, value: 8.62, totalCredits: 13 });
  });
  it("weights semesters by credits for CGPA (not a plain average)", () => {
    // (20*9 + 10*6)/30 = 8, plain average would be 7.5
    expect(cumulativeCgpa([{ credits: 20, sgpa: 9 }, { credits: 10, sgpa: 6 }]))
      .toEqual({ ok: true, value: 8, totalCredits: 30 });
  });
  it("validates credits and grade points", () => {
    expect(semesterSgpa([{ credits: 0, gradePoint: 9 }]).ok).toBe(false);
    expect(semesterSgpa([{ credits: 4, gradePoint: 11 }]).ok).toBe(false);
    expect(semesterSgpa([]).ok).toBe(false);
  });
});

describe("neededSgpa (target planning)", () => {
  it("computes the SGPA needed next semester", () => {
    // (8.5*80 - 8*60)/20 = 10
    expect(neededSgpa({ currentCgpa: 8, creditsDone: 60, targetCgpa: 8.5, nextCredits: 20 }))
      .toEqual({ ok: true, needed: 10, status: "achievable" });
    // (8.2*80 - 8*60)/20 = 8.8
    expect(neededSgpa({ currentCgpa: 8, creditsDone: 60, targetCgpa: 8.2, nextCredits: 20 }))
      .toEqual({ ok: true, needed: 8.8, status: "achievable" });
  });
  it("flags impossible and already-met targets", () => {
    expect(neededSgpa({ currentCgpa: 7, creditsDone: 100, targetCgpa: 9, nextCredits: 20 }))
      .toMatchObject({ ok: true, status: "impossible" });
    expect(neededSgpa({ currentCgpa: 9, creditsDone: 100, targetCgpa: 7, nextCredits: 20 }))
      .toMatchObject({ ok: true, status: "already-met" });
  });
  it("validates inputs", () => {
    expect(neededSgpa({ currentCgpa: 11, creditsDone: 60, targetCgpa: 8.5, nextCredits: 20 }).ok).toBe(false);
    expect(neededSgpa({ currentCgpa: 8, creditsDone: 60, targetCgpa: 8.5, nextCredits: 0 }).ok).toBe(false);
  });
});
