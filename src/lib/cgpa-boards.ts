/**
 * Per-board CGPA pages: /tools/cgpa-to-percentage/<slug>.
 *
 * Why these three: Search Console (Oct–Dec 2026) shows people searching "cbse cgpa to percentage",
 * "cgpa to percentage gtu" and "vtu cgpa to percentage". Anna University had no searches, so it has no
 * page yet; add one only when there is evidence, and only with a formula traced to an official
 * document (see src/lib/cgpa.ts). Everything stated here comes from facts already verified for the
 * calculator and the guide; every figure is computed by `cgpaToPercentage`, so the text cannot
 * disagree with the calculator.
 */
import { cgpaToPercentage, formatPercentage, getFormula } from "@/lib/cgpa";

export interface CgpaBoardFaq {
  question: string;
  answer: string;
}

export interface CgpaBoard {
  /** URL segment: /tools/cgpa-to-percentage/<slug>. */
  slug: string;
  /** Short name for links and breadcrumbs. */
  name: string;
  /** Formulas (ids in CGPA_FORMULAS) this board uses. */
  formulaIds: string[];
  /** Formula the calculator opens with. */
  defaultFormulaId: string;
  /** H1. */
  title: string;
  /** <title> text, at most 48 characters (see seo-metadata.test.ts). */
  metaTitle: string;
  description: string;
  keywords: string[];
  intro: string;
  /** Board-specific paragraphs shown under the formulas. */
  notes: string[];
  faqs: CgpaBoardFaq[];
  /** ISO date of the last meaningful change (sitemap lastmod). */
  lastModified: string;
}

/** Percentage for a CGPA under a formula, formatted without trailing zeros ("79.8", "90.25", "85"). */
function pct(formulaId: string, cgpa: number): string {
  const f = getFormula(formulaId);
  if (!f) throw new Error(`Unknown CGPA formula "${formulaId}"`);
  const r = cgpaToPercentage(cgpa, f.offset, f.multiplier);
  if (!r.ok) throw new Error(r.error);
  return formatPercentage(r.percentage);
}

const NOT_A_CERTIFICATE =
  "A calculator result is not a certificate. If a form asks for an official conversion certificate, request it from your own institution, and use the formula printed on your marksheet if there is one.";

