import { describe, expect, it } from "vitest";
import { classifyRequestResult, classifyVerdict, markDone, parseConfig, planRun } from "./gsc-index-lib.mjs";

const P = "https://www.example.com/";

describe("parseConfig", () => {
  it("accepts absolute and relative URLs, drops fragments and duplicates", () => {
    const c = parseConfig({ property: P, urls: ["https://www.example.com/a", "/a#x", "/b"] });
    expect(c.urls).toEqual(["https://www.example.com/a", "https://www.example.com/b"]);
  });

  it("rejects a property without https or a trailing slash", () => {
    expect(() => parseConfig({ property: "http://www.example.com/", urls: [] })).toThrow(/property/);
    expect(() => parseConfig({ property: "https://www.example.com", urls: [] })).toThrow(/property/);
  });

  it("rejects URLs outside the property and non-array urls", () => {
    expect(() => parseConfig({ property: P, urls: ["https://other.com/a"] })).toThrow(/outside/);
    expect(() => parseConfig({ property: P, urls: "x" })).toThrow(/array/);
    expect(() => parseConfig({ property: P, urls: [""] })).toThrow(/Invalid URL/);
  });
});

describe("planRun", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  const urls = ["a", "b", "c", "d"].map((x) => `${P}${x}`);

  it("skips recently requested URLs and defers anything over the daily limit", () => {
    const state = { done: { [urls[0]]: "2026-12-10T00:00:00Z" } };
    const r = planRun(urls, state, { limit: 2, now });
    expect(r.skipped).toEqual([urls[0]]);
    expect(r.todo).toEqual([urls[1], urls[2]]);
    expect(r.deferred).toEqual([urls[3]]);
  });

  it("asks again after the skip window", () => {
    const state = { done: { [urls[0]]: "2026-10-01T00:00:00Z" } };
    expect(planRun(urls, state, { limit: 10, now }).todo).toContain(urls[0]);
  });
});

describe("classifiers", () => {
  it("reads the URL Inspection verdict", () => {
    expect(classifyVerdict("URL is on Google\nIt can appear")).toBe("indexed");
    expect(classifyVerdict("URL is on Google, but has issues")).toBe("indexed-with-issues");
    expect(classifyVerdict("URL is not on Google\nPage is not indexed")).toBe("not-indexed");
    expect(classifyVerdict("URL is unknown to Google")).toBe("unknown");
    expect(classifyVerdict("loading")).toBe("unclear");
  });

  it("reads the dialog after Request indexing", () => {
    expect(classifyRequestResult("Indexing requested URL was added to a priority crawl queue")).toBe("requested");
    expect(classifyRequestResult("Quota exceeded")).toBe("quota");
    expect(classifyRequestResult("Indexing request rejected")).toBe("failed");
    expect(classifyRequestResult("")).toBe("unknown");
  });
});

describe("markDone", () => {
  it("records without mutating the old state", () => {
    const old = { done: {} };
    const next = markDone(old, `${P}a`, new Date("2026-12-13T00:00:00Z"));
    expect(old.done).toEqual({});
    expect(next.done[`${P}a`]).toBe("2026-12-13T00:00:00.000Z");
  });
});
