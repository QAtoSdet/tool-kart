import { ImageResponse } from "next/og";

/**
 * PWA icons generated as code (192/512 PNG + maskable 512) — same toolbox
 * mark as public/icon.svg. Chrome installability needs real PNG sizes;
 * generating them here keeps binary files out of the repo.
 */
export const runtime = "edge";

const SIZES: Record<string, { px: number; maskable: boolean }> = {
  "192": { px: 192, maskable: false },
  "512": { px: 512, maskable: false },
  "maskable-512": { px: 512, maskable: true },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size } = await params;
  const spec = SIZES[size];
  if (!spec) return new Response("Not found", { status: 404 });
  const { px, maskable } = spec;
  // Maskable icons get cropped to a circle/squircle: keep the mark inside
  // the central safe zone with full-bleed background.
  const pad = maskable ? px * 0.22 : px * 0.08;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#2563eb",
          borderRadius: maskable ? 0 : px * 0.22,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: px - pad * 2,
            height: px - pad * 2,
            fontSize: (px - pad * 2) * 0.72,
          }}
        >
          🧰
        </div>
      </div>
    ),
    {
      width: px,
      height: px,
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
