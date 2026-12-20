import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PrivacyBadge } from "@/components/PrivacyBadge";
import { CgpaCalculator } from "@/components/tools/CgpaCalculator";
import { CgpaChart } from "@/components/tools/CgpaChart";
import { MoreTools } from "@/components/tools/MoreTools";
import { ShareButtons } from "@/components/tools/ShareButtons";
import { RelatedGuides } from "@/components/guides/RelatedGuides";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getFormula, cgpaToPercentage, formatPercentage } from "@/lib/cgpa";
import { CGPA_BOARDS, cgpaBoardPath, getCgpaBoard } from "@/lib/cgpa-boards";

export const dynamicParams = false;

export function generateStaticParams() {
  return CGPA_BOARDS.map((b) => ({ board: b.slug }));
}

type Props = { params: Promise<{ board: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const board = getCgpaBoard((await params).board);
  if (!board) return {};
  return buildMetadata({
    title: board.metaTitle,
    description: board.description,
    path: cgpaBoardPath(board.slug),
    keywords: board.keywords,
  });
}

const EXAMPLE_CGPA = 8.5;

export default async function CgpaBoardPage({ params }: Props) {
  const board = getCgpaBoard((await params).board);
  if (!board) notFound();

  const path = cgpaBoardPath(board.slug);
  const formulas = board.formulaIds.map((id) => getFormula(id)!);
  const others = CGPA_BOARDS.filter((b) => b.slug !== board.slug);
  const howToSteps = [
    `Enter your CGPA on a 10-point scale.`,
    board.formulaIds.length > 1
      ? `Choose the ${board.name} scheme that matches your subject codes.`
      : `Check that ${board.name} is selected (it is by default).`,
    `Read the percentage, with the formula and its source.`,
  ];

  return (
    <>
      <ToolJsonLd
        name={board.title}
        description={board.description}
        path={path}
        faqs={board.faqs}
        howToSteps={howToSteps}
      />
      <Container className="py-8">
        <article className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Calculators", href: "/calculators" },
              { name: "CGPA to Percentage", href: "/tools/cgpa-to-percentage" },
              { name: board.name },
            ]}
          />
          <header className="mb-4">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{board.title}</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">{board.intro}</p>
          </header>

          <div className="mb-6">
            <PrivacyBadge />
          </div>

          <section
            aria-label={`${board.name} CGPA quick answer`}
            className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-950/30"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Quick answer
            </h2>
            <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200">
              {formulas.map((formula) => {
                const at85 = cgpaToPercentage(8.5, formula.offset, formula.multiplier);
                const at98 = cgpaToPercentage(9.8, formula.offset, formula.multiplier);
                return (
                  <li key={formula.id}>
                    <strong>{formula.short}:</strong> percentage = {formula.formula}. So 8.5 CGPA
                    is {at85.ok ? formatPercentage(at85.percentage) : ""}% and 9.8 CGPA is{" "}
                    {at98.ok ? formatPercentage(at98.percentage) : ""}%.
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Enter your own CGPA in the calculator below — it already uses the {board.name}{" "}
              formula. The same calculator also builds semester CGPA from subject credits and
              grade points, converts percentage back to CGPA, and works out the SGPA you need
              next semester for a target CGPA.
            </p>
          </section>

          <section
            aria-label={`${board.name} CGPA to percentage calculator`}
            className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900"
          >
            <CgpaCalculator initialFormulaId={board.defaultFormulaId} />
          </section>

          <section className="prose-tool mb-10 space-y-4 text-slate-700 dark:text-slate-300">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {board.name} formula{formulas.length > 1 ? "s" : ""}
            </h2>
            <ul className="list-disc space-y-2 pl-6">
              {formulas.map((f) => {
                const r = cgpaToPercentage(EXAMPLE_CGPA, f.offset, f.multiplier);
                return (
                  <li key={f.id} id={f.id} className="scroll-mt-20">
                    <strong>{f.label}:</strong> {f.formula}. For example, {EXAMPLE_CGPA} CGPA is{" "}
                    {r.ok ? formatPercentage(r.percentage) : ""}%. Source: {f.source}.
                  </li>
                );
              })}
            </ul>
            {board.notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
            <CgpaChart
              formulaIds={board.formulaIds}
              heading={`${board.name} CGPA to percentage chart (4.0 to 10.0)`}
              intro={`Find your CGPA in the first column and read across for the ${board.name} percentage. Values come from the same formula as the calculator above.`}
            />
          </section>

          <section aria-labelledby="faq-heading" className="mb-10">
            <h2 id="faq-heading" className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
              Frequently asked questions
            </h2>
            <dl className="space-y-4">
              {board.faqs.map((faq) => (
                <div key={faq.question} className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                  <dt className="font-medium text-slate-900 dark:text-white">{faq.question}</dt>
                  <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="other-boards-heading" className="mb-10 border-t border-slate-200 pt-8 dark:border-slate-700">
            <h2 id="other-boards-heading" className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
              Another board or university?
            </h2>
            <ul className="flex flex-wrap gap-3">
              {others.map((b) => (
                <li key={b.slug}>
                  <Link
                    href={cgpaBoardPath(b.slug)}
                    className="inline-flex rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-blue-950/30"
                  >
                    {b.name} CGPA to percentage
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/tools/cgpa-to-percentage"
                  className="inline-flex rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-blue-950/30"
                >
                  All boards, Anna University and custom formulas
                </Link>
              </li>
            </ul>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              Want to understand why boards use different formulas? Read{" "}
              <Link
                href="/guides/how-to-convert-cgpa-to-percentage"
                className="text-blue-600 underline dark:text-blue-400"
              >
                why every board&apos;s CGPA formula differs
              </Link>
              . For marks out of a total or a percentage change, use the{" "}
              <Link
                href="/tools/percentage-calculator"
                className="text-blue-600 underline dark:text-blue-400"
              >
                percentage calculator
              </Link>
              .
            </p>
          </section>

          <ShareButtons title={board.title} path={path} />
          <MoreTools currentSlug="cgpa-to-percentage" />
          <RelatedGuides toolSlug="cgpa-to-percentage" />
        </article>
      </Container>
    </>
  );
}
