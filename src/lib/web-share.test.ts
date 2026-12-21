import { describe, expect, it, vi } from "vitest";
import {
  canShareFile,
  cleanShareUrl,
  shareFileOrDownload,
  sharePageOrCopy,
} from "./web-share";

const blob = new Blob(["x"], { type: "image/jpeg" });
const abort = () => Object.assign(new Error("cancelled"), { name: "AbortError" });

describe("shareFileOrDownload", () => {
  it("shares the file when the browser supports it", async () => {
    const share = vi.fn(async () => {});
    const download = vi.fn();
    const outcome = await shareFileOrDownload(
      blob,
      "photo.jpg",
      { share, canShare: () => true },
      download,
    );
    expect(outcome).toBe("shared");
    expect(share).toHaveBeenCalledWith({
      files: [expect.objectContaining({ name: "photo.jpg", type: "image/jpeg" })],
    });
    expect(download).not.toHaveBeenCalled();
  });

  it("falls back to download when file sharing is unsupported", async () => {
    const download = vi.fn();
    expect(await shareFileOrDownload(blob, "photo.jpg", {}, download)).toBe("downloaded");
    expect(
      await shareFileOrDownload(blob, "photo.jpg", { share: vi.fn(), canShare: () => false }, download),
    ).toBe("downloaded");
    expect(download).toHaveBeenCalledTimes(2);
  });

  it("user cancelling the sheet does not trigger a download", async () => {
    const download = vi.fn();
    const outcome = await shareFileOrDownload(
      blob,
      "photo.jpg",
      { share: vi.fn(async () => { throw abort(); }), canShare: () => true },
      download,
    );
    expect(outcome).toBe("cancelled");
    expect(download).not.toHaveBeenCalled();
  });

  it("a real share failure still gives the user their file", async () => {
    const download = vi.fn();
    const outcome = await shareFileOrDownload(
      blob,
      "photo.jpg",
      { share: vi.fn(async () => { throw new Error("nope"); }), canShare: () => true },
      download,
    );
    expect(outcome).toBe("downloaded");
    expect(download).toHaveBeenCalledOnce();
  });

  it("canShareFile probes type support and never throws", () => {
    expect(canShareFile({}, "a.jpg", "image/jpeg")).toBe(false);
    expect(
      canShareFile({ share: vi.fn(), canShare: () => { throw new Error("x"); } }, "a.jpg", "image/jpeg"),
    ).toBe(false);
    expect(canShareFile({ share: vi.fn(), canShare: () => true }, "a.jpg", "image/jpeg")).toBe(true);
  });
});

describe("sharePageOrCopy", () => {
  it("shares via OS sheet, else copies, cancel is silent", async () => {
    expect(
      await sharePageOrCopy("Guide", "https://www.tool-kart.com/guides/x", { share: vi.fn(async () => {}) }),
    ).toBe("shared");
    const writeText = vi.fn(async () => {});
    expect(
      await sharePageOrCopy("Guide", "https://www.tool-kart.com/guides/x", { clipboard: { writeText } }),
    ).toBe("copied");
    expect(writeText).toHaveBeenCalledWith("https://www.tool-kart.com/guides/x");
    expect(
      await sharePageOrCopy("Guide", "https://x", { share: vi.fn(async () => { throw abort(); }) }),
    ).toBe("cancelled");
    expect(await sharePageOrCopy("Guide", "https://x", {})).toBe("failed");
  });

  it("cleanShareUrl strips query/fragment (no typed inputs in content shares)", () => {
    expect(cleanShareUrl("https://www.tool-kart.com/", "/guides/how-to-calculate-emi?amount=500000#x")).toBe(
      "https://www.tool-kart.com/guides/how-to-calculate-emi",
    );
    expect(cleanShareUrl("https://www.tool-kart.com", "/exams/ssc-cgl-photo-signature-size")).toBe(
      "https://www.tool-kart.com/exams/ssc-cgl-photo-signature-size",
    );
  });
});