export const CGPA_BOARDS: CgpaBoard[] = [
  {
    slug: "cbse",
    name: "CBSE",
    formulaIds: ["cbse"],
    defaultFormulaId: "cbse",
    title: "CBSE CGPA to Percentage Calculator (CGPA × 9.5)",
    metaTitle: "CBSE CGPA to Percentage Calculator: CGPA × 9.5",
    description:
      "Convert CBSE CGPA to percentage with CBSE's formula, CGPA × 9.5, from Circular No. 24 (2010). Free calculator with a chart from 4.0 to 10.0.",
    keywords: ["cbse cgpa to percentage", "convert cgpa to percentage cbse", "cbse cgpa to percentage conversion", "cgpa × 9.5"],
    intro:
      "To convert a CBSE CGPA to a percentage, multiply it by 9.5. CBSE set out this formula as an indicative conversion in Circular No. 24 of 2010, when it introduced grading. Enter your CGPA below.",
    notes: [
      "The 9.5 comes from CBSE's own results. Students in the top grade band (91–100 marks, grade point 10) had averaged about 95 marks, and 95 ÷ 10 = 9.5. That also means the highest possible percentage under this formula is 95%, not 100%.",
      "The formula is indicative: it is a guide, not a certificate. If your school, college or employer states another method, or your institution issues its own conversion, use that one.",
    ],
    faqs: [
      {
        question: "How do I convert CBSE CGPA to percentage?",
        answer: `Multiply your CGPA by 9.5. For example, a CGPA of 8.4 is 8.4 × 9.5 = ${pct("cbse", 8.4)}%.`,
      },
      {
        question: "What is 9.5 CGPA in percentage for CBSE?",
        answer: `9.5 × 9.5 = ${pct("cbse", 9.5)}%. The same formula gives ${pct("cbse", 10)}% for a CGPA of 10, which is the highest possible result.`,
      },
      {
        question: "Why is the highest CBSE percentage 95% and not 100%?",
        answer:
          "The multiplier 9.5 comes from the average (about 95 marks) of students in the top grade band, whose grade point is 10. So a CGPA of 10 converts to 95%.",
      },
      {
        question: "Can I use CGPA × 9.5 for my university CGPA?",
        answer: `Only if your university says so. VTU, GTU and Anna University each publish their own formula: for an 8.2 CGPA, CBSE gives ${pct("cbse", 8.2)}%, VTU's 2022 scheme ${pct("vtu-2022", 8.2)}% and GTU ${pct("gtu", 8.2)}%. Use the one your institution publishes.`,
      },
      {
        question: "Is my CGPA stored anywhere?",
        answer: "No. The conversion runs in your browser and nothing is sent to a server.",
      },
    ],
    lastModified: "2026-12-13",
  },
  {
    slug: "vtu",
    name: "VTU",
    formulaIds: ["vtu-2022", "vtu-2015-2021"],
    defaultFormulaId: "vtu-2022",
    title: "VTU CGPA to Percentage Calculator (2022 and Earlier Schemes)",
    metaTitle: "VTU CGPA to Percentage Calculator (All Schemes)",
    description:
      "Convert VTU CGPA to percentage: CGPA × 10 for the 2022 scheme and (CGPA − 0.75) × 10 for the 2015–2021 schemes. Free calculator with a chart.",
    keywords: ["vtu cgpa to percentage", "vtu cgpa to percentage formula", "vtu 2022 scheme cgpa to percentage", "vtu cgpa to percentage conversion"],
    intro:
      "VTU uses two formulas, and which one applies depends on your scheme. Students on the 2022 scheme, whose subject codes start with B (such as BCS301), use CGPA × 10. Earlier schemes, with codes like 18CS32 or 21CS32, use (CGPA − 0.75) × 10.",
    notes: [
      `For the same CGPA, the 2015–2021 formula gives a percentage 7.5 points lower than the 2022 formula. For example, 8.2 CGPA is ${pct("vtu-2022", 8.2)}% on the 2022 scheme and ${pct("vtu-2015-2021", 8.2)}% on the 2015–2021 schemes, which can decide whether you clear a cut-off. Check the subject codes on your marksheet before you fill in a form.`,
    ],
    faqs: [
      {
        question: "Which VTU formula applies to me?",
        answer:
          "It depends on your admission year. Students on the 2022 scheme, whose subject codes start with B (such as BCS301), use CGPA × 10. Earlier schemes, with codes like 18CS32 or 21CS32, use (CGPA − 0.75) × 10.",
      },
      {
        question: "What is 8.5 CGPA in VTU percentage?",
        answer: `On the 2022 scheme it is 8.5 × 10 = ${pct("vtu-2022", 8.5)}%. On the 2015–2021 schemes it is (8.5 − 0.75) × 10 = ${pct("vtu-2015-2021", 8.5)}%.`,
      },
      {
        question: "Why do the two VTU formulas differ by 7.5 points?",
        answer:
          "The 2015–2021 schemes subtract 0.75 from the CGPA before multiplying by 10, and the 2022 scheme does not. Subtracting 0.75 and multiplying by 10 lowers the result by 7.5 points for the same CGPA.",
      },
      {
        question: "What if a form asks for a VTU conversion certificate?",
        answer: NOT_A_CERTIFICATE,
      },
      {
        question: "Is my CGPA stored anywhere?",
        answer: "No. The conversion runs in your browser and nothing is sent to a server.",
      },
    ],
    lastModified: "2026-12-13",
  },
  {
    slug: "gtu",
    name: "GTU",
    formulaIds: ["gtu"],
    defaultFormulaId: "gtu",
    title: "GTU CGPA to Percentage Calculator: (CGPA − 0.5) × 10",
    metaTitle: "GTU CGPA to Percentage: (CGPA − 0.5) × 10",
    description:
      "Convert GTU CGPA or CPI to percentage with GTU's formula, (CGPA − 0.5) × 10, from Academic Council Notification 1/2012. Free, with a chart.",
    keywords: ["gtu cgpa to percentage", "cgpa to percentage gtu", "gtu cpi to percentage", "gtu cgpa to percentage formula"],
    intro:
      "Gujarat Technological University (GTU) converts a CGPA to a percentage with (CGPA − 0.5) × 10, from its Academic Council Notification 1/2012. Enter your CGPA or CPI below.",
    notes: [
      `For example, a 7.62 CPI is (7.62 − 0.5) × 10 = ${pct("gtu", 7.62)}%. At the top of the scale a CGPA of 10 converts to ${pct("gtu", 10)}%.`,
    ],
    faqs: [
      {
        question: "How do I convert GTU CGPA to percentage?",
        answer: `Subtract 0.5 from your CGPA and multiply by 10. For example, 8.2 CGPA is (8.2 − 0.5) × 10 = ${pct("gtu", 8.2)}%.`,
      },
      {
        question: "What is 8 CGPA in GTU percentage?",
        answer: `(8 − 0.5) × 10 = ${pct("gtu", 8)}%.`,
      },
      {
        question: "How is the GTU conversion different from CBSE's?",
        answer: `GTU subtracts 0.5 and multiplies by 10, while CBSE multiplies by 9.5. For an 8.2 CGPA, GTU gives ${pct("gtu", 8.2)}% and CBSE gives ${pct("cbse", 8.2)}%. Use the formula of the institution that awarded your grades.`,
      },
      {
        question: "What if a form asks for a GTU conversion certificate?",
        answer: NOT_A_CERTIFICATE,
      },
      {
        question: "Is my CGPA stored anywhere?",
        answer: "No. The conversion runs in your browser and nothing is sent to a server.",
      },
    ],
    lastModified: "2026-12-13",
  },
];

export const CGPA_BOARD_BASE = "/tools/cgpa-to-percentage";

export function getCgpaBoard(slug: string): CgpaBoard | undefined {
  return CGPA_BOARDS.find((b) => b.slug === slug);
}

export function cgpaBoardPath(slug: string): string {
  return `${CGPA_BOARD_BASE}/${slug}`;
}

export function getCgpaBoardRoutes(): string[] {
  return CGPA_BOARDS.map((b) => cgpaBoardPath(b.slug));
}

/** The board page that explains a formula, or undefined when it has none (Anna University). */
export function boardForFormula(formulaId: string): CgpaBoard | undefined {
  return CGPA_BOARDS.find((b) => b.formulaIds.includes(formulaId));
}
