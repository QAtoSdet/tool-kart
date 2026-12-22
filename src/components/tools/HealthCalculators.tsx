"use client";

/**
 * BMI + BMR/TDEE calculator widgets (21 Dec 2026). Hindi copy drafted,
 * NOT native-reviewed. Sources/formulas in src/lib/health.ts.
 * Privacy: body data (height/weight/age/waist) is NEVER put in a share
 * URL — same precedent as the GST invoice generator. Copy-result only;
 * GA4 tool_complete fires via CopyButton (slug+language+enum only).
 * Educational only, not medical advice.
 */
import { useMemo, useState } from "react";
import { Field, Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  ACTIVITY_FACTORS,
  MACRO_PRESETS,
  bmi,
  bmiCategory,
  bmrHarrisBenedict,
  bmrMifflin,
  calorieTargets,
  cautionFloorKcal,
  cmToFeetInches,
  feetInchesToCm,
  formatKcal,
  healthyWeightRange,
  macroSplit,
  tdee,
  waistCutoffCm,
  waistToHeight,
  waistToHeightBand,
  type ActivityLevel,
  type BmiCategory,
  type MacroPreset,
  type Sex,
} from "@/lib/health";

export interface HealthLabels {
  sex: string; male: string; female: string;
  age: string; ageHint: string; bmrAgeHint: string;
  height: string; heightCm: string; feet: string; inches: string;
  weight: string;
  waist: string; waistHint: string;
  yourBmi: string;
  whoTitle: string; indianTitle: string;
  cats: Record<BmiCategory, string>;
  healthyRange: string; // {min} {max} {system}
  rangeWho: string; rangeIndian: string;
  diffNote: string;
  waistResult: string; // {ratio} {band} {cutoff}
  waistBands: Record<"lower" | "increased" | "high", string>;
  adultNote: string;
  errInputs: string; errAge: string;
  copyResult: string; copied: string;
  bmiResultLine: string; // {bmi} {who} {indian}
  bmrLink: string; bmiLink: string; ageLink: string;
  notAdvice: string; bmrNotAdvice: string;
  activity: string;
  activities: Record<ActivityLevel, string>;
  bmrTitle: string; bmrSub: string;
  hbTitle: string;
  tdeeTitle: string; tdeeSub: string; // {factor}
  targetsTitle: string;
  maintain: string; loseSlow: string; loseSteady: string;
  gainSlow: string; gainSteady: string;
  perDay: string;
  floorWarn: string; // {floor}
  macroTitle: string; macroNote: string;
  macroPresets: Record<MacroPreset, string>;
  protein: string; carbs: string; fat: string; grams: string; // {g}
  bmrResultLine: string; // {bmr} {tdee}
}

