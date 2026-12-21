/**
 * BMI + BMR/TDEE maths (21 Dec 2026). Educational estimates only — not
 * medical advice, diagnosis or a diet plan.
 *
 * Sources (checked 21 Dec 2026):
 * - WHO global adult BMI bands: underweight <18.5, normal 18.5–24.9,
 *   overweight ≥25, obesity ≥30 (WHO Technical Report Series 894, 2000;
 *   WHO "Obesity and overweight" fact sheet; WHO NLIS help content,
 *   apps.who.int/nutrition/landscape/help.aspx?helpid=420).
 * - Asian-Indian bands: overweight ≥23, obesity ≥25, waist ≥90 cm (men) /
 *   ≥80 cm (women) — WHO Asia-Pacific perspective (2000) as adopted for
 *   Asian Indians by the Misra et al. consensus (J Assoc Physicians India
 *   2009) and used in the ICMR-INDIAB national survey (Lancet Diabetes
 *   Endocrinol 2023). Note: ICMR-NIN Dietary Guidelines for Indians (2024),
 *   Guideline 9, keep the healthy ceiling at 23 but place obesity at >27.5,
 *   and a 2025 Indian expert definition (Misra et al., Diabetes Metab Syndr
 *   2025) treats BMI >23 with staging — the pages state this disagreement
 *   honestly instead of hiding it.
 * - BMR: Mifflin–St Jeor (Am J Clin Nutr 1990;51:241–247; 498 adults,
 *   indirect calorimetry) as primary — Frankenfield et al. (J Am Diet Assoc
 *   2005) found it the most reliable of the common equations. Comparison:
 *   Harris–Benedict as revised by Roza & Shizgal (Am J Clin Nutr 1984).
 * - Activity factors 1.2/1.375/1.55/1.725/1.9 are the conventional
 *   multipliers paired with these equations (estimates, not measurements).
 * - Calorie targets use ~7,700 kcal ≈ 1 kg body-mass change as a rough
 *   educational approximation; real change varies and slows over time.
 */

export type Sex = "male" | "female";
export type BmiSystem = "who" | "indian";
export type BmiCategory =
  | "underweight"
  | "normal"
  | "overweight"
  | "obese1"
  | "obese2"
  | "obese3";

export const CM_PER_INCH = 2.54;

export function feetInchesToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * CM_PER_INCH;
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / CM_PER_INCH;
  const feet = Math.floor(totalInches / 12);
  return { feet, inches: Math.round((totalInches - feet * 12) * 10) / 10 };
}

/** BMI = kg / m². Returns null for non-positive inputs. */
export function bmi(weightKg: number, heightCm: number): number | null {
  if (!(weightKg > 0) || !(heightCm > 0)) return null;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

/**
 * Category for a BMI under WHO global bands (18.5/25/30, obesity classes
 * at 35/40) or Asian-Indian bands (18.5/23/25, classes at 30/35).
 */
export function bmiCategory(value: number, system: BmiSystem): BmiCategory {
  if (value < 18.5) return "underweight";
  if (system === "who") {
    if (value < 25) return "normal";
    if (value < 30) return "overweight";
    if (value < 35) return "obese1";
    if (value < 40) return "obese2";
    return "obese3";
  }
  if (value < 23) return "normal";
  if (value < 25) return "overweight";
  if (value < 30) return "obese1";
  if (value < 35) return "obese2";
  return "obese3";
}

/** Healthy weight range (kg) for a height under each system. */
export function healthyWeightRange(
  heightCm: number,
  system: BmiSystem,
): { minKg: number; maxKg: number } | null {
  if (!(heightCm > 0)) return null;
  const m2 = (heightCm / 100) ** 2;
  return { minKg: 18.5 * m2, maxKg: (system === "who" ? 25 : 23) * m2 };
}

/** Waist-to-height ratio; <0.5 is the commonly used lower-risk guide. */
export function waistToHeight(waistCm: number, heightCm: number): number | null {
  if (!(waistCm > 0) || !(heightCm > 0)) return null;
  return waistCm / heightCm;
}

export type WaistBand = "lower" | "increased" | "high";
export function waistToHeightBand(ratio: number): WaistBand {
  if (ratio < 0.5) return "lower";
  if (ratio < 0.6) return "increased";
  return "high";
}

/** Asian-Indian abdominal-obesity waist cut-off (cm): 90 men, 80 women. */
export function waistCutoffCm(sex: Sex): number {
  return sex === "male" ? 90 : 80;
}

/** Mifflin–St Jeor BMR (kcal/day). */
export function bmrMifflin(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
}

/** Harris–Benedict BMR as revised by Roza & Shizgal (1984), kcal/day. */
export function bmrHarrisBenedict(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  return sex === "male"
    ? 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age
    : 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * age;
}

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "veryActive";

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

export function tdee(bmr: number, activity: ActivityLevel): number {
  return bmr * ACTIVITY_FACTORS[activity];
}

/** Rough educational energy equivalent of 1 kg body-mass change. */
export const KCAL_PER_KG = 7700;

export interface CalorieTargets {
  maintain: number;
  loseSlow: number; // ~0.25 kg/week
  loseSteady: number; // ~0.5 kg/week
  gainSlow: number;
  gainSteady: number;
}

export function calorieTargets(tdeeKcal: number): CalorieTargets {
  const slow = (0.25 * KCAL_PER_KG) / 7; // 275
  const steady = (0.5 * KCAL_PER_KG) / 7; // 550
  return {
    maintain: tdeeKcal,
    loseSlow: tdeeKcal - slow,
    loseSteady: tdeeKcal - steady,
    gainSlow: tdeeKcal + slow,
    gainSteady: tdeeKcal + steady,
  };
}

/**
 * Commonly cited general caution floors (kcal/day) below which unsupervised
 * restriction is widely discouraged. A caution flag, not a prescription.
 */
export function cautionFloorKcal(sex: Sex): number {
  return sex === "male" ? 1500 : 1200;
}

export interface MacroSplit {
  proteinG: number;
  carbsG: number;
  fatG: number;
}

/** Educational macro split of a calorie total (protein/carbs 4, fat 9 kcal/g). */
export function macroSplit(
  kcal: number,
  proteinPct: number,
  carbsPct: number,
  fatPct: number,
): MacroSplit {
  return {
    proteinG: (kcal * proteinPct) / 100 / 4,
    carbsG: (kcal * carbsPct) / 100 / 4,
    fatG: (kcal * fatPct) / 100 / 9,
  };
}

export const MACRO_PRESETS = {
  balanced: { protein: 30, carbs: 40, fat: 30 },
  higherProtein: { protein: 40, carbs: 30, fat: 30 },
  higherCarb: { protein: 20, carbs: 55, fat: 25 },
} as const;
export type MacroPreset = keyof typeof MACRO_PRESETS;

/** Indian digit grouping, no decimals: 2507 → "2,507"; 123456 → "1,23,456". */
export function formatKcal(n: number): string {
  return Math.round(n).toLocaleString("en-IN");
}
