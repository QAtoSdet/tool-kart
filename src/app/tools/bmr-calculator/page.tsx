import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { BmrCalculator } from "@/components/tools/HealthCalculators";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

/**
 * BMR/TDEE calculator, 21 Dec 2026. Primary equation Mifflin–St Jeor
 * (Am J Clin Nutr 1990;51:241–247), found most reliable by Frankenfield
 * et al. (J Am Diet Assoc 2005); Harris–Benedict revised (Roza & Shizgal,
 * 1984) shown for comparison. Activity factors 1.2–1.9 conventional.
 * Targets use ~7,700 kcal/kg educational approximation, gradual rates,
 * caution floors 1,200/1,500 kcal. Educational only, not a diet plan.
 * No body data in share URLs.
 */

const tool = getToolBySlug("bmr-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "BMR & TDEE Calculator: Daily Calorie Needs",
  description:
    "BMR by Mifflin–St Jeor and TDEE by activity level, with maintain, lose and gain calorie targets at safe rates and macro split. Free, private.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "What is the difference between BMR and TDEE?",
    answer:
      "BMR (basal metabolic rate) is the calories your body burns at complete rest — breathing, circulation, staying warm. TDEE (total daily energy expenditure) is BMR multiplied by an activity factor (1.2 sedentary to 1.9 very active) and estimates your full daily burn. Eat around TDEE to maintain weight. Example: a 30-year-old man, 70 kg, 170 cm has BMR about 1,618 kcal/day; at moderate activity (×1.55) TDEE is about 2,507 kcal/day.",
  },
  {
    question: "Which BMR formula does this use, and how accurate is it?",
    answer:
      "Mifflin–St Jeor (1990): men 10×weight(kg) + 6.25×height(cm) − 5×age + 5; women the same with −161. It was derived from 498 adults measured by indirect calorimetry, and a 2005 systematic review (Frankenfield et al.) found it the most reliable of the common equations — within 10% of measured burn for most adults. The older Harris–Benedict equation (1984 revision) is shown for comparison; it tends to read higher. Any equation can miss an individual by ±10% or more, so treat results as a starting estimate and adjust by what your weight actually does over 2–3 weeks.",
  },
  {
    question: "How many calories should I cut to lose weight safely?",
    answer:
      "Gradual rates are the safe framing: about 275 kcal/day below TDEE for roughly 0.25 kg/week, or 550 kcal/day for roughly 0.5 kg/week (using the rough 7,700 kcal ≈ 1 kg approximation; real loss varies and slows). Avoid crash diets. Commonly cited caution floors are 1,200 kcal/day for women and 1,500 for men — below that, unsupervised restriction is widely discouraged, and this calculator warns if a target falls under the floor. This is education, not a diet plan; a doctor or dietitian can personalise it.",
  },
  {
    question: "Which activity level should I pick?",
    answer:
      "Be honest — most people overestimate. Sedentary (×1.2) is a desk job with little exercise; light (×1.375) exercise 1–3 days a week; moderate (×1.55) 3–5 days; active (×1.725) 6–7 days; very active (×1.9) a physical job or twice-daily training. If your weight is stable at a known intake, that intake is your real TDEE whatever the equation says.",
  },
  {
    question: "What do the macro splits mean?",
    answer:
      "They divide maintenance calories into protein, carbohydrate and fat grams (protein/carbs 4 kcal/g, fat 9 kcal/g) at three example ratios: balanced 30/40/30, higher-protein 40/30/30, higher-carb 20/55/25. They are educational examples, not a prescription — the right split depends on health, training, food preference and medical conditions.",
  },
  {
    question: "Is this medical advice? Are my details saved?",
    answer:
      "No to both. Estimates run in your browser; height, weight and age are never uploaded, stored, or placed in a share link. The equations are for adults and misread pregnancy, illness, thyroid conditions and very high/low muscle mass. For personal guidance, talk to a doctor or registered dietitian.",
  },
];

const howToSteps: string[] = [
  "Enter sex, age, height (cm or ft/in), weight and an honest activity level.",
  "Read BMR (Mifflin–St Jeor), TDEE for maintenance, and Harris–Benedict for comparison.",
  "Compare gradual lose/gain targets and an example macro split; copy the result if you want it — nothing is uploaded or put in a link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function BmrCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="BMR & TDEE Calculator"
        description="How many calories you burn at rest (BMR, Mifflin–St Jeor) and in a full day (TDEE) — with gradual maintain, lose and gain targets and an example macro split."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>BMR is rest; TDEE is your day</h2>
            <p>
              Your <strong>BMR</strong> is the energy your body spends at complete rest. Your{" "}
              <strong>TDEE</strong> multiplies BMR by an activity factor — 1.2 for a sedentary
              desk job up to 1.9 for a physical job or twice-daily training — to estimate a
              full day&apos;s burn. Eat near TDEE and weight holds roughly steady. Worked
              example, the defaults above: a 30-year-old man, 70 kg, 170 cm has BMR about{" "}
              <strong>1,618 kcal/day</strong> and, at moderate activity (×1.55), TDEE about{" "}
              <strong>2,507 kcal/day</strong>. Pair this with the{" "}
              <a href="/tools/bmi-calculator" className={link}>BMI calculator</a> (WHO and
              Indian cut-offs) for the weight-for-height side of the picture.
            </p>
            <h3 className={h3}>Why Mifflin–St Jeor, and how far to trust it</h3>
            <p>
              Mifflin, St Jeor and colleagues published the equation in 1990 from 498 adults
              whose resting burn was measured by indirect calorimetry: men{" "}
              <strong>10×kg + 6.25×cm − 5×age + 5</strong>, women the same with{" "}
              <strong>−161</strong>. A 2005 systematic review (Frankenfield et al.) found it
              the most reliable of the common equations, landing within 10% of measured burn
              for most adults; the older Harris–Benedict equation (shown above in its 1984
              Roza–Shizgal revision) tends to read higher — about 1,672 kcal/day on the same
              example. Individual error of ±10% or more is normal: muscle mass, illness,
              thyroid conditions and plain biology move real burn, so calibrate against your
              actual weight trend over a few weeks.
            </p>
            <h3 className={h3}>Targets: gradual, never crash</h3>
            <p>
              The lose/gain rows move by about <strong>275 or 550 kcal/day</strong> — roughly
              0.25 or 0.5 kg a week under the educational approximation of 7,700 kcal per
              kilogram (real change varies and slows as you adapt). Faster is not better:
              commonly cited caution floors are <strong>1,200 kcal/day for women and 1,500 for
              men</strong>, and the calculator warns when a target dips below yours. The macro
              split divides maintenance calories into protein/carbohydrate/fat grams at example
              ratios — a starting picture, not a diet plan. Adults only; pregnancy, eating
              disorders, diabetes and other conditions need a clinician or registered dietitian,
              not a web equation. Nothing you type is uploaded or placed in a share link.
            </p>
          </>
        }
        faqs={faqs}
      >
        <BmrCalculator />
      </ToolPage>
    </>
  );
}
