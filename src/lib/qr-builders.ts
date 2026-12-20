/**
 * Typed QR payload builders — pure and unit-tested.
 *
 * Each builder returns either the exact string to encode or a specific,
 * user-facing error. Nothing here sends or stores anything: a UPI payload is
 * only the standard `upi://pay` URI that the payer's own UPI app opens, and a
 * Wi-Fi payload is the standard `WIFI:` string scanners understand. The tool
 * never processes a payment and never collects credentials.
 */

export type QrKind = "upi" | "url" | "wifi" | "vcard" | "email" | "sms" | "phone" | "text";

export type BuildResult = { ok: true; payload: string } | { ok: false; error: string };

const ok = (payload: string): BuildResult => ({ ok: true, payload });
const err = (error: string): BuildResult => ({ ok: false, error });

/**
 * A UPI Virtual Payment Address (VPA) looks like `name@bank` / `9876543210@paytm`:
 * a local part of letters, digits, dots, hyphens or underscores, an `@`, then a
 * handle of letters/digits (sometimes with dots). This checks the shape only —
 * it cannot confirm the VPA exists or belongs to the intended person, which is
 * why the UI tells payers to verify the payee name in their UPI app.
 */
export function isValidVpa(vpa: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{1,63}@[A-Za-z][A-Za-z0-9.]{1,63}$/.test(vpa.trim());
}

export interface UpiInput {
  vpa: string;
  /** Payee display name (pn). Optional but strongly recommended. */
  name?: string;
  /** Amount in rupees as typed; blank = payer enters it. */
  amount?: string;
  /** Transaction note (tn). Optional. */
  note?: string;
}

/**
 * Build a standard UPI payment URI: upi://pay?pa=<vpa>&pn=<name>&am=<amount>&cu=INR&tn=<note>
 * Amount, when given, must be a positive number with at most 2 decimals and is
 * written with exactly 2 decimals. Values are percent-encoded.
 */
export function buildUpiPayload(input: UpiInput): BuildResult {
  const vpa = input.vpa.trim();
  if (!vpa) return err("Enter the payee UPI ID (VPA), e.g. name@okhdfcbank.");
  if (!isValidVpa(vpa))
    return err("That UPI ID does not look valid. It should look like name@bank — check for spaces or a missing @handle.");

  const params = new URLSearchParams();
  params.set("pa", vpa);
  const name = input.name?.trim();
  if (name) params.set("pn", name);

  const amountRaw = input.amount?.trim();
  if (amountRaw) {
    if (!/^\d+(\.\d{1,2})?$/.test(amountRaw))
      return err("Amount must be a positive number with at most 2 decimal places, e.g. 250 or 250.50.");
    const amount = Number(amountRaw);
    if (!(amount > 0)) return err("Amount must be more than ₹0. Leave it blank to let the payer enter the amount.");
    params.set("am", amount.toFixed(2));
    params.set("cu", "INR");
  }

  const note = input.note?.trim();
  if (note) params.set("tn", note.slice(0, 80));

  return ok(`upi://pay?${params.toString()}`);
}

export function buildUrlPayload(raw: string): BuildResult {
  const url = raw.trim();
  if (!url) return err("Enter a URL, e.g. https://example.com.");
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`;
  try {
    const parsed = new URL(withScheme);
    if (!parsed.hostname.includes(".")) return err("That URL does not look complete — check the domain name.");
    return ok(parsed.toString());
  } catch {
    return err("That does not look like a valid URL.");
  }
}

/** Escape the characters that are special inside a WIFI: payload. */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export type WifiSecurity = "WPA" | "WEP" | "nopass";

export function buildWifiPayload(input: {
  ssid: string;
  password?: string;
  security: WifiSecurity;
  hidden?: boolean;
}): BuildResult {
  const ssid = input.ssid.trim();
  if (!ssid) return err("Enter the Wi-Fi network name (SSID).");
  const password = input.password ?? "";
  if (input.security !== "nopass" && !password)
    return err("Enter the Wi-Fi password, or choose “No password” for an open network.");
  const parts = [`WIFI:T:${input.security}`, `S:${escapeWifi(ssid)}`];
  if (input.security !== "nopass") parts.push(`P:${escapeWifi(password)}`);
  if (input.hidden) parts.push("H:true");
  return ok(`${parts.join(";")};;`);
}

/** Escape vCard text values (RFC 6350 §3.4). */
function escapeVcard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function buildVcardPayload(input: {
  name: string;
  phone?: string;
  email?: string;
  org?: string;
  url?: string;
}): BuildResult {
  const name = input.name.trim();
  if (!name) return err("Enter the contact name.");
  const email = input.email?.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err("That email address does not look valid.");
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escapeVcard(name)}`];
  if (input.org?.trim()) lines.push(`ORG:${escapeVcard(input.org.trim())}`);
  if (input.phone?.trim()) lines.push(`TEL;TYPE=CELL:${input.phone.trim().replace(/[\s()-]/g, "")}`);
  if (email) lines.push(`EMAIL:${email}`);
  if (input.url?.trim()) lines.push(`URL:${input.url.trim()}`);
  lines.push("END:VCARD");
  return ok(lines.join("\n"));
}

export function buildEmailPayload(input: { to: string; subject?: string; body?: string }): BuildResult {
  const to = input.to.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return err("Enter a valid email address.");
  const params = new URLSearchParams();
  if (input.subject?.trim()) params.set("subject", input.subject.trim());
  if (input.body?.trim()) params.set("body", input.body.trim());
  const qs = params.toString();
  return ok(`mailto:${to}${qs ? `?${qs}` : ""}`);
}

function cleanPhone(raw: string): string {
  return raw.trim().replace(/[\s()-]/g, "");
}

export function buildPhonePayload(raw: string): BuildResult {
  const phone = cleanPhone(raw);
  if (!/^\+?\d{5,15}$/.test(phone)) return err("Enter a valid phone number, with country code if needed (e.g. +91…).");
  return ok(`tel:${phone}`);
}

export function buildSmsPayload(input: { phone: string; message?: string }): BuildResult {
  const phone = cleanPhone(input.phone);
  if (!/^\+?\d{5,15}$/.test(phone)) return err("Enter a valid phone number, with country code if needed (e.g. +91…).");
  const message = input.message?.trim();
  return ok(message ? `sms:${phone}?body=${encodeURIComponent(message)}` : `sms:${phone}`);
}

export function buildTextPayload(raw: string): BuildResult {
  if (!raw.trim()) return err("Enter some text to encode.");
  return ok(raw);
}

/** WCAG relative-luminance contrast ratio between two #rrggbb colours (1–21). */
export function contrastRatio(hexA: string, hexB: string): number {
  const lum = (hex: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    const channel = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
  };
  const a = lum(hexA);
  const b = lum(hexB);
  if (a === null || b === null) return 1;
  const [hi, lo] = a >= b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Scanners need strong dark-on-light contrast. Below ~3:1 many phone cameras
 * struggle; an inverted (light-on-dark) code fails on some scanners outright.
 */
export function contrastWarning(dark: string, light: string): string | null {
  const ratio = contrastRatio(dark, light);
  if (ratio < 3)
    return `Low contrast (${ratio.toFixed(1)}:1) — many scanners will fail to read this. Use a much darker foreground on a light background.`;
  return null;
}