export const ENGLISH_HEALTH_LABELS: HealthLabels = {
  sex: "Sex", male: "Male", female: "Female",
  age: "Age (years)", ageHint: "Adult bands only (18+). BMI categories do not apply to children, pregnancy, or very muscular/older adults the same way — see limitations below.",
  bmrAgeHint: "Adults only (18+). BMR equations are adult estimates and do not apply to children, pregnancy, or very muscular/older adults the same way — see limitations below.",
  height: "Height", heightCm: "Height (cm)", feet: "Feet", inches: "Inches",
  weight: "Weight (kg)",
  waist: "Waist (cm, optional)", waistHint: "Measure around the navel with your stomach relaxed, tape snug but not tight. Adds waist-to-height ratio and the Indian waist cut-off (90 cm men, 80 cm women).",
  yourBmi: "Your BMI",
  whoTitle: "WHO global category",
  indianTitle: "Indian / Asian category",
  cats: {
    underweight: "Underweight", normal: "Normal weight", overweight: "Overweight",
    obese1: "Obesity class I", obese2: "Obesity class II", obese3: "Obesity class III",
  },
  healthyRange: "Healthy weight for your height ({system}): {min}–{max} kg",
  rangeWho: "WHO 18.5–24.9", rangeIndian: "Indian 18.5–22.9",
  diffNote: "The two systems differ on purpose: South Asian bodies tend to carry more visceral fat and diabetes/heart risk at the same BMI, so Indian guidance flags risk from BMI 23, not 25.",
  waistResult: "Waist-to-height ratio {ratio} — {band}. Indian abdominal-obesity waist cut-off for you: {cutoff} cm.",
  waistBands: {
    lower: "below 0.5, the commonly used lower-risk guide (waist under half your height)",
    increased: "0.5–0.6, increased-risk band in common guidance",
    high: "above 0.6, high-risk band in common guidance",
  },
  adultNote: "Adults only: for under-18s use age/sex growth charts (IAP/WHO), not these bands.",
  errInputs: "Enter a height and weight above zero.",
  errAge: "Enter an age between 18 and 100 — these adult bands and equations are not for children.",
  copyResult: "Copy result", copied: "Copied!",
  bmiResultLine: "My BMI is {bmi} — {who} on WHO global bands, {indian} on Indian/Asian bands. Educational estimate, not medical advice.",
  bmrLink: "How many calories do you burn a day? Try the BMR & TDEE calculator →",
  bmiLink: "Check your BMI on WHO and Indian bands in the BMI calculator →",
  ageLink: "Need exact age from date of birth? Age calculator →",
  notAdvice: "Educational estimate only — not medical advice, diagnosis or a diet plan. BMI cannot tell muscle from fat and misreads pregnancy, athletes, older adults and some conditions. If you are concerned about your weight or health, talk to a doctor or registered dietitian. Nothing you type is uploaded or put in a share link.",
  bmrNotAdvice: "Educational estimate only — not medical advice, diagnosis or a diet plan. BMR/TDEE equations estimate average burn and can be off by 10% or more for an individual; they misread pregnancy, athletes, older adults and some conditions. If you are concerned about your weight or health, talk to a doctor or registered dietitian. Nothing you type is uploaded or put in a share link.",
  activity: "Activity level",
  activities: {
    sedentary: "Sedentary — desk job, little exercise (×1.2)",
    light: "Light — exercise 1–3 days/week (×1.375)",
    moderate: "Moderate — exercise 3–5 days/week (×1.55)",
    active: "Active — exercise 6–7 days/week (×1.725)",
    veryActive: "Very active — physical job / twice-daily training (×1.9)",
  },
  bmrTitle: "BMR (Mifflin–St Jeor)",
  bmrSub: "Calories/day at complete rest — the equation research found most reliable for most adults.",
  hbTitle: "Harris–Benedict (1984) for comparison",
  tdeeTitle: "TDEE — daily calories to maintain weight",
  tdeeSub: "BMR × {factor} for your activity level. An estimate: real burn varies ±10% or more between people.",
  targetsTitle: "Calorie targets by goal (educational)",
  maintain: "Maintain weight",
  loseSlow: "Lose ~0.25 kg/week",
  loseSteady: "Lose ~0.5 kg/week",
  gainSlow: "Gain ~0.25 kg/week",
  gainSteady: "Gain ~0.5 kg/week",
  perDay: "kcal/day",
  floorWarn: "⚠ This target is below {floor} kcal/day, a commonly cited floor below which unsupervised restriction is discouraged. Do not crash-diet — eat more, move more, or take a clinician's guidance.",
  macroTitle: "Macro split at maintenance calories (educational)",
  macroNote: "Example splits only — not a diet plan. Protein/carbs 4 kcal/g, fat 9 kcal/g. Needs vary with health, training and preference; a dietitian can personalise this.",
  macroPresets: {
    balanced: "Balanced 30/40/30",
    higherProtein: "Higher protein 40/30/30",
    higherCarb: "Higher carb 20/55/25",
  },
  protein: "Protein", carbs: "Carbohydrate", fat: "Fat", grams: "{g} g/day",
  bmrResultLine: "My estimated BMR is {bmr} kcal/day and TDEE {tdee} kcal/day (Mifflin–St Jeor). Educational estimate, not medical advice.",
};

