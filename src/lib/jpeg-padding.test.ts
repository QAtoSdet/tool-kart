import { describe, it, expect } from "vitest";
import { isJpegBytes, padJpegBytesToMin, padJpegBlobToMin } from "./jpeg-padding";

/** Minimal JPEG-shaped bytes: SOI + APP0-ish filler + EOI. */
function fakeJpeg(size: number): Uint8Array {
  const bytes = new Uint8Array(size).fill(0x11);
  bytes[0] = 0xff;
  bytes[1] = 0xd8;
  bytes[size - 2] = 0xff;
  bytes[size - 1] = 0xd9;
  return bytes;
}

/** Walk COM segments after SOI and return the bytes with them removed. */
function stripComSegments(bytes: Uint8Array): Uint8Array {
  const out: number[] = [bytes[0], bytes[1]];
  let i = 2;
  while (i + 3 < bytes.length && bytes[i] === 0xff && bytes[i + 1] === 0xfe) {
    const length = (bytes[i + 2] << 8) | bytes[i + 3];
    i += 2 + length;
  }
  for (; i < bytes.length; i++) out.push(bytes[i]);
  return new Uint8Array(out);
}

describe("padJpegBytesToMin", () => {
  it("pads a small JPEG to exactly the minimum with COM segments after SOI", () => {
    const original = fakeJpeg(8_000);
    const padded = padJpegBytesToMin(original, 10 * 1024, 20 * 1000)!;
    expect(padded).not.toBeNull();
    expect(padded.length).toBe(10 * 1024);
    expect(padded[0]).toBe(0xff);
    expect(padded[1]).toBe(0xd8);
    expect(padded[2]).toBe(0xff);
    expect(padded[3]).toBe(0xfe); // COM marker
    // Removing the padding restores the original image bytes exactly:
    // pixels/dimensions/quality are untouched.
    expect(stripComSegments(padded)).toEqual(original);
    // EOI still ends the file.
    expect(padded[padded.length - 2]).toBe(0xff);
    expect(padded[padded.length - 1]).toBe(0xd9);
  });

  it("labels the padding so anyone inspecting the file can see what it is", () => {
    const padded = padJpegBytesToMin(fakeJpeg(1_000), 4_000, 20_000)!;
    const text = new TextDecoder().decode(padded.subarray(4, 200));
    expect(text).toContain("padding added at your request");
  });

  it("returns already-large-enough input unchanged", () => {
    const original = fakeJpeg(15_000);
    expect(padJpegBytesToMin(original, 10 * 1024, 20 * 1000)).toBe(original);
  });

  it("pads a 1–3 byte shortfall slightly past the minimum", () => {
    const padded = padJpegBytesToMin(fakeJpeg(10_238), 10 * 1024, 20 * 1000)!;
    expect(padded.length).toBeGreaterThanOrEqual(10 * 1024);
    expect(padded.length).toBeLessThanOrEqual(20 * 1000);
  });

  it("uses multiple COM segments for large gaps", () => {
    const padded = padJpegBytesToMin(fakeJpeg(2_000), 200_000, 300_000)!;
    expect(padded.length).toBe(200_000);
    expect(stripComSegments(padded)).toEqual(fakeJpeg(2_000));
  });

  it("refuses when the minimum exceeds the maximum (unreachable target)", () => {
    expect(padJpegBytesToMin(fakeJpeg(5_000), 30 * 1024, 20 * 1000)).toBeNull();
  });

  it("refuses non-JPEG input", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(isJpegBytes(png)).toBe(false);
    expect(padJpegBytesToMin(png, 10_000, 20_000)).toBeNull();
  });
});

describe("padJpegBlobToMin", () => {
  it("pads a blob and keeps the JPEG type", async () => {
    const blob = new Blob([fakeJpeg(6_000).buffer as ArrayBuffer], { type: "image/jpeg" });
    const padded = await padJpegBlobToMin(blob, 10 * 1024, 20 * 1000);
    expect(padded).not.toBeNull();
    expect(padded!.size).toBe(10 * 1024);
    expect(padded!.type).toBe("image/jpeg");
  });

  it("returns the original blob when already above the minimum", async () => {
    const blob = new Blob([fakeJpeg(15_000).buffer as ArrayBuffer], { type: "image/jpeg" });
    expect(await padJpegBlobToMin(blob, 10 * 1024, 20 * 1000)).toBe(blob);
  });
});
