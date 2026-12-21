import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  adaptiveThreshold,
  applyHomography,
  detectCorners,
  enhancePixels,
  insetCorners,
  isUsableQuad,
  kbTargetLadder,
  orderCorners,
  outputDimensions,
  qualityHints,
  solveHomography,
  warpPixels,
  type Quad,
} from "./document-scanner";
import { buildScanPdf } from "./document-scanner-pdf";

/** Synthetic photo: dark table, white skewed paper quad, dark text lines. */
function syntheticPhoto(w = 400, h = 520) {
  const data = new Uint8ClampedArray(w * h * 4);
  const quad: Quad = [
    { x: 70, y: 50 },
    { x: 345, y: 90 },
    { x: 320, y: 460 },
    { x: 45, y: 420 },
  ];
  const inside = (x: number, y: number) => {
    // Point-in-convex-quad via consistent cross-product signs.
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = quad[i];
      const b = quad[(i + 1) % 4];
      const cross = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
      if (cross !== 0) {
        if (sign === 0) sign = Math.sign(cross);
        else if (Math.sign(cross) !== sign) return false;
      }
    }
    return true;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      if (inside(x, y)) {
        // Paper, slightly grey, with dark "text" stripes.
        const text = y % 36 < 5 && x > 90 && x < 300;
        const v = text ? 30 : 225;
        data[o] = data[o + 1] = data[o + 2] = v;
      } else {
        data[o] = 55; data[o + 1] = 48; data[o + 2] = 42; // dark table
      }
      data[o + 3] = 255;
    }
  }
  return { data, w, h, quad };
}

describe("corner ordering", () => {
  it("orders shuffled corners TL,TR,BR,BL", () => {
    const ordered = orderCorners([
      { x: 90, y: 90 },
      { x: 10, y: 10 },
      { x: 10, y: 90 },
      { x: 90, y: 10 },
    ]);
    expect(ordered).toEqual([
      { x: 10, y: 10 },
      { x: 90, y: 10 },
      { x: 90, y: 90 },
      { x: 10, y: 90 },
    ]);
  });

  it("orders a rotated document's corners", () => {
    const ordered = orderCorners([
      { x: 50, y: 95 },
      { x: 95, y: 50 },
      { x: 5, y: 50 },
      { x: 50, y: 5 },
    ]);
    expect(ordered[0]).toEqual({ x: 50, y: 5 });
    expect(ordered[2]).toEqual({ x: 50, y: 95 });
    expect(isUsableQuad(ordered, 100, 100)).toBe(true);
  });

  it("rejects concave/tiny quads", () => {
    expect(
      isUsableQuad(
        [
          { x: 0, y: 0 },
          { x: 100, y: 0 },
          { x: 50, y: 40 },
          { x: 0, y: 100 },
        ],
        100,
        100,
      ),
    ).toBe(false);
    expect(isUsableQuad(insetCorners(100, 100, 0.49), 100, 100)).toBe(false);
  });
});

describe("homography", () => {
  it("identity maps points to themselves", () => {
    const square: Quad = [
      { x: 0, y: 0 },
      { x: 99, y: 0 },
      { x: 99, y: 99 },
      { x: 0, y: 99 },
    ];
    const h = solveHomography(square, square)!;
    const p = applyHomography(h, 37, 61);
    expect(p.x).toBeCloseTo(37, 6);
    expect(p.y).toBeCloseTo(61, 6);
  });

  it("maps rect corners onto a skewed quad exactly", () => {
    const rect: Quad = [
      { x: 0, y: 0 },
      { x: 199, y: 0 },
      { x: 199, y: 279 },
      { x: 0, y: 279 },
    ];
    const { quad } = syntheticPhoto();
    const h = solveHomography(rect, quad)!;
    rect.forEach((corner, i) => {
      const p = applyHomography(h, corner.x, corner.y);
      expect(p.x).toBeCloseTo(quad[i].x, 4);
      expect(p.y).toBeCloseTo(quad[i].y, 4);
    });
  });
});

