import { describe, it, expect } from "vitest";
import {
  MAX_IMAGE_BYTES,
  centerCropRect,
  dimensionsFromPhysical,
  linkedDimension,
  physicalToPixels,
  scaleDimensions,
  validateImageFile,
} from "./image-compression";

describe("validateImageFile", () => {
  const file = (name: string, type: string, size = 1000) => ({ name, type, size });

  it("accepts JPG, PNG and WebP by MIME type and by extension", () => {
    expect(validateImageFile(file("a.jpg", "image/jpeg"))).toBeNull();
    expect(validateImageFile(file("a.png", "image/png"))).toBeNull();
    expect(validateImageFile(file("a.webp", "image/webp"))).toBeNull();
    // Some Android pickers report a generic MIME type; the extension decides.
    expect(validateImageFile(file("a.jpg", "application/octet-stream"))).toBeNull();
    expect(validateImageFile(file("a.png", ""))).toBeNull();
  });

  it("accepts other raster types browsers can decode (GIF/BMP/AVIF)", () => {
    expect(validateImageFile(file("a.gif", "image/gif"))).toBeNull();
    expect(validateImageFile(file("a.bmp", "image/bmp"))).toBeNull();
    expect(validateImageFile(file("a.avif", "image/avif"))).toBeNull();
  });

  it("accepts HEIC/HEIF (decoded on-device at selection time)", () => {
    expect(validateImageFile(file("IMG_1.heic", "image/heic"))).toBeNull();
    expect(validateImageFile(file("IMG_1.HEIF", ""))).toBeNull();
    expect(validateImageFile(file("photo.heic", "application/octet-stream"))).toBeNull();
    // Size guards still apply to HEIC files.
    expect(validateImageFile(file("IMG_1.heic", "image/heic", MAX_IMAGE_BYTES + 1))).toBe("too-large");
  });

  it("flags empty, oversized and non-image files", () => {
    expect(validateImageFile(file("a.jpg", "image/jpeg", 0))).toBe("empty");
    expect(validateImageFile(file("scan.jpg", "image/jpeg", MAX_IMAGE_BYTES + 1))).toBe("too-large");
    expect(validateImageFile(file("notes.txt", "text/plain"))).toBe("unsupported");
    expect(validateImageFile(file("form.pdf", "application/pdf"))).toBe("unsupported");
    // SVG is a vector document, not a photo.
    expect(validateImageFile(file("logo.svg", "image/svg+xml"))).toBe("unsupported");
    // A misleading extension doesn't override a known non-image MIME type.
    expect(validateImageFile(file("evil.jpg", "application/pdf"))).toBe("unsupported");
  });

  it("accepts a file exactly at the size cap", () => {
    expect(validateImageFile(file("big.jpg", "image/jpeg", MAX_IMAGE_BYTES))).toBeNull();
  });
});

describe("scaleDimensions", () => {
  it("scales by percentage, preserving aspect ratio", () => {
    expect(scaleDimensions({ width: 4000, height: 3000 }, 50)).toEqual({ width: 2000, height: 1500 });
    expect(scaleDimensions({ width: 1000, height: 500 }, 25)).toEqual({ width: 250, height: 125 });
    expect(scaleDimensions({ width: 800, height: 600 }, 150)).toEqual({ width: 1200, height: 900 });
  });

  it("never returns zero and rejects bad input", () => {
    expect(scaleDimensions({ width: 10, height: 10 }, 1)).toEqual({ width: 1, height: 1 });
    expect(scaleDimensions({ width: 0, height: 10 }, 50)).toEqual({ width: 0, height: 0 });
    expect(scaleDimensions({ width: 100, height: 100 }, 0)).toEqual({ width: 0, height: 0 });
  });
});

describe("physicalToPixels / dimensionsFromPhysical", () => {
  it("converts a passport photo size at 300 DPI", () => {
    // 3.5 cm wide × 4.5 cm tall at 300 DPI.
    expect(dimensionsFromPhysical(3.5, 4.5, "cm", 300)).toEqual({ width: 413, height: 531 });
    expect(dimensionsFromPhysical(35, 45, "mm", 300)).toEqual({ width: 413, height: 531 });
  });

  it("converts inches and other DPIs", () => {
    expect(physicalToPixels(2, "in", 300)).toBe(600);
    expect(physicalToPixels(3.5, "cm", 200)).toBe(276);
    expect(physicalToPixels(0, "cm", 300)).toBe(0);
    expect(physicalToPixels(3.5, "cm", 0)).toBe(0);
  });
});

describe("linkedDimension", () => {
  it("keeps the aspect ratio when one side changes", () => {
    const photo = { width: 4000, height: 3000 };
    expect(linkedDimension(photo, "width", 800)).toBe(600);
    expect(linkedDimension(photo, "height", 600)).toBe(800);
    expect(linkedDimension(photo, "width", 0)).toBe(0);
  });
});

describe("centerCropRect", () => {
  it("crops the sides of a landscape photo to a passport shape", () => {
    const rect = centerCropRect({ width: 4000, height: 3000 }, 3.5 / 4.5);
    expect(rect.height).toBe(3000);
    expect(rect.width).toBe(2333);
    expect(rect.x).toBe(834); // centred: (4000 - 2333) / 2, rounded
    expect(rect.y).toBe(0);
    expect(rect.width / rect.height).toBeCloseTo(3.5 / 4.5, 2);
  });

  it("crops top/bottom of a portrait photo to a signature strip", () => {
    const rect = centerCropRect({ width: 1000, height: 1500 }, 140 / 60);
    expect(rect.width).toBe(1000);
    expect(rect.height).toBe(429);
    expect(rect.x).toBe(0);
    expect(rect.y).toBeGreaterThan(0);
  });

  it("returns the whole image when the aspect already matches", () => {
    expect(centerCropRect({ width: 200, height: 230 }, 200 / 230)).toEqual({
      x: 0,
      y: 0,
      width: 200,
      height: 230,
    });
  });

  it("stays inside the image for extreme shapes", () => {
    const rect = centerCropRect({ width: 100, height: 100 }, 10);
    expect(rect.x + rect.width).toBeLessThanOrEqual(100);
    expect(rect.y + rect.height).toBeLessThanOrEqual(100);
    expect(rect.width).toBeGreaterThanOrEqual(1);
    expect(rect.height).toBeGreaterThanOrEqual(1);
  });
});
