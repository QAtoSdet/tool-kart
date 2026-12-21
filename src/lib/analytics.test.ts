import { describe, it, expect } from "vitest";
import {
  scrubAnalyticsUrl,
  scrubAnalyticsPath,
  pageViewParams,
  sanitizeToolEvent,
  toolContextFromPath,
  trackToolEvent,
} from "./analytics";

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


describe("privacy-safe tool events (Batch B)", () => {
  it("derives slug/language from pathname only", () => {
    expect(toolContextFromPath("/tools/emi-calculator")).toEqual({
      tool_slug: "emi-calculator",
      language: "en",
    });
    expect(toolContextFromPath("/hi/tools/emi-calculator")).toEqual({
      tool_slug: "emi-calculator",
      language: "hi",
    });
    expect(toolContextFromPath("/guides/how-to-calculate-emi")).toBeNull();
    expect(toolContextFromPath("/tools/emi-calculator?amount=500000")).toBeNull();
  });

  it("allowlists params and strips sensitive extras", () => {
    const clean = sanitizeToolEvent("tool_complete", {
      tool_slug: "salary-calculator",
      language: "en",
      method: "copy_result",
      ctc: 2400000,
      filename: "payslip.pdf",
      page_location: "https://www.tool-kart.com/tools/salary-calculator?ctc=2400000",
    });
    expect(clean).toEqual({
      event: "tool_complete",
      params: { tool_slug: "salary-calculator", language: "en", method: "copy_result" },
    });
    expect(JSON.stringify(clean)).not.toContain("2400000");
    expect(JSON.stringify(clean)).not.toContain("payslip");
  });

  it("rejects unknown events, methods and non-slug values", () => {
    expect(sanitizeToolEvent("purchase", { tool_slug: "emi-calculator", language: "en" })).toBeNull();
    expect(
      sanitizeToolEvent("share_click", { tool_slug: "emi-calculator", language: "en", method: "email" }),
    ).toBeNull();
    expect(
      sanitizeToolEvent("tool_complete", {
        tool_slug: "emi?amount=500000",
        language: "en",
        method: "download",
      }),
    ).toBeNull();
    expect(
      sanitizeToolEvent("related_tool_click", {
        tool_slug: "emi-calculator",
        language: "hi",
        target_tool: "sip calculator",
      }),
    ).toBeNull();
    expect(
      sanitizeToolEvent("related_tool_click", {
        tool_slug: "emi-calculator",
        language: "hi",
        target_tool: "sip-calculator",
      }),
    ).toEqual({
      event: "related_tool_click",
      params: { tool_slug: "emi-calculator", language: "hi", target_tool: "sip-calculator" },
    });
  });

  it("sends only the sanitized payload through gtag", () => {
    const calls: unknown[][] = [];
    (window as { gtag?: (...args: unknown[]) => void }).gtag = (...args: unknown[]) => {
      calls.push(args);
    };
    expect(
      trackToolEvent("share_click", {
        tool_slug: "age-calculator",
        language: "en",
        method: "whatsapp",
        dob: "1990-05-01",
      }),
    ).toBe(true);
    expect(calls).toEqual([
      ["event", "share_click", { tool_slug: "age-calculator", language: "en", method: "whatsapp" }],
    ]);
    expect(JSON.stringify(calls)).not.toContain("1990");
    delete (window as { gtag?: unknown }).gtag;
    expect(
      trackToolEvent("share_click", { tool_slug: "age-calculator", language: "en", method: "whatsapp" }),
    ).toBe(false);
  });
});
