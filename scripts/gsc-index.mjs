#!/usr/bin/env node
/**
 * Checks pages in Google Search Console (URL Inspection) and requests indexing for the ones that
 * are not on Google yet. Google has no API for "Request indexing", so this drives the Search
 * Console website in a real Chrome window.
 *
 * Sign-in: nothing is stored here. The first run opens Chrome with its own profile (.gsc-profile/,
 * git-ignored); you sign in to Google yourself, once, and the script continues. Later runs reuse
 * that session. Automated password entry is not supported: Google blocks it and 2FA stops it.
 *
 * Usage:
 *   npm run gsc-index                  inspect every URL in scripts/gsc-index.json, request indexing
 *                                      for those not on Google (max 10 per run)
 *   npm run gsc-index -- --status      only report whether each URL is on Google (no requests)
 *   npm run gsc-index -- --force       also request indexing for URLs that are already indexed
 *   npm run gsc-index -- --limit 5     change the per-run request limit
 *   npm run gsc-index -- --dry-run     print the plan, open nothing
 */
import { chromium } from "playwright-core";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_DAILY_LIMIT,
  classifyRequestResult,
  classifyVerdict,
  markDone,
  parseConfig,
  planRun,
} from "./gsc-index-lib.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = resolve(root, "scripts/gsc-index.json");
const STATE = resolve(root, ".gsc-index-state.json");
const REPORT = resolve(root, ".gsc-index-report.json");
const PROFILE = resolve(root, ".gsc-profile");

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const statusOnly = flag("status");
const force = flag("force");
const dryRun = flag("dry-run");
const limit = Number(opt("limit", DEFAULT_DAILY_LIMIT));
if (!Number.isInteger(limit) || limit < 1) {
  console.error("--limit must be a whole number of 1 or more.");
  process.exit(2);
}

const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : fallback);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let config;
try {
  config = parseConfig(readJson(CONFIG, null));
} catch (e) {
  console.error(`scripts/gsc-index.json: ${e.message}`);
  process.exit(2);
}
let state = readJson(STATE, { done: {} });

// --status checks everything; request mode respects the daily limit and the skip list.
const plan = statusOnly
  ? { todo: config.urls, skipped: [], deferred: [] }
  : planRun(config.urls, state, { limit: Number.MAX_SAFE_INTEGER });
console.log(`Property: ${config.property}`);
console.log(`URLs in file: ${config.urls.length}. To inspect: ${plan.todo.length}. Already requested recently: ${plan.skipped.length}.`);
if (dryRun || plan.todo.length === 0) {
  plan.todo.forEach((u) => console.log("  would inspect", u));
  plan.skipped.forEach((u) => console.log("  skip (requested recently)", u));
  process.exit(0);
}

const context = await chromium.launchPersistentContext(PROFILE, {
  channel: "chrome",
  headless: false,
  viewport: { width: 1280, height: 900 },
});
const page = context.pages()[0] ?? (await context.newPage());
const home = `https://search.google.com/search-console?resource_id=${encodeURIComponent(config.property)}`;
const results = [];
let requests = 0;

async function ensureSignedIn() {
  await page.goto(home, { waitUntil: "domcontentloaded" });
  if (!/accounts\.google\.com/.test(page.url())) return;
  console.log("Sign in to Google in the Chrome window. Waiting up to 10 minutes...");
  await page.waitForURL(/search\.google\.com\/search-console/, { timeout: 600_000 });
}

async function inspect(url) {
  await page.goto(home, { waitUntil: "domcontentloaded" });
  const input = page.getByLabel(/^Inspect any URL in /);
  await input.waitFor({ timeout: 60_000 });
  await input.click();
  await input.fill(url);
  await input.press("Enter");
  const verdict = page.getByText(/URL is (on Google|not on Google|unknown to Google)/i).first();
  await verdict.waitFor({ timeout: 120_000 });
  return classifyVerdict(await verdict.innerText());
}

async function requestIndexing() {
  const btn = page.getByRole("button", { name: /request indexing/i }).first();
  await btn.click({ timeout: 15_000 });
  const dialog = page
    .locator("[role=dialog]")
    .filter({ hasText: /Indexing requested|quota|rejected|failed|went wrong/i })
    .first();
  await dialog.waitFor({ timeout: 240_000 });
  const outcome = classifyRequestResult(await dialog.innerText());
  const dismiss = dialog.getByRole("button", { name: /dismiss|got it|close/i }).first();
  if (await dismiss.count()) await dismiss.click().catch(() => {});
  return outcome;
}

try {
  await ensureSignedIn();
  for (const url of plan.todo) {
    const row = { url, status: "unclear", action: "none" };
    try {
      row.status = await inspect(url);
      const wantRequest = !statusOnly && (force || row.status !== "indexed");
      if (wantRequest && requests >= limit) {
        row.action = "deferred (limit reached)";
      } else if (wantRequest) {
        const outcome = await requestIndexing();
        row.action = outcome;
        if (outcome === "requested") {
          requests++;
          state = markDone(state, url);
          writeFileSync(STATE, JSON.stringify(state, null, 2));
        }
        if (outcome === "quota") {
          results.push(row);
          console.log(`${row.url}  ${row.status}  ${row.action}`);
          console.log("Daily quota reached. Run again tomorrow.");
          break;
        }
      } else if (row.status === "indexed" && !statusOnly) {
        row.action = "skipped (already on Google)";
      }
    } catch (e) {
      row.action = `error: ${String(e.message).split("\n")[0]}`;
    }
    results.push(row);
    console.log(`${row.url}  ${row.status}  ${row.action}`);
    await sleep(3000 + Math.random() * 2000);
  }
} finally {
  writeFileSync(REPORT, JSON.stringify({ at: new Date().toISOString(), results }, null, 2));
  await context.close();
}
const count = (s) => results.filter((r) => r.status === s).length;
console.log(
  `\nDone. Indexing requested: ${requests}. On Google: ${count("indexed") + count("indexed-with-issues")}. Not on Google: ${count("not-indexed") + count("unknown")}. Report: .gsc-index-report.json`,
);