export const HINDI_HEALTH_LABELS: HealthLabels = {
  sex: "लिंग", male: "पुरुष", female: "महिला",
  age: "उम्र (साल)", ageHint: "सिर्फ़ वयस्कों (18+) के बैंड। बच्चों, गर्भावस्था, बहुत मांसपेशियों वाले या बुज़ुर्गों पर BMI श्रेणियाँ उसी तरह लागू नहीं होतीं — नीचे सीमाएँ देखें।",
  bmrAgeHint: "सिर्फ़ वयस्क (18+)। BMR फ़ॉर्मूले वयस्कों के अनुमान हैं और बच्चों, गर्भावस्था, बहुत मांसपेशियों वाले या बुज़ुर्गों पर उसी तरह लागू नहीं होते — नीचे सीमाएँ देखें।",
  height: "ऊँचाई", heightCm: "ऊँचाई (cm)", feet: "फ़ीट", inches: "इंच",
  weight: "वज़न (kg)",
  waist: "कमर (cm, वैकल्पिक)", waistHint: "नाभि के आस-पास, पेट ढीला छोड़कर, टेप सटाकर पर कसे बिना नापें। इससे waist-to-height ratio और भारतीय कमर सीमा (पुरुष 90 cm, महिला 80 cm) भी दिखेगी।",
  yourBmi: "आपका BMI",
  whoTitle: "WHO वैश्विक श्रेणी",
  indianTitle: "भारतीय / एशियाई श्रेणी",
  cats: {
    underweight: "कम वज़न (Underweight)", normal: "सामान्य वज़न", overweight: "अधिक वज़न (Overweight)",
    obese1: "मोटापा श्रेणी I", obese2: "मोटापा श्रेणी II", obese3: "मोटापा श्रेणी III",
  },
  healthyRange: "आपकी ऊँचाई के लिए स्वस्थ वज़न ({system}): {min}–{max} kg",
  rangeWho: "WHO 18.5–24.9", rangeIndian: "भारतीय 18.5–22.9",
  diffNote: "दोनों प्रणालियाँ जानबूझकर अलग हैं: दक्षिण एशियाई शरीरों में उसी BMI पर पेट की चर्बी और diabetes/हृदय जोखिम ज़्यादा होता है, इसलिए भारतीय मार्गदर्शन BMI 25 से नहीं, 23 से जोखिम बताता है।",
  waistResult: "Waist-to-height ratio {ratio} — {band}। आपके लिए भारतीय पेट का मोटापा कमर सीमा: {cutoff} cm।",
  waistBands: {
    lower: "0.5 से नीचे, आम तौर पर कम-जोखिम मार्गदर्शक (कमर ऊँचाई की आधी से कम)",
    increased: "0.5–0.6, आम मार्गदर्शन में बढ़ा-जोखिम बैंड",
    high: "0.6 से ऊपर, आम मार्गदर्शन में उच्च-जोखिम बैंड",
  },
  adultNote: "सिर्फ़ वयस्क: 18 साल से कम के लिए उम्र/लिंग growth chart (IAP/WHO) देखें, ये बैंड नहीं।",
  errInputs: "ऊँचाई और वज़न शून्य से ज़्यादा डालें।",
  errAge: "उम्र 18 से 100 साल के बीच डालें — ये वयस्क बैंड और फ़ॉर्मूले बच्चों के लिए नहीं हैं।",
  copyResult: "नतीजा कॉपी करें", copied: "कॉपी हो गया!",
  bmiResultLine: "मेरा BMI {bmi} है — WHO वैश्विक बैंड में {who}, भारतीय/एशियाई बैंड में {indian}। यह शैक्षणिक अनुमान है, चिकित्सा सलाह नहीं।",
  bmrLink: "रोज़ कितनी calorie खर्च होती है? BMR और TDEE कैलकुलेटर देखें →",
  bmiLink: "WHO और भारतीय बैंड में अपना BMI देखें — BMI कैलकुलेटर →",
  ageLink: "जन्मतिथि से सही उम्र चाहिए? उम्र कैलकुलेटर →",
  notAdvice: "यह सिर्फ़ शैक्षणिक अनुमान है — चिकित्सा सलाह, निदान या diet plan नहीं। BMI मांसपेशी और चर्बी में फ़र्क़ नहीं कर सकता और गर्भावस्था, खिलाड़ियों, बुज़ुर्गों व कुछ स्थितियों में ग़लत नतीजा दे सकता है। वज़न या सेहत की चिंता हो तो डॉक्टर या registered dietitian से बात करें। आप जो डालते हैं वह कहीं upload नहीं होता और share link में भी नहीं जाता।",
  bmrNotAdvice: "यह सिर्फ़ शैक्षणिक अनुमान है — चिकित्सा सलाह, निदान या diet plan नहीं। BMR/TDEE फ़ॉर्मूले औसत खर्च का अनुमान देते हैं और किसी व्यक्ति के लिए 10% या ज़्यादा ग़लत हो सकते हैं; गर्भावस्था, खिलाड़ियों, बुज़ुर्गों व कुछ स्थितियों में ये ग़लत नतीजा दे सकते हैं। वज़न या सेहत की चिंता हो तो डॉक्टर या registered dietitian से बात करें। आप जो डालते हैं वह कहीं upload नहीं होता और share link में भी नहीं जाता।",
  activity: "गतिविधि स्तर (activity level)",
  activities: {
    sedentary: "ज़्यादातर बैठकर काम — desk job, बहुत कम exercise (×1.2)",
    light: "हल्का — हफ़्ते में 1–3 दिन exercise (×1.375)",
    moderate: "मध्यम — हफ़्ते में 3–5 दिन exercise (×1.55)",
    active: "सक्रिय — हफ़्ते में 6–7 दिन exercise (×1.725)",
    veryActive: "बहुत सक्रिय — शारीरिक काम / दिन में दो बार training (×1.9)",
  },
  bmrTitle: "BMR (Mifflin–St Jeor)",
  bmrSub: "पूरे आराम पर calorie/दिन — शोध में ज़्यादातर वयस्कों के लिए सबसे भरोसेमंद पाया गया फ़ॉर्मूला।",
  hbTitle: "तुलना के लिए Harris–Benedict (1984)",
  tdeeTitle: "TDEE — वज़न बनाए रखने की रोज़ की calorie",
  tdeeSub: "BMR × {factor} आपके activity level पर। यह अनुमान है: असली खर्च लोगों में ±10% या ज़्यादा बदल सकता है।",
  targetsTitle: "लक्ष्य के हिसाब से calorie (शैक्षणिक)",
  maintain: "वज़न बनाए रखें",
  loseSlow: "लगभग 0.25 kg/हफ़्ता घटाएँ",
  loseSteady: "लगभग 0.5 kg/हफ़्ता घटाएँ",
  gainSlow: "लगभग 0.25 kg/हफ़्ता बढ़ाएँ",
  gainSteady: "लगभग 0.5 kg/हफ़्ता बढ़ाएँ",
  perDay: "kcal/दिन",
  floorWarn: "⚠ यह लक्ष्य {floor} kcal/दिन से नीचे है — आम तौर पर बताई गई वह सीमा जिसके नीचे बिना डॉक्टर/dietitian की निगरानी खाना बहुत कम करना ठीक नहीं माना जाता। Crash diet न करें — खाना थोड़ा बढ़ाना या गतिविधि बढ़ाना बेहतर है, या डॉक्टर की सलाह लें।",
  macroTitle: "Maintenance calorie पर macro बँटवारा (शैक्षणिक)",
  macroNote: "सिर्फ़ उदाहरण बँटवारे — diet plan नहीं। Protein/carbs 4 kcal/g, fat 9 kcal/g। ज़रूरत सेहत, training और पसंद से बदलती है; dietitian से इसे व्यक्तिगत बनवाएँ।",
  macroPresets: {
    balanced: "संतुलित 30/40/30",
    higherProtein: "ज़्यादा protein 40/30/30",
    higherCarb: "ज़्यादा carb 20/55/25",
  },
  protein: "Protein", carbs: "Carbohydrate", fat: "Fat", grams: "{g} g/दिन",
  bmrResultLine: "मेरा अनुमानित BMR {bmr} kcal/दिन और TDEE {tdee} kcal/दिन है (Mifflin–St Jeor)। यह शैक्षणिक अनुमान है, चिकित्सा सलाह नहीं।",
};

