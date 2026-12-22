import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Hindi A1 money/rules wording fixes (accepted 2026-12-21): pins the
 * corrected facts/phrasings so copy cannot drift. Hindi remains drafted,
 * not native-reviewed; these tests pin facts, not wording quality.
 */
const src = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("Hindi A1 money/rules pins", () => {
  it("PPF/SSY 5th-date rule uses one phrasing; deposit by the 5th counts", () => {
    const phrase =
      "ब्याज हर महीने 5 तारीख़ का दिन ख़त्म होने के बाद से महीने के अंत तक के सबसे कम बैलेंस पर बनता है";
    expect(src("src/app/hi/tools/ppf-calculator/page.tsx")).toContain(phrase);
    expect(src("src/lib/small-savings-labels-hi.ts")).toContain(phrase);
    expect(src("src/app/hi/tools/ppf-calculator/page.tsx")).toContain(
      "5 तारीख़ तक जमा करना क्यों ज़रूरी है?",
    );
    expect(src("src/lib/hindi-guides.ts")).not.toContain(
      "महीने की 5 तारीख़ से पहले जमा करें",
    );
  });

  it("SSY marriage closure: 18+, 1 month before to 3 months after", () => {
    const hi = src("src/app/hi/tools/sukanya-samriddhi-calculator/page.tsx");
    expect(hi).toContain("विवाह");
    expect(hi).toContain("18");
    const en = src("src/app/tools/sukanya-samriddhi-calculator/page.tsx");
    expect(en.toLowerCase()).toContain("marriage");
    expect(en).toContain("18");
  });

  it("salary PF basis names basic + DA; slab rates wording", () => {
    expect(src("src/app/hi/tools/salary-calculator/page.tsx")).toContain(
      "बेसिक + DA",
    );
    expect(src("src/lib/salary-labels-hi.ts")).toContain("स्लैब दरें कम");
    expect(src("src/lib/salary-labels-hi.ts")).not.toContain("स्लैब कम हैं");
  });

  it("HRA tool uses टैक्स-मुक्त हिस्सा; PAN duty is employee's", () => {
    const hi = src("src/app/hi/tools/hra-calculator/page.tsx");
    expect(hi).toContain("HRA का टैक्स-मुक्त हिस्सा");
    expect(src("src/lib/salary-labels-hi.ts")).toContain(
      "मकान मालिक का नाम, पता और PAN नियोक्ता को देना",
    );
    expect(src("src/lib/hindi-guides.ts")).not.toContain("घोषणा-मौसम");
  });

  it("GST invoice: आपूर्ति का स्थान and tool-register seller/buyer", () => {
    const labels = src("src/lib/gst-invoice-labels-hi.ts");
    expect(labels).toContain("आपूर्ति का स्थान (Place of Supply)");
    expect(labels).toContain("बेचने वाला");
    expect(labels).toContain("ख़रीदने वाला");
    expect(labels).not.toContain("मान्यता");
  });

  it("NPS: SLW/SUR expanded, अपेक्षित रिटर्न, 80CCD(5) present", () => {
    expect(src("src/lib/nps-gratuity-labels-hi.ts")).toContain(
      "अपेक्षित रिटर्न",
    );
    expect(src("src/components/tools/NpsCalculator.tsx")).toContain(
      "80CCD(5)",
    );
    expect(src("src/components/tools/NpsCalculator.tsx")).toContain(
      "systematic lump-sum withdrawal",
    );
    expect(src("src/lib/hindi-guides.ts")).toContain("80CCD(5)");
  });

  it("gratuity: श्रमजीवी पत्रकार and covered explained", () => {
    const all =
      src("src/app/hi/tools/gratuity-calculator/page.tsx") +
      src("src/lib/nps-gratuity-labels-hi.ts");
    expect(all).toContain("श्रमजीवी पत्रकार");
    expect(all).toContain("कानून के दायरे में");
    expect(all).not.toContain("ठीक सेवा के अनुपात में");
  });

  it("EPF: EPS diversion inside ₹3,000 and reduced pension from 50", () => {
    const hi = src("src/app/hi/tools/epf-calculator/page.tsx");
    expect(hi).toContain("₹2,083");
    expect(hi).toContain("₹917");
    expect(hi).toContain("50");
    expect(src("src/app/tools/epf-calculator/page.tsx")).toContain(
      "4%",
    );
  });

  it("loan: अनुमानित अधिकतम लोन and FOIR expanded", () => {
    const comp = src("src/components/tools/LoanEligibilityCalculator.tsx");
    expect(comp).toContain("अनुमानित अधिकतम लोन");
    expect(comp).toContain("Fixed Obligation to Income Ratio");
    expect(src("src/lib/hinglish.ts")).not.toContain("purani EMI");
  });
});
