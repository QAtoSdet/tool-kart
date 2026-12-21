/**
 * Analytics URL scrubbing (Batch A audit fix, 2026-12-21).
 *
 * Stateful share links put typed calculator values — date of birth, salary,
 * tax inputs — in the query string. GA4 must never receive them: every
 * page_view we send carries only origin + pathname, with query string and
 * fragment stripped. Automatic page_view (including Enhanced Measurement
 * history-change events, which would send the full URL) is disabled in the
 * gtag config; Analytics sends scrubbed page_views itself on route change.
 */

/** Origin + pathname only; query string and fragment removed. */
export function scrubAnalyticsUrl(raw: string): string {
  try {
    const url = new URL(raw);
    return `${url.origin}${url.pathname}`;
  } catch {
    // Relative or malformed input: keep only the path portion.
    return raw.split(/[?#]/)[0] ?? raw;
  }
}

/** Pathname only, for GA4 page_path. */
export function scrubAnalyticsPath(raw: string): string {
  try {
    return new URL(raw, "https://www.tool-kart.com").pathname;
  } catch {
    return raw.split(/[?#]/)[0] ?? raw;
  }
}

/** Parameters for one scrubbed GA4 page_view. */
export function pageViewParams(locationHref: string, referrer: string, title: string) {
  return {
    page_location: scrubAnalyticsUrl(locationHref),
    page_path: scrubAnalyticsPath(locationHref),
    // Referrer query strings can also carry share-link values; strip them too.
    ...(referrer ? { page_referrer: scrubAnalyticsUrl(referrer) } : {}),
    page_title: title,
  };
}

/**
 * Privacy-safe product events (Batch B, 2026-12-21).
 *
 * Three category-level events only: share_click, related_tool_click,
 * tool_complete. Parameters are allowlisted in code — tool slug, language,
 * and a fixed method enum. Input values, query strings, filenames, amounts
 * and free text can never be attached: unknown keys are dropped and values
 * outside the enums/slug pattern are rejected. Events go through the same
 * gtag as page_views, so Consent Mode defaults (EEA/UK/CH denied) apply.
 */
export const ANALYTICS_EVENTS = ["share_click", "related_tool_click", "tool_complete"] as const;
export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];

const SHARE_METHODS = ["whatsapp", "twitter", "copy_link"] as const;
const COMPLETE_METHODS = ["download", "copy_result", "print"] as const;
export type ShareMethod = (typeof SHARE_METHODS)[number];
export type CompleteMethod = (typeof COMPLETE_METHODS)[number];

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ToolEventParams {
  tool_slug: string;
  language: "en" | "hi";
  method?: ShareMethod | CompleteMethod;
  target_tool?: string;
}

/** Tool slug + language from a pathname like /hi/tools/emi-calculator. */
export function toolContextFromPath(pathname: string): { tool_slug: string; language: "en" | "hi" } | null {
  const match = pathname.match(/^\/(hi\/)?tools\/([a-z0-9-]+)\/?$/);
  if (!match) return null;
  return { tool_slug: match[2], language: match[1] ? "hi" : "en" };
}

/**
 * Validate + allowlist event params. Returns null when the event or any
 * required value is not allowlisted; extra keys are stripped, never sent.
 */
export function sanitizeToolEvent(
  event: string,
  raw: Record<string, unknown>,
): { event: AnalyticsEvent; params: ToolEventParams } | null {
  if (!(ANALYTICS_EVENTS as readonly string[]).includes(event)) return null;
  const slug = raw.tool_slug;
  if (typeof slug !== "string" || !SLUG_PATTERN.test(slug)) return null;
  const language = raw.language === "hi" ? "hi" : raw.language === "en" ? "en" : null;
  if (!language) return null;
  const params: ToolEventParams = { tool_slug: slug, language };
  if (event === "share_click") {
    if (!(SHARE_METHODS as readonly unknown[]).includes(raw.method)) return null;
    params.method = raw.method as ShareMethod;
  } else if (event === "tool_complete") {
    if (!(COMPLETE_METHODS as readonly unknown[]).includes(raw.method)) return null;
    params.method = raw.method as CompleteMethod;
  } else if (event === "related_tool_click") {
    if (typeof raw.target_tool !== "string" || !SLUG_PATTERN.test(raw.target_tool)) return null;
    params.target_tool = raw.target_tool;
  }
  return { event: event as AnalyticsEvent, params };
}

/** Send an allowlisted event via gtag if present; no-op otherwise (dev/tests). */
export function trackToolEvent(event: AnalyticsEvent, raw: Record<string, unknown>): boolean {
  const clean = sanitizeToolEvent(event, raw);
  if (!clean || typeof window === "undefined") return false;
  const gtag = (window as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return false;
  gtag("event", clean.event, clean.params);
  return true;
}

/** tool_complete for the tool in the current URL; slug/lang derived, never typed data. */
export function trackToolComplete(method: CompleteMethod): boolean {
  if (typeof window === "undefined") return false;
  const ctx = toolContextFromPath(window.location.pathname);
  if (!ctx) return false;
  return trackToolEvent("tool_complete", { ...ctx, method });
}
