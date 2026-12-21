/**
 * Developer tools logic (21 Dec 2026): JSON formatter/validator, Base64
 * encode/decode, URL encode/decode. Pure functions, unit-tested; the React
 * components are thin shells. Everything runs in the browser — pasted JSON,
 * tokens and files are never uploaded, which is the point of these tools
 * versus server-side formatters that have leaked pasted secrets.
 */

/** Honest input caps so a huge paste cannot freeze a low-end phone. */
export const JSON_MAX_CHARS = 2_000_000; // ~2 MB of text
export const BASE64_MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB file → ~13.3 MB text
export const BASE64_MAX_TEXT_CHARS = 14_000_000;

export interface JsonError {
  message: string;
  /** 0-based character offset into the input, when known. */
  position: number | null;
  /** 1-based line/column derived from position. */
  line: number | null;
  column: number | null;
}

export type JsonParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: JsonError };

/** Line/column (1-based) for a 0-based offset. */
export function lineColumn(text: string, position: number): { line: number; column: number } {
  const upto = text.slice(0, Math.max(0, position));
  const lines = upto.split("\n");
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

/**
 * Parse JSON with a precise error position. Native JSON.parse messages carry
 * "at position N" in modern engines; when absent we fall back to a small
 * scanner that finds the first structural problem (unbalanced brackets,
 * trailing comma, single quotes, unquoted keys) so the user still gets a
 * line/column instead of a bare "invalid".
 */
export function parseJson(text: string): JsonParseResult {
  if (text.length > JSON_MAX_CHARS) {
    return {
      ok: false,
      error: {
        message: `Input is ${(text.length / 1_000_000).toFixed(1)} MB — the limit here is 2 MB so the page stays responsive on phones. Split the file or use a desktop editor for larger JSON.`,
        position: null,
        line: null,
        column: null,
      },
    };
  }
  if (text.trim() === "") {
    return { ok: false, error: { message: "Nothing to parse — paste some JSON first.", position: 0, line: 1, column: 1 } };
  }
  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch (e) {
    const raw = e instanceof Error ? e.message : "Invalid JSON";
    const m = raw.match(/position (\d+)/i);
    let position = m ? Number(m[1]) : null;
    if (position === null || position > text.length) position = scanJsonProblem(text);
    const lc = position !== null ? lineColumn(text, position) : null;
    return {
      ok: false,
      error: {
        message: friendlyJsonMessage(raw, text, position),
        position,
        line: lc?.line ?? null,
        column: lc?.column ?? null,
      },
    };
  }
}

function friendlyJsonMessage(raw: string, text: string, position: number | null): string {
  const near = position !== null ? text.slice(Math.max(0, position - 1), position + 12).replace(/\n/g, " ") : "";
  if (/unexpected end/i.test(raw)) return "Unexpected end of input — a bracket or quote is probably unclosed.";
  if (/unexpected token/i.test(raw) && near) return `Unexpected token near “${near.trim()}”. Check for trailing commas, single quotes, or unquoted keys — JSON needs double quotes.`;
  return raw.replace(/\s+in JSON at position \d+.*$/i, "").replace(/\s+at position \d+.*$/i, "");
}

/** Fallback scanner: first index that breaks basic JSON structure, or null. */
export function scanJsonProblem(text: string): number | null {
  const stack: string[] = [];
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      else if (ch === "\n") return i; // raw newline inside a string
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "'" ) return i; // single-quoted string/key
    else if (ch === "{" || ch === "[") stack.push(ch);
    else if (ch === "}" || ch === "]") {
      const open = stack.pop();
      if ((ch === "}" && open !== "{") || (ch === "]" && open !== "[")) return i;
      // trailing comma before this closer?
      let j = i - 1;
      while (j >= 0 && /\s/.test(text[j])) j--;
      if (text[j] === ",") return j;
    }
  }
  if (inString) return text.length;
  if (stack.length > 0) return text.length;
  return null;
}

