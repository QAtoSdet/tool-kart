import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getAvailableTools } from "@/lib/tools";
import { BRAND, CATEGORY_ICONS, TOOL_ICONS } from "@/lib/tool-icons";
import { Logo } from "@/components/ui/Logo";
import { ToolIcon } from "@/components/ui/ToolIcon";
import manifest from "@/app/manifest";

/**
 * Identity batch (UI/UX audit items 9–10): SVG icon system + brand teal.
 * Pins: every tool has a unique glyph, no emoji icons remain in the
 * registry or card components, logo/favicon/manifest agree, and the
 * brand colours keep WCAG contrast in light and dark.
 */

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = c.map((x) =>
    x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
function contrast(a: string, b: string): number {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe("tool icon system", () => {
  it("every available tool has its own glyph, all unique", () => {
    const tools = getAvailableTools();
    expect(tools.length).toBe(45);
    for (const tool of tools) {
      expect(TOOL_ICONS[tool.slug], tool.slug).toBeDefined();
    }
    const defs = tools.map((t) => JSON.stringify(TOOL_ICONS[t.slug]));
    expect(new Set(defs).size).toBe(tools.length);
    expect(Object.keys(TOOL_ICONS).length).toBe(tools.length);
  });

  it("every category has a glyph", () => {
    for (const tool of getAvailableTools()) {
      expect(CATEGORY_ICONS[tool.category], tool.category).toBeDefined();
    }
  });

  it("renders a decorative fixed-size tile (no layout shift)", () => {
    const { container } = render(<ToolIcon slug="emi-calculator" />);
    const tile = container.querySelector("[data-tool-icon='emi-calculator']");
    expect(tile).not.toBeNull();
    expect(tile?.getAttribute("aria-hidden")).toBe("true");
    expect(tile?.className).toContain("h-10");
    const svg = tile?.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.getAttribute("stroke")).toBe("currentColor");
  });

  it("no emoji icons remain in registry or card/nav components", () => {
    const root = join(process.cwd(), "src");
    const files = [
      "lib/tools.ts",
      "lib/related-tools.ts",
      "app/page.tsx",
      "app/not-found.tsx",
      "components/hub/CategoryHubView.tsx",
      "components/tools/MoreTools.tsx",
      "components/tools/ToolPage.tsx",
      "components/hi/HindiToolPage.tsx",
      "components/layout/Header.tsx",
      "components/layout/Footer.tsx",
      "components/layout/ToolsMenu.tsx",
      "components/layout/MobileNav.tsx",
      "components/layout/SiteSearch.tsx",
      "components/guides/ContentPage.tsx",
      "components/retention/RetentionSection.tsx",
      "components/seo/og.tsx",
      "app/opengraph-image.tsx",
      "app/icons/[size]/route.tsx",
    ];
    // Emoji pictographs (toolbox, page, picture, bank, receipt, house…)
    const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{2712}\u{2714}-\u{27BF}]/u; // ✓ (U+2713) is typographic, allowed
    for (const f of files) {
      const src = readFileSync(join(root, f), "utf8");
      expect(emoji.test(src), f).toBe(false);
      expect(src.includes("tool.icon"), f).toBe(false);
    }
    // OG callers pass slugs, not emoji
    const ogDir = join(root, "app/tools");
    for (const dir of readdirSync(ogDir)) {
      const p = join(ogDir, dir, "opengraph-image.tsx");
      try {
        const src = readFileSync(p, "utf8");
        expect(emoji.test(src), dir).toBe(false);
        expect(src).toContain(`"${dir}"`);
      } catch {
        /* tool without OG image */
      }
    }
  });
});

describe("logo + favicon + manifest", () => {
  it("logo mark renders brand teal with amber latch", () => {
    const { container } = render(<Logo />);
    const svg = container.querySelector("[data-logo-mark]");
    expect(svg).not.toBeNull();
    expect(svg?.innerHTML).toContain(BRAND.primary);
    expect(svg?.innerHTML).toContain(BRAND.accent);
  });

  it("public/icon.svg matches the logo and names Tool Kart", () => {
    const svg = readFileSync(join(process.cwd(), "public/icon.svg"), "utf8");
    expect(svg).toContain('aria-label="Tool Kart"');
    expect(svg).toContain(BRAND.primary);
    expect(svg).toContain(BRAND.accent);
    expect(svg).not.toContain("#2563eb");
    expect(svg).not.toContain("ToolNest");
  });

  it("manifest theme colour is the brand primary", () => {
    expect(manifest().theme_color).toBe(BRAND.primary);
  });
});

describe("brand colour contrast (WCAG)", () => {
  it("primary passes AA for text on white and white text on it", () => {
    expect(contrast(BRAND.primary, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", BRAND.primary)).toBeGreaterThanOrEqual(4.5);
  });
  it("strong (hover) passes AA on white", () => {
    expect(contrast(BRAND.strong, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });
  it("bright passes AA on slate-900 (dark mode)", () => {
    expect(contrast(BRAND.bright, "#0f172a")).toBeGreaterThanOrEqual(4.5);
  });
  it("globals.css remaps the blue scale to the brand teal", () => {
    const css = readFileSync(
      join(process.cwd(), "src/app/globals.css"),
      "utf8",
    );
    expect(css).toContain(`--color-blue-600: ${BRAND.primary}`);
    expect(css).toContain(`--color-blue-700: ${BRAND.strong}`);
    expect(css).toContain(`--color-blue-400: ${BRAND.bright}`);
    expect(css).toContain("--color-brand-600:");
  });
});
