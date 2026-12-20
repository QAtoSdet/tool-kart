import { describe, it, expect, vi } from "vitest";
import { isHeicFile, prepareImageFile, decodeHeicToJpeg, HeicDecodeError } from "./heic";

// A minimal HEIC-flavoured fixture (ftyp box). The real decoder is mocked:
// jsdom cannot run libheif, and the point here is the wiring + fallbacks.
const heicFixture = () =>
  new File(
    [new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63])],
    "IMG_2041.HEIC",
    { type: "image/heic" },
  );

describe("isHeicFile", () => {
  it("spots HEIC/HEIF by MIME type or extension", () => {
    expect(isHeicFile({ name: "IMG_1.HEIC", type: "" })).toBe(true);
    expect(isHeicFile({ name: "x", type: "image/heif" })).toBe(true);
    expect(isHeicFile({ name: "x.jpg", type: "image/jpeg" })).toBe(false);
  });
});

describe("prepareImageFile", () => {
  it("passes non-HEIC files through without loading the decoder", async () => {
    const loadConverter = vi.fn();
    const jpg = new File(["x"], "photo.jpg", { type: "image/jpeg" });
    await expect(prepareImageFile(jpg, { loadConverter })).resolves.toBe(jpg);
    expect(loadConverter).not.toHaveBeenCalled();
  });

  it("keeps the original when the browser decodes HEIC natively (Safari)", async () => {
    const loadConverter = vi.fn();
    const file = heicFixture();
    await expect(
      prepareImageFile(file, { loadConverter, canDecodeNatively: async () => true }),
    ).resolves.toBe(file);
    expect(loadConverter).not.toHaveBeenCalled();
  });

  it("lazy-decodes HEIC to a JPEG file with the same base name", async () => {
    const jpeg = new Blob(["jpeg-bytes"], { type: "image/jpeg" });
    const convert = vi.fn(async () => jpeg);
    const out = await prepareImageFile(heicFixture(), {
      loadConverter: async () => convert,
      canDecodeNatively: async () => false,
    });
    expect(convert).toHaveBeenCalledWith(
      expect.objectContaining({ toType: "image/jpeg", quality: 0.92 }),
    );
    expect(out.name).toBe("IMG_2041.jpg");
    expect(out.type).toBe("image/jpeg");
    expect(out.size).toBe(jpeg.size);
  });

  it("throws HeicDecodeError (fallback message path) when decoding fails", async () => {
    await expect(
      prepareImageFile(heicFixture(), {
        loadConverter: async () => async () => {
          throw new Error("libheif: unsupported");
        },
        canDecodeNatively: async () => false,
      }),
    ).rejects.toBeInstanceOf(HeicDecodeError);
  });

  it("throws HeicDecodeError when the decoder chunk fails to load", async () => {
    await expect(
      decodeHeicToJpeg(heicFixture(), {
        loadConverter: async () => {
          throw new Error("chunk load failed");
        },
      }),
    ).rejects.toBeInstanceOf(HeicDecodeError);
  });

  it("rejects an empty decoder result and unwraps multi-image arrays", async () => {
    await expect(
      decodeHeicToJpeg(heicFixture(), {
        loadConverter: async () => async () => new Blob([]),
      }),
    ).rejects.toBeInstanceOf(HeicDecodeError);
    const first = new Blob(["a"], { type: "image/jpeg" });
    await expect(
      decodeHeicToJpeg(heicFixture(), {
        loadConverter: async () => async () => [first, new Blob(["b"])],
      }),
    ).resolves.toBe(first);
  });
});
