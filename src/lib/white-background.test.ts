import { describe, expect, it } from "vitest";
import {
  applyBrush,
  blurMask,
  composite,
  sampleBorderColors,
  segmentBackground,
  sensitivityToTolerance,
  workingSize,
  type RgbaImage,
} from "./white-background";

/** Synthetic photo: uniform wall colour, centred subject rectangle. */
function synthetic(
  width: number,
  height: number,
  wall: [number, number, number],
  subject: [number, number, number],
  rect = { x0: 0.3, y0: 0.25, x1: 0.7, y1: 0.9 },
): RgbaImage {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const inside =
        x >= width * rect.x0 && x < width * rect.x1 && y >= height * rect.y0 && y < height * rect.y1;
      const [r, g, b] = inside ? subject : wall;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

const px = (img: RgbaImage, x: number, y: number) => {
  const i = (y * img.width + x) * 4;
  return [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]];
};

describe("white-background segmentation (synthetic)", () => {
  it("whitens a uniform background and preserves the subject exactly", () => {
    const img = synthetic(100, 100, [180, 190, 200], [90, 60, 40]);
    const { mask, backgroundFraction } = segmentBackground(img, { sensitivity: 50, feather: 20 });
    const out = composite(img, mask, "white");
    // Background corners become pure white.
    expect(px(out, 2, 2)).toEqual([255, 255, 255, 255]);
    expect(px(out, 97, 97)).toEqual([255, 255, 255, 255]);
    // Subject centre is untouched, byte for byte.
    expect(px(out, 50, 55)).toEqual([90, 60, 40, 255]);
    expect(backgroundFraction).toBeGreaterThan(0.5);
    expect(backgroundFraction).toBeLessThan(0.85);
  });

  it("keeps an enclosed background-coloured region as subject (flood, not threshold)", () => {
    // White shirt patch fully inside the subject, wall also near-white.
    const img = synthetic(100, 100, [235, 235, 235], [60, 60, 90]);
    for (let y = 45; y < 60; y++)
      for (let x = 45; x < 55; x++) {
        const i = (y * 100 + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 235;
      }
    const { mask } = segmentBackground(img, { sensitivity: 50 });
    expect(mask[50 * 100 + 50]).toBe(255); // shirt patch preserved
    expect(mask[2 * 100 + 2]).toBe(0); // wall removed
  });

  it("higher sensitivity removes more of a shaded/gradient background", () => {
    // Wall shading from 150 → 220 left to right; subject dark.
    const img = synthetic(120, 80, [150, 150, 150], [40, 40, 40]);
    for (let y = 0; y < 80; y++)
      for (let x = 0; x < 120; x++) {
        const i = (y * 120 + x) * 4;
        if (img.data[i] === 150) img.data[i] = img.data[i + 1] = img.data[i + 2] = 150 + Math.round((x / 119) * 70);
      }
    const low = segmentBackground(img, { sensitivity: 5 });
    const high = segmentBackground(img, { sensitivity: 80 });
    expect(high.backgroundFraction).toBeGreaterThan(low.backgroundFraction);
    expect(high.mask[40 * 120 + 60]).toBe(255); // subject still kept
  });

  it("feathering produces intermediate alpha at the subject edge", () => {
    // Subject colour close to wall so edge pixels sit in the feather band.
    const img = synthetic(100, 100, [200, 200, 200], [150, 150, 150]);
    const { mask } = segmentBackground(img, { sensitivity: 50, feather: 80 });
    const edgeValues = new Set<number>();
    for (let x = 25; x < 36; x++) edgeValues.add(mask[50 * 100 + x]);
    expect([...edgeValues].some((v) => v > 0 && v < 255)).toBe(true);
  });

  it("transparent composite carries the mask as alpha", () => {
    const img = synthetic(60, 60, [170, 180, 190], [80, 50, 30]);
    const { mask } = segmentBackground(img, {});
    const out = composite(img, mask, "transparent");
    expect(px(out, 2, 2)[3]).toBe(0);
    expect(px(out, 30, 35)).toEqual([80, 50, 30, 255]);
  });

  it("light-grey and light-blue backgrounds composite to their colours", () => {
    const img = synthetic(60, 60, [170, 180, 190], [80, 50, 30]);
    const { mask } = segmentBackground(img, {});
    expect(px(composite(img, mask, "light-grey"), 2, 2)).toEqual([238, 238, 238, 255]);
    expect(px(composite(img, mask, "light-blue"), 2, 2)).toEqual([214, 232, 245, 255]);
  });

  it("brush erase and restore paint the mask with a soft edge", () => {
    const mask = new Uint8ClampedArray(100 * 100).fill(255);
    applyBrush(mask, 100, 100, 50, 50, 10, 0);
    expect(mask[50 * 100 + 50]).toBe(0); // centre erased
    expect(mask[50 * 100 + 59]).toBeGreaterThan(0); // soft rim
    expect(mask[50 * 100 + 59]).toBeLessThan(255);
    expect(mask[50 * 100 + 80]).toBe(255); // outside untouched
    applyBrush(mask, 100, 100, 50, 50, 10, 255);
    expect(mask[50 * 100 + 50]).toBe(255); // restored
  });

  it("blurMask softens a hard edge and is a no-op at radius 0", () => {
    const mask = new Uint8ClampedArray(20 * 20);
    for (let y = 0; y < 20; y++) for (let x = 10; x < 20; x++) mask[y * 20 + x] = 255;
    const blurred = blurMask(mask, 20, 20, 2);
    expect(blurred[10 * 20 + 10]).toBeGreaterThan(0);
    expect(blurred[10 * 20 + 10]).toBeLessThan(255);
    expect(blurMask(mask, 20, 20, 0)).toBe(mask);
  });

  it("border sampling, tolerance mapping and working size behave", () => {
    const img = synthetic(50, 50, [200, 210, 220], [10, 10, 10]);
    expect(sampleBorderColors(img)).toEqual([[200, 210, 220]]);
    expect(sensitivityToTolerance(0)).toBeLessThan(sensitivityToTolerance(50));
    expect(sensitivityToTolerance(50)).toBeLessThan(sensitivityToTolerance(100));
    expect(workingSize(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(workingSize(800, 600)).toEqual({ width: 800, height: 600 });
  });
});
