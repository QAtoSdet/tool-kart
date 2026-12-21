/**
 * Shareable calculator state (Batch 9 audit + completion).
 *
 * Calculators with URL-param state + opt-in copy-link button:
 * age, EMI, SIP, income tax, interest/FD/RD, CGPA, unit converter
 * (Batches 2/4/5/6), GST + percentage (Batch 9, via this helper),
 * PPF + Sukanya Samriddhi (overnight Batch 2), salary + HRA
 * (overnight Batch 4, via this helper), and NPS + gratuity (21 Dec 2026).
 *
 * Settings-only URL state (no file, no page choices): document scanner
 * (page size/DPI/margin/KB target — never pages or corners), passport-size photo,
 * PDF-to-JPG (DPI/format/quality), add-page-numbers (position/format/start/
 * size/colour/margin) and watermark-PDF (mode/size/opacity/angle/layout/
 * colour or logo scale/anchor — never the watermark text or logo, which can
 * be a name/brand). Rotate-PDF has none: its only state is which pages of
 * your document are sideways.
 *
 * GST invoice generator (21 Dec 2026): deliberately NO share link at all.
 * Seller/buyer names, GSTINs, addresses and amounts are business data and
 * must never sit in a URL (history, referrers, screenshots). Drafts live in
 * localStorage on the device only; the printed/PDF invoice is the share.
 *
 * Deliberately NO URL state, because the inputs are personal or secret:
 * QR generator (UPI id, Wi-Fi password, vCard), password generator (the
 * output is a secret), word counter (the user's text), and every file tool
 * (image/PDF/signature — files never leave the device, and even a preset
 * choice would reveal which exam/form the user is applying to).
 *
 * Rules for every share link: opt-in button only (history is never
 * auto-written), only the numbers the user typed, no names/files/text.
 */

/** Read a numeric-string param, or undefined when absent/non-numeric. */
export function numericParam(params: URLSearchParams, key: string): string | undefined {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") return undefined;
  return Number.isFinite(Number(raw)) ? raw : undefined;
}

/** Read a param only when it is one of the allowed values. */
export function enumParam<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
): T | undefined {
  const raw = params.get(key);
  return raw !== null && (allowed as readonly string[]).includes(raw) ? (raw as T) : undefined;
}

/** Absolute share URL for the current page with the given params. */
export function shareUrl(params: Record<string, string>): string {
  const q = new URLSearchParams(params);
  return `${window.location.origin}${window.location.pathname}?${q.toString()}`;
}

/** Copy text, resolving false instead of throwing when clipboard is blocked. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    // In-tool share-link copies are counted (slug + method only, never the
    // URL or its values) — Batch B documented this as uncounted; Batch E
    // closes it centrally here, where every shareUrl() copy passes through.
    if (
      typeof window !== "undefined" &&
      text.startsWith(`${window.location.origin}${window.location.pathname}?`)
    ) {
      const { trackShareLinkCopy } = await import("./analytics");
      trackShareLinkCopy();
    }
    return true;
  } catch {
    return false;
  }
}
