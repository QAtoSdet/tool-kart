import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

/**
 * Behavioural tests for public/sw.js: the worker script is evaluated with
 * mocked self/caches/fetch so its routing rules are pinned without a browser.
 * Real-device offline behaviour still needs a phone check (see STATUS.md).
 */

type Handler = (event: Record<string, unknown>) => void;

function loadWorker(fetchImpl: (req: { url: string }) => Promise<unknown>) {
  const handlers = new Map<string, Handler>();
  const store = new Map<string, unknown>();
  const cache = {
    add: vi.fn(async (url: string) => {
      store.set(url, { ok: true, body: `precached:${url}`, clone() { return this; } });
    }),
    put: vi.fn(async (key: string | { url: string }, res: unknown) => {
      store.set(typeof key === "string" ? key : new URL(key.url).pathname, res);
    }),
    match: vi.fn(async (key: string | { url: string }) =>
      store.get(typeof key === "string" ? key : new URL(key.url).pathname),
    ),
  };
  const selfMock = {
    location: { origin: "https://www.tool-kart.com" },
    addEventListener: (name: string, fn: Handler) => handlers.set(name, fn),
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn(async () => {}) },
  };
  const cachesMock = {
    open: vi.fn(async () => cache),
    keys: vi.fn(async () => ["toolkart-v0", "toolkart-v1"]),
    delete: vi.fn(async () => true),
  };
  const code = readFileSync(join(process.cwd(), "public/sw.js"), "utf8");
  new Function("self", "caches", "fetch", code)(selfMock, cachesMock, fetchImpl);
  return { handlers, store, cache, cachesMock, selfMock };
}

function fetchEvent(handlers: Map<string, Handler>, request: Record<string, unknown>) {
  let responded: Promise<unknown> | undefined;
  handlers.get("fetch")!({
    request: { method: "GET", mode: "navigate", headers: new Headers(), ...request },
    respondWith: (p: Promise<unknown>) => {
      responded = p;
    },
  });
  return responded;
}

const okResponse = (body: string) => ({ ok: true, body, clone() { return okResponse(body); } });

describe("service worker", () => {
  it("precaches home, offline fallback, manifest and icons on install", async () => {
    const { handlers, store } = loadWorker(async () => okResponse("net"));
    let done: Promise<unknown> | undefined;
    handlers.get("install")!({ waitUntil: (p: Promise<unknown>) => (done = p) });
    await done;
    for (const url of ["/", "/offline", "/manifest.webmanifest", "/icon.svg", "/icons/192", "/icons/512"]) {
      expect(store.has(url), url).toBe(true);
    }
  });

  it("deletes old cache generations on activate and claims clients", async () => {
    const { handlers, cachesMock, selfMock } = loadWorker(async () => okResponse("net"));
    let done: Promise<unknown> | undefined;
    handlers.get("activate")!({ waitUntil: (p: Promise<unknown>) => (done = p) });
    await done;
    expect(cachesMock.delete).toHaveBeenCalledWith("toolkart-v0");
    expect(cachesMock.delete).not.toHaveBeenCalledWith("toolkart-v1");
    expect(selfMock.clients.claim).toHaveBeenCalled();
  });

  it("only skips waiting when the page asks (update prompt)", () => {
    const { handlers, selfMock } = loadWorker(async () => okResponse("net"));
    handlers.get("message")!({ data: { type: "OTHER" } });
    expect(selfMock.skipWaiting).not.toHaveBeenCalled();
    handlers.get("message")!({ data: { type: "SKIP_WAITING" } });
    expect(selfMock.skipWaiting).toHaveBeenCalledOnce();
  });

  it("navigations are network-first and cached by pathname (no typed inputs stored)", async () => {
    const { handlers, store } = loadWorker(async () => okResponse("fresh-html"));
    const res = (await fetchEvent(handlers, {
      url: "https://www.tool-kart.com/tools/emi-calculator?p=500000&r=8.5",
    })) as { body: string };
    expect(res.body).toBe("fresh-html");
    expect(store.has("/tools/emi-calculator")).toBe(true);
    expect([...store.keys()].some((k) => k.includes("p=500000"))).toBe(false);
  });

  it("offline navigation falls back to the cached page, then /offline", async () => {
    const { handlers, store } = loadWorker(async () => {
      throw new Error("offline");
    });
    store.set("/tools/emi-calculator", okResponse("cached-emi"));
    store.set("/offline", okResponse("offline-page"));
    const cached = (await fetchEvent(handlers, {
      url: "https://www.tool-kart.com/tools/emi-calculator",
    })) as { body: string };
    expect(cached.body).toBe("cached-emi");
    const fallback = (await fetchEvent(handlers, {
      url: "https://www.tool-kart.com/tools/never-visited",
    })) as { body: string };
    expect(fallback.body).toBe("offline-page");
  });

  it("hashed static assets are cache-first", async () => {
    const fetchSpy = vi.fn(async () => okResponse("from-network"));
    const { handlers, store } = loadWorker(fetchSpy);
    store.set("/_next/static/chunks/app.js", okResponse("from-cache"));
    const res = (await fetchEvent(handlers, {
      url: "https://www.tool-kart.com/_next/static/chunks/app.js",
      mode: "cors",
    })) as { body: string };
    expect(res.body).toBe("from-cache");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("never intercepts cross-origin, non-GET or RSC requests", () => {
    const { handlers } = loadWorker(async () => okResponse("net"));
    expect(
      fetchEvent(handlers, { url: "https://www.googletagmanager.com/gtag/js?id=G-1", mode: "cors" }),
    ).toBeUndefined();
    expect(
      fetchEvent(handlers, { url: "https://www.tool-kart.com/tools/emi-calculator", method: "POST" }),
    ).toBeUndefined();
    expect(
      fetchEvent(handlers, {
        url: "https://www.tool-kart.com/tools/emi-calculator?_rsc=abc",
        mode: "cors",
      }),
    ).toBeUndefined();
  });
});
