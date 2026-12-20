/**
 * Manual crop geometry — pure maths, unit-tested, no canvas here.
 *
 * The user frames the photo/signature inside a fixed-aspect window:
 *  - `zoom` 1 = the largest rectangle of the target aspect that fits the
 *    (rotated) image — exactly the old centre-crop. Higher zoom = a smaller
 *    rectangle, i.e. closer framing.
 *  - `offsetX`/`offsetY` in -1..1 move the rectangle within the slack:
 *    -1 = flush left/top, 0 = centred, 1 = flush right/bottom.
 *  - `rotation` is clockwise quarter turns (0/90/180/270) applied before
 *    cropping, for sideways phone photos. EXIF orientation is already
 *    applied by the browser when decoding, so this is only for photos that
 *    are genuinely sideways.
 *
 * The resulting rect is in ROTATED image coordinates. The canvas draw code
 * in image-compression.ts maps it back onto the original bitmap.
 */

import { centerCropRect, type CropRect, type CropSelection, type Dimensions } from "./image-compression";

export type { CropSelection };

export type CropRotation = 0 | 90 | 180 | 270;

export interface CropState {
  zoom: number;
  offsetX: number;
  offsetY: number;
  rotation: CropRotation;
}

export const DEFAULT_CROP_STATE: CropState = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 };

export const MIN_CROP_ZOOM = 1;
export const MAX_CROP_ZOOM = 4;

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return MIN_CROP_ZOOM;
  return Math.min(MAX_CROP_ZOOM, Math.max(MIN_CROP_ZOOM, zoom));
}

export function clampOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0;
  return Math.min(1, Math.max(-1, offset));
}

export function nextRotation(rotation: CropRotation, direction: 1 | -1 = 1): CropRotation {
  return (((rotation + direction * 90) % 360) + 360) % 360 as CropRotation;
}

/** Image dimensions after a quarter-turn rotation (90/270 swap the sides). */
export function rotatedDimensions(original: Dimensions, rotation: CropRotation): Dimensions {
  return rotation === 90 || rotation === 270
    ? { width: original.height, height: original.width }
    : { width: original.width, height: original.height };
}

/**
 * The crop rectangle for a framing state. `aspect` is width/height of the
 * crop window; pass null/undefined for free framing, which keeps the
 * (rotated) image's own aspect — zooming then just tightens the frame.
 *
 * At the default state this equals centerCropRect, so skipping the cropper
 * produces exactly the previous centre-crop result.
 */
export function cropRectFor(
  original: Dimensions,
  aspect: number | null | undefined,
  state: CropState,
): CropRect {
  const rotated = rotatedDimensions(original, state.rotation);
  if (rotated.width <= 0 || rotated.height <= 0) return { x: 0, y: 0, width: 0, height: 0 };
  const targetAspect = aspect && aspect > 0 ? aspect : rotated.width / rotated.height;

  const base = centerCropRect(rotated, targetAspect);
  const zoom = clampZoom(state.zoom);
  const width = Math.max(1, Math.round(base.width / zoom));
  const height = Math.max(1, Math.round(base.height / zoom));

  // Slack is how far the rectangle can travel in each direction. Offset 0
  // centres it in the slack (which, at zoom 1, is the centre-crop position).
  const slackX = rotated.width - width;
  const slackY = rotated.height - height;
  const x = Math.round((slackX / 2) * (1 + clampOffset(state.offsetX)));
  const y = Math.round((slackY / 2) * (1 + clampOffset(state.offsetY)));

  return {
    x: Math.min(Math.max(0, x), slackX),
    y: Math.min(Math.max(0, y), slackY),
    width,
    height,
  };
}

/** Full selection (rect + rotation) for the compression pipeline. */
export function cropSelectionFor(
  original: Dimensions,
  aspect: number | null | undefined,
  state: CropState,
): CropSelection {
  return { rect: cropRectFor(original, aspect, state), rotation: state.rotation };
}

/** True when the user hasn't changed anything — pipeline may skip cropping. */
export function isDefaultCrop(state: CropState): boolean {
  return (
    clampZoom(state.zoom) === 1 &&
    clampOffset(state.offsetX) === 0 &&
    clampOffset(state.offsetY) === 0 &&
    state.rotation === 0
  );
}

/**
 * Convert a drag delta (in display pixels) into offset units. Dragging the
 * image right should reveal its left side, i.e. move the crop window left,
 * so the sign flips. `frameWidth`/`frameHeight` are the crop window's
 * display size; `rect`/`rotated` give the slack in image pixels.
 */
export function dragToOffset(
  state: CropState,
  dxDisplay: number,
  dyDisplay: number,
  frame: Dimensions,
  rotated: Dimensions,
  rect: CropRect,
): CropState {
  const slackX = rotated.width - rect.width;
  const slackY = rotated.height - rect.height;
  // Display pixels per image pixel inside the frame.
  const scaleX = frame.width > 0 ? rect.width / frame.width : 0;
  const scaleY = frame.height > 0 ? rect.height / frame.height : 0;
  const dOffsetX = slackX > 0 && scaleX > 0 ? (-dxDisplay * scaleX) / (slackX / 2) : 0;
  const dOffsetY = slackY > 0 && scaleY > 0 ? (-dyDisplay * scaleY) / (slackY / 2) : 0;
  return {
    ...state,
    offsetX: clampOffset(state.offsetX + dOffsetX),
    offsetY: clampOffset(state.offsetY + dOffsetY),
  };
}
