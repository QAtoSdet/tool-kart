import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WhiteBackgroundPhoto } from "./WhiteBackgroundPhoto";

/** Synthetic photo: blue-grey wall, dark centred subject. */
function syntheticImageData(w: number, h: number) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const inside = x > w * 0.3 && x < w * 0.7 && y > h * 0.25 && y < h * 0.9;
      const [r, g, b] = inside ? [80, 55, 40] : [170, 185, 200];
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = b;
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
  vi.stubGlobal("createImageBitmap", vi.fn(async () => ({ width: 200, height: 260, close: vi.fn() })));
  globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
  globalThis.URL.revokeObjectURL = vi.fn();
  HTMLCanvasElement.prototype.getContext = vi.fn(function () {
    return {
      drawImage: vi.fn(),
      putImageData: vi.fn(),
      getImageData: (_x: number, _y: number, w: number, h: number) => syntheticImageData(w, h),
    };
  }) as never;
  HTMLCanvasElement.prototype.toBlob = vi.fn(function (
    this: HTMLCanvasElement,
    cb: (b: Blob | null) => void,
    type?: string,
  ) {
    cb(new Blob([new Uint8Array(100)], { type: type ?? "image/jpeg" }));
  }) as never;
});

async function addPhoto(container: HTMLElement, label = "Choose photo") {
  const input = container.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
  const file = new File([new Uint8Array(1000)], "me.jpg", { type: "image/jpeg" });
  fireEvent.change(input, { target: { files: [file] } });
}

describe("WhiteBackgroundPhoto", () => {
  it("segments a synthetic photo and shows background, brush and download controls", async () => {
    const { container } = render(<WhiteBackgroundPhoto />);
    await addPhoto(container);
    expect(await screen.findByRole("button", { name: "White (exam forms)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Light blue" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Transparent (PNG)" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Background removal strength/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Edge softness/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Erase/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Restore/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Download JPG/ })).toBeInTheDocument();
    // Honesty tips are on the tool itself.
    expect(screen.getByText(/face is never retouched/)).toBeInTheDocument();
  });

  it("hands off to the exam-preset KB pipeline with photo presets", async () => {
    const { container } = render(<WhiteBackgroundPhoto />);
    await addPhoto(container);
    expect(await screen.findByText(/Crop and resize for your form/)).toBeInTheDocument();
    expect(await screen.findByText(/IBPS \/ SBI photo/)).toBeInTheDocument();
  });

  it("switching to transparent offers PNG download and hides the JPG pipeline", async () => {
    const user = userEvent.setup();
    const { container } = render(<WhiteBackgroundPhoto />);
    await addPhoto(container);
    await user.click(await screen.findByRole("button", { name: "Transparent (PNG)" }));
    expect(await screen.findByRole("button", { name: /Download PNG/ })).toBeInTheDocument();
  });

  it("renders in Hindi", async () => {
    const { container } = render(<WhiteBackgroundPhoto locale="hi" />);
    expect(screen.getByText(/अपनी फ़ोटो डालें/)).toBeInTheDocument();
    await addPhoto(container, "फ़ोटो चुनें");
    expect(await screen.findByRole("button", { name: /सफ़ेद \(परीक्षा फ़ॉर्म\)/ })).toBeInTheDocument();
  });

  it("rejects a non-image file with an alert", async () => {
    const { container } = render(<WhiteBackgroundPhoto />);
    const input = container.querySelector<HTMLInputElement>('input[aria-label="Choose photo"]')!;
    fireEvent.change(input, {
      target: { files: [new File(["x"], "notes.txt", { type: "text/plain" })] },
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(/choose an image file/);
  });
});
