import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Mock the canvas-based wrapper; the size search itself is tested in image-target-size.test.ts.
vi.mock("@/lib/image-compression", async () => {
  const actual = await vi.importActual<typeof import("@/lib/image-compression")>(
    "@/lib/image-compression",
  );
  return { ...actual, compressToTargetSize: vi.fn() };
});


// HEIC decode is mocked: by default it fails, exercising the fallback message.
vi.mock("@/lib/heic", async () => {
  const actual = await vi.importActual<typeof import("@/lib/heic")>("@/lib/heic");
  return {
    ...actual,
    prepareImageFile: vi.fn(async (f: File) => {
      if (actual.isHeicFile(f)) throw new actual.HeicDecodeError("mock decode failure");
      return f;
    }),
  };
});

import { ImageToKb, formatKb } from "./ImageToKb";
import { compressToTargetSize } from "@/lib/image-compression";

const mocked = vi.mocked(compressToTargetSize);

// jsdom never loads images; stand in a 1200×900 photo for the cropper preview.
class FakeImage {
  naturalWidth = 1200;
  naturalHeight = 900;
  onload: (() => void) | null = null;
  set src(_v: string) {
    queueMicrotask(() => this.onload?.());
  }
}

beforeEach(() => {
  vi.stubGlobal("Image", FakeImage);
  globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
  globalThis.URL.revokeObjectURL = vi.fn();
  vi.clearAllMocks();
});

const photo = () => new File([new Uint8Array(2_400_000)], "photo.png", { type: "image/png" });

async function upload() {
  const user = userEvent.setup();
  render(<ImageToKb />);
  await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
  return user;
}

