"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import QRCode from "qrcode";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import {
  clampSize, DEFAULT_QR_OPTIONS, ERROR_LEVELS, isValidQrInput,
  MAX_QR_INPUT_LENGTH, qrFileName, type ErrorCorrectionLevel, type QrOptions,
} from "@/lib/qr";
import {
  buildEmailPayload, buildPhonePayload, buildSmsPayload, buildTextPayload,
  buildUpiPayload, buildUrlPayload, buildVcardPayload, buildWifiPayload,
  lowContrastRatio, type BuildResult, type QrErrorCode, type QrKind, type WifiSecurity,
} from "@/lib/qr-builders";

/** Every visible string, so the Hindi page reuses the same widget. */
export interface QrLabels {
  kinds: Record<QrKind, string>;
  upiId: string; upiName: string; upiAmount: string; upiNote: string; upiWarning: string;
  url: string;
  wifiSsid: string; wifiPassword: string; wifiSecurity: string; wifiHidden: string; wifiWarning: string;
  wifiOpen: string;
  contactName: string; contactPhone: string; contactEmail: string; contactOrg: string; contactUrl: string;
  emailTo: string; emailSubject: string; emailBody: string;
  phone: string; smsMessage: string;
  text: string;
  size: string; errorCorrection: string; foreground: string; background: string;
  downloadPng: string; downloadSvg: string; copyImage: string; copied: string;
  copyFailed: string; generatedAlt: string; emptyHint: string; encodes: string;
  tooLong: string; generateFailed: string; optional: string;
  errors: Record<QrErrorCode, string>;
  lowContrast: string; // {ratio}
}

export const ENGLISH_QR_LABELS: QrLabels = {
  kinds: {
    upi: "UPI payment", url: "URL / link", wifi: "Wi-Fi", vcard: "Contact card",
    email: "Email", sms: "SMS", phone: "Phone", text: "Plain text",
  },
  upiId: "Payee UPI ID (VPA)",
  upiName: "Payee name",
  upiAmount: "Amount (₹, optional)",
  upiNote: "Note (optional)",
  upiWarning:
    "This only creates a standard upi://pay code — no payment is processed here and nothing is stored. Before paying, always check the payee name your UPI app shows matches the person or shop you intend to pay. Test the code with a ₹1 payment first if it is for your shop counter.",
  url: "URL",
  wifiSsid: "Wi-Fi network name (SSID)",
  wifiPassword: "Wi-Fi password",
  wifiSecurity: "Security",
  wifiHidden: "Hidden network",
  wifiWarning:
    "Anyone who scans this code can join your Wi-Fi — the password is inside the code itself. It is generated on your device and never sent anywhere, but only share the printed code with people you trust.",
  wifiOpen: "No password (open)",
  contactName: "Full name", contactPhone: "Phone", contactEmail: "Email",
  contactOrg: "Organisation (optional)", contactUrl: "Website (optional)",
  emailTo: "Email address", emailSubject: "Subject (optional)", emailBody: "Message (optional)",
  phone: "Phone number", smsMessage: "Message (optional)",
  text: "Text or URL",
  size: "Size", errorCorrection: "Error correction", foreground: "Foreground", background: "Background",
  downloadPng: "Download PNG", downloadSvg: "Download SVG", copyImage: "Copy image", copied: "Copied!",
  copyFailed: "Copying images is not supported in this browser — download the PNG instead.",
  generatedAlt: "Generated QR code",
  emptyHint: "Fill in the fields to generate a QR code.",
  encodes: "This code encodes:",
  tooLong: `Text is too long (max ${MAX_QR_INPUT_LENGTH} characters).`,
  generateFailed: "Could not generate a QR code for this input.",
  optional: "optional",
  errors: {
    upiIdMissing: "Enter the payee UPI ID (VPA), e.g. name@okhdfcbank.",
    upiIdInvalid: "That UPI ID does not look valid. It should look like name@bank — check for spaces or a missing @handle.",
    upiAmountInvalid: "Amount must be a positive number with at most 2 decimal places, e.g. 250 or 250.50.",
    upiAmountNotPositive: "Amount must be more than ₹0. Leave it blank to let the payer enter the amount.",
    urlMissing: "Enter a URL, e.g. https://example.com.",
    urlIncomplete: "That URL does not look complete — check the domain name.",
    urlInvalid: "That does not look like a valid URL.",
    wifiSsidMissing: "Enter the Wi-Fi network name (SSID).",
    wifiPasswordMissing: "Enter the Wi-Fi password, or choose “No password” for an open network.",
    contactNameMissing: "Enter the contact name.",
    contactEmailInvalid: "That email address does not look valid.",
    emailInvalid: "Enter a valid email address.",
    phoneInvalid: "Enter a valid phone number, with country code if needed (e.g. +91…).",
    textMissing: "Enter some text to encode.",
  },
  lowContrast:
    "Low contrast ({ratio}:1) — many scanners will fail to read this. Use a much darker foreground on a light background.",
};

