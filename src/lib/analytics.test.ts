import { describe, it, expect } from "vitest";
import {
  scrubAnalyticsUrl,
  scrubAnalyticsPath,
  pageViewParams,
  sanitizeToolEvent,
  toolContextFromPath,
  trackToolEvent,
  pageContextFromPath,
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

describe("retention events (Batch D)", () => {
  it("allowlists favourite/install/web-share with enum methods only", () => {
    expect(
      sanitizeToolEvent("favourite_toggle", {
        tool_slug: "emi-calculator",
        language: "hi",
        method: "add",
        filename: "payslip.pdf",
      }),
    ).toEqual({
      event: "favourite_toggle",
      params: { language: "hi", tool_slug: "emi-calculator", method: "add" },
    });
    expect(
      sanitizeToolEvent("install_prompt", { language: "en", method: "dismissed" }),
    ).toEqual({ event: "install_prompt", params: { language: "en", method: "dismissed" } });
    expect(
      sanitizeToolEvent("web_share", {
        language: "en",
        page_slug: "how-to-calculate-emi",
        method: "page",
        url: "https://www.tool-kart.com/guides/how-to-calculate-emi?amount=500000",
      }),
    ).toEqual({
      event: "web_share",
      params: { language: "en", page_slug: "how-to-calculate-emi", method: "page" },
    });
  });

  it("rejects non-enum methods, filenames and URLs as slugs", () => {
    expect(
      sanitizeToolEvent("favourite_toggle", { tool_slug: "emi-calculator", language: "en", method: "star" }),
    ).toBeNull();
    expect(sanitizeToolEvent("favourite_toggle", { language: "en", method: "add" })).toBeNull();
    expect(
      sanitizeToolEvent("install_prompt", { language: "en", method: "shown", tool_slug: "photo.jpg" }),
    ).toBeNull();
    expect(
      sanitizeToolEvent("web_share", { language: "en", method: "file", page_slug: "https://x/?a=1" }),
    ).toBeNull();
    expect(sanitizeToolEvent("install_prompt", { language: "fr", method: "shown" })).toBeNull();
  });
});

describe("pageContextFromPath", () => {
  it("classifies tool vs content paths without leaking query data", () => {
    expect(pageContextFromPath("/hi/tools/emi-calculator")).toEqual({
      language: "hi",
      tool_slug: "emi-calculator",
    });
    expect(pageContextFromPath("/guides/how-to-calculate-emi")).toEqual({
      language: "en",
      page_slug: "how-to-calculate-emi",
    });
    expect(pageContextFromPath("/")).toEqual({ language: "en" });
  });
});

describe("Batch E event counting", () => {
  it("tool_complete accepts a page_slug (exam resizer) but still needs a slug", () => {
    expect(
      sanitizeToolEvent("tool_complete", { language: "en", page_slug: "ssc-cgl-photo-signature-size", method: "download" }),
    ).toEqual({
      event: "tool_complete",
      params: { language: "en", page_slug: "ssc-cgl-photo-signature-size", method: "download" },
    });
    expect(sanitizeToolEvent("tool_complete", { language: "en", method: "download" })).toBeNull();
  });

  it("share_click copy_link accepts tool or page slug, rejects values", () => {
    expect(
      sanitizeToolEvent("share_click", { language: "hi", tool_slug: "epf-calculator", method: "copy_link", salary: 50000 }),
    ).toEqual({ event: "share_click", params: { language: "hi", tool_slug: "epf-calculator", method: "copy_link" } });
    expect(sanitizeToolEvent("share_click", { language: "en", method: "copy_link" })).toBeNull();
  });
});
