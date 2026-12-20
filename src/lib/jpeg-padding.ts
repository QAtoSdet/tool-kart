/**
 * Disclosed, opt-in padding of a JPEG to reach a portal's *minimum* file size.
 *
 * Some exam portals reject files that are too small (e.g. RRB signature 30–49 KB).
 * A tightly cropped signature can be under the floor even at 100% quality, and
 * re-encoding cannot invent detail. The standard, harmless remedy is to insert
 * JPEG COM (comment) segments after the SOI marker: decoders skip them, the
 * pixels, dimensions and quality are bit-for-bit the image data as before, and
 * only the file size grows. Competitors do this silently; Tool-Kart only does
 * it when the user explicitly opts in, with the disclosure shown in the UI.
 *
 * Everything runs locally on bytes the canvas already produced — no upload.
 */

/** Largest payload one COM segment can carry: 16-bit length includes its own 2 bytes. */
const MAX_COM_PAYLOAD = 65_533;
/** Marker (2) + length (2) overhead per COM segment. */
const COM_OVERHEAD = 4;
/** Padding text, so anyone inspecting the file can see what the extra bytes are. */
const PAD_TEXT = "Tool-Kart: padding added at your request to reach the form minimum size. Image unchanged. ";

export function isJpegBytes(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8;
}

/**
 * Return JPEG bytes padded to at least `minBytes`, or null when that is
 * impossible: not a JPEG, or the minimum exceeds `maxBytes` (the portal's
 * maximum, so padding would trade one rejection for another). Already-large
 * enough input is returned unchanged. The result is exactly `minBytes` when
 * padding is added, so it stays as small as the minimum allows.
 */
export function padJpegBytesToMin(
  bytes: Uint8Array,
  minBytes: number,
  maxBytes: number,
): Uint8Array | null {
  if (!isJpegBytes(bytes)) return null;
  if (minBytes <= bytes.length) return bytes;
  if (minBytes > maxBytes) return null;
  // The smallest COM segment is 4 bytes, so a 1–3 byte shortfall pads a
  // little past the minimum instead of failing.
  const targetBytes = Math.max(minBytes, bytes.length + COM_OVERHEAD);
  if (targetBytes > maxBytes) return null;

  let remaining = targetBytes - bytes.length;
  const segments: Uint8Array[] = [];
  while (remaining > 0) {
    // A segment needs at least the 4 overhead bytes; a remainder of 1–3 bytes
    // is absorbed by making the previous segment that much smaller instead.
    let payload = Math.min(remaining - COM_OVERHEAD, MAX_COM_PAYLOAD);
    if (remaining - (payload + COM_OVERHEAD) > 0 && remaining - (payload + COM_OVERHEAD) < COM_OVERHEAD) {
      payload -= COM_OVERHEAD - (remaining - (payload + COM_OVERHEAD));
    }
    if (payload < 0) return null;
    const segment = new Uint8Array(COM_OVERHEAD + payload);
    segment[0] = 0xff;
    segment[1] = 0xfe; // COM
    const length = payload + 2; // length field counts itself, not the marker
    segment[2] = (length >> 8) & 0xff;
    segment[3] = length & 0xff;
    for (let i = 0; i < payload; i++) {
      segment[COM_OVERHEAD + i] = PAD_TEXT.charCodeAt(i % PAD_TEXT.length);
    }
    segments.push(segment);
    remaining -= segment.length;
  }

  const out = new Uint8Array(targetBytes);
  out.set(bytes.subarray(0, 2), 0); // SOI
  let offset = 2;
  for (const segment of segments) {
    out.set(segment, offset);
    offset += segment.length;
  }
  out.set(bytes.subarray(2), offset);
  return out;
}

/**
 * Blob wrapper: pad a JPEG blob to at least `minBytes` (and at most
 * `maxBytes`). Returns the original blob when already large enough, or null
 * when padding cannot satisfy both limits.
 */
export async function padJpegBlobToMin(
  blob: Blob,
  minBytes: number,
  maxBytes: number,
): Promise<Blob | null> {
  if (blob.size >= minBytes) return blob;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const padded = padJpegBytesToMin(bytes, minBytes, maxBytes);
  if (!padded) return null;
  return new Blob([padded.buffer as ArrayBuffer], { type: "image/jpeg" });
}
