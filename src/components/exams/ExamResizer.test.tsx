import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/lib/image-compression", async () => {
  const actual = await vi.importActual<typeof import("@/lib/image-compression")>(
    "@/lib/image-compression",
  );
  return { ...actual, compressToTargetSize: vi.fn() };
});

import { ExamResizer } from "./ExamResizer";
import { compressToTargetSize } from "@/lib/image-compression";
import { getExamBySlug } from "@/lib/exams";

const mocked = vi.mocked(compressToTargetSize);

beforeEach(() => {
  globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
  globalThis.URL.revokeObjectURL = vi.fn();
  vi.clearAllMocks();
});

const photo = () => new File([new Uint8Array(2_400_000)], "photo.png", { type: "image/png" });

describe("ExamResizer exact dimensions (Batch 1b)", () => {
  it("enforces IBPS photo 200 × 230 on the exam page, not just the KB tool", async () => {
    const exam = getExamBySlug("ibps-sbi-photo-signature-size")!;
    mocked.mockResolvedValue({
      blob: new Blob([new Uint8Array(32_000)], { type: "image/jpeg" }),
      width: 200,
      height: 230,
      quality: 0.8,
    });
    const user = userEvent.setup();
    render(<ExamResizer uploads={exam.uploads} examSlug={exam.slug} />);
    expect(screen.getByText(/exactly 200 × 230 px/i)).toBeInTheDocument();
    await user.upload(screen.getByLabelText("Choose image") as HTMLInputElement, photo());
    await user.click(screen.getByRole("button", { name: /under 50 KB/ }));
    await waitFor(() =>
      expect(mocked).toHaveBeenCalledWith(expect.any(File), 50, undefined, 20, {
        exactWidth: 200,
        exactHeight: 230,
      }),
    );
    expect(await screen.findByText(/check against the form rules/i)).toBeInTheDocument();
  });

  it("switching to signature enforces 140 × 60", async () => {
    const exam = getExamBySlug("ibps-sbi-photo-signature-size")!;
    const user = userEvent.setup();
    render(<ExamResizer uploads={exam.uploads} examSlug={exam.slug} />);
    await user.click(screen.getByRole("button", { name: "Signature" }));
    expect(screen.getByText(/exactly 140 × 60 px/i)).toBeInTheDocument();
  });

  it("exams without a stated exact size keep KB-only behaviour", () => {
    const exam = getExamBySlug("ssc-chsl-photo-signature-size")!;
    render(<ExamResizer uploads={exam.uploads} examSlug={exam.slug} />);
    expect(screen.queryByText(/exactly \d+ × \d+ px/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/max width/i)).toBeInTheDocument();
  });
});
