import { describe, expect, it } from "vitest";
import { judgeFaceBox, photoChecks, photoMetrics, type PixelImage } from "./photo-validation";

function makeImage(w: number, h: number, px: (x: number, y: number) => [number, number, number]): PixelImage {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = px(x, y);
      const i = (y * w + x) * 4;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
  }
  return { data, width: w, height: h };
}

/** White background, sharp dark "subject" block in the middle. */
const goodPhoto = makeImage(100, 120, (x, y) =>
  x > 30 && x < 70 && y > 25 && y < 95 ? [90, 70, 60] : [245, 245, 245],
);
/** Coloured busy background. */
const busyBg = makeImage(100, 120, (x, y) =>
  x > 30 && x < 70 && y > 25 && y < 95 ? [90, 70, 60] : [(x * 7) % 200, 80, 180],
);
/** Smooth gradient — no sharp detail anywhere (blurry/flat). */
const blurry = makeImage(100, 120, (x, y) => {
  const v = 180 + Math.round(30 * Math.sin(x / 25) * Math.cos(y / 25));
  return [v, v, v];
});
const dark = makeImage(60, 60, () => [25, 25, 25]);

describe("photoMetrics / photoChecks", () => {
  it("passes a white-background sharp photo", () => {
    const m = photoMetrics(goodPhoto);
    expect(m.backgroundBrightness).toBeGreaterThan(240);
    expect(m.backgroundSpread).toBeLessThan(5);
    const checks = photoChecks(m);
    expect(checks.find((c) => c.id === "background")?.level).toBe("ok");
    expect(checks.find((c) => c.id === "brightness")?.level).toBe("ok");
  });

  it("warns on a coloured, busy background", () => {
    const checks = photoChecks(photoMetrics(busyBg));
    expect(checks.find((c) => c.id === "background")?.level).toBe("warn");
  });

  it("warns on blur (low Laplacian variance) vs sharp edges", () => {
    const sharp = makeImage(80, 80, (x, y) => ((x + y) % 2 ? [0, 0, 0] : [255, 255, 255]));
    expect(photoMetrics(sharp).laplacianVariance).toBeGreaterThan(1000);
    expect(photoChecks(photoMetrics(blurry)).find((c) => c.id === "blur")?.level).toBe("warn");
    expect(photoChecks(photoMetrics(sharp)).find((c) => c.id === "blur")?.level).toBe("ok");
  });

  it("warns on a very dark, flat photo", () => {
    const checks = photoChecks(photoMetrics(dark));
    expect(checks.find((c) => c.id === "brightness")?.level).toBe("warn");
    expect(checks.find((c) => c.id === "contrast")?.level).toBe("warn");
    expect(checks.find((c) => c.id === "background")?.level).toBe("warn");
  });

  it("handles tiny/empty images without crashing", () => {
    expect(photoMetrics({ data: new Uint8ClampedArray(0), width: 0, height: 0 }).brightness).toBe(0);
    expect(photoMetrics(makeImage(1, 1, () => [255, 255, 255])).backgroundBrightness).toBeCloseTo(255);
  });
});

describe("judgeFaceBox", () => {
  it("accepts a centred, passport-sized face", () => {
    const j = judgeFaceBox({ x: 30, y: 20, width: 40, height: 55 }, 100, 120);
    expect(j.sizeOk).toBe(true);
    expect(j.centredOk).toBe(true);
  });
  it("flags a tiny or off-centre face", () => {
    expect(judgeFaceBox({ x: 45, y: 50, width: 10, height: 14 }, 100, 120).sizeOk).toBe(false);
    expect(judgeFaceBox({ x: 0, y: 20, width: 40, height: 55 }, 100, 120).centredOk).toBe(false);
  });
});
