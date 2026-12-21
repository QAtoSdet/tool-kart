import { describe, expect, it } from "vitest";
import {
  base64ToBytes,
  base64ToText,
  buildQuery,
  bytesToBase64,
  formatJson,
  jsonPathLookup,
  jsonStats,
  minifyJson,
  parseJson,
  parseQuery,
  sniffFileType,
  textToBase64,
  urlDecode,
  urlEncode,
  wrapBase64,
} from "./dev-tools";

describe("JSON parse/format", () => {
  it("formats with 2/4/tab indent and minifies", () => {
    const r = parseJson('{"b":1,"a":[1,2]}');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(formatJson(r.value, 2, false)).toContain('\n  "b": 1');
    expect(formatJson(r.value, 4, false)).toContain('\n    "b": 1');
    expect(formatJson(r.value, "tab", false)).toContain('\n\t"b": 1');
    expect(minifyJson(r.value, false)).toBe('{"b":1,"a":[1,2]}');
  });

  it("sorts keys deeply", () => {
    const r = parseJson('{"b":{"d":1,"c":2},"a":1}');
    if (!r.ok) throw new Error("parse failed");
    expect(minifyJson(r.value, true)).toBe('{"a":1,"b":{"c":2,"d":1}}');
  });

  it("reports precise line/column for a trailing comma", () => {
    const r = parseJson('{\n  "a": 1,\n}');
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error.line).toBe(3);
    expect(r.error.column).toBeGreaterThanOrEqual(1);
    expect(r.error.position).not.toBeNull();
  });

  it("reports single-quote and unclosed errors with positions", () => {
    const single = parseJson("{'a':1}");
    expect(single.ok).toBe(false);
    if (!single.ok) expect(single.error.line).toBe(1);
    const unclosed = parseJson('{"a": [1, 2');
    expect(unclosed.ok).toBe(false);
  });

  it("rejects empty and oversized input honestly", () => {
    expect(parseJson("  ").ok).toBe(false);
    const big = parseJson("[" + "1,".repeat(1_100_000) + "1]");
    expect(big.ok).toBe(false);
    if (!big.ok) expect(big.error.message).toContain("2 MB");
  });

  it("stats and JSONPath lookup", () => {
    const r = parseJson('{"user":{"name":"Asha"},"items":[{"id":7}]}');
    if (!r.ok) throw new Error("parse failed");
    const stats = jsonStats(r.value, "{}");
    expect(stats.keys).toBe(4);
    expect(stats.objects).toBe(3);
    expect(stats.arrays).toBe(1);
    expect(jsonPathLookup(r.value, "$.user.name")).toBe("Asha");
    expect(jsonPathLookup(r.value, "items[0].id")).toBe(7);
    expect(jsonPathLookup(r.value, "$.missing.deep")).toBeUndefined();
    expect(() => jsonPathLookup(r.value, "a..b")).toThrow();
  });
});

describe("Base64", () => {
  it("round-trips Hindi and emoji via UTF-8", () => {
    const text = "नमस्ते 🙏 ₹500";
    const encoded = textToBase64(text);
    expect(encoded).toMatch(/^[A-Za-z0-9+/=]+$/);
    const back = base64ToText(encoded);
    expect(back).toEqual({ ok: true, text });
  });

  it("URL-safe variant has no + / or padding, decodes anyway", () => {
    const encoded = textToBase64("subjects?>>", true);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(base64ToText(encoded)).toEqual({ ok: true, text: "subjects?>>" });
  });

  it("accepts data URI prefix, whitespace and missing padding", () => {
    const encoded = textToBase64("hello world");
    expect(base64ToText(`data:text/plain;base64,${encoded}`)).toEqual({ ok: true, text: "hello world" });
    expect(base64ToText(encoded.replace(/=+$/, ""))).toEqual({ ok: true, text: "hello world" });
    expect(base64ToText(encoded.slice(0, 4) + "\n " + encoded.slice(4))).toEqual({ ok: true, text: "hello world" });
  });

  it("rejects invalid characters, bad padding and bad length", () => {
    expect(base64ToBytes("aGVs*bG8=").ok).toBe(false);
    expect(base64ToBytes("aGV=sbG8=").ok).toBe(false);
    expect(base64ToBytes("a").ok).toBe(false);
    expect(base64ToBytes("").ok).toBe(false);
  });

  it("binary bytes round-trip and type sniffing is honest", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
    const decoded = base64ToBytes(bytesToBase64(png));
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect([...decoded.bytes]).toEqual([...png]);
      expect(sniffFileType(decoded.bytes).ext).toBe("png");
    }
    expect(sniffFileType(new Uint8Array([0x25, 0x50, 0x44, 0x46])).label).toContain("PDF");
    expect(sniffFileType(new Uint8Array([0, 159, 146, 150])).ext).toBe("bin");
    // Non-UTF8 payload is not presented as text.
    expect(base64ToText(bytesToBase64(new Uint8Array([0xff, 0xfe, 0x00]))).ok).toBe(false);
  });

  it("wraps at 76 chars when asked", () => {
    const wrapped = wrapBase64("A".repeat(200), true);
    expect(wrapped.split("\n")[0]).toHaveLength(76);
    expect(wrapBase64("abc", false)).toBe("abc");
  });
});

describe("URL encode/decode", () => {
  it("component mode escapes structure, full mode keeps it", () => {
    expect(urlEncode("fish & chips?", "component")).toBe("fish%20%26%20chips%3F");
    expect(urlEncode("https://example.com/a b?q=हिंदी", "full")).toBe(
      "https://example.com/a%20b?q=%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80",
    );
  });

  it("decodes with + as space only when asked", () => {
    expect(urlDecode("a+b%20c", "component", true)).toEqual({ ok: true, text: "a b c" });
    expect(urlDecode("a+b", "component", false)).toEqual({ ok: true, text: "a+b" });
  });

  it("malformed percent-encoding reports position", () => {
    const r = urlDecode("100% sure", "component");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("position 4");
    expect(urlDecode("%E0%A4", "component").ok).toBe(false); // truncated UTF-8
  });

  it("query parse/edit/rebuild round-trips Hindi and &", () => {
    const parsed = parseQuery("https://example.com/search?q=%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80+%E0%A4%97%E0%A4%BE%E0%A4%A8%E0%A5%87&lang=hi#top");
    expect(parsed.base).toBe("https://example.com/search");
    expect(parsed.params).toEqual([
      { key: "q", value: "हिंदी गाने" },
      { key: "lang", value: "hi" },
    ]);
    expect(parsed.fragment).toBe("top");
    const rebuilt = buildQuery(parsed.base, [...parsed.params, { key: "note", value: "a & b" }], parsed.fragment);
    expect(rebuilt).toContain("note=a%20%26%20b");
    expect(parseQuery(rebuilt).params).toHaveLength(3);
    expect(parseQuery("a=1&b=2").params).toEqual([
      { key: "a", value: "1" },
      { key: "b", value: "2" },
    ]);
  });
});
