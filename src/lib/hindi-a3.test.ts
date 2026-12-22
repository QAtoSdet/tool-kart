import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Hindi A3 health wording fixes (accepted 2026-12-22, 12 items):
 * pins corrected phrasings; bands/formulas/floors unchanged.
 * Hindi drafted, not native-reviewed.
 */
const src = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const bmi = () => src("src/app/hi/tools/bmi-calculator/page.tsx");
const bmr = () => src("src/app/hi/tools/bmr-calculator/page.tsx");
const labels = () => src("src/components/tools/HealthCalculators.tsx");

describe("Hindi A3 health pins", () => {
  it("BMI: पैमाने not पढ़त, athletes, abdominal obesity, visceral gloss", () => {
    expect(bmi()).toContain("एक BMI, दो पैमाने");
    expect(bmi()).toContain("सिर्फ़ पहला पैमाना दिखाते हैं");
    expect(bmi()).toContain("खिलाड़ियों का BMI ऊँचा आता है");
    expect(bmi()).toContain("पेट का मोटापा (abdominal obesity)");
    expect(bmi()).toContain("पेट की अंदरूनी चर्बी (visceral fat)");
    expect(bmi()).not.toContain("पढ़त");
    expect(bmi()).not.toContain("पेट-मोटापा");
    expect(labels()).toContain("भारतीय पेट का मोटापा कमर सीमा");
  });

  it("Hinglish: Bharatiya/Asian, kharch masculine, supervision named", () => {
    const h = src("src/lib/hinglish.ts");
    expect(h).toContain("Bharatiya/Asian cut-off");
    expect(h).not.toContain("Eshiyai");
    expect(h).toContain("pure din ka kharch");
    expect(h).toContain("bina doctor/dietitian ki nigrani");
  });

  it("BMR: खर्च masculine uniformly", () => {
    expect(bmr()).toContain("शरीर का calorie खर्च है");
    expect(bmr()).toContain("पूरे दिन का खर्च बताता है");
    expect(bmr()).toContain("मापे गए खर्च के 10% के अंदर");
    expect(bmr()).toContain("शरीर का ऊर्जा खर्च है");
    expect(bmr()).not.toContain("की खर्च");
    expect(bmr()).not.toContain("मापी खर्च");
  });

  it("activity labels: sedentary renamed, every label glossed with days/example", () => {
    expect(labels()).toContain("ज़्यादातर बैठकर काम — desk job, बहुत कम exercise (×1.2)");
    expect(labels()).toContain("हल्का — हफ़्ते में 1–3 दिन exercise (×1.375)");
    expect(labels()).toContain("मध्यम — हफ़्ते में 3–5 दिन exercise (×1.55)");
    expect(labels()).toContain("सक्रिय — हफ़्ते में 6–7 दिन exercise (×1.725)");
    expect(labels()).toContain("बहुत सक्रिय — शारीरिक काम / दिन में दो बार training (×1.9)");
    expect(bmr()).not.toContain("बैठा काम");
    expect(bmr()).not.toContain("बैठे काम");
  });

  it("supervision named, floor warning softened, floors intact", () => {
    expect(bmr()).toContain("बिना डॉक्टर/dietitian की निगरानी");
    expect(labels()).toContain("बिना डॉक्टर/dietitian की निगरानी");
    expect(labels()).toContain("खाना थोड़ा बढ़ाना या गतिविधि बढ़ाना बेहतर है");
    expect(labels()).not.toContain("ज़्यादा खाएँ, ज़्यादा चलें-फिरें");
    expect(bmr()).toContain("1,200");
    expect(bmr()).toContain("1,500");
  });

  it("Harris–Benedict नतीजा देता है; FAQ question drops सुरक्षित claim", () => {
    expect(bmr()).toContain("आमतौर पर ऊँचा नतीजा देता है");
    expect(bmr()).not.toContain("ऊँचा पढ़ता है");
    expect(bmr()).toContain("वज़न घटाने के लिए रोज़ कितनी calorie कम की जाती है?");
    expect(bmr()).not.toContain("कितनी calorie कम करना सुरक्षित है?");
    expect(bmr()).toContain("धीरे-धीरे घटाना");
  });

  it("YMYL framing intact: educational only, clinician signposting, adult-only", () => {
    expect(labels()).toContain("चिकित्सा सलाह, निदान या diet plan नहीं");
    expect(labels()).toContain("डॉक्टर या registered dietitian से बात करें");
    expect(bmi()).toContain("सिर्फ़ वयस्कों के लिए");
    expect(bmr()).toContain("सिर्फ़ वयस्कों के लिए");
  });
});