export type JsonIndent = 2 | 4 | "tab";

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      out[key] = sortKeysDeep((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

export function formatJson(value: unknown, indent: JsonIndent, sortKeys: boolean): string {
  const v = sortKeys ? sortKeysDeep(value) : value;
  return JSON.stringify(v, null, indent === "tab" ? "\t" : indent);
}

export function minifyJson(value: unknown, sortKeys: boolean): string {
  return JSON.stringify(sortKeys ? sortKeysDeep(value) : value);
}

export interface JsonStats {
  chars: number;
  bytes: number;
  keys: number;
  maxDepth: number;
  arrays: number;
  objects: number;
}

export function jsonStats(value: unknown, text: string): JsonStats {
  let keys = 0;
  let arrays = 0;
  let objects = 0;
  let maxDepth = 0;
  const walk = (v: unknown, depth: number) => {
    maxDepth = Math.max(maxDepth, depth);
    if (Array.isArray(v)) {
      arrays++;
      v.forEach((item) => walk(item, depth + 1));
    } else if (v && typeof v === "object") {
      objects++;
      const entries = Object.entries(v as Record<string, unknown>);
      keys += entries.length;
      entries.forEach(([, item]) => walk(item, depth + 1));
    }
  };
  walk(value, 1);
  return { chars: text.length, bytes: new TextEncoder().encode(text).length, keys, maxDepth, arrays, objects };
}

/**
 * Tiny JSONPath-ish lookup: $.a.b[0].c, a.b, [0].name. Returns undefined when
 * the path does not exist; throws only on a malformed path string.
 */
export function jsonPathLookup(value: unknown, path: string): unknown {
  const trimmed = path.trim().replace(/^\$/, "").replace(/^\./, "");
  if (trimmed === "") return value;
  const parts: (string | number)[] = [];
  const re = /([^.[\]]+)|\[(\d+)\]|\["([^"]*)"\]|\['([^']*)'\]/g;
  let consumed = "";
  let m: RegExpExecArray | null;
  while ((m = re.exec(trimmed)) !== null) {
    consumed += (consumed && !m[0].startsWith("[") ? "." : "") + m[0];
    if (m[2] !== undefined) parts.push(Number(m[2]));
    else parts.push(m[1] ?? m[3] ?? m[4]);
  }
  if (parts.length === 0 || consumed.replace(/\.\[/g, "[") !== trimmed.replace(/\.\[/g, "[")) {
    throw new Error("Path looks malformed — try $.user.name or items[0].id");
  }
  let cur: unknown = value;
  for (const part of parts) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string | number, unknown>)[part];
    if (cur === undefined) return undefined;
  }
  return cur;
}

/* ---------------- Base64 ---------------- */

const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** UTF-8 safe text → Base64 (btoa alone breaks on Hindi/emoji). */
export function textToBase64(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  return bytesToBase64(bytes, urlSafe);
}

export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_CHARS[a >> 2];
    out += B64_CHARS[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64_CHARS[((b & 15) << 2) | (c >> 6)] : "=";
    out += i + 2 < bytes.length ? B64_CHARS[c & 63] : "=";
  }
  return urlSafe ? out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : out;
}

export type Base64DecodeResult =
  | { ok: true; bytes: Uint8Array }
  | { ok: false; message: string };

