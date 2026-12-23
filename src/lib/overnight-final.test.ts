import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Overnight final batch (23 Dec 2026): performance/a11y/mobile sweep pins.
 * Scrollable table regions must be keyboard-focusable (WCAG 2.1.1) and
 * colour inputs must meet the 44px tap-target floor used sitewide.
 */
function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return tsxFiles(path);
    return name.endsWith(".tsx") && !name.includes(".test.") ? [path] : [];
  });
}

const files = tsxFiles(join(process.cwd(), "src")).map((path) => ({
  path,
  text: readFileSync(path, "utf8"),
}));

describe("overnight final a11y sweep", () => {
  it("every overflow-x-auto div is keyboard-focusable with a visible ring", () => {
    const offenders: string[] = [];
    for (const { path, text } of files) {
      for (const match of text.matchAll(/<div[^>]*overflow-x-auto[^>]*>/g)) {
        if (!match[0].includes("tabIndex") || !match[0].includes("focus-visible:ring")) {
          offenders.push(`${path}: ${match[0]}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("colour inputs are at least 44px tall (h-11)", () => {
    for (const { text } of files) {
      expect(text).not.toMatch(/type="color"[^>]*className="h-10/);
      expect(text).not.toMatch(/className="h-10[^"]*"[^>]*type="color"/);
    }
    const pdf = files.find((f) => f.path.endsWith("PdfEditTools.tsx"))!.text;
    const qr = files.find((f) => f.path.endsWith("QrCodeGenerator.tsx"))!.text;
    expect(pdf.match(/type="color"/g)).toHaveLength(2);
    expect(qr.match(/h-11 p-1/g)).toHaveLength(2);
  });
});
