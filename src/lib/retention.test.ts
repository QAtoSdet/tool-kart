import { describe, expect, it } from "vitest";
import {
  INSTALL_COOLDOWN_MS,
  RECENT_CAP,
  addRecent,
  clearRecents,
  getFavourites,
  getRecents,
  isInstallEligible,
  isIosSafari,
  parseSlugList,
  recordRecent,
  recordVisit,
  toggleFavourite,
  toggleInList,
} from "./retention";

function fakeStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    map,
  };
}

describe("recent tools (local-only)", () => {
  it("dedupes, most-recent-first, capped", () => {
    let list: string[] = [];
    for (let i = 0; i < RECENT_CAP + 3; i++) list = addRecent(list, `tool-${i}`);
    expect(list).toHaveLength(RECENT_CAP);
    expect(list[0]).toBe(`tool-${RECENT_CAP + 2}`);
    list = addRecent(list, "tool-5");
    expect(list[0]).toBe("tool-5");
    expect(list.filter((s) => s === "tool-5")).toHaveLength(1);
  });

  it("rejects non-slug values", () => {
    expect(addRecent([], "EMI Calculator")).toEqual([]);
    expect(addRecent([], "../etc")).toEqual([]);
  });

  it("records and clears via storage", () => {
    const storage = fakeStorage();
    recordRecent("emi-calculator", storage);
    recordRecent("gst-calculator", storage);
    recordRecent("emi-calculator", storage);
    expect(getRecents(storage)).toEqual(["emi-calculator", "gst-calculator"]);
    clearRecents(storage);
    expect(getRecents(storage)).toEqual([]);
  });

  it("corrupt or wrong-shape storage degrades to empty", () => {
    expect(parseSlugList("{not json", 8)).toEqual([]);
    expect(parseSlugList('{"a":1}', 8)).toEqual([]);
    expect(parseSlugList('["emi-calculator", 42, "Bad Slug", "emi-calculator"]', 8)).toEqual([
      "emi-calculator",
    ]);
    expect(getRecents(fakeStorage({ "toolkart:recent-tools": "garbage" }))).toEqual([]);
  });
});

describe("favourites", () => {
  it("toggles on and off, newest first", () => {
    const storage = fakeStorage();
    expect(toggleFavourite("emi-calculator", storage)).toBe(true);
    expect(toggleFavourite("sip-calculator", storage)).toBe(true);
    expect(getFavourites(storage)).toEqual(["sip-calculator", "emi-calculator"]);
    expect(toggleFavourite("emi-calculator", storage)).toBe(false);
    expect(getFavourites(storage)).toEqual(["sip-calculator"]);
  });

  it("toggleInList is pure and capped", () => {
    expect(toggleInList(["a-tool"], "a-tool")).toEqual([]);
    expect(toggleInList([], "a-tool")).toEqual(["a-tool"]);
  });
});

describe("install prompt eligibility", () => {
  const base = {
    now: 1_000_000_000_000,
    dismissedAt: null,
    installed: false,
    standalone: false,
    engaged: false,
    visits: 1,
    canInstall: true,
  };

  it("never on first visit without engagement", () => {
    expect(isInstallEligible(base)).toBe(false);
  });

  it("shows after engagement or on a repeat visit", () => {
    expect(isInstallEligible({ ...base, engaged: true })).toBe(true);
    expect(isInstallEligible({ ...base, visits: 2 })).toBe(true);
  });

  it("dismissal buys a 90-day cooldown", () => {
    const dismissedAt = base.now - INSTALL_COOLDOWN_MS + 1000;
    expect(isInstallEligible({ ...base, engaged: true, dismissedAt })).toBe(false);
    expect(
      isInstallEligible({ ...base, engaged: true, dismissedAt: base.now - INSTALL_COOLDOWN_MS }),
    ).toBe(true);
  });

  it("never when installed, standalone, or install impossible", () => {
    expect(isInstallEligible({ ...base, engaged: true, installed: true })).toBe(false);
    expect(isInstallEligible({ ...base, engaged: true, standalone: true })).toBe(false);
    expect(isInstallEligible({ ...base, engaged: true, canInstall: false })).toBe(false);
  });

  it("counts one visit per session", () => {
    const storage = fakeStorage();
    const session = fakeStorage();
    expect(recordVisit(storage, session)).toBe(1);
    expect(recordVisit(storage, session)).toBe(1); // same session
    expect(recordVisit(storage, fakeStorage())).toBe(2); // new session
  });

  it("detects iOS Safari but not iOS Chrome/Firefox", () => {
    const safari =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
    expect(isIosSafari(safari)).toBe(true);
    expect(isIosSafari(safari.replace("Version/17.0", "CriOS/120.0"))).toBe(false);
    expect(isIosSafari("Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile Safari/537.36")).toBe(false);
  });
});
