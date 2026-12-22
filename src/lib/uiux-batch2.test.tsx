import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { formatDisplayDate } from "./display-date";
import { Button } from "@/components/ui/Button";
import { PrivacyBadge } from "@/components/PrivacyBadge";

/**
 * UI/UX Fix Batch 2 pins (22 Dec 2026): Hindi typography (Devanagari
 * font, Hindi dates, Hindi header labels, Hindi privacy badge),
 * 44px tap targets, contrast sweep. Hindi strings drafted.
 */

describe("formatDisplayDate", () => {
  it("formats English and Hindi display dates", () => {
    expect(formatDisplayDate("2026-12-22")).toBe("22 December 2026");
    expect(formatDisplayDate("2026-12-22", "hi")).toBe("22 दिसंबर 2026");
    expect(formatDisplayDate("2027-01-03", "hi")).toBe("3 जनवरी 2027");
    expect(formatDisplayDate("2026-02-28", "hi")).toBe("28 फ़रवरी 2026");
  });
  it("passes bad input through unchanged", () => {
    expect(formatDisplayDate("not-a-date", "hi")).toBe("not-a-date");
    expect(formatDisplayDate("2026-13-01")).toBe("2026-13-01");
  });
});

describe("tap targets", () => {
  it("Button sm/md are at least 44px tall", () => {
    render(
      <>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Small" }).className).toContain("min-h-11");
    expect(screen.getByRole("button", { name: "Medium" }).className).toContain("min-h-11");
  });
});

describe("PrivacyBadge Hindi", () => {
  it("renders Hindi copy and links the Hindi privacy page", () => {
    render(<PrivacyBadge lang="hi" />);
    expect(screen.getByText(/पूरी तरह निजी/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "गोपनीयता नीति" })).toHaveAttribute(
      "href",
      "/hi/privacy",
    );
  });
  it("English badge is unchanged by default", () => {
    render(<PrivacyBadge />);
    expect(screen.getByText(/Private by design/)).toBeInTheDocument();
  });
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return entry.name.endsWith(".tsx") && !entry.name.includes(".test.")
      ? [path]
      : [];
  });
}

describe("contrast + chip sweep (source pins)", () => {
  const files = sourceFiles(join(process.cwd(), "src"));
  const all = files.map((f) => readFileSync(f, "utf8")).join("\n");

  it("no light-mode slate-400 text remains (dark: variants are fine)", () => {
    // Bare text-slate-400 not preceded by dark: — 2.56:1 on white.
    expect(all).not.toMatch(/(?<!dark:)(?<!placeholder:)text-slate-400/);
    expect(all).not.toMatch(/(?<!dark:)placeholder:text-slate-400/);
  });

  it("no green-600/amber-500/red-500 small text in light mode", () => {
    expect(all).not.toMatch(/(?<!dark:)text-green-600/);
    expect(all).not.toMatch(/(?<!dark:)text-amber-500/);
    expect(all).not.toMatch(/(?<!dark:)text-red-500/);
  });

  it("chip buttons carry min-h-11", () => {
    // Rounded chip/example class strings with px-3 py-1(.5) must include
    // the 44px touch height (table cells excluded: they have no rounded).
    const chipStrings = (all.match(/"[^"\n]*rounded-(?:full|lg)[^"\n]*px-3 py-1(?:\.5)?[^"\n]*font-medium[^"\n]*"/g) ?? [])
      // The homepage trust pill is a non-interactive span, not a chip button.
      .filter((cls) => !cls.includes("bg-green-50"));
    expect(chipStrings.length).toBeGreaterThan(20);
    for (const cls of chipStrings) {
      expect(cls).toContain("min-h-11");
    }
  });

  it("Devanagari font is wired in layout + globals", () => {
    const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");
    expect(layout).toContain("Noto_Sans_Devanagari");
    expect(layout).toContain('subsets: ["devanagari"]');
    expect(layout).toContain("preload: false");
    const globals = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(globals).toContain("var(--font-devanagari)");
    expect(globals).toContain("--radius-control");
  });
});
