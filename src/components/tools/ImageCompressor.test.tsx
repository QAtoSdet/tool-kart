import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Mock the compression lib so the test doesn't need a real canvas encoder.
vi.mock("@/lib/image-compression", async () => {
  const actual = await vi.importActual<typeof import("@/lib/image-compression")>(
    "@/lib/image-compression",
  );
  return {
    ...actual,
    compressImage: vi.fn(async () => ({
      blob: new Blob([new Uint8Array(100)], { type: "image/jpeg" }),
      width: 640,
      height: 480,
    })),
  };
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

import { ImageCompressor } from "./ImageCompressor";
import { compressImage } from "@/lib/image-compression";

beforeEach(() => {
  // jsdom lacks object URL + Image load plumbing; stub what the component uses.
  globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
  globalThis.URL.revokeObjectURL = vi.fn();
  vi.clearAllMocks();
});

function makeImageFile() {
  return new File([new Uint8Array(1000)], "photo.png", { type: "image/png" });
}

describe("ImageCompressor", () => {
  it("shows controls after a file is selected", async () => {
    const user = userEvent.setup();
    render(<ImageCompressor />);
    const input = screen.getByLabelText("Choose image") as HTMLInputElement;
    await user.upload(input, makeImageFile());

    expect(await screen.findByText(/photo\.png/)).toBeInTheDocument();
    expect(screen.getByLabelText("Output format")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /compress image/i })).toBeInTheDocument();
  });

  it("rejects non-image files", async () => {
    render(<ImageCompressor />);
    // Drop a non-image file onto the drop zone. The drop path doesn't apply the
    // input's accept filter, so it exercises the component's own validation.
    const dropZone = screen.getByText(/drag & drop/i).closest("div")!;
    const textFile = new File(["x"], "notes.txt", { type: "text/plain" });
    fireEvent.drop(dropZone, { dataTransfer: { files: [textFile] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/image file/i);
  });

  it("compresses and shows the reduction + download", async () => {
    const user = userEvent.setup();
    render(<ImageCompressor />);
    const input = screen.getByLabelText("Choose image") as HTMLInputElement;
    await user.upload(input, makeImageFile());

    await user.click(screen.getByRole("button", { name: /compress image/i }));

    await waitFor(() => expect(compressImage).toHaveBeenCalledTimes(1));
    // 1000 -> 100 bytes = 90% reduction
    expect(await screen.findByText(/90%/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /download/i })).toBeInTheDocument();
  });
});

describe("ImageCompressor — resize modes, paste, validation", () => {
  const mockedCompress = vi.mocked(compressImage);

  async function upload() {
    const user = userEvent.setup();
    render(<ImageCompressor />);
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, makeImageFile());
    return user;
  }

  it("exact-pixel mode passes the exact size (centre-crop handled in the lib)", async () => {
    const user = await upload();
    await user.selectOptions(screen.getByLabelText("Resize by"), "exact");
    fireEvent.change(screen.getByLabelText("Width (px)"), { target: { value: "200" } });
    fireEvent.change(screen.getByLabelText("Height (px)"), { target: { value: "230" } });
    await user.click(screen.getByRole("button", { name: /compress image/i }));
    await waitFor(() =>
      expect(mockedCompress).toHaveBeenCalledWith(
        expect.any(File),
        expect.objectContaining({ exactWidth: 200, exactHeight: 230 }),
      ),
    );
  });

  it("physical mode converts 3.5 × 4.5 cm at 300 DPI to 413 × 531 px", async () => {
    const user = await upload();
    await user.selectOptions(screen.getByLabelText("Resize by"), "physical");
    expect(screen.getByText(/413 × 531 pixels/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /compress image/i }));
    await waitFor(() =>
      expect(mockedCompress).toHaveBeenCalledWith(
        expect.any(File),
        expect.objectContaining({ exactWidth: 413, exactHeight: 531 }),
      ),
    );
  });

  it("crop shape passes the passport aspect ratio", async () => {
    const user = await upload();
    await user.selectOptions(screen.getByLabelText(/crop shape/i), "passport");
    await user.click(screen.getByRole("button", { name: /compress image/i }));
    await waitFor(() =>
      expect(mockedCompress).toHaveBeenCalledWith(
        expect.any(File),
        expect.objectContaining({ cropToAspect: 3.5 / 4.5 }),
      ),
    );
  });

  it("accepts a pasted image and explains HEIC decode failure", async () => {
    render(<ImageCompressor />);
    fireEvent.paste(window, {
      clipboardData: { files: [new File([new Uint8Array(10)], "shot.png", { type: "image/png" })] },
    });
    expect(await screen.findByText(/shot\.png/)).toBeInTheDocument();

    const dropZone = screen.getByText(/drag & drop/i).closest("div")!;
    fireEvent.drop(dropZone, {
      dataTransfer: { files: [new File([new Uint8Array(10)], "IMG_1.heic", { type: "image/heic" })] },
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn't be opened on this device/i);
  });
});