/** Strict-ish Base64 → bytes. Accepts standard and URL-safe alphabets, missing padding, whitespace and a data: URI prefix. */
export function base64ToBytes(input: string): Base64DecodeResult {
  let s = input.trim();
  const dataUri = s.match(/^data:[^;,]*(;base64)?,/i);
  if (dataUri) s = s.slice(dataUri[0].length);
  s = s.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (s === "") return { ok: false, message: "Nothing to decode — paste Base64 text first." };
  if (s.length > BASE64_MAX_TEXT_CHARS) {
    return { ok: false, message: "That Base64 text is over the 14 MB limit here (≈10 MB decoded). Use a desktop tool for larger payloads." };
  }
  const bad = s.search(/[^A-Za-z0-9+/=]/);
  if (bad !== -1) {
    return { ok: false, message: `Invalid Base64 character “${s[bad]}” at position ${bad + 1}. Base64 uses A–Z, a–z, 0–9, + / (or - _ URL-safe) and = padding.` };
  }
  const padAt = s.indexOf("=");
  if (padAt !== -1 && !/^={1,2}$/.test(s.slice(padAt))) {
    return { ok: false, message: "Padding (=) is only allowed at the very end, one or two characters." };
  }
  const core = s.replace(/=+$/, "");
  if (core.length % 4 === 1) {
    return { ok: false, message: "Invalid Base64 length — a character is probably missing or extra." };
  }
  const lookup = new Map([...B64_CHARS].map((ch, i) => [ch, i]));
  const bytes: number[] = [];
  for (let i = 0; i < core.length; i += 4) {
    const chunk = core.slice(i, i + 4);
    const vals = [...chunk].map((ch) => lookup.get(ch)!);
    bytes.push((vals[0] << 2) | (vals[1] >> 4));
    if (chunk.length > 2) bytes.push(((vals[1] & 15) << 4) | (vals[2] >> 2));
    if (chunk.length > 3) bytes.push(((vals[2] & 3) << 6) | vals[3]);
  }
  return { ok: true, bytes: new Uint8Array(bytes) };
}

export function base64ToText(input: string): { ok: true; text: string } | { ok: false; message: string } {
  const decoded = base64ToBytes(input);
  if (!decoded.ok) return decoded;
  try {
    return { ok: true, text: new TextDecoder("utf-8", { fatal: true }).decode(decoded.bytes) };
  } catch {
    return {
      ok: false,
      message: "Decoded bytes are not valid UTF-8 text — this Base64 is probably a file (image/PDF). Use “Decode to file” below instead.",
    };
  }
}

/** Wrap Base64 at 76 chars (MIME style) when requested. */
export function wrapBase64(s: string, wrap: boolean): string {
  return wrap ? s.replace(/(.{76})/g, "$1\n").replace(/\n$/, "") : s;
}

/** Best-effort file type from magic bytes — honest guess, never a guarantee. */
export function sniffFileType(bytes: Uint8Array): { mime: string; ext: string; label: string } {
  const head = [...bytes.slice(0, 12)];
  const starts = (...sig: number[]) => sig.every((b, i) => head[i] === b);
  if (starts(0x89, 0x50, 0x4e, 0x47)) return { mime: "image/png", ext: "png", label: "PNG image" };
  if (starts(0xff, 0xd8, 0xff)) return { mime: "image/jpeg", ext: "jpg", label: "JPEG image" };
  if (starts(0x47, 0x49, 0x46, 0x38)) return { mime: "image/gif", ext: "gif", label: "GIF image" };
  if (starts(0x25, 0x50, 0x44, 0x46)) return { mime: "application/pdf", ext: "pdf", label: "PDF document" };
  if (starts(0x50, 0x4b, 0x03, 0x04)) return { mime: "application/zip", ext: "zip", label: "ZIP archive" };
  if (starts(0x52, 0x49, 0x46, 0x46) && head[8] === 0x57 && head[9] === 0x45) return { mime: "image/webp", ext: "webp", label: "WebP image" };
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(bytes.slice(0, 4096));
    return { mime: "text/plain", ext: "txt", label: "Plain text" };
  } catch {
    return { mime: "application/octet-stream", ext: "bin", label: "Unknown binary" };
  }
}

/* ---------------- URL encode/decode ---------------- */

export type UrlMode = "component" | "full";

export function urlEncode(text: string, mode: UrlMode): string {
  return mode === "component" ? encodeURIComponent(text) : encodeURI(text);
}

export type UrlDecodeResult = { ok: true; text: string } | { ok: false; message: string };