describe("ImageToKb", () => {
  it("defaults to 50 KB and switches target via presets", async () => {
    const user = await upload();
    expect(screen.getByRole("button", { name: /under 50 KB/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "20 KB" }));
    expect(screen.getByRole("button", { name: "20 KB" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /under 20 KB/ })).toBeInTheDocument();
  });

  it("compresses to the target and offers a download", async () => {
    mocked.mockResolvedValue({
      blob: new Blob([new Uint8Array(48_200)]),
      width: 800,
      height: 600,
      quality: 0.71,
    });
    const user = await upload();
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await waitFor(() => expect(mocked).toHaveBeenCalledWith(expect.any(File), 50, undefined, 0, undefined));
    expect(await screen.findByRole("status")).toHaveTextContent("48.2 KB");
    expect(screen.getByText(/800 × 600 px · JPG quality 71%/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /download jpg/i })).toBeInTheDocument();
  });

  it("passes the optional max width", async () => {
    mocked.mockResolvedValue({ blob: new Blob([new Uint8Array(10)]), width: 600, height: 450, quality: 0.9 });
    const user = await upload();
    await user.type(screen.getByLabelText(/max width/i), "600");
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await waitFor(() => expect(mocked).toHaveBeenCalledWith(expect.any(File), 50, 600, 0, undefined));
  });

  it("explains when the target can't be met", async () => {
    mocked.mockResolvedValue(null);
    const user = await upload();
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn't get this image under 50 KB/i);
  });

  it("validates a custom size", async () => {
    await upload();
    fireEvent.change(screen.getByLabelText("Custom size in KB"), { target: { value: "2" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/between 5 and 5000/);
    expect(screen.getByRole("button", { name: /under/ })).toBeDisabled();
  });
});

describe("formatKb", () => {
  it("rounds down so a file under the limit never reads as the limit", () => {
    expect(formatKb(49_517)).toBe("49.5 KB"); // real 50 KB browser result
    expect(formatKb(49_990)).toBe("49.9 KB");
    expect(formatKb(19_749)).toBe("19.7 KB");
    expect(formatKb(6_468_552)).toBe("6468 KB");
  });
});

describe("ImageToKb — stale results", () => {
  it("discards a run that finishes after a new file was chosen", async () => {
    let finish!: (v: Awaited<ReturnType<typeof compressToTargetSize>>) => void;
    mocked.mockImplementationOnce(() => new Promise((r) => (finish = r)));
    const user = await upload();
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await user.upload(
      screen.getByLabelText("Choose image") as HTMLInputElement,
      new File([new Uint8Array(10)], "second.png", { type: "image/png" }),
    );
    finish({ blob: new Blob([new Uint8Array(100)]), width: 10, height: 10, quality: 0.9 });
    await waitFor(() => expect(screen.getByRole("button", { name: /under 50 KB/ })).toBeEnabled());
    expect(screen.queryByRole("button", { name: /download jpg/i })).not.toBeInTheDocument();
  });
});

describe("ImageToKb — minimum size (exam presets)", () => {
  async function uploadWith(props: { defaultKb: number; minKb: number; presets?: number[] }) {
    const user = userEvent.setup();
    render(<ImageToKb {...props} />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    return user;
  }

  it("passes the minimum to the compressor and shows the allowed range", async () => {
    mocked.mockResolvedValue({ blob: new Blob([new Uint8Array(19_000)]), width: 400, height: 150, quality: 0.8 });
    const user = await uploadWith({ defaultKb: 20, minKb: 10, presets: [] });
    expect(screen.queryByRole("button", { name: "50 KB" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /under 20 KB/ }));
    await waitFor(() => expect(mocked).toHaveBeenCalledWith(expect.any(File), 20, undefined, 10, undefined));
    expect(await screen.findByRole("status")).toHaveTextContent("allowed 10–20 KB");
  });

  it("warns instead of claiming success when the file is under the minimum", async () => {
    // 10,000 bytes < 10 × 1,024: under a 10 KB minimum by the stricter count.
    mocked.mockResolvedValue({ blob: new Blob([new Uint8Array(10_000)]), width: 140, height: 60, quality: 1 });
    const user = await uploadWith({ defaultKb: 20, minKb: 10 });
    await user.click(screen.getByRole("button", { name: /under 20 KB/ }));
    expect(await screen.findByRole("status")).toHaveTextContent(/below the 10 KB minimum/);
    expect(screen.queryByText(/^Done:/)).not.toBeInTheDocument();
  });
});

describe("ImageToKb — form presets, batch, paste, validation", () => {
  it("a form preset sets the range and exact pixel size", async () => {
    mocked.mockResolvedValue({ blob: new Blob([new Uint8Array(30_000)]), width: 200, height: 230, quality: 0.8 });
    const user = userEvent.setup();
    render(<ImageToKb allowBatch showFormPresets />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    await user.selectOptions(screen.getByLabelText(/form preset/i), "ibps-photo");
    expect(screen.getByText(/frame your face below/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /official rules/i })).toHaveAttribute(
      "href",
      "/exams/ibps-sbi-photo-signature-size",
    );
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await waitFor(() =>
      expect(mocked).toHaveBeenCalledWith(expect.any(File), 50, undefined, 20, {
        exactWidth: 200,
        exactHeight: 230,
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("allowed 20–50 KB");
  });

  it("editing the KB size by hand leaves the preset behind", async () => {
    const user = userEvent.setup();
    render(<ImageToKb allowBatch showFormPresets />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    await user.selectOptions(screen.getByLabelText(/form preset/i), "ssc-signature");
    expect(screen.getByRole("button", { name: /under 20 KB/ })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Custom size in KB"), { target: { value: "100" } });
    expect(screen.getByLabelText(/form preset/i)).toHaveValue("");
    expect(screen.getByRole("button", { name: /under 100 KB/ })).toBeInTheDocument();
  });

  it("processes a batch sequentially with per-file results and downloads", async () => {
    const order: string[] = [];
    mocked.mockImplementation(async (f: File) => {
      order.push(f.name);
      return { blob: new Blob([new Uint8Array(19_000)]), width: 400, height: 300, quality: 0.8 };
    });
    const user = userEvent.setup();
    render(<ImageToKb allowBatch showFormPresets />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, [
      new File([new Uint8Array(1000)], "photo.jpg", { type: "image/jpeg" }),
      new File([new Uint8Array(1000)], "signature.jpg", { type: "image/jpeg" }),
    ]);
    expect(await screen.findByText(/2 images selected/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /make all 2 under 50 KB/i }));
    await waitFor(() => expect(screen.getAllByRole("button", { name: /download jpg/i })).toHaveLength(2));
    expect(order).toEqual(["photo.jpg", "signature.jpg"]);
    expect(screen.getByText(/2\/2/)).toBeInTheDocument();

    // One ZIP for the whole batch, containing both results.
    const blobs: Blob[] = [];
    globalThis.URL.createObjectURL = vi.fn((b: Blob) => { blobs.push(b); return "blob:zip"; });
    await user.click(screen.getByRole("button", { name: /download all 2 as zip/i }));
    await waitFor(() => expect(blobs).toHaveLength(1));
    expect(blobs[0].type).toBe("application/zip");
    const bytes = new Uint8Array(await blobs[0].arrayBuffer());
    expect(String.fromCharCode(bytes[0], bytes[1])).toBe("PK");
    expect(new TextDecoder().decode(bytes)).toContain("photo-50kb.jpg");
    expect(new TextDecoder().decode(bytes)).toContain("signature-50kb.jpg");
  });

  it("keeps going when one batch file fails, and says why", async () => {
    mocked
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ blob: new Blob([new Uint8Array(10)]), width: 10, height: 10, quality: 0.9 });
    const user = userEvent.setup();
    render(<ImageToKb allowBatch />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, [
      new File([new Uint8Array(1000)], "a.jpg", { type: "image/jpeg" }),
      new File([new Uint8Array(1000)], "b.jpg", { type: "image/jpeg" }),
    ]);
    await user.click(screen.getByRole("button", { name: /make all 2/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn't get this image under 50 KB/i);
    expect(screen.getAllByRole("button", { name: /download jpg/i })).toHaveLength(1);
  });

  it("accepts a pasted image", async () => {
    render(<ImageToKb allowBatch showFormPresets />);
    const pasted = new File([new Uint8Array(1000)], "pasted.png", { type: "image/png" });
    fireEvent.paste(window, { clipboardData: { files: [pasted] } });
    expect(await screen.findByText(/pasted\.png/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /under 50 KB/ })).toBeInTheDocument();
  });

  it("explains HEIC decode failure and oversized files instead of failing generically", async () => {
    render(<ImageToKb allowBatch />);
    const dropZone = screen.getByText(/drag & drop/i).closest("div")!;
    fireEvent.drop(dropZone, {
      dataTransfer: { files: [new File([new Uint8Array(10)], "IMG_1.heic", { type: "image/heic" })] },
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn't be opened on this device/i);

    const huge = new File([new Uint8Array(10)], "scan.jpg", { type: "image/jpeg" });
    Object.defineProperty(huge, "size", { value: 26 * 1024 * 1024 });
    fireEvent.drop(dropZone, { dataTransfer: { files: [huge] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/over 25 MB/i);
  });
});

describe("ImageToKb — Batch 1b checklist, padding, camera, filenames", () => {
  const jpegBlob = (size: number) => {
    const bytes = new Uint8Array(size).fill(0x11);
    bytes[0] = 0xff;
    bytes[1] = 0xd8;
    bytes[size - 2] = 0xff;
    bytes[size - 1] = 0xd9;
    return new Blob([bytes.buffer as ArrayBuffer], { type: "image/jpeg" });
  };

  it("shows a pass/fail checklist against the chosen preset", async () => {
    mocked.mockResolvedValue({ blob: jpegBlob(32_000), width: 200, height: 230, quality: 0.8 });
    const user = userEvent.setup();
    render(<ImageToKb allowBatch showFormPresets />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    await user.selectOptions(screen.getByLabelText(/form preset/i), "ibps-photo");
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    expect(await screen.findByText(/check against the form rules/i)).toBeInTheDocument();
    expect(screen.getByText(/file size 32 KB \(allowed 20–50 KB\)/i)).toBeInTheDocument();
    expect(screen.getByText(/dimensions 200 × 230 px \(required 200 × 230 px\)/i)).toBeInTheDocument();
    expect(screen.getByText(/format jpg/i)).toBeInTheDocument();
    expect(screen.getAllByText("Pass")).toHaveLength(3);
    expect(screen.queryByText("Fail")).not.toBeInTheDocument();
  });

  it("offers disclosed opt-in padding below the minimum, never silently", async () => {
    mocked.mockResolvedValue({ blob: jpegBlob(8_000), width: 140, height: 60, quality: 1 });
    const user = userEvent.setup();
    render(<ImageToKb defaultKb={20} minKb={10} presets={[]} />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    await user.click(screen.getByRole("button", { name: /under 20 KB/ }));
    // Fail verdict + disclosure first; size unchanged until the user opts in.
    expect(await screen.findByText("Fail")).toBeInTheDocument();
    expect(screen.getByText(/padding adds harmless filler data/i)).toBeInTheDocument();
    expect(screen.getByText(/image itself.*is unchanged/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /pad file to reach the 10 kb minimum/i }));
    await waitFor(() => expect(screen.queryByText("Fail")).not.toBeInTheDocument());
    expect(screen.getByText(/padding added at your request/i)).toBeInTheDocument();
    expect(screen.getAllByText("Pass").length).toBeGreaterThan(0);
  });

  it("enforces exact dimensions passed by an exam page", async () => {
    mocked.mockResolvedValue({ blob: jpegBlob(32_000), width: 200, height: 230, quality: 0.8 });
    const user = userEvent.setup();
    render(
      <ImageToKb defaultKb={50} minKb={20} presets={[]} exactWidth={200} exactHeight={230} downloadBaseName="ibps-sbi-photo" />,
    );
    expect(screen.getByText(/exactly 200 × 230 px/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/max width/i)).not.toBeInTheDocument();
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await waitFor(() =>
      expect(mocked).toHaveBeenCalledWith(expect.any(File), 50, undefined, 20, {
        exactWidth: 200,
        exactHeight: 230,
      }),
    );
    expect(await screen.findByText(/dimensions 200 × 230 px/i)).toBeInTheDocument();
  });

  it("has a camera capture input", () => {
    render(<ImageToKb />);
    const camera = screen.getByLabelText("Take photo") as HTMLInputElement;
    expect(camera).toHaveAttribute("capture", "environment");
    expect(camera).toHaveAttribute("accept", "image/*");
  });

  it("downloads with a preset-aware filename", async () => {
    mocked.mockResolvedValue({ blob: jpegBlob(15_000), width: 472, height: 236, quality: 0.8 });
    const clicks: string[] = [];
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      const el = origCreate(tag);
      if (tag === "a") {
        el.addEventListener("click", () => clicks.push((el as HTMLAnchorElement).download));
      }
      return el;
    });
    const user = userEvent.setup();
    render(<ImageToKb allowBatch showFormPresets />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    await user.selectOptions(screen.getByLabelText(/form preset/i), "ssc-signature");
    await user.click(screen.getByRole("button", { name: /under 20 KB/ }));
    await user.click(await screen.findByRole("button", { name: /download jpg/i }));
    expect(clicks).toEqual(["ssc-signature-15kb.jpg"]);
    vi.restoreAllMocks();
  });
});

describe("ImageToKb — manual crop framing", () => {
  it("shows the cropper for a single file and passes the framing to the compressor", async () => {
    mocked.mockResolvedValue({ blob: new Blob([new Uint8Array(19_000)]), width: 200, height: 230, quality: 0.8 });
    const user = userEvent.setup();
    render(<ImageToKb showFormPresets />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    expect(await screen.findByText(/frame your image/i)).toBeInTheDocument();
    // Untouched framing = centre-crop exactly as before (no crop option sent).
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await waitFor(() =>
      expect(mocked).toHaveBeenCalledWith(expect.any(File), 50, undefined, 0, undefined),
    );
    // Zoom in, then the crop selection rides along with the exact preset size.
    await user.selectOptions(screen.getByLabelText(/form preset/i), "ibps-photo");
    fireEvent.change(screen.getByLabelText("Zoom"), { target: { value: "2" } });
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await waitFor(() => {
      const call = mocked.mock.calls.at(-1)!;
      expect(call[4]?.exactWidth).toBe(200);
      expect(call[4]?.exactHeight).toBe(230);
      expect(call[4]?.crop?.rect.width).toBeGreaterThan(0);
      expect(call[4]?.crop!.rect.width / call[4]?.crop!.rect.height).toBeCloseTo(200 / 230, 2);
    });
  });
});
