import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ImageCropper } from "./ImageCropper";
import type { CropSelection } from "@/lib/image-compression";

// jsdom never loads images; stand in a 1200×900 photo that "loads" at once.
class FakeImage {
  naturalWidth = 1200;
  naturalHeight = 900;
  onload: (() => void) | null = null;
  set src(_v: string) {
    queueMicrotask(() => this.onload?.());
  }
}

beforeEach(() => {
  globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
  globalThis.URL.revokeObjectURL = vi.fn();
  vi.stubGlobal("Image", FakeImage);
});

const file = () => new File([new Uint8Array(1000)], "photo.jpg", { type: "image/jpeg" });

function setup(aspect: number | null = 200 / 230) {
  const onChange = vi.fn<(s: CropSelection | null) => void>();
  const utils = render(<ImageCropper file={file()} aspect={aspect} onChange={onChange} />);
  return { onChange, ...utils };
}

describe("ImageCropper", () => {
  it("reports null while untouched (skip = centre-crop as before)", async () => {
    const { onChange } = setup();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(null));
    expect(screen.getByText(/frame your image/i)).toBeInTheDocument();
  });

  it("zoom slider produces an aspect-locked selection", async () => {
    const { onChange } = setup();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(null));
    fireEvent.change(screen.getByLabelText("Zoom"), { target: { value: "2" } });
    await waitFor(() => {
      const sel = onChange.mock.calls.at(-1)?.[0];
      expect(sel).not.toBeNull();
      expect(sel!.rect.width / sel!.rect.height).toBeCloseTo(200 / 230, 2);
      expect(sel!.rotation).toBe(0);
    });
  });

  it("rotate buttons report quarter turns; reset returns to null", async () => {
    const user = userEvent.setup();
    const { onChange } = setup();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(null));
    await user.click(screen.getByRole("button", { name: /rotate right/i }));
    await waitFor(() => expect(onChange.mock.calls.at(-1)?.[0]?.rotation).toBe(90));
    await user.click(screen.getByRole("button", { name: /reset framing/i }));
    await waitFor(() => expect(onChange.mock.calls.at(-1)?.[0]).toBeNull());
  });

  it("keyboard arrows nudge the frame and +/- zoom", async () => {
    const { onChange } = setup(null);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(null));
    const frame = screen.getByRole("application");
    fireEvent.keyDown(frame, { key: "+" });
    await waitFor(() => expect(onChange.mock.calls.at(-1)?.[0]).not.toBeNull());
    const zoomed = onChange.mock.calls.at(-1)![0]!;
    fireEvent.keyDown(frame, { key: "ArrowRight" });
    await waitFor(() => {
      const sel = onChange.mock.calls.at(-1)?.[0];
      expect(sel!.rect.x).toBeGreaterThan(zoomed.rect.x);
    });
  });

  it("aspect change recomputes the rect for the new shape", async () => {
    const onChange = vi.fn<(s: CropSelection | null) => void>();
    const { rerender } = render(<ImageCropper file={file()} aspect={1} onChange={onChange} />);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(null));
    fireEvent.change(screen.getByLabelText("Zoom"), { target: { value: "2" } });
    await waitFor(() => expect(onChange.mock.calls.at(-1)?.[0]?.rect.width).toBe(450));
    rerender(<ImageCropper file={file()} aspect={16 / 9} onChange={onChange} />);
    await waitFor(() => {
      const sel = onChange.mock.calls.at(-1)?.[0];
      expect(sel!.rect.width / sel!.rect.height).toBeCloseTo(16 / 9, 2);
    });
  });
});
