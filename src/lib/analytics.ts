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
export const ANALYTICS_EVENTS = [
  "share_click",
  "related_tool_click",
  "tool_complete",
  // Batch D retention events. Same rules: slug + language + fixed enum only.
  "favourite_toggle",
  "install_prompt",
  "web_share",
  // Re-audit mini-batch: affiliate clicks counted like other events
  // (slug + language + cluster enum only; never the destination URL).
  "affiliate_click",
  // Retention batch (2026-12-22): save prompt, Your-tools and next-step
  // clicks. Same rules: slug + language + fixed enum/target slug only.
  "save_prompt",
  "your_tools_click",
  "next_step_click",
] as const;
export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];

const SHARE_METHODS = ["whatsapp", "twitter", "copy_link", "web_share"] as const;
const COMPLETE_METHODS = ["download", "copy_result", "print"] as const;
const FAVOURITE_METHODS = ["add", "remove"] as const;
const INSTALL_METHODS = ["shown", "accepted", "dismissed"] as const;
const WEB_SHARE_METHODS = ["file", "page"] as const;
const AFFILIATE_METHODS = ["finance", "exam"] as const;
const SAVE_PROMPT_METHODS = ["shown", "accepted", "dismissed"] as const;
const YOUR_TOOLS_METHODS = ["favourite", "recent"] as const;
export type SavePromptMethod = (typeof SAVE_PROMPT_METHODS)[number];
export type YourToolsMethod = (typeof YOUR_TOOLS_METHODS)[number];
export type ShareMethod = (typeof SHARE_METHODS)[number];
export type CompleteMethod = (typeof COMPLETE_METHODS)[number];
export type FavouriteMethod = (typeof FAVOURITE_METHODS)[number];
export type InstallMethod = (typeof INSTALL_METHODS)[number];
export type WebShareMethod = (typeof WEB_SHARE_METHODS)[number];
export type AffiliateMethod = (typeof AFFILIATE_METHODS)[number];
export type EventMethod =
  | ShareMethod
  | CompleteMethod
  | FavouriteMethod
  | InstallMethod
  | WebShareMethod
  | AffiliateMethod
  | SavePromptMethod
  | YourToolsMethod;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ToolEventParams {
  /** Tool slug; optional for install_prompt/web_share on non-tool pages. */
  tool_slug?: string;
  /** Guide/exam/hub slug for content-page shares (never a URL or title). */
  page_slug?: string;
  language: "en" | "hi";
  method?: EventMethod;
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
  const language = raw.language === "hi" ? "hi" : raw.language === "en" ? "en" : null;
  if (!language) return null;
  const params: ToolEventParams = { language };
  // tool_slug is required for tool events; install_prompt (often on the
  // homepage) and web_share (content pages) may omit it, but a present
  // value must still be a bare slug — filenames/URLs are rejected.
  // tool_complete also fires from exam pages (embedded resizer), where there
  // is no tool slug — a page_slug is accepted instead (Batch E).
  const toolRequired = ["related_tool_click", "favourite_toggle", "save_prompt", "your_tools_click", "next_step_click"].includes(event) ||
    ((event === "tool_complete" || event === "share_click" || event === "affiliate_click") && raw.page_slug === undefined);
  if (raw.tool_slug !== undefined) {
    if (typeof raw.tool_slug !== "string" || !SLUG_PATTERN.test(raw.tool_slug)) return null;
    params.tool_slug = raw.tool_slug;
  } else if (toolRequired) {
    return null;
  }
  if (raw.page_slug !== undefined) {
    if (typeof raw.page_slug !== "string" || !SLUG_PATTERN.test(raw.page_slug)) return null;
    params.page_slug = raw.page_slug;
  }
  const methodEnums: Record<string, readonly string[]> = {
    share_click: SHARE_METHODS,
    tool_complete: COMPLETE_METHODS,
    favourite_toggle: FAVOURITE_METHODS,
    install_prompt: INSTALL_METHODS,
    web_share: WEB_SHARE_METHODS,
    affiliate_click: AFFILIATE_METHODS,
    save_prompt: SAVE_PROMPT_METHODS,
    your_tools_click: YOUR_TOOLS_METHODS,
  };
  const allowed = methodEnums[event];
  if (allowed) {
    if (!allowed.includes(raw.method as string)) return null;
    params.method = raw.method as EventMethod;
  }
  if (event === "related_tool_click" || event === "next_step_click") {
    if (typeof raw.target_tool !== "string" || !SLUG_PATTERN.test(raw.target_tool)) return null;
    params.target_tool = raw.target_tool;
  }
  return { event: event as AnalyticsEvent, params };
}