const KIND_ORDER: QrKind[] = ["upi", "url", "wifi", "vcard", "email", "sms", "phone", "text"];

export function QrCodeGenerator({ labels = ENGLISH_QR_LABELS }: { labels?: QrLabels }) {
  const [kind, setKind] = useState<QrKind>("upi");
  const [fields, setFields] = useState<Record<string, string>>({ url: "https://", wifiSecurity: "WPA" });
  const [hidden, setHidden] = useState(false);
  const [options, setOptions] = useState<QrOptions>(DEFAULT_QR_OPTIONS);
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const runIdRef = useRef(0);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFields((f) => ({ ...f, [key]: e.target.value }));
  const get = (key: string) => fields[key] ?? "";

  const built: BuildResult = useMemo(() => {
    switch (kind) {
      case "upi":
        return buildUpiPayload({ vpa: get("vpa"), name: get("payeeName"), amount: get("amount"), note: get("note") });
      case "url": return buildUrlPayload(get("url"));
      case "wifi":
        return buildWifiPayload({
          ssid: get("ssid"), password: get("wifiPassword"),
          security: (get("wifiSecurity") || "WPA") as WifiSecurity, hidden,
        });
      case "vcard":
        return buildVcardPayload({
          name: get("contactName"), phone: get("contactPhone"), email: get("contactEmail"),
          org: get("contactOrg"), url: get("contactUrl"),
        });
      case "email": return buildEmailPayload({ to: get("emailTo"), subject: get("emailSubject"), body: get("emailBody") });
      case "sms": return buildSmsPayload({ phone: get("phone"), message: get("smsMessage") });
      case "phone": return buildPhonePayload(get("phone"));
      case "text": return buildTextPayload(get("text"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, fields, hidden]);

  const payload = built.ok ? built.payload : "";
  // Only show a builder error once the user has typed something in this mode.
  const touched = Object.entries(fields).some(([k, v]) => v && k !== "wifiSecurity" && !(k === "url" && v === "https://"));
  const builderError = !built.ok && touched ? labels.errors[built.error] : null;
  const lowRatio = lowContrastRatio(options.dark, options.light);
  const contrast = lowRatio !== null ? labels.lowContrast.replace("{ratio}", lowRatio.toFixed(1)) : null;

  useEffect(() => {
    if (!payload || !isValidQrInput(payload)) {
      setPngDataUrl(null);
      setSvgMarkup(null);
      setError(payload && payload.length > MAX_QR_INPUT_LENGTH ? labels.tooLong : null);
      return;
    }
    const runId = ++runIdRef.current;
    const common = {
      margin: options.margin,
      color: { dark: options.dark, light: options.light },
      errorCorrectionLevel: options.errorCorrectionLevel,
    } as const;
    Promise.all([
      QRCode.toDataURL(payload, { ...common, width: options.size }),
      QRCode.toString(payload, { ...common, type: "svg", width: options.size }),
    ])
      .then(([dataUrl, svg]) => {
        if (runId !== runIdRef.current) return;
        setPngDataUrl(dataUrl);
        setSvgMarkup(svg);
        setError(null);
      })
      .catch(() => {
        if (runId !== runIdRef.current) return;
        setError(labels.generateFailed);
      });
  }, [payload, options, labels]);

  const update = <K extends keyof QrOptions>(key: K, value: QrOptions[K]) =>
    setOptions((o) => ({ ...o, [key]: value }));

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const url = URL.createObjectURL(new Blob([svgMarkup], { type: "image/svg+xml" }));
    triggerDownload(url, qrFileName("svg"));
    URL.revokeObjectURL(url);
  };

  const copyImage = async () => {
    if (!pngDataUrl) return;
    try {
      const blob = await (await fetch(pngDataUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError(labels.copyFailed);
    }
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";
  const warnCls =
    "rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100";

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="QR type">
          {KIND_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={kind === k}
              onClick={() => setKind(k)}
              className={
                kind === k
                  ? "inline-flex min-h-11 items-center rounded-full bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                  : "inline-flex min-h-11 items-center rounded-full border border-slate-300 px-3 py-1.5 text-sm text-slate-700 dark:border-slate-600 dark:text-slate-200"
              }
            >
              {labels.kinds[k]}
            </button>
          ))}
        </div>

        {kind === "upi" && (
          <>
            <Field label={labels.upiId} htmlFor="qr-vpa" hint="e.g. yourshop@okhdfcbank">
              <Input id="qr-vpa" value={get("vpa")} onChange={set("vpa")} autoComplete="off" />
            </Field>
            <Field label={labels.upiName} htmlFor="qr-payee">
              <Input id="qr-payee" value={get("payeeName")} onChange={set("payeeName")} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={labels.upiAmount} htmlFor="qr-amount">
                <Input money id="qr-amount" inputMode="decimal" value={get("amount")} onChange={set("amount")} placeholder="250" />
              </Field>
              <Field label={labels.upiNote} htmlFor="qr-note">
                <Input id="qr-note" value={get("note")} onChange={set("note")} />
              </Field>
            </div>
            <p className={warnCls}>{labels.upiWarning}</p>
          </>
        )}

        {kind === "url" && (
          <Field label={labels.url} htmlFor="qr-url">
            <Input id="qr-url" value={get("url")} onChange={set("url")} inputMode="url" />
          </Field>
        )}

        {kind === "wifi" && (
          <>
            <Field label={labels.wifiSsid} htmlFor="qr-ssid">
              <Input id="qr-ssid" value={get("ssid")} onChange={set("ssid")} autoComplete="off" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={labels.wifiPassword} htmlFor="qr-wifi-pw">
                <Input id="qr-wifi-pw" value={get("wifiPassword")} onChange={set("wifiPassword")} autoComplete="off" />
              </Field>
              <Field label={labels.wifiSecurity} htmlFor="qr-wifi-sec">
                <Select id="qr-wifi-sec" value={get("wifiSecurity") || "WPA"} onChange={set("wifiSecurity")}>
                  <option value="WPA">WPA/WPA2/WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">{labels.wifiOpen}</option>
                </Select>
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="h-4 w-4 accent-blue-600" />
              {labels.wifiHidden}
            </label>
            <p className={warnCls}>{labels.wifiWarning}</p>
          </>
        )}

        {kind === "vcard" && (
          <>
            <Field label={labels.contactName} htmlFor="qr-cname">
              <Input id="qr-cname" value={get("contactName")} onChange={set("contactName")} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={labels.contactPhone} htmlFor="qr-cphone">
                <Input id="qr-cphone" value={get("contactPhone")} onChange={set("contactPhone")} inputMode="tel" />
              </Field>
              <Field label={labels.contactEmail} htmlFor="qr-cemail">
                <Input id="qr-cemail" value={get("contactEmail")} onChange={set("contactEmail")} inputMode="email" />
              </Field>
              <Field label={labels.contactOrg} htmlFor="qr-corg">
                <Input id="qr-corg" value={get("contactOrg")} onChange={set("contactOrg")} />
              </Field>
              <Field label={labels.contactUrl} htmlFor="qr-curl">
                <Input id="qr-curl" value={get("contactUrl")} onChange={set("contactUrl")} inputMode="url" />
              </Field>
            </div>
          </>
        )}

        {kind === "email" && (
          <>
            <Field label={labels.emailTo} htmlFor="qr-email">
              <Input id="qr-email" value={get("emailTo")} onChange={set("emailTo")} inputMode="email" />
            </Field>
            <Field label={labels.emailSubject} htmlFor="qr-subject">
              <Input id="qr-subject" value={get("emailSubject")} onChange={set("emailSubject")} />
            </Field>
            <Field label={labels.emailBody} htmlFor="qr-body">
              <textarea id="qr-body" rows={3} value={get("emailBody")} onChange={set("emailBody")} className={inputCls} />
            </Field>
          </>
        )}

        {(kind === "sms" || kind === "phone") && (
          <>
            <Field label={labels.phone} htmlFor="qr-phone" hint="+91…">
              <Input id="qr-phone" value={get("phone")} onChange={set("phone")} inputMode="tel" />
            </Field>
            {kind === "sms" && (
              <Field label={labels.smsMessage} htmlFor="qr-sms">
                <textarea id="qr-sms" rows={3} value={get("smsMessage")} onChange={set("smsMessage")} className={inputCls} />
              </Field>
            )}
          </>
        )}

        {kind === "text" && (
          <Field label={labels.text} htmlFor="qr-text">
            <textarea
              id="qr-text" rows={3} value={get("text")} onChange={set("text")}
              maxLength={MAX_QR_INPUT_LENGTH + 1} className={inputCls}
            />
          </Field>
        )}

        {builderError ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">{builderError}</p>
        ) : null}

        <div className="grid grid-cols-2 gap-4">
          <Field label={`${labels.size}: ${options.size}px`} htmlFor="qr-size">
            <input
              id="qr-size" type="range" min={64} max={1024} step={16} value={options.size}
              onChange={(e) => update("size", clampSize(Number(e.target.value)))}
              className="w-full accent-blue-600"
            />
          </Field>
          <Field label={labels.errorCorrection} htmlFor="qr-ec">
            <Select
              id="qr-ec" value={options.errorCorrectionLevel}
              onChange={(e) => update("errorCorrectionLevel", e.target.value as ErrorCorrectionLevel)}
            >
              {ERROR_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
              ))}
            </Select>
          </Field>
          <Field label={labels.foreground} htmlFor="qr-dark">
            <Input id="qr-dark" type="color" value={options.dark} onChange={(e) => update("dark", e.target.value)} className="h-11 p-1" />
          </Field>
          <Field label={labels.background} htmlFor="qr-light">
            <Input id="qr-light" type="color" value={options.light} onChange={(e) => update("light", e.target.value)} className="h-11 p-1" />
          </Field>
        </div>
        {contrast ? <p className={warnCls}>{contrast}</p> : null}
      </div>

      <div className="flex flex-col items-center justify-center gap-4">
        {error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
        {pngDataUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pngDataUrl} alt={labels.generatedAlt}
              className="h-auto w-full max-w-[280px] rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700"
            />
            <p className="max-w-full break-all text-center text-xs text-slate-500 dark:text-slate-400">
              {labels.encodes}{" "}
              <span className="font-mono">{kind === "wifi" ? payload.replace(/P:[^;]*/, "P:••••••") : payload}</span>
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button type="button" onClick={() => triggerDownload(pngDataUrl, qrFileName("png"))}>
                {labels.downloadPng}
              </Button>
              <Button type="button" variant="secondary" onClick={downloadSvg}>{labels.downloadSvg}</Button>
              <Button type="button" variant="secondary" onClick={copyImage}>
                {copied ? labels.copied : labels.copyImage}
              </Button>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">{labels.emptyHint}</p>
        )}
      </div>
    </div>
  );
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  trackToolComplete("download");
  a.click();
  a.remove();
}
