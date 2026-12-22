import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { WordCounter } from "@/components/tools/WordCounter";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("word-counter")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Word Counter — Density, Readability, Hindi",
  description:
    "Free word counter: keyword density, readability estimate, reading/speaking time, platform limits. Counts Hindi correctly. Private.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "Does it count Hindi / Devanagari text correctly?",
    answer:
      "Yes. Words split on spaces, the Hindi danda (।) ends a sentence, and the “visible chars” count is grapheme-aware — a conjunct like क्ष counts as one visible character, not three code units. Keyword density also works on Hindi text. Only the readability score is English-only, because the Flesch formulas were built for English.",
  },
  {
    question: "What is keyword density?",
    answer:
      "How often a word or two-word phrase appears as a share of all words. The table shows your most repeated words and phrases with their density, optionally excluding English stop words (the, and, of…). It helps check a blog post or product page actually uses its target phrase — without stuffing it.",
  },
  {
    question: "How are reading and speaking time estimated?",
    answer:
      "Reading time assumes about 200 words per minute; speaking time about 130 words per minute, a typical presentation pace. Both are estimates — your audience and material will vary.",
  },
  {
    question: "Which character limits are shown?",
    answer:
      "Stable, widely published ones: one SMS segment (160 characters, or 70 for Hindi/Unicode text), an X post (280), a meta description (~160 display guideline, not a hard limit) and an Instagram caption (2,200). Counts update live as you type.",
  },
  {
    question: "Is my text sent anywhere? Can I open a file?",
    answer:
      "No — counting happens entirely in your browser, including when you open a .txt file, which is read locally and never uploaded. There is also a case converter and find-and-replace for quick clean-ups.",
  },
];

const howToSteps: string[] = [
  "Type, paste, or open a .txt file.",
  "Read the live counts: words, characters, sentences, unique words, reading/speaking time.",
  "Check keyword density and readability, and stay inside platform character limits.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function WordCounterPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Word & Character Counter"
        description="Words, characters, keyword density, readability and limits — English and Hindi, counted privately."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>More than a word count</h2>
            <p>
              Essays and assignments need a word count; blogs need keyword density and readability;
              speeches need speaking time; posts and meta descriptions need character limits. This
              counter does all of it live as you type, plus unique words, average sentence and word
              length, a case converter and find-and-replace — without your text leaving the device.
            </p>
            <h2 className={h2}>Hindi text, counted properly</h2>
            <p>
              Devanagari breaks naive counters: vowel signs and conjuncts are multiple code units
              but one visible character, and sentences end with a danda (।), not a full stop. Here
              the visible-character count uses grapheme clusters (क्ष = 1), danda ends sentences,
              and density works on Hindi words as written. The Flesch readability estimate is
              labelled English-only and is not shown for Hindi text, rather than printing a
              meaningless score.
            </p>
            <h2 className={h2}>Readability is an estimate</h2>
            <p>
              Flesch Reading Ease and Flesch–Kincaid grade come from sentence length and syllables
              per word. They are a useful rough signal for English prose — shorter sentences and
              simpler words score easier — not a judgement of quality.
            </p>
            <h2 className={h2}>Word limits on forms and assignments</h2>
            <p>
              Application forms and assignments usually cap words, not characters — a 500-word
              statement of purpose, a 250-word abstract. Paste the draft here before submitting:
              the live count, sentence count and average sentence length show whether you are over
              the limit and whether trimming means cutting sentences or just tightening them.
              Character limits are the opposite case (SMS, posts, meta descriptions), which is why
              both counts and the platform limits are shown together.
            </p>
            <p>
              Counting marks as well as words? The{" "}
              <Link href="/tools/percentage-calculator" className={link}>percentage calculator</Link>{" "}
              covers marks obtained out of total, and the{" "}
              <Link href="/tools/cgpa-to-percentage" className={link}>CGPA to percentage calculator</Link>{" "}
              converts grades with your board&apos;s own formula.
            </p>
          </>
        }
        faqs={faqs}
      >
        <WordCounter />
      </ToolPage>
    </>
  );
}
