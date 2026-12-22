import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";
import { TOOL_ICONS } from "@/lib/tool-icons";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/** Toolbox logo mark as inline SVG (Satori-safe), brand teal + amber latch. */
export function OgLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <rect width="64" height="64" rx="14" fill="#0f766e" />
      <path d="M26 26v-3a6 6 0 0 1 12 0v3" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M20 26h24a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3V29a3 3 0 0 1 3-3Z" fill="#ffffff" />
      <rect x="28" y="33" width="8" height="6" rx="1.5" fill="#f59e0b" />
    </svg>
  );
}

/**
 * Shared Open Graph image renderer used by per-tool opengraph-image routes.
 * Identity batch: the tool's own SVG glyph (src/lib/tool-icons.ts) in a
 * brand tile replaces the emoji, so share images match the site icons.
 * Second argument is the tool slug.
 */
export function renderOgImage(title: string, slug: string) {
  const def = TOOL_ICONS[slug];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background: "linear-gradient(135deg,#f0fdfa 0%,#ffffff 60%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <OgLogo size={56} />
          <div style={{ fontSize: 32, fontWeight: 700, color: "#0f172a" }}>{SITE.name}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          {def ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 160,
                height: 160,
                borderRadius: 36,
                background: "#ccfbf1",
              }}
            >
              <svg
                width="104"
                height="104"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0f766e"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {def.rects?.map(([x, y, w, h, rx], i) => (
                  <rect key={`r${i}`} x={x} y={y} width={w} height={h} rx={rx} />
                ))}
                {def.circles?.map(([cx, cy, r], i) => (
                  <circle key={`c${i}`} cx={cx} cy={cy} r={r} />
                ))}
                {def.paths?.map((d, i) => (
                  <path key={`p${i}`} d={d} />
                ))}
              </svg>
            </div>
          ) : null}
          <div style={{ fontSize: 68, fontWeight: 800, color: "#0f172a", lineHeight: 1.05 }}>
            {title}
          </div>
        </div>
        <div style={{ fontSize: 28, color: "#15803d", fontWeight: 600 }}>
          Private \u2022 Free \u2022 Runs in your browser
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