const fill = (t: string, v: Record<string, string>) =>
  Object.entries(v).reduce((s, [k, val]) => s.replace(`{${k}}`, val), t);
const one = (n: number) => (Math.round(n * 10 + 1e-9) / 10).toLocaleString("en-IN", { minimumFractionDigits: 1 });

function Stat({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/60">
      <div className={"text-2xl font-bold tabular-nums " + (highlight ? "text-blue-600 dark:text-blue-400" : "text-slate-900 dark:text-white")}>{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

interface BodyState {
  sex: Sex; setSex: (s: Sex) => void;
  age: string; setAge: (v: string) => void;
  unit: "cm" | "ft"; setUnit: (u: "cm" | "ft") => void;
  heightCm: string; setHeightCm: (v: string) => void;
  feet: string; setFeet: (v: string) => void;
  inches: string; setInches: (v: string) => void;
  weight: string; setWeight: (v: string) => void;
  heightCmNum: number; weightNum: number; ageNum: number;
}

function useBody(): BodyState {
  const [sex, setSex] = useState<Sex>("male");
  const [age, setAge] = useState("30");
  const [unit, setUnit] = useState<"cm" | "ft">("cm");
  const [heightCm, setHeightCm] = useState("170");
  const [feet, setFeet] = useState("5");
  const [inches, setInches] = useState("7");
  const [weight, setWeight] = useState("70");
  const heightCmNum = unit === "cm" ? Number(heightCm) : feetInchesToCm(Number(feet) || 0, Number(inches) || 0);
  return {
    sex, setSex, age, setAge, unit, setUnit, heightCm, setHeightCm,
    feet, setFeet, inches, setInches, weight, setWeight,
    heightCmNum, weightNum: Number(weight), ageNum: Number(age),
  };
}

function BodyFields({ t, b, idPrefix, withAge = true, ageHint }: { t: HealthLabels; b: BodyState; idPrefix: string; withAge?: boolean; ageHint?: string }) {
  const switchUnit = (u: "cm" | "ft") => {
    if (u === b.unit) return;
    if (u === "ft" && Number(b.heightCm) > 0) {
      const fi = cmToFeetInches(Number(b.heightCm));
      b.setFeet(String(fi.feet)); b.setInches(String(fi.inches));
    }
    if (u === "cm") b.setHeightCm(String(Math.round(feetInchesToCm(Number(b.feet) || 0, Number(b.inches) || 0))));
    b.setUnit(u);
  };
  const btn = (active: boolean) =>
    "inline-flex min-h-11 items-center rounded-lg border px-3 py-1.5 text-sm font-medium " +
    (active
      ? "border-blue-600 bg-blue-600 text-white"
      : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={t.sex} htmlFor={`${idPrefix}-sex`}>
        <div id={`${idPrefix}-sex`} role="group" aria-label={t.sex} className="flex gap-2">
          <button type="button" aria-pressed={b.sex === "male"} className={btn(b.sex === "male")} onClick={() => b.setSex("male")}>{t.male}</button>
          <button type="button" aria-pressed={b.sex === "female"} className={btn(b.sex === "female")} onClick={() => b.setSex("female")}>{t.female}</button>
        </div>
      </Field>
      {withAge ? (
        <Field label={t.age} htmlFor={`${idPrefix}-age`} hint={ageHint ?? t.ageHint}>
          <Input id={`${idPrefix}-age`} type="number" min={18} max={100} inputMode="numeric" value={b.age} onChange={(e) => b.setAge(e.target.value)} />
        </Field>
      ) : null}
      <Field label={t.height} htmlFor={`${idPrefix}-height`}>
        <div className="mb-2 flex gap-2" role="group" aria-label={t.height}>
          <button type="button" aria-pressed={b.unit === "cm"} className={btn(b.unit === "cm")} onClick={() => switchUnit("cm")}>cm</button>
          <button type="button" aria-pressed={b.unit === "ft"} className={btn(b.unit === "ft")} onClick={() => switchUnit("ft")}>ft / in</button>
        </div>
        {b.unit === "cm" ? (
          <>
            <Input id={`${idPrefix}-height`} aria-label={t.heightCm} type="number" min={100} max={250} inputMode="decimal" value={b.heightCm} onChange={(e) => b.setHeightCm(e.target.value)} />
            <input aria-label={t.heightCm} type="range" min={130} max={210} step={1} value={Math.min(210, Math.max(130, Number(b.heightCm) || 170))}
              onChange={(e) => b.setHeightCm(e.target.value)} className="mt-2 w-full accent-blue-600" />
          </>
        ) : (
          <div className="flex gap-2">
            <Input id={`${idPrefix}-height`} aria-label={t.feet} type="number" min={3} max={8} inputMode="numeric" value={b.feet} onChange={(e) => b.setFeet(e.target.value)} />
            <Input aria-label={t.inches} type="number" min={0} max={11.9} step="0.1" inputMode="decimal" value={b.inches} onChange={(e) => b.setInches(e.target.value)} />
          </div>
        )}
      </Field>
      <Field label={t.weight} htmlFor={`${idPrefix}-weight`}>
        <Input id={`${idPrefix}-weight`} type="number" min={20} max={400} step="0.1" inputMode="decimal" value={b.weight} onChange={(e) => b.setWeight(e.target.value)} />
        <input aria-label={t.weight} type="range" min={35} max={150} step={0.5} value={Math.min(150, Math.max(35, Number(b.weight) || 70))}
          onChange={(e) => b.setWeight(e.target.value)} className="mt-2 w-full accent-blue-600" />
      </Field>
    </div>
  );
}

const GAUGE_MAX = 40;
function BmiGauge({ value, label }: { value: number; label: string }) {
  // Segments on a 14–40 scale: <18.5, 18.5–23, 23–25, 25–30, 30+
  const lo = 14;
  const pct = (v: number) => `${Math.min(100, Math.max(0, ((v - lo) / (GAUGE_MAX - lo)) * 100))}%`;
  const segments = [
    { to: 18.5, cls: "bg-sky-400" },
    { to: 23, cls: "bg-green-500" },
    { to: 25, cls: "bg-yellow-400" },
    { to: 30, cls: "bg-orange-400" },
    { to: GAUGE_MAX, cls: "bg-red-500" },
  ];
  let from = lo;
  return (
    <div>
      <div role="img" aria-label={label} className="relative flex h-4 overflow-hidden rounded-full">
        {segments.map((s) => {
          const width = ((s.to - from) / (GAUGE_MAX - lo)) * 100;
          from = s.to;
          return <div key={s.to} className={s.cls} style={{ width: `${width}%` }} />;
        })}
        <div aria-hidden className="absolute top-0 h-full w-1 -translate-x-1/2 bg-slate-900 ring-1 ring-white dark:bg-white dark:ring-slate-900" style={{ left: pct(value) }} />
      </div>
      <div aria-hidden className="relative mt-1 h-4 text-[10px] text-slate-500 dark:text-slate-400">
        {[18.5, 23, 25, 30].map((v) => (
          <span key={v} className="absolute -translate-x-1/2" style={{ left: pct(v) }}>{v}</span>
        ))}
      </div>
    </div>
  );
}

export function BmiCalculator({
  labels = ENGLISH_HEALTH_LABELS,
  bmrHref = "/tools/bmr-calculator",
  ageHref = "/tools/age-calculator",
}: {
  labels?: HealthLabels; bmrHref?: string; ageHref?: string;
}) {
  const t = labels;
  const b = useBody();
  const [waist, setWaist] = useState("");
  const value = bmi(b.weightNum, b.heightCmNum);
  const error = value === null ? t.errInputs : !(b.ageNum >= 18 && b.ageNum <= 100) ? t.errAge : null;
  const who = value !== null ? bmiCategory(value, "who") : null;
  const indian = value !== null ? bmiCategory(value, "indian") : null;
  const rangeWho = healthyWeightRange(b.heightCmNum, "who");
  const rangeIndian = healthyWeightRange(b.heightCmNum, "indian");
  const whtr = waistToHeight(Number(waist), b.heightCmNum);

  return (
    <div className="space-y-6">
      <Card>
        <BodyFields t={t} b={b} idPrefix="bmi" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t.waist} htmlFor="bmi-waist" hint={t.waistHint}>
            <Input id="bmi-waist" type="number" min={40} max={250} inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} />
          </Field>
        </div>
        {error ? <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      </Card>

      {value !== null && !error && who && indian ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={one(value)} label={t.yourBmi} highlight />
            <Stat value={t.cats[who]} label={t.whoTitle} />
            <Stat value={t.cats[indian]} label={t.indianTitle} />
          </div>
          <BmiGauge value={value} label={`${t.yourBmi} ${one(value)} — ${t.whoTitle}: ${t.cats[who]}; ${t.indianTitle}: ${t.cats[indian]}`} />
          {rangeWho && rangeIndian ? (
            <div className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
              <p>{fill(t.healthyRange, { system: t.rangeIndian, min: one(rangeIndian.minKg), max: one(rangeIndian.maxKg) })}</p>
              <p>{fill(t.healthyRange, { system: t.rangeWho, min: one(rangeWho.minKg), max: one(rangeWho.maxKg) })}</p>
              <p>{t.diffNote}</p>
            </div>
          ) : null}
          {whtr !== null ? (
            <p role="status" className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
              {fill(t.waistResult, {
                ratio: (Math.round(whtr * 100) / 100).toFixed(2),
                band: t.waistBands[waistToHeightBand(whtr)],
                cutoff: String(waistCutoffCm(b.sex)),
              })}
            </p>
          ) : null}
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.adultNote}</p>
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton
              value={fill(t.bmiResultLine, { bmi: one(value), who: t.cats[who], indian: t.cats[indian] })}
              label={t.copyResult} copiedLabel={t.copied}
            />
            <a href={bmrHref} className="text-sm text-blue-600 underline dark:text-blue-400">{t.bmrLink}</a>
            <a href={ageHref} className="text-sm text-blue-600 underline dark:text-blue-400">{t.ageLink}</a>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.notAdvice}</p>
        </>
      ) : null}
    </div>
  );
}

