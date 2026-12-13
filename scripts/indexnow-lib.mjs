/**
 * Pure helpers for the IndexNow submit script (scripts/indexnow.mjs). Kept separate so they can be
 * unit-tested without any network access.
 *
 * IndexNow (https://www.indexnow.org) lets a site tell Bing, Yandex, Naver, Seznam and other
 * participating search engines which URLs were added or changed. Google does not take part.
 * A site proves ownership by hosting a key file: https://<host>/<key>.txt containing the key.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const DEFAULT_SITE = "https://www.tool-kart.com";
/** One request here is shared with every participating engine. */
export const ENDPOINT = "https://api.indexnow.org/indexnow";
/** IndexNow accepts at most 10,000 URLs per request. */
export const MAX_URLS_PER_REQUEST = 10000;

const KEY_FILE = /^([A-Za-z0-9-]{8,128})\.txt$/;

const decodeEntities = (s) =>
  s
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");

/** Read `<url><loc>…</loc><lastmod>…</lastmod></url>` entries from a sitemap. */
export function parseSitemap(xml) {
  const entries = [];
  for (const block of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const loc = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1];
    if (!loc) continue;
    const lastmod = block.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/)?.[1] ?? null;
    entries.push({ loc: decodeEntities(loc), lastmod });
  }
  return entries;
}

/** What we remember about a URL once it has been submitted: its lastmod, or "none" if it has none. */
const stamp = (entry) => entry.lastmod ?? "none";

/**
 * Choose which URLs to submit. Exactly one mode must be given, so a typo can't submit the whole
 * site by accident:
 *   - `urls`:  an explicit list
 *   - `since`: sitemap entries whose lastmod is on or after this YYYY-MM-DD date
 *   - `all`:   every sitemap entry
 *   - `sync`:  entries that are new, or whose lastmod differs from what `state` says was already
 *              submitted (`state` maps URL → lastmod). With an empty state that is every URL.
 */
export function selectUrls({ entries = [], urls = [], since, all = false, sync = false, state = {} }) {
  const modes = [urls.length > 0, Boolean(since), all, sync].filter(Boolean).length;
  if (modes !== 1) {
    throw new Error("Choose exactly one of: explicit URLs, --since YYYY-MM-DD, --all, or --sync.");
  }
  if (urls.length > 0) return [...new Set(urls)];
  if (since) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error(`--since must look like 2026-12-13, got "${since}".`);
    // lastmod may be a full ISO timestamp; its first 10 characters are the date.
    return [...new Set(entries.filter((e) => e.lastmod && e.lastmod.slice(0, 10) >= since).map((e) => e.loc))];
  }
  if (sync) return [...new Set(entries.filter((e) => state[e.loc] !== stamp(e)).map((e) => e.loc))];
  return [...new Set(entries.map((e) => e.loc))];
}

/** The state to remember after `submitted` URLs were accepted: the old state plus their lastmods. */
export function nextState({ state = {}, entries = [], submitted = [] }) {
  const next = { ...state };
  const wanted = new Set(submitted);
  for (const entry of entries) if (wanted.has(entry.loc)) next[entry.loc] = stamp(entry);
  return next;
}
/** Every URL must be on the site's own host, or IndexNow rejects the whole request (HTTP 422). */
export function findForeignUrls(urls, site) {
  const host = new URL(site).host;
  return urls.filter((u) => {
    try {
      const parsed = new URL(u);
      return parsed.host !== host || parsed.protocol !== "https:";
    } catch {
      return true;
    }
  });
}

export function chunk(items, size = MAX_URLS_PER_REQUEST) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export function keyLocation(site, key) {
  return `${site.replace(/\/$/, "")}/${key}.txt`;
}

export function buildPayload({ site, key, urls }) {
  return {
    host: new URL(site).host,
    key,
    keyLocation: keyLocation(site, key),
    urlList: urls,
  };
}

/**
 * Find the key by looking in `dir` (normally public/) for a file named `<key>.txt` whose content
 * is the same key. Returns null when there is none; throws if there are several.
 */
export function findKey(dir) {
  const keys = [];
  for (const name of readdirSync(dir)) {
    const match = name.match(KEY_FILE);
    if (match && readFileSync(join(dir, name), "utf8").trim() === match[1]) keys.push(match[1]);
  }
  if (keys.length > 1) throw new Error(`More than one IndexNow key file in ${dir}: ${keys.join(", ")}`);
  return keys[0] ?? null;
}

/** A plain-language reading of IndexNow's HTTP status codes. */
export function describeResponse(status) {
  switch (status) {
    case 200:
      return { ok: true, message: "Accepted." };
    case 202:
      return { ok: true, message: "Accepted. The key file is still being validated; that is normal for a first submission." };
    case 400:
      return { ok: false, message: "Bad request: the payload format is invalid." };
    case 403:
      return { ok: false, message: "Key not valid. Check that the key file is deployed at the key location and contains only the key." };
    case 422:
      return { ok: false, message: "Rejected: the URLs don't belong to the host, or the key doesn't match the schema." };
    case 429:
      return { ok: false, message: "Too many requests. Wait a while and try again; avoid resubmitting unchanged URLs." };
    default:
      return { ok: false, message: `Unexpected response (HTTP ${status}).` };
  }
}
