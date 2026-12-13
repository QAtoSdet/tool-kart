import { describe, expect, it } from "vitest";
import { CGPA_FORMULAS, buildCgpaChart, getChartColumns } from "./cgpa";
import {
  CGPA_BOARDS,
  boardForFormula,
  cgpaBoardPath,
  getCgpaBoard,
  getCgpaBoardRoutes,
} from "./cgpa-boards";

const board = (slug: string) => {
  const b = getCgpaBoard(slug);
  if (!b) throw new Error(`no board "${slug}"`);
  return b;
};
const faq = (slug: string, startsWith: string) => {
  const f = board(slug).faqs.find((x) => x.question.startsWith(startsWith));
  if (!f) throw new Error(`${slug}: no FAQ starting with "${startsWith}"`);
  return f.answer;
};

describe("CGPA board registry", () => {
  it("has unique slugs and routes under /tools/cgpa-to-percentage", () => {
    expect(new Set(CGPA_BOARDS.map((b) => b.slug)).size).toBe(CGPA_BOARDS.length);
    expect(getCgpaBoardRoutes()).toEqual(CGPA_BOARDS.map((b) => `/tools/cgpa-to-percentage/${b.slug}`));
    expect(cgpaBoardPath("cbse")).toBe("/tools/cgpa-to-percentage/cbse");
  });

  it("only refers to formulas that exist, and opens on one of its own formulas", () => {
    const ids = CGPA_FORMULAS.map((f) => f.id);
    for (const b of CGPA_BOARDS) {
      expect(b.formulaIds.length).toBeGreaterThan(0);
      for (const id of b.formulaIds) expect(ids).toContain(id);
      expect(b.formulaIds).toContain(b.defaultFormulaId);
    }
  });

  it("covers the boards people search for, and none without evidence (no Anna University page yet)", () => {
    expect(CGPA_BOARDS.map((b) => b.slug).sort()).toEqual(["cbse", "gtu", "vtu"]);
    expect(boardForFormula("anna")).toBeUndefined();
    expect(boardForFormula("vtu-2022")?.slug).toBe("vtu");
    expect(boardForFormula("vtu-2015-2021")?.slug).toBe("vtu");
    expect(boardForFormula("gtu")?.slug).toBe("gtu");
  });

  it("keeps the <title> short enough for the 60-character limit with the site suffix", () => {
    for (const b of CGPA_BOARDS) expect(b.metaTitle.length).toBeLessThanOrEqual(48);
  });

  it("states a source for every formula it uses, in its own text", () => {
    for (const b of CGPA_BOARDS) {
      for (const id of b.formulaIds) {
        const f = CGPA_FORMULAS.find((x) => x.id === id)!;
        expect(f.source.length).toBeGreaterThan(5);
      }
    }
  });
});

// Hand-computed: the figures in the text are checked against arithmetic, not against the function
// that produced them.
describe("CBSE page figures", () => {
  it("8.4 → 79.8%, 9.5 → 90.25%, 10 → 95%", () => {
    expect(faq("cbse", "How do I convert")).toContain("8.4 × 9.5 = 79.8%");
    expect(faq("cbse", "What is 9.5 CGPA")).toContain("9.5 × 9.5 = 90.25%");
    expect(faq("cbse", "What is 9.5 CGPA")).toContain("95% for a CGPA of 10");
  });

  it("compares an 8.2 CGPA across boards: CBSE 77.9, VTU 2022 82, GTU 77", () => {
    const a = faq("cbse", "Can I use");
    expect(a).toContain("CBSE gives 77.9%");
    expect(a).toContain("VTU's 2022 scheme 82%");
    expect(a).toContain("GTU 77%");
  });
});

describe("VTU page figures", () => {
  it("8.5 CGPA: 85% on the 2022 scheme, 77.5% on 2015–2021", () => {
    const a = faq("vtu", "What is 8.5");
    expect(a).toContain("8.5 × 10 = 85%");
    expect(a).toContain("(8.5 − 0.75) × 10 = 77.5%");
  });

  it("8.2 CGPA: 82% vs 74.5%, which is the 7.5-point gap stated on the page", () => {
    expect(board("vtu").notes.join(" ")).toContain("82% on the 2022 scheme and 74.5% on the 2015–2021 schemes");
    // 82 − 74.5 = 7.5
    expect(faq("vtu", "Why do the two")).toContain("7.5 points");
  });
});

describe("GTU page figures", () => {
  it("7.62 CPI → 71.2% and a CGPA of 10 → 95%", () => {
    const notes = board("gtu").notes.join(" ");
    expect(notes).toContain("(7.62 − 0.5) × 10 = 71.2%");
    expect(notes).toContain("CGPA of 10 converts to 95%");
  });

  it("8.2 → 77% and 8 → 75%", () => {
    expect(faq("gtu", "How do I convert")).toContain("(8.2 − 0.5) × 10 = 77%");
    expect(faq("gtu", "What is 8 CGPA")).toContain("(8 − 0.5) × 10 = 75%");
  });

  it("compares GTU 77% with CBSE 77.9% for an 8.2 CGPA", () => {
    const a = faq("gtu", "How is the GTU");
    expect(a).toContain("GTU gives 77%");
    expect(a).toContain("CBSE gives 77.9%");
  });
});

describe("conversion-certificate answers don't claim an institution issues one", () => {
  it("say a calculator is not a certificate and send people to their own institution", () => {
    for (const slug of ["vtu", "gtu"]) {
      const a = faq(slug, "What if a form asks");
      expect(a).toMatch(/not a certificate/);
      expect(a).toMatch(/your own institution/);
    }
  });
});

describe("buildCgpaChart with a column subset", () => {
  it("computes only the requested columns, in order", () => {
    const columns = getChartColumns().filter((c) => c.ids.includes("gtu"));
    expect(columns).toHaveLength(1);
    const rows = buildCgpaChart(4, 10, 0.1, columns);
    expect(rows).toHaveLength(61);
    expect(rows.every((r) => r.percentages.length === 1)).toBe(true);
    expect(rows.find((r) => r.cgpa === 8.2)!.percentages).toEqual([77]);
  });
});