export function BmrCalculator({
  labels = ENGLISH_HEALTH_LABELS,
  bmiHref = "/tools/bmi-calculator",
  ageHref = "/tools/age-calculator",
}: {
  labels?: HealthLabels; bmiHref?: string; ageHref?: string;
}) {
  const t = labels;
  const b = useBody();
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [preset, setPreset] = useState<MacroPreset>("balanced");
  const valid = b.weightNum > 0 && b.heightCmNum > 0;
  const error = !valid ? t.errInputs : !(b.ageNum >= 18 && b.ageNum <= 100) ? t.errAge : null;

  const result = useMemo(() => {
    if (error) return null;
    const bmr = bmrMifflin(b.sex, b.weightNum, b.heightCmNum, b.ageNum);
    const hb = bmrHarrisBenedict(b.sex, b.weightNum, b.heightCmNum, b.ageNum);
    const daily = tdee(bmr, activity);
    return { bmr, hb, daily, targets: calorieTargets(daily) };
  }, [error, b.sex, b.weightNum, b.heightCmNum, b.ageNum, activity]);

  const floor = cautionFloorKcal(b.sex);
  const split = MACRO_PRESETS[preset];
  const macros = result ? macroSplit(result.daily, split.protein, split.carbs, split.fat) : null;
  const rows = result
    ? [
        { label: t.loseSteady, kcal: result.targets.loseSteady },
        { label: t.loseSlow, kcal: result.targets.loseSlow },
        { label: t.maintain, kcal: result.targets.maintain },
        { label: t.gainSlow, kcal: result.targets.gainSlow },
        { label: t.gainSteady, kcal: result.targets.gainSteady },
      ]
    : [];

  return (
    <div className="space-y-6">
      <Card>
        <BodyFields t={t} b={b} idPrefix="bmr" ageHint={t.bmrAgeHint} />
        <div className="mt-4">
          <Field label={t.activity} htmlFor="bmr-activity">
            <select
              id="bmr-activity" value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityLevel)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            >
              {(Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]).map((a) => (
                <option key={a} value={a}>{t.activities[a]}</option>
              ))}
            </select>
          </Field>
        </div>
        {error ? <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      </Card>

      {result && macros ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat value={`${formatKcal(result.bmr)} ${t.perDay}`} label={t.bmrTitle} highlight />
            <Stat value={`${formatKcal(result.daily)} ${t.perDay}`} label={t.tdeeTitle} />
            <Stat value={`${formatKcal(result.hb)} ${t.perDay}`} label={t.hbTitle} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.bmrSub} {fill(t.tdeeSub, { factor: String(ACTIVITY_FACTORS[activity]) })}
          </p>

          <Card>
            <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{t.targetsTitle}</h2>
            <div role="region" aria-label={t.targetsTitle} tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <table className="w-full text-sm">
                <caption className="sr-only">{t.targetsTitle}</caption>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label} className="border-b border-slate-100 dark:border-slate-800">
                      <th scope="row" className="px-3 py-2 text-left font-medium text-slate-900 dark:text-white">{r.label}</th>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-200">{formatKcal(r.kcal)} {t.perDay}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.targets.loseSteady < floor ? (
              <p role="status" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                {fill(t.floorWarn, { floor: formatKcal(floor) })}
              </p>
            ) : null}
          </Card>

          <Card>
            <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">{t.macroTitle}</h2>
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={t.macroTitle}>
              {(Object.keys(MACRO_PRESETS) as MacroPreset[]).map((p) => (
                <button
                  key={p} type="button" aria-pressed={preset === p} onClick={() => setPreset(p)}
                  className={
                    "inline-flex min-h-11 items-center rounded-lg border px-3 py-1.5 text-sm font-medium " +
                    (preset === p
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800")
                  }
                >
                  {t.macroPresets[p]}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Stat value={fill(t.grams, { g: formatKcal(macros.proteinG) })} label={`${t.protein} (${split.protein}%)`} />
              <Stat value={fill(t.grams, { g: formatKcal(macros.carbsG) })} label={`${t.carbs} (${split.carbs}%)`} />
              <Stat value={fill(t.grams, { g: formatKcal(macros.fatG) })} label={`${t.fat} (${split.fat}%)`} />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.macroNote}</p>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <CopyButton
              value={fill(t.bmrResultLine, { bmr: formatKcal(result.bmr), tdee: formatKcal(result.daily) })}
              label={t.copyResult} copiedLabel={t.copied}
            />
            <a href={bmiHref} className="text-sm text-blue-600 underline dark:text-blue-400">{t.bmiLink}</a>
            <a href={ageHref} className="text-sm text-blue-600 underline dark:text-blue-400">{t.ageLink}</a>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.bmrNotAdvice}</p>
        </>
      ) : null}
    </div>
  );
}
