import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getGuideBySlug, getRelatedGuides } from "@/lib/guides";
import { findHindiPage } from "@/lib/hindi";
import { getHindiGuideCopy } from "@/lib/hindi-guides";

/**
 * Hindi guide page, driven by src/lib/hindi-guides.ts: worked-example figures
 * are computed with the same libs as the calculators and sourced facts match
 * the English guide; only prose is translated (drafted Hindi — not
 * native-reviewed).
 */

export function hindiGuideMetadata(slug: string): Metadata {
  const copy = getHindiGuideCopy(slug)!;
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.description,
    path: `/hi/guides/${slug}`,
    keywords: copy.keywords,
  });
}

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export function HindiGuidePage({ slug }: { slug: string }) {
  const guide = getGuideBySlug(slug)!;
  const copy = getHindiGuideCopy(slug)!;
  const englishPath = `/guides/${slug}`;
  const path = `/hi${englishPath}`;
  const related = getRelatedGuides(slug);

  return (
    <>
      <ArticleJsonLd
        title={copy.title}
        description={copy.description}
        path={path}
        datePublished={guide.datePublished}
        dateModified={guide.lastModified}
        faqs={copy.faqs}
        inLanguage="hi"
      />
      <HindiToolPage
        shareHeading="इस गाइड को शेयर करें"
        title={copy.title}
        description={copy.description}
        path={path}
        englishPath={englishPath}
        hub={{ name: "गाइड", href: "/guides" }}
        faqs={copy.faqs}
        privacyText="यह पेज सिर्फ़ जानकारी के लिए है; इसमें कुछ भी डाला या सेव नहीं होता। जुड़ा टूल भी आपके ब्राउज़र में ही चलता है।"
        explainer={
          <>
            {copy.sections.map((section) => (
              <div key={section.heading} className="space-y-3">
                <h2 className={h2}>{section.heading}</h2>
                {section.paragraphs?.map((p) => <p key={p}>{p}</p>)}
                {section.bullets ? (
                  <ul className="list-disc space-y-1 pl-5">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : null}
                {section.ordered ? (
                  <ol className="list-decimal space-y-1 pl-5">
                    {section.ordered.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ol>
                ) : null}
              </div>
            ))}

            <p>
              अपने आँकड़ों पर आज़माएँ:{" "}
              <Link href={copy.toolHref} className={link}>
                {copy.toolLabel}
              </Link>{" "}
              — मुफ़्त, और कुछ अपलोड नहीं होता।
            </p>

            <HinglishQuickAnswers
              id={`hinglish-guide-${slug}`}
              heading="Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab."
              items={copy.hinglish}
            />

            {related.length ? (
              <p>
                संबंधित गाइड:{" "}
                {related.map((rel, i) => {
                  const hasHindi = !!findHindiPage(`/guides/${rel.slug}`);
                  return (
                    <span key={rel.slug}>
                      {i > 0 ? " · " : ""}
                      <Link href={hasHindi ? `/hi/guides/${rel.slug}` : `/guides/${rel.slug}`} className={link}>
                        {rel.title}
                        {hasHindi ? " (हिंदी में)" : " (अंग्रेज़ी में)"}
                      </Link>
                    </span>
                  );
                })}
              </p>
            ) : null}
          </>
        }
      >
        <div className="space-y-3">
          <p className="font-medium text-slate-900 dark:text-white">परिणाम: {copy.summary}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <Link href={copy.toolHref} className={link}>
              {copy.toolLabel}
            </Link>{" "}
            — मुफ़्त, और कुछ अपलोड नहीं होता।
          </p>
        </div>
      </HindiToolPage>
    </>
  );
}
