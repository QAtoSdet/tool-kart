import { describe, it, expect } from "vitest";
import {
  scrubAnalyticsUrl,
  scrubAnalyticsPath,
  pageViewParams,
  sanitizeToolEvent,
  toolContextFromPath,
  trackToolEvent,
  pageContextFromPath,
  scrubbedLocationParams,
  ANALYTICS_EVENTS,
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
    expect(calls).toHaveLength(1);
    expect(calls[0][0]).toBe("event");
    expect(calls[0][1]).toBe("share_click");
    expect(calls[0][2]).toMatchObject({
      tool_slug: "age-calculator", language: "en", method: "whatsapp",
      page_location: expect.not.stringContaining("?"),
      page_path: expect.any(String),
    });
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

describe("custom-event location scrub (re-audit mini-batch)", () => {
  it("scrubbedLocationParams strips query/fragment from location and referrer", () => {
    expect(
      scrubbedLocationParams(
        "https://www.tool-kart.com/tools/salary-calculator?ctc=2400000#x",
        "https://www.tool-kart.com/tools/age-calculator?dob=1990-05-01",
      ),
    ).toEqual({
      page_location: "https://www.tool-kart.com/tools/salary-calculator",
      page_path: "/tools/salary-calculator",
      page_referrer: "https://www.tool-kart.com/tools/age-calculator",
    });
  });

  it("every event type sent from a share-link URL carries no query values", () => {
    window.history.pushState({}, "", "/tools/salary-calculator?ctc=2400000&dob=1990-05-01");
    const calls: unknown[][] = [];
    (window as { gtag?: (...args: unknown[]) => void }).gtag = (...args: unknown[]) => {
      calls.push(args);
    };
    const samples: Record<string, Record<string, unknown>> = {
      share_click: { tool_slug: "salary-calculator", language: "en", method: "copy_link" },
      related_tool_click: { tool_slug: "salary-calculator", language: "en", target_tool: "epf-calculator" },
      tool_complete: { tool_slug: "salary-calculator", language: "en", method: "copy_result" },
      favourite_toggle: { tool_slug: "salary-calculator", language: "en", method: "add" },
      install_prompt: { language: "en", method: "shown" },
      web_share: { language: "en", page_slug: "salary-calculator", method: "page" },
      affiliate_click: { language: "en", page_slug: "salary-calculator", method: "finance" },
      save_prompt: { tool_slug: "salary-calculator", language: "en", method: "shown" },
      your_tools_click: { tool_slug: "salary-calculator", language: "en", method: "recent" },
      next_step_click: { tool_slug: "salary-calculator", language: "en", target_tool: "rent-receipt-generator" },
    };
    for (const event of ANALYTICS_EVENTS) {
      expect(trackToolEvent(event, samples[event]), event).toBe(true);
    }
    expect(calls).toHaveLength(ANALYTICS_EVENTS.length);
    const payload = JSON.stringify(calls);
    expect(payload).not.toContain("2400000");
    expect(payload).not.toContain("1990");
    expect(payload).not.toContain("ctc=");
    for (const call of calls) {
      const params = call[2] as Record<string, unknown>;
      expect(params.page_location).toBe(
        `${window.location.origin}/tools/salary-calculator`,
      );
      expect(params.page_path).toBe("/tools/salary-calculator");
    }
    delete (window as { gtag?: unknown }).gtag;
    window.history.pushState({}, "", "/");
  });

  it("affiliate_click allowlists cluster enum, rejects destination URLs", () => {
    expect(
      sanitizeToolEvent("affiliate_click", {
        language: "hi", page_slug: "sip-calculator", method: "finance",
        url: "https://partner.example/?ref=secret",
      }),
    ).toEqual({
      event: "affiliate_click",
      params: { language: "hi", page_slug: "sip-calculator", method: "finance" },
    });
    expect(
      sanitizeToolEvent("affiliate_click", { language: "en", page_slug: "x", method: "https://x" }),
    ).toBeNull();
  });
});


describe("retention batch events (2026-12-22)", () => {
  it("save_prompt / your_tools_click / next_step_click allowlist slug+enum only", () => {
    expect(
      sanitizeToolEvent("save_prompt", { tool_slug: "emi-calculator", language: "hi", method: "accepted", amount: 100000 }),
    ).toEqual({ event: "save_prompt", params: { language: "hi", tool_slug: "emi-calculator", method: "accepted" } });
    expect(sanitizeToolEvent("save_prompt", { tool_slug: "emi-calculator", language: "en", method: "nag" })).toBeNull();
    expect(sanitizeToolEvent("save_prompt", { language: "en", method: "shown" })).toBeNull();
    expect(
      sanitizeToolEvent("your_tools_click", { tool_slug: "sip-calculator", language: "en", method: "favourite" }),
    ).toEqual({ event: "your_tools_click", params: { language: "en", tool_slug: "sip-calculator", method: "favourite" } });
    expect(
      sanitizeToolEvent("next_step_click", { tool_slug: "salary-calculator", language: "en", target_tool: "rent-receipt-generator" }),
    ).toEqual({
      event: "next_step_click",
      params: { language: "en", tool_slug: "salary-calculator", target_tool: "rent-receipt-generator" },
    });
    expect(
      sanitizeToolEvent("next_step_click", { tool_slug: "salary-calculator", language: "en", target_tool: "https://evil.example" }),
    ).toBeNull();
  });
});
