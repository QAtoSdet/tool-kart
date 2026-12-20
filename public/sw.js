/*
 * Tool Kart service worker (Batch 9 — offline).
 *
 * Honest scope: pages you have already visited (and the JS/CSS they loaded)
 * can reopen offline. Nothing is pre-downloaded beyond the home page, the
 * offline fallback and the icons, so a tool you never opened will NOT work
 * offline — copy on the site says exactly that.
 *
 * Update safety (no stale-HTML trap):
 * - Navigations are network-first; cached HTML is only a fallback when the
 *   network fails. Online visitors always get fresh HTML.
 * - /_next/static/* assets are content-hashed by Next.js, so cache-first is
 *   safe; a new deploy references new hashed URLs.
 * - A new worker waits instead of taking over mid-session; the page shows
 *   an update prompt and only then posts SKIP_WAITING. Old caches are
 *   deleted on activate. Bump VERSION to force a clean cache generation.
 * - Never cached: non-GET, cross-origin (analytics/ads), RSC payloads
 *   (?_rsc / RSC header — caching those under a page URL would poison it),
 *   and query strings (navigation cache keys are pathnames only, so shared
 *   calculator links don't bloat the cache or store typed inputs).
 */
const VERSION = "v1";
const CACHE = `toolkart-${VERSION}`;
const PRECACHE = ["/", "/offline", "/manifest.webmanifest", "/icon.svg", "/icons/192", "/icons/512"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // Best-effort: one missing asset must not block offline for the rest.
      Promise.allSettled(PRECACHE.map((url) => cache.add(url))),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function isRscRequest(request, url) {
  return url.searchParams.has("_rsc") || request.headers.get("RSC") === "1";
}

async function networkFirst(request, cacheKey, fallbackUrl) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      // Store under the normalised key (pathname), clone before consuming.
      cache.put(cacheKey, response.clone());
    }
    return response;
  } catch (err) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // analytics/ads: untouched
  if (isRscRequest(request, url)) return; // client-nav payloads: network only

  if (request.mode === "navigate") {
    // Cache key is the pathname: /tools/emi-calculator?p=... and the plain
    // URL share one cached page, and typed inputs are never stored.
    event.respondWith(networkFirst(request, url.pathname, "/offline"));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Other same-origin GETs (icon.svg, favicon, manifest): network-first so
  // they can never go stale, cache as offline fallback.
  event.respondWith(networkFirst(request, url.pathname, null));
});
