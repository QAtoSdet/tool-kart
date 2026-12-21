import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { BmiCalculator } from "@/components/tools/HealthCalculators";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

/**
 * BMI calculator, 21 Dec 2026. WHO global bands (18.5/25/30; WHO TRS 894,
 * 2000) shown beside Asian-Indian bands (overweight ≥23, obesity ≥25,
 * waist ≥90/80 cm; WHO Asia-Pacific 2000, Misra et al. JAPI 2009 consensus,
 * ICMR-INDIAB 2023). ICMR-NIN Dietary Guidelines 2024 (Guideline 9) keep
 * the healthy ceiling at 23 but place obesity >27.5 — stated on-page.
 * Educational only, not medical advice. No body data in share URLs.
 */

const tool = getToolBySlug("bmi-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "BMI Calculator for India: WHO & Indian Cut-Offs",
  description:
    "BMI calculator with WHO bands (25/30) beside Indian cut-offs: healthy below 23, overweight from 23; obesity from 25 (ICMR-NIN: above 27.5). Free, private.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "What is a healthy BMI for Indians?",
    answer:
      "On Indian/Asian bands: 18.5–22.9 normal, 23–24.9 overweight, 25 or more obesity. WHO global bands are higher — normal 18.5–24.9, overweight from 25, obesity from 30. Example: 170 cm and 70 kg gives BMI 24.2, which is normal on WHO bands but overweight on Indian bands, and the Indian healthy weight range at 170 cm is about 53.5–66.5 kg. This calculator always shows both so you can see why reports differ.",
  },
  {
    question: "Why are Indian BMI cut-offs lower than WHO cut-offs?",
    answer:
      "South Asian bodies tend to carry more visceral (abdominal) fat and develop diabetes and heart disease at a lower BMI than European populations. WHO's Asia-Pacific perspective (2000) therefore proposed lower bands, adopted for Asian Indians by a 2009 expert consensus (Misra et al.) and used in ICMR's national ICMR-INDIAB survey: overweight from 23, obesity from 25, abdominal obesity at waist 90 cm or more in men and 80 cm or more in women.",
  },
  {
    question: "Do all Indian guidelines agree on obesity at BMI 25?",
    answer:
      "Not exactly, and this page says so rather than hiding it. ICMR-NIN's Dietary Guidelines for Indians (2024), Guideline 9, keep the healthy ceiling at BMI 23 but describe 23–27.5 as overweight and above 27.5 as obesity; a 2025 Indian expert definition treats BMI above 23 as obesity with staging by waist and health effects. All of them agree risk starts rising from about 23 — they differ on where the word obesity begins. A clinician who knows your history can interpret your number.",
  },
  {
    question: "How is BMI calculated, including feet and inches?",
    answer:
      "BMI = weight in kg divided by height in metres squared. At 170 cm (1.70 m) and 70 kg: 70 ÷ (1.70 × 1.70) = 24.2. If you know your height in feet and inches, switch the toggle — 5 ft 7 in is about 170 cm (1 inch = 2.54 cm exactly) and the calculator converts for you.",
  },
  {
    question: "What are BMI's limitations? Who should not use these bands?",
    answer:
      "BMI cannot tell muscle from fat, so muscular athletes read high; it misreads pregnancy, older adults who have lost muscle and height, and some medical conditions. It is an adult screening number, not a diagnosis. Children and teenagers need age/sex growth charts (IAP/WHO), not adult bands. Waist size adds information BMI misses — keep waist under half your height (ratio below 0.5) as a common guide.",
  },
  {
    question: "Is this medical advice? Are my height and weight saved?",
    answer:
      "No to both. This is an educational estimate that runs in your browser; nothing is uploaded, stored, or placed in a share link — body data is deliberately never put in URLs on this site. If you are concerned about your weight or health, talk to a doctor or registered dietitian.",
  },
];

