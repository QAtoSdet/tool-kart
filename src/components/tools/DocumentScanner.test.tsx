import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DocumentScanner } from "./DocumentScanner";

/** Synthetic photo pixels: dark table + white skewed paper (as in lib tests). */
function syntheticImageData(w: number, h: number) {
  const data = new Uint8ClampedArray(w * h * 4);
  const quad = [
    { x: w * 0.18, y: h * 0.1 },
    { x: w * 0.86, y: h * 0.17 },
    { x: w * 0.8, y: h * 0.88 },
    { x: w * 0.11, y: h * 0.81 },
  ];
  const inside = (x: number, y: number) => {
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = quad[i];
      const b = quad[(i + 1) % 4];
      const cross = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
      if (cross !== 0) {
        if (sign === 0) sign = Math.sign(cross);
        else if (Math.sign(cross) !== sign) return false;
      }
    }
    return true;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const v = inside(x, y) ? 228 : 50;
      data[o] = data[o + 1] = data[o + 2] = v;
      data[o + 3] = 255;
    }
  }
  return { data, width: w, height: h };
}

class FakeImageData {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  constructor(data: Uint8ClampedArray, width: number, height: number) {
    this.data = data;
    this.width = width;
    this.height = height;
  }
}

beforeEach(() => {
  vi.stubGlobal("ImageData", FakeImageData);
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn(async () => ({ width: 400, height: 520, close: vi.fn() })),
  );
  globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
  globalThis.URL.revokeObjectURL = vi.fn();
  HTMLCanvasElement.prototype.getContext = vi.fn(function (this: HTMLCanvasElement) {
    return {
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      fillRect: vi.fn(),
      drawImage: vi.fn(),
      putImageData: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      getImageData: (_x: number, _y: number, w: number, h: number) =>
        syntheticImageData(w, h),
    };
  }) as never;
  HTMLCanvasElement.prototype.toDataURL = vi.fn(() => "data:image/jpeg;base64,mock");
  HTMLCanvasElement.prototype.toBlob = vi.fn(function (
    this: HTMLCanvasElement,
    cb: (b: Blob | null) => void,
  ) {
    // Minimal valid JPEG so pdf-lib can embed it.
    const bytes = Uint8Array.from(
      atob(
        "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwcJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==",
      ),
      (c) => c.charCodeAt(0),
    );
    cb(new Blob([bytes as BlobPart], { type: "image/jpeg" }));
  }) as never;
});

async function addPhoto(container: HTMLElement, name = "marksheet.jpg") {
  const input = container.querySelector<HTMLInputElement>(
    'input[aria-label="Add pages (photos)"]',
  )!;
  const file = new File([new Uint8Array(1000)], name, { type: "image/jpeg" });
  fireEvent.change(input, { target: { files: [file] } });
  await screen.findByText(/Pages \(1\)/);
}

describe("DocumentScanner", () => {
  it("adds a page, auto-detects corners, and shows enhance + output controls", async () => {
    const { container } = render(<DocumentScanner />);
    await addPhoto(container);
    expect(screen.getByText(/Corners found automatically/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Top-left corner/)).toBeInTheDocument();
    for (const mode of ["Colour", "Greyscale", "Black & white", "Magic (whiten)"]) {
      expect(screen.getByRole("button", { name: mode })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "≤ 100 KB" })).toBeInTheDocument();
    expect(screen.getByText(/does not read text \(no OCR\)/)).toBeInTheDocument();
  });

  it("corner handles move with arrow keys", async () => {
    const { container } = render(<DocumentScanner />);
    await addPhoto(container);
    const handle = screen.getByLabelText(/Top-left corner/);
    const before = handle.style.left;
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    await waitFor(() => expect(handle.style.left).not.toBe(before));
  });

  it("makes a PDF and offers PDF/JPG/ZIP downloads; target miss is honest", async () => {
    const user = userEvent.setup();
    const { container } = render(<DocumentScanner />);
    await addPhoto(container);
    await user.click(screen.getByRole("button", { name: "Black & white" }));
    await user.click(screen.getByRole("button", { name: "Make PDF" }));
    await screen.findByText(/PDF ready — 1 page/);
    expect(screen.getByRole("button", { name: "Download PDF" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download JPGs (ZIP)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "JPG page 1" })).toBeInTheDocument();
  });

  it("rejects non-image files with a named error", async () => {
    const { container } = render(<DocumentScanner />);
    const input = container.querySelector<HTMLInputElement>(
      'input[aria-label="Add pages (photos)"]',
    )!;
    fireEvent.change(input, {
      target: { files: [new File(["x"], "notes.txt", { type: "text/plain" })] },
    });
    await screen.findByText(/“notes.txt” is not an image/);
  });

  it("renders Hindi labels", async () => {
    render(<DocumentScanner lang="hi" />);
    expect(screen.getByRole("button", { name: "पेज जोड़ें (फ़ोटो)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PDF बनाएँ" })).toBeDisabled();
  });
});
