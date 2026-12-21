/** ImageToKb strings, extracted so label-only imports don't pull the
 * whole KB pipeline into first load (re-audit mini-batch). */
import { ENGLISH_CROP_LABELS, type CropLabels } from "./crop-labels";

/** Every visible string, so the Hindi page can reuse the widget. Templates use {placeholders}. */
export interface ImageToKbLabels {
  errNotImage: string;
  errHeic: string;
  /** {mb} */
  errTooLarge: string;
  errEmpty: string;
  /** {kb} */
  errTooBig: string;
  errGeneric: string;
  dropPrompt: string;
  choose: string;
  pasteHint: string;
  /** {max} — shown when several files can be processed at once. */
  batchHint: string;
  /** {max} */
  errTooMany: string;
  /** {n} */
  filesSelected: string;
  presetLabel: string;
  presetNone: string;
  presetRules: string;
  maxSize: string;
  customSize: string;
  errRange: string;
  maxWidth: string;
  maxWidthHint: string;
  maxWidthPlaceholder: string;
  working: string;
  /** {kb} */
  makeUnder: string;
  /** {n}, {kb} */
  makeUnderAll: string;
  resultAlt: string;
  originalAlt: string;
  /** "⚠ This file is" + <strong>size</strong> + belowMinAfter */
  belowMinBefore: string;
  /** {min} */
  belowMinAfter: string;
  /** {min} — short version for batch rows. */
  belowMinShort: string;
  done: string;
  /** {min}, {max} */
  allowed: string;
  /** {max} */
  limit: string;
  /** {w}, {h}, {q} */
  dims: string;
  /** {size} */
  original: string;
  alreadyUnder: string;
  download: string;
  /** {n} — batch ZIP download button. */
  downloadZip: string;
  footnote: string;
  takePhoto: string;
  checklistTitle: string;
  /** {size}, {min}, {max} — min may be empty when no minimum. */
  checkSize: string;
  /** Checklist size row when there is no minimum (never display "0–max"). */
  checkSizeNoMin: string;
  /** {w}, {h}, {ew}, {eh} */
  checkDimensions: string;
  checkFormat: string;
  pass: string;
  fail: string;
  /** {min} */
  padButton: string;
  padDisclosure: string;
  paddedNote: string;
  /** {w}, {h} */
  exactNote: string;
  /** Manual crop framing strings. */
  crop: CropLabels;
}

export const ENGLISH_IMAGE_TO_KB_LABELS: ImageToKbLabels = {
  errNotImage: "Please choose an image file (JPG, PNG or WebP).",
  errHeic: "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to \u201CMost Compatible\u201D and retake it.",
  errTooLarge:
    "That file is over {mb} MB, which is too large to process safely on a phone. Shrink or re-export it first, then try again.",
  errEmpty: "That file is empty or damaged, so it can't be opened. Try a different copy of the image.",
  errTooBig: "Couldn't get this image under {kb} KB without making it too small. Try a larger size limit.",
  errGeneric: "Something went wrong. Try a different image.",
  dropPrompt: "Drag & drop a photo here, or",
  choose: "Choose image",
  pasteHint: "You can also paste an image with Ctrl+V (Cmd+V on a Mac).",
  batchHint: "You can choose up to {max} images at once — they are processed one by one on your device.",
  errTooMany: "Only the first {max} images were kept. Process the rest in a second batch.",
  filesSelected: "{n} images selected",
  presetLabel: "Form preset (optional)",
  presetNone: "No preset — I'll set the size myself",
  presetRules: "Official rules",
  maxSize: "Maximum file size",
  customSize: "Custom size in KB",
  errRange: "Enter a size between 5 and 5000 KB.",
  maxWidth: "Max width in pixels (optional)",
  maxWidthHint: "Only if your form also limits the pixel size.",
  maxWidthPlaceholder: "e.g. 600",
  working: "Working…",
  makeUnder: "Make it under {kb} KB",
  makeUnderAll: "Make all {n} under {kb} KB",
  resultAlt: "Resized result",
  originalAlt: "Your original image",
  belowMinBefore: "⚠ This file is",
  belowMinAfter:
    ", below the {min} KB minimum, so the portal may reject it. The image is too small to reach it: use a larger photo or scan at a higher resolution (at least 200 dpi), then try again.",
  belowMinShort: "⚠ Below the {min} KB minimum — the portal may reject it. Start from a larger image.",
  done: "Done:",
  allowed: "(allowed {min}–{max} KB)",
  limit: "(limit {max} KB)",
  dims: "{w} × {h} px · JPG quality {q}%",
  original: "Original: {size}",
  alreadyUnder: " — it was already under the limit.",
  download: "Download JPG",
  downloadZip: "Download all {n} as ZIP",
  footnote:
    "The result is always a JPG, the format almost every form accepts. Sizes use 1 KB = 1,000 bytes, so the file fits even portals that count 1 KB as 1,024 bytes. Re-encoding in your browser also removes EXIF and location metadata from the result.",
  takePhoto: "Take photo",
  checklistTitle: "Check against the form rules",
  checkSize: "File size {size} (allowed {min}–{max} KB)",
  checkSizeNoMin: "File size {size} (up to {max} KB)",
  checkDimensions: "Dimensions {w} × {h} px (required {ew} × {eh} px)",
  checkFormat: "Format JPG",
  pass: "Pass",
  fail: "Fail",
  padButton: "Pad file to reach the {min} KB minimum",
  padDisclosure:
    "Padding adds harmless filler data inside the JPG so the portal accepts its size. The image itself — pixels, dimensions and quality — is unchanged. This is optional and only happens if you tap the button.",
  paddedNote: "Padding added at your request; the image is unchanged.",
  exactNote:
    "This form needs exactly {w} × {h} px. Frame it below, or skip framing and the centre is used — never stretched either way.",
  crop: ENGLISH_CROP_LABELS,
};