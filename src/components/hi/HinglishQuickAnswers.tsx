import type { HinglishItem } from "@/lib/hinglish";

/**
 * Short question-and-answer block written in Roman-script Hindi ("Hinglish"), placed inside a Hindi
 * page. It carries lang="hi-Latn" (Hindi in Latin script) so screen readers pronounce it as Hindi and
 * search engines know the language. The wording searchers type ("kitna hoga", "kaise nikale") appears
 * here because the surrounding page is in Devanagari. Items come from `src/lib/hinglish.ts`, whose
 * numbers are computed by the calculators' own functions.
 */
export function HinglishQuickAnswers({
  id,
  heading,
  intro,
  items,
}: {
  /** Unique id for the heading, used by aria-labelledby. */
  id: string;
  heading: string;
  intro: string;
  items: HinglishItem[];
}) {
  return (
    <section lang="hi-Latn" aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="text-xl font-semibold text-slate-900 dark:text-white">
        {heading}
      </h2>
      <p>{intro}</p>
      <dl className="space-y-3">
        {items.map((item) => (
          <div key={item.question} className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
            <dt className="font-medium text-slate-900 dark:text-white">{item.question}</dt>
            <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
