import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/lib/image-compression", async () => {
  const actual = await vi.importActual<typeof import("@/lib/image-compression")>(
    "@/lib/image-compression",
  );
  return {
    ...actual,
    compressImage: vi.fn(
      async (_file: File, opts: { exactWidth: number; exactHeight: number }) => ({
        blob: new Blob([new Uint8Array(40_000)], { type: "image/jpeg" }),
        width: opts.exactWidth,
        height: opts.exactHeight,
      }),
    ),
    compressToTargetSize: vi.fn(
      async (
        _file: File,
        _kb: number,
        _maxWidth: unknown,
        _minKb: unknown,
        opts: { exactWidth: number; exactHeight: number },
      ) => ({
        blob: new Blob([new Uint8Array(30_000)], { type: "image/jpeg" }),
        width: opts.exactWidth,
        height: opts.exactHeight,
        quality: 0.8,
      }),
    ),
  };
});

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

import { PassportPhotoTool } from "./PassportPhotoTool";
import { compressImage, compressToTargetSize } from "@/lib/image-compression";

const mockedCompress = vi.mocked(compressImage);
const mockedTarget = vi.mocked(compressToTargetSize);

class FakeImage {
  naturalWidth = 1200;
  naturalHeight = 1500;
  onload: (() => void) | null = null;
  set src(_v: string) {
    queueMicrotask(() => this.onload?.());
  }
}

beforeEach(() => {
  vi.stubGlobal("Image", FakeImage);
  globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
  globalThis.URL.revokeObjectURL = vi.fn();
  // Sheet rendering uses createImageBitmap + canvas; stub both.
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn(async () => ({ width: 413, height: 531, close: vi.fn() })),
  );
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    strokeRect: vi.fn(),
    setLineDash: vi.fn(),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.toBlob = function (cb: BlobCallback, type?: string) {
    cb(new Blob([new Uint8Array(90_000)], { type: type ?? "image/png" }));
  };
  vi.clearAllMocks();
});

describe("PassportPhotoTool", () => {
  it("defaults to 35 × 45 mm = 413 × 531 px and 8 copies on 4 × 6 inch", () => {
    render(<PassportPhotoTool />);
    expect(screen.getByText(/413 × 531 pixels at 300 DPI/)).toBeInTheDocument();
    expect(screen.getByText(/8 copies · 4 × 2 grid · sheet 1800 × 1200/)).toBeInTheDocument();
    // Honesty copy: print size, not a PSK upload spec.
    expect(screen.getByText(/not a Passport Seva upload spec/)).toBeInTheDocument();
    expect(screen.getByText(/not AI background removal/)).toBeInTheDocument();
  });

  it("generates single photo + sheet with a passing checklist", async () => {
    const user = userEvent.setup();
    render(<PassportPhotoTool />);
    const file = new File([new Uint8Array(500_000)], "me.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Choose photo") as HTMLInputElement, file);
    await user.click(screen.getByRole("button", { name: /Make photo \+ print sheet/ }));

    expect(await screen.findByRole("button", { name: /Download single photo/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Download print sheet/ })).toBeInTheDocument();
    expect(mockedCompress).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ exactWidth: 413, exactHeight: 531, format: "image/jpeg" }),
    );
    expect(screen.getByText("Checklist")).toBeInTheDocument();
    expect(screen.getAllByText(/✓ Pass/)).toHaveLength(3);
  });

  it("KB target keeps exact pixels and adds a size checklist row", async () => {
    const user = userEvent.setup();
    render(<PassportPhotoTool />);
    const file = new File([new Uint8Array(500_000)], "me.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Choose photo") as HTMLInputElement, file);
    await user.click(screen.getByLabelText(/Also fit the single photo under a KB limit/));
    await user.click(screen.getByRole("button", { name: /Make photo \+ print sheet/ }));

    await waitFor(() => expect(mockedTarget).toHaveBeenCalled());
    expect(mockedTarget.mock.calls[0][1]).toBe(50);
    expect(mockedTarget.mock.calls[0][4]).toMatchObject({ exactWidth: 413, exactHeight: 531 });
    expect(await screen.findByText(/Under 50 KB/)).toBeInTheDocument();
  });

  it("preset change updates pixels; custom size validates", async () => {
    const user = userEvent.setup();
    render(<PassportPhotoTool />);
    await user.selectOptions(screen.getByLabelText(/Photo print size/), "two-by-two-inch");
    expect(screen.getByText(/600 × 600 pixels at 300 DPI/)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Photo print size/), "custom");
    const width = screen.getByLabelText(/Width \(mm\)/);
    await user.clear(width);
    await user.type(width, "5");
    expect(screen.getByRole("alert")).toHaveTextContent(/between 10 and 150 mm/);
  });

  it("asks for a photo before generating, and HEIC failure is explained", async () => {
    const user = userEvent.setup();
    render(<PassportPhotoTool />);
    await user.click(screen.getByRole("button", { name: /Make photo \+ print sheet/ }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Add a photo first/);

    const heic = new File([new Uint8Array(1000)], "me.heic", { type: "image/heic" });
    await user.upload(screen.getByLabelText("Choose photo") as HTMLInputElement, heic);
    expect(await screen.findByRole("alert")).toHaveTextContent(/HEIC\/HEIF/);
  });

  it("renders drafted Hindi labels with accepted terminology", () => {
    render(<PassportPhotoTool locale="hi" />);
    expect(screen.getByText(/413 × 531 पिक्सल/)).toBeInTheDocument();
    expect(screen.getByText(/Passport Seva अपलोड नियम नहीं/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /फ़ोटो \+ प्रिंट शीट बनाएँ/ })).toBeInTheDocument();
  });
});
