import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { CgpaCalculator } from "@/components/tools/CgpaCalculator";
import { CgpaChart } from "@/components/tools/CgpaChart";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { CGPA_FORMULAS, cgpaToPercentage, formatPercentage } from "@/lib/cgpa";
import { boardForFormula, cgpaBoardPath } from "@/lib/cgpa-boards";
import { getToolBySlug } from "@/lib/tools";

/** Worked example shown under each formula; computed so it can't drift from the calculator. */
const EXAMPLE_CGPA = 8.5;
const exampleFor = (offset: number, multiplier: number) => {
  const r = cgpaToPercentage(EXAMPLE_CGPA, offset, multiplier);
  return r.ok ? String(r.percentage) : "";
};

const tool = getToolBySlug("cgpa-to-percentage")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "CGPA to Percentage Calculator Free, CBSE/VTU",
  description:
    "Free CGPA to percentage calculator with official CBSE (× 9.5), VTU, GTU or Anna formulas, semester builder, reverse conversion and target SGPA. No sign-up.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I convert 9.8 CGPA into percentage?",
    answer:
      "It depends on your board: CBSE gives 9.8 × 9.5 = 93.1%, VTU's 2022 scheme and Anna University give 98%, VTU's 2015–2021 schemes give (9.8 − 0.75) × 10 = 90.5%, and GTU gives (9.8 − 0.5) × 10 = 93%. Enter 9.8 in the calculator above and choose your board for the figure that applies to you.",
  },
  {
    question: "How do I convert CBSE CGPA to percentage?",
    answer:
      "Multiply your CGPA by 9.5. For example, a CGPA of 8.4 is 8.4 × 9.5 = 79.8%. CBSE set out this indicative conversion in its Circular No. 24 of 2010.",
  },
  {
    question: "Why do different universities give different percentages?",
    answer:
      "Each board or university sets its own conversion rule. A CGPA of 8.2 is 82% under VTU's 2022 scheme but 74.5% under its 2015–2021 schemes, and 77.9% using the CBSE formula. Always use the formula your own institution publishes.",
  },
  {
    question: "Which VTU formula applies to me?",
    answer:
      "It depends on your admission year. Students on the 2022 scheme, whose subject codes start with B (such as BCS301), use CGPA × 10. Earlier schemes, with codes like 18CS32 or 21CS32, use (CGPA − 0.75) × 10.",
  },
  {
    question: "My university isn't listed. What should I do?",
    answer:
      "Choose 'Other' and enter the formula from your marksheet or university regulations. Most formulas take the form (CGPA − a number) × a multiplier, which the custom option supports.",
  },
  {
    question: "How do I calculate CGPA from semester SGPAs?",
    answer:
      "Weight each semester by its credits: CGPA = Σ(semester credits × SGPA) ÷ Σcredits. A plain average of SGPAs is wrong when semesters carry different credits. The builder above does this from subject credits and grade points, or add one row per semester.",
  },
  {
    question: "How do I convert percentage back to CGPA?",
    answer:
      "Use your board's formula in reverse: CBSE CGPA = percentage ÷ 9.5, GTU CGPA = percentage ÷ 10 + 0.5. The reverse box above uses the board you selected and warns you if the percentage is higher than that formula can produce (above 95% for CBSE).",
  },
  {
    question: "What SGPA do I need next semester to reach my target CGPA?",
    answer:
      "Needed SGPA = (target CGPA × total credits after next semester − current CGPA × credits done) ÷ next semester credits. The target planner above computes it and says plainly if the target is already secured or impossible even with a 10.",
  },
  {
    question: "Is my CGPA stored anywhere?",
    answer: "No. The conversion runs in your browser and nothing is sent to a server.",
  },
];

const howToSteps: string[] = [
  "Enter your CGPA on a 10-point scale.",
  "Choose your board or university (or 'Other' to enter a custom formula).",
  "Read the equivalent percentage, along with the formula and its source.",
  "Or use the builder: add subject credits and grade points per semester for SGPA and cumulative CGPA.",
  "Or enter a target CGPA to see the SGPA you need next semester.",
];

export default function CgpaToPercentagePage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="CGPA to Percentage Calculator"
        description="Convert CGPA to percentage with your board's official formula, build semester CGPA credit-wise, and plan the SGPA you need for a target."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Quick answer: convert 9.8 CGPA into percentage
            </h2>
            <p>
              A 9.8 CGPA is not one percentage — it depends on who awarded your grades:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              {CGPA_FORMULAS.map((f) => {
                const found = boardForFormula(f.id);
                // Link each board once (VTU has two schemes, one board page).
                const board = found && found.defaultFormulaId === f.id ? found : undefined;
                const r = cgpaToPercentage(9.8, f.offset, f.multiplier);
                return (
                  <li key={f.id}>
                    <strong>{f.short}:</strong> {r.ok ? formatPercentage(r.percentage) : ""}% ({f.formula})
                    {board ? (
                      <>
                        {" — "}
                        <Link href={cgpaBoardPath(board.slug)} className="text-blue-600 underline dark:text-blue-400">
                          {board.name} CGPA calculator
                        </Link>
                      </>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <p>
              For any other CGPA, use the calculator at the top of this page or the chart below —
              both use the same official formulas.
            </p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              One CGPA, several possible percentages
            </h2>
            <p>
              Job applications, bank and PSU exams and many admission forms ask for a percentage,
              but your marksheet shows a CGPA. There is no single national formula, so the right
              percentage depends on who awarded your grades. This calculator applies the formula
              published by CBSE and several major universities, and shows the source so you can
              check it.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Formulas used
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              {CGPA_FORMULAS.map((f) => {
                const board = boardForFormula(f.id);
                return (
                  <li key={f.id} id={f.id} className="scroll-mt-20">
                    <strong>{f.short}:</strong> {f.formula}. For example, {EXAMPLE_CGPA} CGPA is{" "}
                    {exampleFor(f.offset, f.multiplier)}%. Source: {f.source}.
                    {board ? (
                      <>
                        {" "}
                        <Link href={cgpaBoardPath(board.slug)} className="text-blue-600 underline dark:text-blue-400">
                          {board.name} CGPA to percentage page
                        </Link>
                        .
                      </>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <CgpaChart />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Building CGPA from subjects and semesters
            </h2>
            <p>
              A semester&apos;s SGPA weights every subject by its credits — a 4-credit subject moves
              your SGPA twice as much as a 2-credit one — and your cumulative CGPA weights every
              semester by its total credits. Averaging SGPAs directly understates heavy semesters.
              The builder on this page adds subjects and semesters row by row, and the target
              planner answers the follow-up question: what SGPA next semester reaches the CGPA you
              want, and is it still possible at all?
            </p>
            <p lang="hi">
              यह कैलकुलेटर{" "}
              <Link href="/hi/tools/cgpa-to-percentage" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
            <p>
              For the reasoning behind these formulas and worked examples, read{" "}
              <a href="/guides/how-to-convert-cgpa-to-percentage" className="text-blue-600 underline">
                why every board&apos;s CGPA formula differs
              </a>
              . Need a general percentage calculation instead — marks out of a total, or a
              percentage increase? Use the{" "}
              <Link href="/tools/percentage-calculator" className="text-blue-600 underline dark:text-blue-400">
                percentage calculator
              </Link>
              .
            </p>
          </>
        }
        faqs={faqs}
      >
        <CgpaCalculator />
      </ToolPage>
    </>
  );
}