/**
 * Scrubbed location params attached to EVERY custom event (re-audit fix).
 * Without an explicit page_location, GA4 fills it from the browser URL —
 * which for a share-link visitor contains typed inputs (DOB, salary, tax).
 * Origin + pathname only, referrer likewise; raw caller-supplied
 * page_location values are never trusted (sanitizeToolEvent strips them).
 */
export function scrubbedLocationParams(
  locationHref: string,
  referrer: string,
): { page_location: string; page_path: string; page_referrer?: string } {
  return {
    page_location: scrubAnalyticsUrl(locationHref),
    page_path: scrubAnalyticsPath(locationHref),
    ...(referrer ? { page_referrer: scrubAnalyticsUrl(referrer) } : {}),
  };
}

/** Send an allowlisted event via gtag if present; no-op otherwise (dev/tests). */
export function trackToolEvent(event: AnalyticsEvent, raw: Record<string, unknown>): boolean {
  const clean = sanitizeToolEvent(event, raw);
  if (!clean || typeof window === "undefined") return false;
  const gtag = (window as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return false;
  gtag("event", clean.event, {
    ...clean.params,
    ...scrubbedLocationParams(window.location.href, document.referrer),
  });
  return true;
}

/** tool_complete for the tool in the current URL; slug/lang derived, never typed data. */
export function trackToolComplete(method: CompleteMethod): boolean {
  if (typeof window === "undefined") return false;
  // Engagement signal for the install prompt (Batch D): category only,
  // no data attached. InstallPrompt persists it locally.
  window.dispatchEvent(new CustomEvent("toolkart:engaged"));
  const ctx = toolContextFromPath(window.location.pathname);
  if (ctx) return trackToolEvent("tool_complete", { ...ctx, method });
  // Exam/guide pages embed tools (exam resizer): count completion against
  // the page slug so the funnel is visible without inventing a tool slug.
  const page = pageContextFromPath(window.location.pathname);
  if (!page.page_slug) return false;
  return trackToolEvent("tool_complete", { ...page, method });
}

/** Language + slug for any shareable path (tool, guide, exam, hub, home). */
export function pageContextFromPath(
  pathname: string,
): { language: "en" | "hi"; tool_slug?: string; page_slug?: string } {
  const language = pathname === "/hi" || pathname.startsWith("/hi/") ? "hi" : "en";
  const tool = toolContextFromPath(pathname);
  if (tool) return { language, tool_slug: tool.tool_slug };
  const parts = pathname.replace(/^\/hi/, "").split("/").filter(Boolean);
  const last = parts[parts.length - 1];
  return last && SLUG_PATTERN.test(last) ? { language, page_slug: last } : { language };
}

/** share_click(copy_link) for in-tool "copy shareable link" buttons (Batch E). */
export function trackShareLinkCopy(): boolean {
  if (typeof window === "undefined") return false;
  const ctx = toolContextFromPath(window.location.pathname);
  if (ctx) return trackToolEvent("share_click", { ...ctx, method: "copy_link" });
  const page = pageContextFromPath(window.location.pathname);
  if (!page.page_slug) return false;
  return trackToolEvent("share_click", { ...page, method: "copy_link" });
}
