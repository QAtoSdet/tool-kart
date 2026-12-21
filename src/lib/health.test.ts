import { describe, expect, it } from "vitest";
import {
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
} from "./health";

describe("BMI maths and both category systems", () => {
  it("default example 70 kg / 170 cm = 24.2, WHO normal but Indian overweight", () => {
    const v = bmi(70, 170)!;
    expect(v).toBeCloseTo(24.221, 3);
    expect(bmiCategory(v, "who")).toBe("normal");
    expect(bmiCategory(v, "indian")).toBe("overweight");
  });

  it("WHO boundaries 18.5 / 25 / 30 / 35 / 40", () => {
    expect(bmiCategory(18.49, "who")).toBe("underweight");
    expect(bmiCategory(18.5, "who")).toBe("normal");
    expect(bmiCategory(24.99, "who")).toBe("normal");
    expect(bmiCategory(25, "who")).toBe("overweight");
    expect(bmiCategory(30, "who")).toBe("obese1");
    expect(bmiCategory(35, "who")).toBe("obese2");
    expect(bmiCategory(40, "who")).toBe("obese3");
  });

  it("Indian boundaries 18.5 / 23 / 25 / 30 / 35", () => {
    expect(bmiCategory(18.49, "indian")).toBe("underweight");
    expect(bmiCategory(22.99, "indian")).toBe("normal");
    expect(bmiCategory(23, "indian")).toBe("overweight");
    expect(bmiCategory(24.99, "indian")).toBe("overweight");
    expect(bmiCategory(25, "indian")).toBe("obese1");
    expect(bmiCategory(30, "indian")).toBe("obese2");
    expect(bmiCategory(35, "indian")).toBe("obese3");
  });

  it("healthy weight ranges at 170 cm", () => {
    const indian = healthyWeightRange(170, "indian")!;
    expect(indian.minKg).toBeCloseTo(53.465, 3);
    expect(indian.maxKg).toBeCloseTo(66.47, 2);
    const who = healthyWeightRange(170, "who")!;
    expect(who.maxKg).toBeCloseTo(72.25, 2);
  });

  it("rejects non-positive inputs", () => {
    expect(bmi(0, 170)).toBeNull();
    expect(bmi(70, 0)).toBeNull();
    expect(healthyWeightRange(0, "who")).toBeNull();
    expect(waistToHeight(0, 170)).toBeNull();
  });

  it("ft/in conversions round-trip (5 ft 7 in ≈ 170.18 cm)", () => {
    expect(feetInchesToCm(5, 7)).toBeCloseTo(170.18, 2);
    expect(cmToFeetInches(170.18)).toEqual({ feet: 5, inches: 7 });
    expect(bmi(70, feetInchesToCm(5, 7))!).toBeCloseTo(24.17, 2);
  });

  it("waist-to-height bands and Indian waist cut-offs", () => {
    expect(waistToHeight(85, 170)).toBeCloseTo(0.5, 6);
    expect(waistToHeightBand(0.49)).toBe("lower");
    expect(waistToHeightBand(0.5)).toBe("increased");
    expect(waistToHeightBand(0.6)).toBe("high");
    expect(waistCutoffCm("male")).toBe(90);
    expect(waistCutoffCm("female")).toBe(80);
  });
});

describe("BMR / TDEE maths", () => {
  it("Mifflin–St Jeor default man 30y 70kg 170cm = 1,617.5", () => {
    expect(bmrMifflin("male", 70, 170, 30)).toBeCloseTo(1617.5, 6);
    expect(bmrMifflin("female", 70, 170, 30)).toBeCloseTo(1451.5, 6);
  });

  it("Harris–Benedict 1984 reads higher on the same example", () => {
    expect(bmrHarrisBenedict("male", 70, 170, 30)).toBeCloseTo(1671.67, 2);
    expect(bmrHarrisBenedict("female", 60, 160, 30)).toBeCloseTo(1368.19, 2);
  });

  it("TDEE activity factors", () => {
    expect(tdee(1617.5, "sedentary")).toBeCloseTo(1941, 6);
    expect(tdee(1617.5, "moderate")).toBeCloseTo(2507.125, 3);
    expect(tdee(1617.5, "veryActive")).toBeCloseTo(3073.25, 2);
  });

  it("gradual targets are ±275 / ±550 around TDEE", () => {
    const t = calorieTargets(2507.125);
    expect(t.maintain).toBeCloseTo(2507.125, 3);
    expect(t.loseSlow).toBeCloseTo(2232.125, 3);
    expect(t.loseSteady).toBeCloseTo(1957.125, 3);
    expect(t.gainSlow).toBeCloseTo(2782.125, 3);
    expect(t.gainSteady).toBeCloseTo(3057.125, 3);
  });

  it("caution floors and macro split grams", () => {
    expect(cautionFloorKcal("female")).toBe(1200);
    expect(cautionFloorKcal("male")).toBe(1500);
    const m = macroSplit(2507.125, 30, 40, 30);
    expect(m.proteinG).toBeCloseTo(188.03, 2);
    expect(m.carbsG).toBeCloseTo(250.71, 2);
    expect(m.fatG).toBeCloseTo(83.57, 2);
  });

  it("Indian grouping for kcal", () => {
    expect(formatKcal(2507.125)).toBe("2,507");
    expect(formatKcal(123456)).toBe("1,23,456");
  });
});
