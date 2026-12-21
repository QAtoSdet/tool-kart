import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { epfSplit, EPF_WAGE_CEILING } from "./epf";
import { calculateGratuity } from "./gratuity";
import { bmiCategory } from "./health";

/**
 * Hindi A0 correctness fixes (backlog addendum 2026-12-21): facts that
 * were wrong or unqualified in Hindi/Hinglish copy, pinned so the copy
 * cannot drift from tool logic again. Hindi remains drafted, not
 * native-reviewed; these tests pin facts, not wording quality.
 */
const src = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("Hindi A0 fact pins", () => {
  it("PF ₹3,000 only at/above the ₹25,000 ceiling; 12% of basic below", () => {
    expect(EPF_WAGE_CEILING).toBe(25000);
    const below = epfSplit({ basicDa: 20000, basis: "ceiling", epsMember: true });
    expect(below.employeeEpf).toBe(2400);
    const at = epfSplit({ basicDa: 40000, basis: "ceiling", epsMember: true });
    expect(at.employeeEpf).toBe(3000);
    const hinglish = src("src/lib/hinglish.ts");
    expect(hinglish).not.toContain("basic chahe kitna bhi ho");
    expect(hinglish).toContain("basic 25000 ya usse zyada hone par har taraf 3000");
    expect(src("src/lib/salary-labels-hi.ts")).toContain(
      "बेसिक ₹25,000 या ज़्यादा हो तो",
    );
  });

  it("SSY maturity is 21 years from opening, EN+Hindi guides", () => {
    const hi = src("src/lib/hindi-guides.ts");
    expect(hi).toContain("मैच्योरिटी खाता खुलने के 21 साल बाद");
    expect(hi).not.toContain("मैच्योरिटी बेटी के 21 साल की होने पर");
    const en = src("src/app/guides/ppf-vs-sukanya-samriddhi/page.tsx");
    expect(en).toContain("matures 21 years after opening");
    expect(en).not.toContain("matures when the girl turns 21");
  });

  it("NPS 80/20 is non-government and 15-year exit is All Citizen only", () => {
    const hi = src("src/lib/hindi-guides.ts");
    expect(hi).toContain("गैर-सरकारी 80% एकमुश्त");
    expect(hi).toContain("All Citizen");
    expect(src("src/app/hi/tools/nps-calculator/page.tsx")).toContain(
      "गैर-सरकारी खातों में 80%",
    );
    expect(src("src/app/tools/nps-calculator/page.tsx")).toContain(
      "non-government",
    );
  });

  it("EPS diversion is capped at ₹2,083 in labels and explainers", () => {
    const at = epfSplit({ basicDa: 60000, basis: "ceiling", epsMember: true });
    expect(at.employerEps).toBe(2083);
    const comp = src("src/components/tools/EpfCalculator.tsx");
    expect(comp).toContain("max ₹2,083");
    expect(comp).toContain("अधिकतम ₹2,083");
    expect(src("src/app/hi/tools/epf-calculator/page.tsx")).toContain(
      "₹25,000 सीमा तक, अधिकतम ₹2,083",
    );
  });

  it("gratuity exemption is least of formula / ₹20L / received", () => {
    const r = calculateGratuity({
      monthlyBasicPlusDa: 50000,
      years: 10,
      months: 0,
      mode: "covered",
      reason: "normal",
      government: false,
    });
    expect(r.taxExempt).toBeLessThanOrEqual(2_000_000);
    expect(r.taxExempt).toBeLessThanOrEqual(r.payable);
    const hinglish = src("src/lib/hinglish.ts");
    expect(hinglish).not.toContain("poori tax-free hai; usse zyada");
    expect(hinglish).toContain("teen rakam mein sabse kam");
  });

  it("मान्यता is not used for assumption; चेकलिस्ट settled to जाँच-सूची", () => {
    for (const f of [
      "src/lib/salary-labels-hi.ts",
      "src/lib/nps-gratuity-labels-hi.ts",
      "src/app/hi/tools/nps-calculator/page.tsx",
      "src/app/hi/tools/salary-calculator/page.tsx",
    ]) {
      expect(src(f), f).not.toContain("मान्यता");
    }
    expect(src("src/lib/gst-invoice-labels-hi.ts")).toContain(
      "Rule 46 जाँच-सूची",
    );
    expect(src("src/lib/hindi-guides.ts")).not.toContain("चेकलिस्ट");
  });

  it("GST Rule 46 checklist is Tax-Invoice-only; composition inter-state warned", () => {
    const comp = src("src/components/tools/GstInvoiceGenerator.tsx");
    expect(comp).toContain('d.docType === "tax-invoice" ? (');
    expect(comp).toContain("warnCompositionInterState");
    expect(comp).toContain("Composition dealers cannot make inter-state");
  });

  it("BMI Indian boundary: exactly 23.0 is overweight, meta qualified", () => {
    expect(bmiCategory(23, "indian")).toBe("overweight");
    expect(bmiCategory(22.9, "indian")).toBe("normal");
    expect(src("src/lib/hinglish.ts")).toContain(
      "23 ya usse upar overweight",
    );
    expect(src("src/app/hi/tools/bmi-calculator/page.tsx")).toContain(
      "ICMR-NIN: 27.5 से ऊपर",
    );
    expect(src("src/app/hi/tools/bmr-calculator/page.tsx")).not.toContain(
      "सुरक्षित calorie लक्ष्य",
    );
  });

  it("document honesty strings restored/qualified", () => {
    expect(
      src("src/app/hi/tools/white-background-photo/page.tsx"),
    ).toContain("पुरानी या बदली हुई लगने वाली फ़ोटो जोखिम भरी है");
    expect(src("src/lib/document-scanner-labels.ts")).toContain(
      'margin: "मार्जिन (mm)"',
    );
    expect(src("src/app/hi/tools/crop-pdf/page.tsx")).toContain(
      "हेडर-फ़ुटर छिपाएँ",
    );
    expect(src("src/app/hi/tools/crop-pdf/page.tsx")).toContain(
      "redaction (जानकारी स्थायी रूप से मिटाना)",
    );
    expect(src("src/lib/hindi-guides.ts")).toContain("पुनः जाँचा गया");
    expect(src("src/lib/hindi-guides.ts")).not.toContain("पुनः बताया गया");
  });
});
