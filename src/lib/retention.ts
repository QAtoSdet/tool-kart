/**
 * Local-only retention state (Batch D, 2026-12-21): recently used tools,
 * favourites, and install-prompt bookkeeping.
 *
 * Everything lives in this browser's localStorage on this device — no
 * account, no server, nothing sent anywhere (disclosed in Privacy). Only
 * tool slugs and timestamps are stored, never inputs, filenames or results.
 * All reads are defensive: corrupt JSON, wrong shapes and unknown slugs
 * degrade to an empty list instead of breaking the page.
 */

export const RECENT_KEY = "toolkart:recent-tools";
export const FAVOURITES_KEY = "toolkart:favourite-tools";
export const INSTALL_DISMISSED_KEY = "toolkart:install-dismissed-at";
export const INSTALL_INSTALLED_KEY = "toolkart:install-installed";
export const ENGAGED_KEY = "toolkart:engaged";
export const VISITS_KEY = "toolkart:visit-count";
export const SESSION_VISIT_KEY = "toolkart:visit-counted";

/** Custom event fired after any retention write so mounted UI re-reads. */
export const RETENTION_EVENT = "toolkart:retention-changed";
/** Fired by trackToolComplete (analytics.ts) when a tool is completed. */
export const ENGAGED_EVENT = "toolkart:engaged";

export const RECENT_CAP = 8;
/** Cap above tool count (38) with growth room; slug list stays tiny. */
export const FAVOURITES_CAP = 100;
/** After "Not now", the install prompt stays away for 90 days. */
export const INSTALL_COOLDOWN_MS = 90 * 24 * 60 * 60 * 1000;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // storage blocked (private mode / settings) — feature off
  }
}

function notify(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(RETENTION_EVENT));
  }
}

/** Parse a stored slug list; anything unexpected becomes []. */
export function parseSlugList(raw: string | null, cap: number): string[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of parsed) {
    if (typeof item !== "string" || !SLUG_PATTERN.test(item) || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
    if (out.length >= cap) break;
  }
  return out;
}

function readList(key: string, cap: number, storage: StorageLike | null): string[] {
  if (!storage) return [];
  try {
    return parseSlugList(storage.getItem(key), cap);
  } catch {
    return [];
  }
}

function writeList(key: string, list: string[], storage: StorageLike | null): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(list));
  } catch {
    /* quota/blocked — retention is best-effort */
  }
}

/** Most-recent-first, deduped, capped. Pure — unit-tested directly. */
export function addRecent(list: string[], slug: string, cap = RECENT_CAP): string[] {
  if (!SLUG_PATTERN.test(slug)) return list;
  return [slug, ...list.filter((s) => s !== slug)].slice(0, cap);
}

/** Toggle membership; newest favourite first. Pure. */
export function toggleInList(list: string[], slug: string, cap = FAVOURITES_CAP): string[] {
  if (!SLUG_PATTERN.test(slug)) return list;
  return list.includes(slug)
    ? list.filter((s) => s !== slug)
    : [slug, ...list].slice(0, cap);
}

export function getRecents(storage: StorageLike | null = defaultStorage()): string[] {
  return readList(RECENT_KEY, RECENT_CAP, storage);
}

export function recordRecent(slug: string, storage: StorageLike | null = defaultStorage()): string[] {
  const next = addRecent(getRecents(storage), slug);
  writeList(RECENT_KEY, next, storage);
  notify();
  return next;
}

export function clearRecents(storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.removeItem(RECENT_KEY);
  } catch {
    /* ignore */
  }
  notify();
}

export function getFavourites(storage: StorageLike | null = defaultStorage()): string[] {
  return readList(FAVOURITES_KEY, FAVOURITES_CAP, storage);
}

export function isFavourite(slug: string, storage: StorageLike | null = defaultStorage()): boolean {
  return getFavourites(storage).includes(slug);
}

/** Returns the new state: true if the tool is now a favourite. */
export function toggleFavourite(
  slug: string,
  storage: StorageLike | null = defaultStorage(),
): boolean {
  const next = toggleInList(getFavourites(storage), slug);
  writeList(FAVOURITES_KEY, next, storage);
  notify();
  return next.includes(slug);
}

/* ---------------- Install prompt bookkeeping ---------------- */

export function getInstallDismissedAt(
  storage: StorageLike | null = defaultStorage(),
): number | null {
  try {
    const raw = storage?.getItem(INSTALL_DISMISSED_KEY);
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export function markInstallDismissed(
  now: number,
  storage: StorageLike | null = defaultStorage(),
): void {
  try {
    storage?.setItem(INSTALL_DISMISSED_KEY, String(now));
  } catch {
    /* ignore */
  }
}

export function markInstalled(storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(INSTALL_INSTALLED_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function wasInstalled(storage: StorageLike | null = defaultStorage()): boolean {
  try {
    return storage?.getItem(INSTALL_INSTALLED_KEY) === "1";
  } catch {
    return false;
  }
}

export function markEngaged(storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(ENGAGED_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function hasEngaged(storage: StorageLike | null = defaultStorage()): boolean {
  try {
    return storage?.getItem(ENGAGED_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Count one visit per browser session (sessionStorage guard), so a repeat
 * visit means "came back another time", not "clicked around". Returns the
 * total visit count.
 */
export function recordVisit(
  storage: StorageLike | null = defaultStorage(),
  session: StorageLike | null = (() => {
    try {
      return typeof window === "undefined" ? null : window.sessionStorage;
    } catch {
      return null;
    }
  })(),
): number {
  let count = 0;
  try {
    count = Number(storage?.getItem(VISITS_KEY)) || 0;
    if (session && !session.getItem(SESSION_VISIT_KEY)) {
      count += 1;
      storage?.setItem(VISITS_KEY, String(count));
      session.setItem(SESSION_VISIT_KEY, "1");
    }
  } catch {
    /* ignore */
  }
  return count;
}

export interface InstallEligibility {
  now: number;
  dismissedAt: number | null;
  installed: boolean;
  /** Already running as an installed app (display-mode: standalone). */
  standalone: boolean;
  /** Completed a tool at some point (download/copy/print). */
  engaged: boolean;
  /** Distinct sessions so far, including this one. */
  visits: number;
  /** Browser can actually install: beforeinstallprompt captured, or iOS Safari. */
  canInstall: boolean;
}

/**
 * Never on first paint/first visit: only after an engagement signal (tool
 * completed) or a repeat visit, never after install, and a dismissal buys
 * 90 quiet days. Pure — unit-tested.
 */
export function isInstallEligible(s: InstallEligibility): boolean {
  if (!s.canInstall || s.installed || s.standalone) return false;
  if (!s.engaged && s.visits < 2) return false;
  if (s.dismissedAt !== null && s.now - s.dismissedAt < INSTALL_COOLDOWN_MS) return false;
  return true;
}

/** iOS Safari has no beforeinstallprompt; it needs Share → Add to Home Screen. */
export function isIosSafari(userAgent: string): boolean {
  const ios = /iPhone|iPad|iPod/.test(userAgent);
  const safari = /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent);
  return ios && safari;
}