const howToSteps: string[] = [
  "Enter sex, age, height (cm or ft/in) and weight in kg; add waist in cm if you know it.",
  "Read your BMI against both WHO global bands and Indian/Asian bands, with the healthy weight range for your height under each.",
  "Check the optional waist-to-height ratio, then copy the result if you want to keep it — nothing is uploaded or put in a link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function BmiCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="BMI Calculator"
        description="Your body mass index read two ways: WHO global bands and the lower Indian/Asian cut-offs (overweight from 23, obesity from 25) — with healthy weight range and waist-to-height."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>One BMI, two readings — and why India uses lower cut-offs</h2>
            <p>
              BMI is weight in kilograms divided by height in metres squared. At 170 cm and
              70 kg that is 70 ÷ (1.70 × 1.70) = <strong>24.2</strong>. On{" "}
              <strong>WHO global bands</strong> (normal 18.5–24.9, overweight from 25, obesity
              from 30 — WHO Technical Report Series 894, 2000) 24.2 is normal. On{" "}
              <strong>Indian/Asian bands</strong> (normal 18.5–22.9, overweight from 23,
              obesity from 25) the same body is overweight, and the healthy range at 170 cm is
              about <strong>53.5–66.5 kg</strong> instead of the WHO 53.5–72.3 kg. Most global
              calculators show only the first reading; this one shows both.
            </p>
            <h3 className={h3}>Where the Indian cut-offs come from</h3>
            <p>
              South Asian adults tend to carry more visceral fat and face diabetes and heart
              risk at a lower BMI. WHO&apos;s Asia-Pacific perspective (2000) proposed the
              lower bands; an Asian-Indian expert consensus (Misra et al., Journal of the
              Association of Physicians of India, 2009) adopted <strong>overweight ≥23,
              obesity ≥25</strong> and abdominal obesity at waist <strong>≥90 cm in men,
              ≥80 cm in women</strong>, and ICMR&apos;s ICMR-INDIAB national survey (over
              1.1 lakh adults, Lancet Diabetes &amp; Endocrinology 2023) used the same bands.
              Honestly, Indian sources do not all draw the obesity line at 25: ICMR-NIN&apos;s{" "}
              <em>Dietary Guidelines for Indians</em> (2024), Guideline 9, keep the healthy
              ceiling at 23 but call 23–27.5 overweight and above 27.5 obesity, and a 2025
              Indian expert definition treats BMI above 23 as obesity staged by waist and
              health effects. They agree risk rises from about 23; they differ on the label.
            </p>
            <h3 className={h3}>Waist adds what BMI misses</h3>
            <p>
              Two people with the same BMI can carry fat very differently. A simple companion
              check is <strong>waist-to-height ratio</strong>: keep your waist under half your
              height (ratio below 0.5) as a commonly used lower-risk guide, with 0.5–0.6 and
              above 0.6 as increased/high bands in common guidance. Enter your waist above to
              see it beside the Indian 90/80 cm cut-off. Next step if you are thinking about
              food and exercise: estimate daily calorie burn in the{" "}
              <a href="/tools/bmr-calculator" className={link}>BMR &amp; TDEE calculator</a>,
              and exact age from date of birth in the{" "}
              <a href="/tools/age-calculator" className={link}>age calculator</a>.
            </p>
            <h3 className={h3}>Limitations — read before acting on a number</h3>
            <p>
              BMI cannot distinguish muscle from fat, so athletes and very muscular people read
              high; it misreads pregnancy, older adults, and some conditions, and it says
              nothing about fitness, blood pressure, sugar or lipids. <strong>Adults only</strong>:
              under-18s need age/sex growth charts (IAP/WHO). This page is educational, not
              medical advice, diagnosis or a diet plan — if you are concerned about your weight
              or health, talk to a doctor or registered dietitian. Your height, weight, age and
              waist never leave your browser and are never placed in a share link.
            </p>
          </>
        }
        faqs={faqs}
      >
        <BmiCalculator />
      </ToolPage>
    </>
  );
}
