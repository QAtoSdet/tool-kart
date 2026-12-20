import { describe, it, expect } from "vitest";
import {
  DEFAULT_CROP_STATE,
  clampOffset,
  clampZoom,
  cropRectFor,
  cropSelectionFor,
  dragToOffset,
  isDefaultCrop,
  nextRotation,
  rotatedDimensions,
} from "./image-crop";
import { centerCropRect } from "./image-compression";

const photo = { width: 1200, height: 900 };

describe("cropRectFor", () => {
  it("default state equals the old centre-crop (skip = regression-free)", () => {
    expect(cropRectFor(photo, 200 / 230, DEFAULT_CROP_STATE)).toEqual(
      centerCropRect(photo, 200 / 230),
    );
    expect(cropRectFor(photo, null, DEFAULT_CROP_STATE)).toEqual({
      x: 0,
      y: 0,
      width: 1200,
      height: 900,
    });
  });

  it("keeps the exact preset aspect at any zoom/offset", () => {
    for (const zoom of [1, 1.5, 2.7, 4]) {
      const rect = cropRectFor(photo, 200 / 230, { zoom, offsetX: 0.4, offsetY: -0.6, rotation: 0 });
      expect(rect.width / rect.height).toBeCloseTo(200 / 230, 2);
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.y).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(photo.width);
      expect(rect.y + rect.height).toBeLessThanOrEqual(photo.height);
    }
  });

  it("zoom shrinks the rectangle around the centre by default", () => {
    const base = cropRectFor(photo, 1, DEFAULT_CROP_STATE);
    const zoomed = cropRectFor(photo, 1, { ...DEFAULT_CROP_STATE, zoom: 2 });
    expect(zoomed.width).toBe(Math.round(base.width / 2));
    expect(zoomed.height).toBe(Math.round(base.height / 2));
    // Still centred.
    expect(zoomed.x + zoomed.width / 2).toBeCloseTo(photo.width / 2, 0);
    expect(zoomed.y + zoomed.height / 2).toBeCloseTo(photo.height / 2, 0);
  });

  it("offsets move the window to the edges at ±1 and clamp beyond", () => {
    const left = cropRectFor(photo, 1, { zoom: 2, offsetX: -1, offsetY: -1, rotation: 0 });
    expect(left.x).toBe(0);
    expect(left.y).toBe(0);
    const right = cropRectFor(photo, 1, { zoom: 2, offsetX: 5, offsetY: 5, rotation: 0 });
    expect(right.x + right.width).toBe(photo.width);
    expect(right.y + right.height).toBe(photo.height);
  });

  it("free framing keeps the image aspect while zooming", () => {
    const rect = cropRectFor(photo, null, { zoom: 2, offsetX: 1, offsetY: 0, rotation: 0 });
    expect(rect.width / rect.height).toBeCloseTo(1200 / 900, 2);
    expect(rect.x + rect.width).toBe(photo.width);
  });

  it("rotation swaps dimensions and the rect lives in rotated space", () => {
    expect(rotatedDimensions(photo, 90)).toEqual({ width: 900, height: 1200 });
    expect(rotatedDimensions(photo, 180)).toEqual(photo);
    const rect = cropRectFor(photo, 200 / 230, { ...DEFAULT_CROP_STATE, rotation: 90 });
    expect(rect.x + rect.width).toBeLessThanOrEqual(900);
    expect(rect.y + rect.height).toBeLessThanOrEqual(1200);
    expect(rect.width / rect.height).toBeCloseTo(200 / 230, 2);
  });

  it("handles degenerate input", () => {
    expect(cropRectFor({ width: 0, height: 0 }, 1, DEFAULT_CROP_STATE)).toEqual({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    });
    expect(clampZoom(Number.NaN)).toBe(1);
    expect(clampZoom(99)).toBe(4);
    expect(clampOffset(-99)).toBe(-1);
  });
});

describe("crop state helpers", () => {
  it("nextRotation cycles both ways", () => {
    expect(nextRotation(0)).toBe(90);
    expect(nextRotation(270)).toBe(0);
    expect(nextRotation(0, -1)).toBe(270);
  });

  it("isDefaultCrop only for the untouched state", () => {
    expect(isDefaultCrop(DEFAULT_CROP_STATE)).toBe(true);
    expect(isDefaultCrop({ ...DEFAULT_CROP_STATE, zoom: 1.2 })).toBe(false);
    expect(isDefaultCrop({ ...DEFAULT_CROP_STATE, rotation: 90 })).toBe(false);
  });

  it("cropSelectionFor carries rect + rotation", () => {
    const sel = cropSelectionFor(photo, 1, { zoom: 2, offsetX: 0, offsetY: 0, rotation: 270 });
    expect(sel.rotation).toBe(270);
    expect(sel.rect.width).toBeGreaterThan(0);
  });

  it("dragging right moves the window left, clamped to the slack", () => {
    const state = { zoom: 2, offsetX: 0, offsetY: 0, rotation: 0 as const };
    const rect = cropRectFor(photo, 1, state);
    const moved = dragToOffset(state, 50, 0, { width: 300, height: 300 }, photo, rect);
    expect(moved.offsetX).toBeLessThan(0);
    const slammed = dragToOffset(state, 100000, 0, { width: 300, height: 300 }, photo, rect);
    expect(slammed.offsetX).toBe(-1);
    // No slack on an axis = no movement on that axis.
    const full = cropRectFor(photo, null, DEFAULT_CROP_STATE);
    const still = dragToOffset(DEFAULT_CROP_STATE, 50, 50, { width: 300, height: 225 }, photo, full);
    expect(still.offsetX).toBe(0);
    expect(still.offsetY).toBe(0);
  });
});
