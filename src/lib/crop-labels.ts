/** Crop framing strings, extracted so label-only imports stay light
 * (re-audit mini-batch: lazy ImageToKb in white-background tool). */
/** Every visible string, so the Hindi page can reuse the cropper. */
export interface CropLabels {
  title: string;
  hint: string;
  zoom: string;
  rotateLeft: string;
  rotateRight: string;
  reset: string;
  frameLabel: string;
}

export const ENGLISH_CROP_LABELS: CropLabels = {
  title: "Frame your image (optional)",
  hint: "Drag to move, pinch or use the slider to zoom. Skip this and the centre is used, as before.",
  zoom: "Zoom",
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  reset: "Reset framing",
  frameLabel: "Crop frame. Drag to move, arrow keys nudge, plus and minus zoom.",
};
