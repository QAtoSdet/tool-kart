import { describe, it, expect } from "vitest";
import {
  buildEmailPayload, buildPhonePayload, buildSmsPayload, buildUpiPayload,
  buildTextPayload, buildUrlPayload, buildVcardPayload, buildWifiPayload, contrastRatio,
  lowContrastRatio, isValidVpa,
} from "./qr-builders";

describe("UPI payload", () => {
  it("builds a standard upi://pay URI with amount and currency", () => {
    const r = buildUpiPayload({ vpa: "shop@okhdfcbank", name: "Sharma Store", amount: "250", note: "chai" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.payload).toContain("upi://pay?");
      expect(r.payload).toContain("pa=shop%40okhdfcbank");
      expect(r.payload).toContain("pn=Sharma+Store");
      expect(r.payload).toContain("am=250.00");
      expect(r.payload).toContain("cu=INR");
      expect(r.payload).toContain("tn=chai");
    }
  });
  it("omits amount/currency when blank (payer enters amount)", () => {
    const r = buildUpiPayload({ vpa: "9876543210@paytm" });
    expect(r.ok && r.payload).not.toContain("am=");
    expect(r.ok && r.payload).not.toContain("cu=");
  });
  it("percent-encodes special characters in name and note", () => {
    const r = buildUpiPayload({ vpa: "a.b-c_d@okaxis", name: "A & B", note: "bill #5" });
    expect(r.ok && r.payload).toContain("pn=A+%26+B");
    expect(r.ok && r.payload).toContain("tn=bill+%235");
  });
  it("rejects malformed VPAs and amounts with specific errors", () => {
    expect(buildUpiPayload({ vpa: "notavpa" }).ok).toBe(false);
    expect(buildUpiPayload({ vpa: "a b@okaxis" }).ok).toBe(false);
    expect(buildUpiPayload({ vpa: "@okaxis" }).ok).toBe(false);
    expect(buildUpiPayload({ vpa: "shop@okaxis", amount: "0" }).ok).toBe(false);
    expect(buildUpiPayload({ vpa: "shop@okaxis", amount: "10.999" }).ok).toBe(false);
    expect(buildUpiPayload({ vpa: "shop@okaxis", amount: "-5" }).ok).toBe(false);
    expect(isValidVpa("name@okicici")).toBe(true);
    expect(isValidVpa("name@")).toBe(false);
  });
});

describe("Wi-Fi payload", () => {
  it("builds WIFI: string and escapes special characters", () => {
    const r = buildWifiPayload({ ssid: "Home;Net", password: "p@ss:word,1", security: "WPA" });
    expect(r.ok && r.payload).toBe("WIFI:T:WPA;S:Home\\;Net;P:p@ss\\:word\\,1;;");
  });
  it("open network has no password part; secured needs one", () => {
    const open = buildWifiPayload({ ssid: "Cafe", security: "nopass" });
    expect(open.ok && open.payload).toBe("WIFI:T:nopass;S:Cafe;;");
    expect(buildWifiPayload({ ssid: "Cafe", security: "WPA" }).ok).toBe(false);
    expect(buildWifiPayload({ ssid: " ", security: "nopass" }).ok).toBe(false);
  });
});

describe("other builders", () => {
  it("URL adds https and validates", () => {
    const r = buildUrlPayload("example.com/path");
    expect(r.ok && r.payload).toBe("https://example.com/path");
    expect(buildUrlPayload("nodot").ok).toBe(false);
  });
  it("vCard escapes and includes fields", () => {
    const r = buildVcardPayload({ name: "Asha; Rao", phone: "+91 98765 43210", email: "a@b.in" });
    expect(r.ok && r.payload).toContain("FN:Asha\\; Rao");
    expect(r.ok && r.payload).toContain("TEL;TYPE=CELL:+919876543210");
    expect(buildVcardPayload({ name: "X", email: "bad" }).ok).toBe(false);
  });
  it("email/sms/phone payloads", () => {
    expect(buildEmailPayload({ to: "a@b.in", subject: "Hi there" })).toEqual({
      ok: true, payload: "mailto:a@b.in?subject=Hi+there",
    });
    expect(buildPhonePayload("+91 98765 43210")).toEqual({ ok: true, payload: "tel:+919876543210" });
    const sms = buildSmsPayload({ phone: "9876543210", message: "hello world" });
    expect(sms.ok && sms.payload).toBe("sms:9876543210?body=hello%20world");
    expect(buildPhonePayload("abc").ok).toBe(false);
  });
});


describe("error codes (UI localises these)", () => {
  it("returns a stable code for every validation failure", () => {
    const code = (r: { ok: boolean; error?: string }) => (r.ok ? null : r.error);
    expect(code(buildUpiPayload({ vpa: "" }))).toBe("upiIdMissing");
    expect(code(buildUpiPayload({ vpa: "notavpa" }))).toBe("upiIdInvalid");
    expect(code(buildUpiPayload({ vpa: "shop@okaxis", amount: "10.999" }))).toBe("upiAmountInvalid");
    expect(code(buildUpiPayload({ vpa: "shop@okaxis", amount: "0" }))).toBe("upiAmountNotPositive");
    expect(code(buildUrlPayload(""))).toBe("urlMissing");
    expect(code(buildUrlPayload("nodot"))).toBe("urlIncomplete");
    expect(code(buildUrlPayload("https://exa mple.com"))).toBe("urlInvalid");
    expect(code(buildWifiPayload({ ssid: " ", security: "nopass" }))).toBe("wifiSsidMissing");
    expect(code(buildWifiPayload({ ssid: "Cafe", security: "WPA" }))).toBe("wifiPasswordMissing");
    expect(code(buildVcardPayload({ name: " " }))).toBe("contactNameMissing");
    expect(code(buildVcardPayload({ name: "X", email: "bad" }))).toBe("contactEmailInvalid");
    expect(code(buildEmailPayload({ to: "bad" }))).toBe("emailInvalid");
    expect(code(buildPhonePayload("abc"))).toBe("phoneInvalid");
    expect(code(buildSmsPayload({ phone: "abc" }))).toBe("phoneInvalid");
    expect(code(buildTextPayload("  "))).toBe("textMissing");
  });
});

describe("contrast", () => {
  it("black on white is 21:1 and warns on low contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(lowContrastRatio("#000000", "#ffffff")).toBeNull();
    const low = lowContrastRatio("#ffff00", "#ffffff");
    expect(low).not.toBeNull();
    expect(low!).toBeLessThan(3);
  });
});