describe("perspective warp (synthetic skewed document)", () => {
  it("straightens the paper: output is paper-white with dark text, no table", () => {
    const { data, w, h, quad } = syntheticPhoto();
    const out = warpPixels(data, w, h, quad, 248, 351);
    expect(out.length).toBe(248 * 351 * 4);
    let dark = 0;
    let tableColoured = 0;
    let bright = 0;
    for (let i = 0; i < 248 * 351; i++) {
      const r = out[i * 4];
      const g = out[i * 4 + 1];
      if (r < 90) dark++;
      if (r > 200) bright++;
      if (r - g > 4) tableColoured++; // table is brownish; paper is neutral
    }
    expect(bright / (248 * 351)).toBeGreaterThan(0.75);
    expect(dark).toBeGreaterThan(500); // text survived
    expect(tableColoured).toBeLessThan(248 * 351 * 0.01); // table warped out
  });

  it("identity warp preserves pixels", () => {
    const { data, w, h } = syntheticPhoto(60, 60);
    const full: Quad = [
      { x: 0, y: 0 },
      { x: w - 1, y: 0 },
      { x: w - 1, y: h - 1 },
      { x: 0, y: h - 1 },
    ];
    const out = warpPixels(data, w, h, full, w, h);
    expect(Array.from(out)).toEqual(Array.from(data));
  });
});

describe("corner detection", () => {
  it("finds the skewed paper corners on a dark table", () => {
    const { data, w, h, quad } = syntheticPhoto();
    const result = detectCorners(data, w, h);
    expect(result.detected).toBe(true);
    result.quad.forEach((corner, i) => {
      expect(Math.abs(corner.x - quad[i].x)).toBeLessThan(14);
      expect(Math.abs(corner.y - quad[i].y)).toBeLessThan(14);
    });
  });

  it("falls back honestly on a uniform image (white on white)", () => {
    const w = 200;
    const h = 260;
    const data = new Uint8ClampedArray(w * h * 4).fill(245);
    const result = detectCorners(data, w, h);
    expect(result.detected).toBe(false);
    expect(result.quad).toEqual(insetCorners(w, h));
  });
});

describe("enhance modes", () => {
  const sample = () => {
    // 100x100: grey paper (200) with a dark stripe and a red stamp pixel block.
    const w = 100;
    const h = 100;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        if (y > 45 && y < 55) data[o] = data[o + 1] = data[o + 2] = 40;
        else if (x > 80 && y < 20) { data[o] = 190; data[o + 1] = 60; data[o + 2] = 60; }
        else data[o] = data[o + 1] = data[o + 2] = 200;
        data[o + 3] = 255;
      }
    }
    return { data, w, h };
  };

  it("bw adaptive threshold yields only black/white, text kept", () => {
    const { data, w, h } = sample();
    enhancePixels(data, w, h, { mode: "bw", brightness: 0, contrast: 0 });
    const values = new Set<number>();
    for (let i = 0; i < w * h; i++) values.add(data[i * 4]);
    expect([...values].sort()).toEqual([0, 255]);
    expect(data[(50 * w + 50) * 4]).toBe(0); // stripe centre black
    expect(data[(10 * w + 10) * 4]).toBe(255); // paper white
  });

  it("adaptive threshold copes with a shadow gradient a global cut would fail", () => {
    const w = 120;
    const h = 60;
    const grey = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const paper = 240 - Math.round((x / w) * 110); // shadow to the right
        grey[y * w + x] = y > 28 && y < 33 ? paper - 90 : paper;
      }
    }
    const bw = adaptiveThreshold(grey, w, h);
    expect(bw[30 * w + 110]).toBe(0); // text in shadow still black
    expect(bw[5 * w + 110]).toBe(255); // shadowed paper still white
  });

  it("magic whitens grey paper toward white and keeps stamp colour", () => {
    const { data, w, h } = sample();
    enhancePixels(data, w, h, { mode: "magic", brightness: 0, contrast: 0 });
    expect(data[(10 * w + 10) * 4]).toBeGreaterThan(240);
    const stamp = (10 * w + 90) * 4;
    expect(data[stamp]).toBeGreaterThan(data[stamp + 1] + 40); // still red
  });

  it("grey removes colour; brightness/contrast shift values", () => {
    const { data, w, h } = sample();
    enhancePixels(data, w, h, { mode: "grey", brightness: 0, contrast: 0 });
    const stamp = (10 * w + 90) * 4;
    expect(data[stamp]).toBe(data[stamp + 1]);
    const before = data[(10 * w + 10) * 4];
    const again = sample();
    enhancePixels(again.data, w, h, { mode: "colour", brightness: 50, contrast: 0 });
    expect(again.data[(10 * w + 10) * 4]).toBeGreaterThan(before);
  });
});

