import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/lib/signature-clean", async () => {
  const actual = await vi.importActual<typeof import("@/lib/signature-clean")>(
    "@/lib/signature-clean",
  );
  return {
    ...actual,
    cleanSignature: vi.fn(async () => new Blob([new Uint8Array(12_000)], { type: "image/jpeg" })),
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

import { SignatureCleanerTool } from "./SignatureCleanerTool";
import { cleanSignature } from "@/lib/signature-clean";
import { SIGNATURE_PRESETS } from "@/lib/image-presets";

const mockedClean = vi.mocked(cleanSignature);

class FakeImage {
  naturalWidth = 1200;
  naturalHeight = 400;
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

describe("SignatureCleanerTool", () => {
  it("cleans an uploaded signature and hands it to the KB pipeline with signature presets only", async () => {
    const user = userEvent.setup();
    render(<SignatureCleanerTool />);
    const file = new File([new Uint8Array(900_000)], "sign.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Choose signature") as HTMLInputElement, file);

    // Cleaning runs with defaults + trim, debounced.
    await waitFor(() => expect(mockedClean).toHaveBeenCalled(), { timeout: 3000 });
    expect(mockedClean.mock.calls[0][1]).toMatchObject({ trimMargins: true });

    // Step 2 appears with SSC preset preselected and only signature presets listed.
    const select = (await screen.findByLabelText(/exam signature preset/i)) as HTMLSelectElement;
    expect(select.value).toBe("ssc-signature");
    const options = Array.from(select.options).map((o) => o.textContent ?? "");
    expect(options.some((o) => o.includes("SSC signature"))).toBe(true);
    expect(options.some((o) => o.includes("UPSC triple signature"))).toBe(true);
    expect(options.some((o) => /photo/i.test(o))).toBe(false);
    expect(options.length).toBe(SIGNATURE_PRESETS.length + 1); // + "No preset"
    expect(screen.getByRole("button", { name: /under 20 KB/ })).toBeInTheDocument();
  });

  it("shows the fallback message when HEIC decoding fails", async () => {
    const user = userEvent.setup();
    render(<SignatureCleanerTool />);
    const file = new File([new Uint8Array(1000)], "sign.heic", { type: "image/heic" });
    await user.upload(screen.getByLabelText("Choose signature") as HTMLInputElement, file);
    expect(await screen.findByRole("alert")).toHaveTextContent(/HEIC\/HEIF/);
    expect(mockedClean).not.toHaveBeenCalled();
  });

  it("SIGNATURE_PRESETS covers every exam signature upload", () => {
    const ids = SIGNATURE_PRESETS.map((p) => p.id);
    for (const id of [
      "ssc-signature",
      "rrb-signature",
      "ibps-signature",
      "jee-signature",
      "neet-signature",
      "upsc-signature",
      "ctet-signature",
      "keam-signature",
      "rrb-group-d-signature",
      "nicl-signature",
      "tnpsc-signature",
    ]) {
      expect(ids).toContain(id);
    }
    expect(SIGNATURE_PRESETS.every((p) => p.uploadId === "signature")).toBe(true);
  });
});
