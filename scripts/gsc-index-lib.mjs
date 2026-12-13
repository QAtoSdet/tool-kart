/**
 * Pure helpers for scripts/gsc-index.mjs (no browser here, so they can be unit-tested).
 */

/** Search Console's own per-property daily limit is small and not published; stay well under it. */
export const DEFAULT_DAILY_LIMIT = 10;

/**
 * Validates the config object read from scripts/gsc-index.json.
 * Returns { property, urls } with urls de-duplicated, in order.
 * Throws an Error with a readable message on anything wrong.
 */
export function parseConfig(raw) {
  if (!raw || typeof raw !== "object") throw new Error("Config must be a JSON object.");
  const { property, urls } = raw;
  if (typeof property !== "string" || !/^https:\/\/[^/]+\/$/.test(property)) {
    throw new Error('"property" must be a URL-prefix property such as "https://www.example.com/" (https, trailing slash).');
  }
  if (!Array.isArray(urls)) throw new Error('"urls" must be an array of page URLs.');
  const seen = new Set();
  const out = [];
  for (const u of urls) {
    if (typeof u !== "string" || u.trim() === "") throw new Error(`Invalid URL entry: ${JSON.stringify(u)}`);
    let url;
    try {
      url = new URL(u.trim(), property);
    } catch {
      throw new Error(`Not a valid URL: ${u}`);
    }
    if (url.origin + "/" !== property) {
      throw new Error(`${u} is outside the property ${property}. Search Console can only inspect URLs inside it.`);
    }
    url.hash = "";
    const s = url.toString();
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return { property, urls: out };
}

/**
 * Which URLs to process this run.
 * state: { done: { [url]: ISO timestamp } } — URLs already requested (skip for `skipDays` days).
 * Returns { todo, skipped, deferred }: `deferred` are over the daily limit and wait for tomorrow.
 */
export function planRun(urls, state, { limit = DEFAULT_DAILY_LIMIT, now = new Date(), skipDays = 30 } = {}) {
  const done = state?.done ?? {};
  const cutoff = now.getTime() - skipDays * 86_400_000;
  const todo = [];
  const skipped = [];
  const deferred = [];
  for (const u of urls) {
    const at = done[u] ? Date.parse(done[u]) : NaN;
    if (Number.isFinite(at) && at >= cutoff) skipped.push(u);
    else if (todo.length < limit) todo.push(u);
    else deferred.push(u);
  }
  return { todo, skipped, deferred };
}

/** Maps the verdict text shown by URL Inspection to a short status. */
export function classifyVerdict(text) {
  const t = String(text);
  if (/URL is on Google, but has issues/i.test(t)) return "indexed-with-issues";
  if (/URL is on Google/i.test(t)) return "indexed";
  if (/URL is not on Google/i.test(t)) return "not-indexed";
  if (/URL is unknown to Google/i.test(t)) return "unknown";
  return "unclear";
}

/** Maps the text of the dialog shown after clicking "Request indexing". */
export function classifyRequestResult(text) {
  const t = String(text);
  if (/Indexing requested/i.test(t)) return "requested";
  if (/quota/i.test(t)) return "quota";
  if (/rejected|failed|error|something went wrong/i.test(t)) return "failed";
  return "unknown";
}

/** Returns a new state with the URL marked as requested at `now`. */
export function markDone(state, url, now = new Date()) {
  return { done: { ...(state?.done ?? {}), [url]: now.toISOString() } };
}