describe("output dimensions + KB ladder", () => {
  const portrait: Quad = [
    { x: 0, y: 0 },
    { x: 800, y: 0 },
    { x: 800, y: 1130 },
    { x: 0, y: 1130 },
  ];
  it("A4 at 200/300 DPI, Letter, landscape swap, original cap", () => {
    expect(outputDimensions(portrait, "a4", 200)).toEqual({ width: 1654, height: 2339 });
    expect(outputDimensions(portrait, "a4", 300)).toEqual({ width: 2480, height: 3508 });
    expect(outputDimensions(portrait, "letter", 200)).toEqual({ width: 1700, height: 2200 });
    const landscape: Quad = [
      { x: 0, y: 0 },
      { x: 1130, y: 0 },
      { x: 1130, y: 800 },
      { x: 0, y: 800 },
    ];
    expect(outputDimensions(landscape, "a4", 200)).toEqual({ width: 2339, height: 1654 });
    const huge: Quad = [
      { x: 0, y: 0 },
      { x: 6000, y: 0 },
      { x: 6000, y: 8000 },
      { x: 0, y: 8000 },
    ];
    const capped = outputDimensions(huge, "original", 200);
    expect(Math.max(capped.width, capped.height)).toBe(3000);
    expect(outputDimensions(portrait, "a4", 200, 0.5)).toEqual({ width: 827, height: 1170 });
  });

  it("ladder trades quality then scale, monotonically smaller", () => {
    const ladder = kbTargetLadder();
    expect(ladder[0]).toEqual({ scale: 1, quality: 0.85 });
    for (let i = 1; i < ladder.length; i++) {
      expect(ladder[i].scale * ladder[i].quality).toBeLessThan(
        ladder[i - 1].scale * ladder[i - 1].quality,
      );
    }
  });
});

describe("quality hints", () => {
  it("flags a flat dark image as dark, a clipped one as glare", () => {
    const dark = new Uint8ClampedArray(80 * 80 * 4).fill(30);
    expect(qualityHints(dark, 80, 80).dark).toBe(true);
    const glare = new Uint8ClampedArray(80 * 80 * 4).fill(255);
    expect(qualityHints(glare, 80, 80).glare).toBe(true);
    const { data, w, h } = syntheticPhoto();
    const hints = qualityHints(data, w, h);
    expect(hints.dark).toBe(false);
  });
});

describe("PDF assembly", () => {
  // Smallest valid JPEG (1x1 white) for embedding.
  const tinyJpeg = Uint8Array.from(
    atob(
      "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwcJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==",
    ),
    (c) => c.charCodeAt(0),
  );

  it("builds a multi-page A4 PDF in order", async () => {
    const bytes = await buildScanPdf(
      [
        { jpegBytes: tinyJpeg, width: 1654, height: 2339 },
        { jpegBytes: tinyJpeg, width: 1654, height: 2339 },
        { jpegBytes: tinyJpeg, width: 2339, height: 1654 },
      ],
      "a4",
      10,
    );
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(3);
    const first = doc.getPage(0).getSize();
    expect(Math.round(first.width)).toBe(595);
    expect(Math.round(first.height)).toBe(842);
    const third = doc.getPage(2).getSize();
    expect(third.width).toBeGreaterThan(third.height); // landscape page
  });

  it("original-ratio pages keep the scan ratio; empty input throws", async () => {
    const bytes = await buildScanPdf(
      [{ jpegBytes: tinyJpeg, width: 1000, height: 500 }],
      "original",
      10,
    );
    const doc = await PDFDocument.load(bytes);
    const size = doc.getPage(0).getSize();
    expect(size.width / size.height).toBeCloseTo(2, 1);
    await expect(buildScanPdf([], "a4", 10)).rejects.toThrow();
  });
});
