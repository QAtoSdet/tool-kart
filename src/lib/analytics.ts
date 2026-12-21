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
