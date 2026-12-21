import { describe, it, expect } from "vitest";
import { scrubAnalyticsUrl, scrubAnalyticsPath, pageViewParams } from "./analytics";

describe("analytics URL scrubbing", () => {
  it("strips query string and fragment (share-link inputs never reach GA4)", () => {
    expect(
      scrubAnalyticsUrl("https://www.tool-kart.com/tools/age-calculator?dob=1990-05-01#x"),
    ).toBe("https://www.tool-kart.com/tools/age-calculator");
    expect(
      scrubAnalyticsUrl("https://www.tool-kart.com/tools/salary-calculator?ctc=2400000"),
    ).toBe("https://www.tool-kart.com/tools/salary-calculator");
  });

  it("keeps clean URLs and Hindi paths intact", () => {
    expect(scrubAnalyticsUrl("https://www.tool-kart.com/hi/tools/emi-calculator")).toBe(
      "https://www.tool-kart.com/hi/tools/emi-calculator",
    );
    expect(scrubAnalyticsPath("/tools/income-tax-calculator?income=1500000")).toBe(
      "/tools/income-tax-calculator",
    );
  });

  it("page_view params contain no query values anywhere", () => {
    const params = pageViewParams(
      "https://www.tool-kart.com/tools/age-calculator?dob=1990-05-01",
      "https://www.tool-kart.com/tools/salary-calculator?ctc=2400000",
      "Age Calculator",
    );
    expect(JSON.stringify(params)).not.toContain("1990");
    expect(JSON.stringify(params)).not.toContain("2400000");
    expect(params.page_location).toBe("https://www.tool-kart.com/tools/age-calculator");
    expect(params.page_path).toBe("/tools/age-calculator");
    expect(params.page_referrer).toBe("https://www.tool-kart.com/tools/salary-calculator");
  });
});
