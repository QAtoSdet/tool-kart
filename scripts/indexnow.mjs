#!/usr/bin/env node
/**
 * Tell Bing, Yandex, Naver, Seznam and other IndexNow engines about new or changed URLs.
 * Google does not take part in IndexNow; for Google keep using the sitemap and Search Console.
 *
 *   npm run indexnow -- --since 2026-12-13          URLs whose sitemap lastmod is on/after the date
 *   npm run indexnow -- --sync                      URLs that are new or changed since the last --sync (what CI runs)
 *   npm run indexnow -- https://www.tool-kart.com/a https://www.tool-kart.com/b
 *   add --dry-run to print what would be sent without sending anything
 *
 * Run it AFTER a deploy: the key file (public/<key>.txt) must already be live on the site.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  buildPayload,
  chunk,
  DEFAULT_SITE,
  describeResponse,
  ENDPOINT,
  findForeignUrls,
  findKey,
  keyLocation,
  nextState,
  parseSitemap,
  selectUrls,
} from "./indexnow-lib.mjs";

const USAGE = `Usage: npm run indexnow -- <mode> [options]

Modes (choose exactly one):
  --since YYYY-MM-DD   URLs whose sitemap <lastmod> is on or after this date
  --sync               URLs that are new, or whose sitemap lastmod changed since the last --sync
                       (remembered in the --state file; the first run sends everything)
  --all                every URL in the sitemap (use sparingly)
  <url> [<url> ...]    an explicit list of URLs

Options:
  --dry-run            show what would be submitted; send nothing
  --site <url>         site root (default: NEXT_PUBLIC_SITE_URL or ${DEFAULT_SITE})
  --sitemap <url|file> where to read the sitemap (default: <site>/sitemap.xml)
  --state <file>       what --sync remembers (default: .indexnow-state.json)
  --endpoint <url>     IndexNow endpoint (default: ${ENDPOINT}); for testing
  --skip-key-check     don't verify the key file is live before submitting
  -h, --help           show this help`;

const fail = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};

const read = async (location) => {
  if (/^https?:\/\//.test(location)) {
    const res = await fetch(location, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`GET ${location} returned HTTP ${res.status}`);
    return res.text();
  }
  return readFileSync(location, "utf8");
};

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      since: { type: "string" },
      all: { type: "boolean", default: false },
      "dry-run": { type: "boolean", default: false },
      site: { type: "string" },
      sitemap: { type: "string" },
      sync: { type: "boolean", default: false },
      state: { type: "string", default: ".indexnow-state.json" },
      endpoint: { type: "string" },
      "skip-key-check": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });

  if (values.help) {
    console.log(USAGE);
    return;
  }

  const site = (values.site ?? process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE).replace(/\/$/, "");
  const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
  const key = process.env.INDEXNOW_KEY ?? findKey(publicDir);
  if (!key) fail("No IndexNow key found. Expected public/<key>.txt containing the key, or set INDEXNOW_KEY.");

  let urls;
  let entries = [];
  let state = {};
  try {
    const needsSitemap = Boolean(values.since) || values.all || values.sync;
    entries = needsSitemap ? parseSitemap(await read(values.sitemap ?? `${site}/sitemap.xml`)) : [];
    if (values.sync && existsSync(values.state)) {
      try {
        state = JSON.parse(readFileSync(values.state, "utf8"));
      } catch {
        console.warn(`Ignoring ${values.state}: it is not valid JSON, so every URL will count as new.`);
      }
    }
    urls = selectUrls({ entries, urls: positionals, since: values.since, all: values.all, sync: values.sync, state });
  } catch (error) {
    fail(`${error.message}\n\n${USAGE}`);
  }

  if (urls.length === 0) {
    console.log(values.sync ? "Nothing new or changed since the last sync, so nothing to submit." : "No URLs match, so nothing to submit.");
    return;
  }
  const foreign = findForeignUrls(urls, site);
  if (foreign.length > 0) fail(`These URLs are not https URLs on ${new URL(site).host}:\n  ${foreign.join("\n  ")}`);

  console.log(`${urls.length} URL(s) to submit for ${new URL(site).host}:`);
  for (const u of urls) console.log(`  ${u}`);
  if (values.all) {
    console.log("\nNote: IndexNow is meant for new or changed URLs. After a deploy, prefer --since <date>.");
  }

  if (values["dry-run"]) {
    console.log(`\nDry run: nothing sent. Key location would be ${keyLocation(site, key)}`);
    return;
  }

  if (!values["skip-key-check"]) {
    const location = keyLocation(site, key);
    let live = "";
    try {
      live = (await read(location)).trim();
    } catch (error) {
      fail(`The key file isn't reachable at ${location} (${error.message}).\nDeploy first, then run this again.`);
    }
    if (live !== key) fail(`The file at ${location} does not contain the key. Deploy the current public/${key}.txt first.`);
  }

  let failed = false;
  for (const batch of chunk(urls)) {
    const response = await fetch(values.endpoint ?? ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(buildPayload({ site, key, urls: batch })),
      signal: AbortSignal.timeout(30_000),
    });
    const result = describeResponse(response.status);
    console.log(`\nHTTP ${response.status}: ${result.message} (${batch.length} URLs)`);
    if (!result.ok) failed = true;
  }
  if (failed) process.exit(1);

  // Remember what was accepted, so the next --sync only sends what changes after this.
  if (values.sync) {
    writeFileSync(values.state, `${JSON.stringify(nextState({ state, entries, submitted: urls }), null, 2)}\n`);
    console.log(`\nRemembered ${urls.length} URL(s) in ${values.state}.`);
  }
}

main().catch((error) => fail(error.message));
