import { describe, it, expect } from "vitest";
import { crc32, dedupeFileNames, safeZipEntryName, buildZipBytes, createZipBlob } from "./zip";

const enc = (s: string) => new TextEncoder().encode(s);

/** Parse the central directory back out, like an unzipper would. */
function readCentralDirectory(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // End of central directory is the last 22 bytes (no comment).
  const eocd = bytes.length - 22;
  expect(view.getUint32(eocd, true)).toBe(0x06054b50);
  const count = view.getUint16(eocd + 10, true);
  let pos = view.getUint32(eocd + 16, true);
  const entries = [];
  for (let i = 0; i < count; i++) {
    expect(view.getUint32(pos, true)).toBe(0x02014b50);
    const crc = view.getUint32(pos + 16, true);
    const size = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const localOffset = view.getUint32(pos + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    // Follow the local header to the stored data and verify it.
    expect(view.getUint32(localOffset, true)).toBe(0x04034b50);
    const localNameLen = view.getUint16(localOffset + 26, true);
    const dataStart = localOffset + 30 + localNameLen;
    const data = bytes.subarray(dataStart, dataStart + size);
    entries.push({ name, crc, size, data: new TextDecoder().decode(data) });
    pos += 46 + nameLen;
  }
  return entries;
}

describe("crc32", () => {
  it("matches the standard check value", () => {
    expect(crc32(enc("123456789"))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array())).toBe(0);
  });
});

describe("dedupeFileNames", () => {
  it("suffixes duplicates before the extension, case-insensitively", () => {
    expect(dedupeFileNames(["photo.jpg", "photo.jpg", "PHOTO.JPG", "a.pdf", "photo-2.jpg"])).toEqual([
      "photo.jpg",
      "photo-2.jpg",
      "PHOTO-3.JPG",
      "a.pdf",
      "photo-2-2.jpg",
    ]);
  });
  it("handles extensionless names and path separators", () => {
    expect(safeZipEntryName("../../etc/passwd")).toBe("passwd");
    expect(dedupeFileNames(["README", "README"])).toEqual(["README", "README-2"]);
  });
});

describe("buildZipBytes", () => {
  it("produces a readable store-only archive with deduped names", () => {
    const bytes = buildZipBytes(
      [
        { name: "ssc-signature-15kb.jpg", data: enc("first") },
        { name: "ssc-signature-15kb.jpg", data: enc("second!") },
        { name: "फ़ोटो.jpg", data: enc("hindi name") },
      ],
      new Date(2026, 11, 20, 12, 0, 0),
    );
    const entries = readCentralDirectory(bytes);
    expect(entries.map((e) => e.name)).toEqual([
      "ssc-signature-15kb.jpg",
      "ssc-signature-15kb-2.jpg",
      "फ़ोटो.jpg",
    ]);
    expect(entries.map((e) => e.data)).toEqual(["first", "second!", "hindi name"]);
    for (const e of entries) expect(e.crc).toBe(crc32(enc(e.data)));
  });

  it("handles an empty archive", () => {
    expect(readCentralDirectory(buildZipBytes([]))).toEqual([]);
  });
});

describe("createZipBlob", () => {
  it("zips blobs with an application/zip type", async () => {
    const blob = await createZipBlob([
      { name: "page-1.pdf", blob: new Blob(["%PDF-1"]) },
      { name: "page-1.pdf", blob: new Blob(["%PDF-2"]) },
    ]);
    expect(blob.type).toBe("application/zip");
    const entries = readCentralDirectory(new Uint8Array(await blob.arrayBuffer()));
    expect(entries.map((e) => e.name)).toEqual(["page-1.pdf", "page-1-2.pdf"]);
  });
});