export function urlDecode(text: string, mode: UrlMode, plusAsSpace = false): UrlDecodeResult {
  const prepared = plusAsSpace ? text.replace(/\+/g, " ") : text;
  const bad = prepared.match(/%(?![0-9A-Fa-f]{2})/);
  if (bad && bad.index !== undefined) {
    return {
      ok: false,
      message: `Malformed percent-encoding at position ${bad.index + 1}: “%” must be followed by two hex digits (like %20 for space).`,
    };
  }
  try {
    return { ok: true, text: mode === "component" ? decodeURIComponent(prepared) : decodeURI(prepared) };
  } catch {
    return {
      ok: false,
      message: "Those percent-encoded bytes are not valid UTF-8 — the link may have been encoded with a different charset (old sites used Latin-1).",
    };
  }
}

export interface QueryParam {
  key: string;
  value: string;
}

/** Parse a full URL or a bare query string into decoded params. */
export function parseQuery(input: string): { base: string; params: QueryParam[]; fragment: string } {
  let rest = input.trim();
  let fragment = "";
  const hashAt = rest.indexOf("#");
  if (hashAt !== -1) {
    fragment = rest.slice(hashAt + 1);
    rest = rest.slice(0, hashAt);
  }
  const qAt = rest.indexOf("?");
  const base = qAt === -1 ? rest : rest.slice(0, qAt);
  const query = qAt === -1 ? (rest.includes("=") ? rest : "") : rest.slice(qAt + 1);
  const params: QueryParam[] = [];
  if (query) {
    for (const pair of query.split("&")) {
      if (pair === "") continue;
      const eq = pair.indexOf("=");
      const rawKey = eq === -1 ? pair : pair.slice(0, eq);
      const rawValue = eq === -1 ? "" : pair.slice(eq + 1);
      const dec = (s: string) => {
        const r = urlDecode(s, "component", true);
        return r.ok ? r.text : s;
      };
      params.push({ key: dec(rawKey), value: dec(rawValue) });
    }
  }
  return { base: qAt === -1 && query ? "" : base, params, fragment };
}

export function buildQuery(base: string, params: QueryParam[], fragment: string): string {
  const query = params
    .filter((p) => p.key !== "")
    .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
    .join("&");
  return `${base}${query ? `?${query}` : ""}${fragment ? `#${fragment}` : ""}`;
}

/** Characters encodeURIComponent leaves alone vs encodeURI — for the reference table. */
export const URL_REFERENCE: { char: string; encoded: string; note: string }[] = [
  { char: "space", encoded: "%20", note: "+ in form query strings" },
  { char: "!", encoded: "%21", note: "Left as-is by encodeURIComponent" },
  { char: "#", encoded: "%23", note: "Starts the fragment in a full URL" },
  { char: "$", encoded: "%24", note: "" },
  { char: "&", encoded: "%26", note: "Separates query parameters" },
  { char: "'", encoded: "%27", note: "Left as-is by encodeURIComponent" },
  { char: "(", encoded: "%28", note: "Left as-is by encodeURIComponent" },
  { char: ")", encoded: "%29", note: "Left as-is by encodeURIComponent" },
  { char: "*", encoded: "%2A", note: "Left as-is by encodeURIComponent" },
  { char: "+", encoded: "%2B", note: "Means space in form query strings" },
  { char: ",", encoded: "%2C", note: "" },
  { char: "/", encoded: "%2F", note: "Path separator — encodeURI keeps it" },
  { char: ":", encoded: "%3A", note: "Scheme separator — encodeURI keeps it" },
  { char: ";", encoded: "%3B", note: "" },
  { char: "=", encoded: "%3D", note: "Key=value separator" },
  { char: "?", encoded: "%3F", note: "Starts the query string" },
  { char: "@", encoded: "%40", note: "" },
  { char: "₹", encoded: "%E2%82%B9", note: "UTF-8 bytes, one %XX per byte" },
  { char: "हिंदी", encoded: "%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80", note: "Devanagari is UTF-8 percent-encoded" },
];
