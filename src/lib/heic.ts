/**
 * HEIC/HEIF support (iPhone photos).
 *
 * The decoder (heic2any, a libheif build, ~1.3 MB) is loaded with a dynamic
 * import ONLY when a HEIC file is actually chosen and the browser cannot
 * decode it natively (Safari can; Chrome/Firefox cannot). It is never part of
 * any page's first-load bundle — see the bundle check in docs/STATUS.md.
 * Decoding happens on the device; the photo is never uploaded.
 */

export function isHeicFile(file: { name: string; type: string }): boolean {
  const type = file.type.toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase();
  return type === "image/heic" || type === "image/heif" || ext === "heic" || ext === "heif";
}

/** Thrown when a HEIC file could not be decoded on this device. */
export class HeicDecodeError extends Error {
  constructor(message = "Could not decode HEIC image") {
    super(message);
    this.name = "HeicDecodeError";
  }
}

export type HeicConverter = (options: {
  blob: Blob;
  toType?: string;
  quality?: number;
}) => Promise<Blob | Blob[]>;

async function loadHeicConverter(): Promise<HeicConverter> {
  // Dynamic import: webpack splits heic2any into its own chunk, fetched only
  // on the first HEIC file that needs it.
  const mod = await import("heic2any");
  return mod.default as HeicConverter;
}

/** True when the browser itself can decode this file (e.g. Safari + HEIC). */
async function canDecodeNatively(file: Blob): Promise<boolean> {
  if (typeof createImageBitmap !== "function") return false;
  try {
    const bitmap = await createImageBitmap(file);
    bitmap.close();
    return true;
  } catch {
    return false;
  }
}

export interface HeicDeps {
  loadConverter?: () => Promise<HeicConverter>;
  canDecodeNatively?: (file: Blob) => Promise<boolean>;
}

/** Decode a HEIC/HEIF blob to a JPEG blob. Throws HeicDecodeError on failure. */
export async function decodeHeicToJpeg(file: Blob, deps: HeicDeps = {}): Promise<Blob> {
  let converted: Blob | Blob[];
  try {
    const convert = await (deps.loadConverter ?? loadHeicConverter)();
    converted = await convert({ blob: file, toType: "image/jpeg", quality: 0.92 });
  } catch (e) {
    throw new HeicDecodeError(e instanceof Error ? e.message : undefined);
  }
  const blob = Array.isArray(converted) ? converted[0] : converted;
  if (!blob || blob.size <= 0) throw new HeicDecodeError("Decoder returned no image");
  return blob.type === "image/jpeg" ? blob : new Blob([blob], { type: "image/jpeg" });
}

/**
 * Return a file the image tools can work with: non-HEIC files and HEIC files
 * the browser decodes natively pass through unchanged; other HEIC files are
 * decoded to a JPEG File (same base name) on the device. Throws
 * HeicDecodeError when decoding fails, so callers can show the fallback
 * message instead of a generic error.
 */
export async function prepareImageFile(file: File, deps: HeicDeps = {}): Promise<File> {
  if (!isHeicFile(file)) return file;
  if (await (deps.canDecodeNatively ?? canDecodeNatively)(file)) return file;
  const jpeg = await decodeHeicToJpeg(file, deps);
  const base = file.name.replace(/\.[^.]+$/, "") || "image";
  return new File([jpeg], `${base}.jpg`, { type: "image/jpeg", lastModified: file.lastModified });
}
