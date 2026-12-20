import { describe, it, expect } from "vitest";
import {
  luminance,
  cleanSignaturePixels,
  DEFAULT_BG_THRESHOLD,
  DEFAULT_FG_BOOST,
  findInkBounds,
} from "./signature-clean";

// Helper: build a minimal RGBA pixel buffer for n pixels.
function makePixels(...pixels: [number, number, number, number][]): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(pixels.length * 4);
  pixels.forEach(([r, g, b, a], i) => {
    buf[i * 4] = r;
    buf[i * 4 + 1] = g;
    buf[i * 4 + 2] = b;
    buf[i * 4 + 3] = a;
  });
  return buf;
}

function px(buf: Uint8ClampedArray, i: number): [number, number, number, number] {
  return [buf[i * 4], buf[i * 4 + 1], buf[i * 4 + 2], buf[i * 4 + 3]];
}

describe("luminance", () => {
  it("returns 0 for black and 255 for white", () => {
    expect(luminance(0, 0, 0)).toBe(0);
    expect(luminance(255, 255, 255)).toBe(255);
  });

  it("weights green most, blue least (WCAG coefficients)", () => {
    // pure green ≈ 182, pure red ≈ 54, pure blue ≈ 18
    expect(luminance(0, 255, 0)).toBe(182);
    expect(luminance(255, 0, 0)).toBe(54);
    expect(luminance(0, 0, 255)).toBe(18);
  });
});

describe("cleanSignaturePixels", () => {
  it("turns a bright background pixel white", () => {
    // A light grey pixel (200, 200, 200) is above DEFAULT_BG_THRESHOLD.
    const buf = makePixels([200, 200, 200, 255]);
    cleanSignaturePixels(buf, 1, 1);
    expect(px(buf, 0)).toEqual([255, 255, 255, 255]);
  });

  it("darkens a foreground pixel toward black", () => {
    // Dark grey (50, 50, 50): luminance ≈ 50, well below 180.
    const buf = makePixels([50, 50, 50, 255]);
    cleanSignaturePixels(buf, 1, 1);
    const [r, g, b, a] = px(buf, 0);
    // Should be darker than the original.
    expect(r).toBeLessThan(50);
    expect(g).toBeLessThan(50);
    expect(b).toBeLessThan(50);
    expect(a).toBe(255); // alpha unchanged
    // And it should be grey (all channels equal after the greyscale pass).
    expect(r).toBe(g);
    expect(g).toBe(b);
  });

  it("leaves alpha unchanged", () => {
    const buf = makePixels([128, 128, 128, 192]);
    cleanSignaturePixels(buf, 1, 1);
    expect(px(buf, 0)[3]).toBe(192);
  });

  it("produces white for a pure white pixel", () => {
    const buf = makePixels([255, 255, 255, 255]);
    cleanSignaturePixels(buf, 1, 1);
    expect(px(buf, 0)).toEqual([255, 255, 255, 255]);
  });

  it("processes multiple pixels independently", () => {
    // 3 pixels: bright (bg), dark (fg), mid-grey
    const buf = makePixels(
      [220, 220, 220, 255], // bright → white
      [30, 30, 30, 255],    // dark → darkened
      [100, 100, 100, 255], // mid-grey → lighter (but not white, lum=100 < 180)
    );
    cleanSignaturePixels(buf, 3, 1);
    expect(px(buf, 0)).toEqual([255, 255, 255, 255]);
    const [r1] = px(buf, 1);
    expect(r1).toBeLessThan(30);
    const [r2] = px(buf, 2);
    // Mid-grey should not become white (luminance 100 < threshold 180)
    expect(r2).toBeLessThan(255);
  });

  it("respects a custom bgThreshold", () => {
    // With threshold 100, a pixel of luminance 110 (≈ [110,110,110]) should become white.
    const buf = makePixels([110, 110, 110, 255]);
    cleanSignaturePixels(buf, 1, 1, { bgThreshold: 100 });
    expect(px(buf, 0)).toEqual([255, 255, 255, 255]);
  });

  it("respects a custom fgBoost of 1.0 (full darkening)", () => {
    // With fgBoost=1, a foreground pixel should become black (factor = 1 - 1*darkness ≈ 0).
    // A very dark pixel (10,10,10): lum≈10, darkness≈1-10/180≈0.944, factor≈0.056, val≈0.
    const buf = makePixels([10, 10, 10, 255]);
    cleanSignaturePixels(buf, 1, 1, { fgBoost: 1.0 });
    const [r] = px(buf, 0);
    expect(r).toBeLessThanOrEqual(2); // essentially black
  });

  it("respects fgBoost=0 (no darkening of foreground)", () => {
    // With fgBoost=0, factor=1, so dark pixels are simply converted to their luminance but not darkened.
    const buf = makePixels([80, 60, 40, 255]);
    cleanSignaturePixels(buf, 1, 1, { fgBoost: 0 });
    const [r, g, b] = px(buf, 0);
    // All channels should equal the luminance of the original pixel.
    const lum = luminance(80, 60, 40);
    expect(r).toBe(lum);
    expect(g).toBe(lum);
    expect(b).toBe(lum);
  });

  it("constants are within expected ranges", () => {
    expect(DEFAULT_BG_THRESHOLD).toBeGreaterThan(100);
    expect(DEFAULT_BG_THRESHOLD).toBeLessThan(240);
    expect(DEFAULT_FG_BOOST).toBeGreaterThan(0);
    expect(DEFAULT_FG_BOOST).toBeLessThanOrEqual(1);
  });
});

describe("findInkBounds", () => {
  // 10x6 white image with a dark 4x2 ink block at x=3..6, y=2..3.
  function imageWithInk(): Uint8ClampedArray {
    const w = 10, h = 6;
    const buf = new Uint8ClampedArray(w * h * 4).fill(255);
    for (let y = 2; y <= 3; y++)
      for (let x = 3; x <= 6; x++) {
        const o = (y * w + x) * 4;
        buf[o] = buf[o + 1] = buf[o + 2] = 20;
      }
    return buf;
  }

  it("finds the ink box plus a small margin", () => {
    const b = findInkBounds(imageWithInk(), 10, 6)!;
    expect(b.x).toBeLessThanOrEqual(3);
    expect(b.y).toBeLessThanOrEqual(2);
    expect(b.x + b.width).toBeGreaterThanOrEqual(7);
    expect(b.y + b.height).toBeGreaterThanOrEqual(4);
    expect(b.width).toBeLessThan(10); // actually trims
  });

  it("returns null for a blank page", () => {
    const buf = new Uint8ClampedArray(4 * 4 * 4).fill(255);
    expect(findInkBounds(buf, 4, 4)).toBeNull();
  });

  it("clamps the margin at image edges", () => {
    const buf = imageWithInk();
    // ink touching the corner
    buf[0] = buf[1] = buf[2] = 0;
    const b = findInkBounds(buf, 10, 6)!;
    expect(b.x).toBe(0);
    expect(b.y).toBe(0);
    expect(b.x + b.width).toBeLessThanOrEqual(10);
    expect(b.y + b.height).toBeLessThanOrEqual(6);
  });
});
