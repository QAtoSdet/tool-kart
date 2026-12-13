import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildPayload,
  chunk,
  describeResponse,
  findForeignUrls,
  findKey,
  keyLocation,
  MAX_URLS_PER_REQUEST,
  nextState,
  parseSitemap,
  selectUrls,
} from "./indexnow-lib.mjs";

const SITE = "https://www.tool-kart.com";
const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://www.tool-kart.com</loc><lastmod>2026-12-13</lastmod><priority>1</priority></url>
<url><loc>https://www.tool-kart.com/tools/merge-pdf</loc><lastmod>2026-12-12T08:30:00.000Z</lastmod></url>
<url><loc>https://www.tool-kart.com/tools/old?a=1&amp;b=2</loc><lastmod>2026-11-14</lastmod></url>
<url><loc>https://www.tool-kart.com/about</loc></url>
</urlset>`;

describe("parseSitemap", () => {
  const entries = parseSitemap(SITEMAP);

  it("reads every url with its lastmod, or null when there is none", () => {
    expect(entries).toHaveLength(4);
    expect(entries[0]).toEqual({ loc: "https://www.tool-kart.com", lastmod: "2026-12-13" });
    expect(entries[3]).toEqual({ loc: "https://www.tool-kart.com/about", lastmod: null });
  });

  it("decodes XML entities in URLs", () => {
    expect(entries[2].loc).toBe("https://www.tool-kart.com/tools/old?a=1&b=2");
  });

  it("returns nothing for a document with no urls", () => {
    expect(parseSitemap("<urlset></urlset>")).toEqual([]);
  });
});

describe("selectUrls", () => {
  const entries = parseSitemap(SITEMAP);

  it("--since keeps URLs changed on or after the date, including full timestamps", () => {
    expect(selectUrls({ entries, since: "2026-12-12" })).toEqual([
      "https://www.tool-kart.com",
      "https://www.tool-kart.com/tools/merge-pdf",
    ]);
    expect(selectUrls({ entries, since: "2026-12-13" })).toEqual(["https://www.tool-kart.com"]);
  });

  it("--since skips URLs with no lastmod rather than guessing", () => {
    expect(selectUrls({ entries, since: "2000-01-01" })).not.toContain("https://www.tool-kart.com/about");
  });

  it("--all returns every URL once", () => {
    expect(selectUrls({ entries, all: true })).toHaveLength(4);
  });

  it("an explicit list is deduplicated", () => {
    expect(selectUrls({ urls: [`${SITE}/a`, `${SITE}/a`, `${SITE}/b`] })).toEqual([`${SITE}/a`, `${SITE}/b`]);
  });

  it("refuses to run without exactly one mode, so a typo can't submit the whole site", () => {
    expect(() => selectUrls({ entries })).toThrow(/exactly one/);
    expect(() => selectUrls({ entries, all: true, since: "2026-12-01" })).toThrow(/exactly one/);
    expect(() => selectUrls({ entries, urls: [`${SITE}/a`], all: true })).toThrow(/exactly one/);
  });

  it("rejects a malformed --since date", () => {
    expect(() => selectUrls({ entries, since: "13-12-2026" })).toThrow(/--since must look like/);
  });
});

describe("--sync (what CI runs after each deploy)", () => {
  const entries = parseSitemap(SITEMAP);
  const all = entries.map((e) => e.loc);

  it("sends everything on the first run, when nothing has been submitted yet", () => {
    expect(selectUrls({ entries, sync: true, state: {} })).toEqual(all);
  });

  it("sends nothing when every URL was already submitted with the same lastmod", () => {
    const state = nextState({ entries, submitted: all });
    expect(selectUrls({ entries, sync: true, state })).toEqual([]);
  });

  it("sends a brand-new page, however late it is deployed after being built", () => {
    const state = nextState({ entries, submitted: all });
    const withNewPage = [...entries, { loc: `${SITE}/tools/new-tool`, lastmod: "2026-12-10" }];
    expect(selectUrls({ entries: withNewPage, sync: true, state })).toEqual([`${SITE}/tools/new-tool`]);
  });

  it("sends a page whose lastmod was bumped, and only that page", () => {
    const state = nextState({ entries, submitted: all });
    const edited = entries.map((e) => (e.loc.endsWith("/merge-pdf") ? { ...e, lastmod: "2026-12-20" } : e));
    expect(selectUrls({ entries: edited, sync: true, state })).toEqual([`${SITE}/tools/merge-pdf`]);
  });

  it("treats a page without lastmod as submitted once, then unchanged", () => {
    const state = nextState({ entries, submitted: [`${SITE}/about`] });
    expect(state[`${SITE}/about`]).toBe("none");
    expect(selectUrls({ entries, sync: true, state })).not.toContain(`${SITE}/about`);
  });

  it("cannot be combined with another mode", () => {
    expect(() => selectUrls({ entries, sync: true, all: true })).toThrow(/exactly one/);
  });
});

describe("nextState", () => {
  it("adds only the submitted URLs and keeps everything remembered before", () => {
    const entries = parseSitemap(SITEMAP);
    const state = nextState({ state: { "https://old.example/x": "2026-01-01" }, entries, submitted: [SITE] });
    expect(state).toEqual({ "https://old.example/x": "2026-01-01", [SITE]: "2026-12-13" });
  });

  it("does not modify the state it was given", () => {
    const before = { [SITE]: "2026-01-01" };
    nextState({ state: before, entries: parseSitemap(SITEMAP), submitted: [SITE] });
    expect(before).toEqual({ [SITE]: "2026-01-01" });
  });
});
describe("findForeignUrls", () => {
  it("flags other hosts, http, and garbage; accepts the site's own https URLs", () => {
    const bad = ["https://example.com/x", "http://www.tool-kart.com/x", "not a url", "https://tool-kart.com/x"];
    expect(findForeignUrls([...bad, `${SITE}/ok`, SITE], SITE)).toEqual(bad);
  });
});

describe("chunk and payload", () => {
  it("splits into requests of at most 10,000 URLs", () => {
    const urls = Array.from({ length: MAX_URLS_PER_REQUEST + 5 }, (_, i) => `${SITE}/${i}`);
    const parts = chunk(urls);
    expect(parts.map((p) => p.length)).toEqual([MAX_URLS_PER_REQUEST, 5]);
    expect(chunk([])).toEqual([]);
  });

  it("builds the IndexNow payload with the hostname and key location", () => {
    expect(buildPayload({ site: `${SITE}/`, key: "abcd1234abcd1234", urls: [`${SITE}/x`] })).toEqual({
      host: "www.tool-kart.com",
      key: "abcd1234abcd1234",
      keyLocation: "https://www.tool-kart.com/abcd1234abcd1234.txt",
      urlList: [`${SITE}/x`],
    });
    expect(keyLocation(`${SITE}/`, "k")).toBe("https://www.tool-kart.com/k.txt");
  });
});

describe("findKey", () => {
  const withDir = (files, fn) => {
    const dir = mkdtempSync(join(tmpdir(), "indexnow-"));
    try {
      for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
      return fn(dir);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it("finds a key file whose content is its own name", () => {
    expect(withDir({ "abcd1234abcd1234.txt": "abcd1234abcd1234\n", "icon.svg": "<svg/>" }, findKey)).toBe("abcd1234abcd1234");
  });

  it("ignores text files that aren't key files", () => {
    expect(withDir({ "robots.txt": "User-agent: *", "abcd1234abcd1234.txt": "something else" }, findKey)).toBeNull();
  });

  it("refuses to guess when there are several keys", () => {
    expect(() => withDir({ "aaaaaaaa11.txt": "aaaaaaaa11", "bbbbbbbb22.txt": "bbbbbbbb22" }, findKey)).toThrow(/More than one/);
  });

  it("the repository's public/ folder has exactly one valid key file (don't delete it: Bing checks it)", () => {
    // Vitest runs from the project root.
    const key = findKey(join(process.cwd(), "public"));
    expect(key).toMatch(/^[a-f0-9]{32}$/);
  });
});

describe("describeResponse", () => {
  it("treats 200 and 202 as success and explains the failures", () => {
    expect(describeResponse(200).ok).toBe(true);
    expect(describeResponse(202).ok).toBe(true);
    expect(describeResponse(403).message).toMatch(/key file/i);
    expect(describeResponse(422).ok).toBe(false);
    expect(describeResponse(429).message).toMatch(/too many/i);
    expect(describeResponse(500)).toEqual({ ok: false, message: "Unexpected response (HTTP 500)." });
  });
});
