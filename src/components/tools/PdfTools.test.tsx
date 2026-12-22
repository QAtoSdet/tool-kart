import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// The component loads this module with a dynamic import; vi.mock covers that too.
vi.mock("@/lib/pdf-tools", () => ({
  mergePdfFiles: vi.fn(),
  mergePdfItems: vi.fn(),
  splitPdfFile: vi.fn(),
  splitPdfRanges: vi.fn(),
  splitPdfEveryN: vi.fn(),
  optimizePdfFile: vi.fn(),
  compressPdfToKb: vi.fn(),
  imagesToPdf: vi.fn(),
  inspectPdfFile: vi.fn(async () => ({
    pageCount: 3,
    pages: [1, 2, 3].map((page) => ({ page, widthPt: 595, heightPt: 842, rotation: 0 })),
    hasFormFields: false,
    isSigned: false,
  })),
}));

import { PdfTools } from "./PdfTools";
import { compressPdfToKb, imagesToPdf, mergePdfItems, optimizePdfFile, splitPdfEveryN, splitPdfFile } from "@/lib/pdf-tools";

const pdfFile = (name: string, size = 1000) =>
  new File([new Uint8Array(size)], name, { type: "application/pdf" });
const output = (fileName: string, size: number, pageCount = 1) => ({
  fileName,
  blob: new Blob([new Uint8Array(size)]),
  pageCount,
});
const userError = (message: string) => Object.assign(new Error(message), { name: "PdfToolError" });

beforeEach(() => vi.clearAllMocks());

async function setup(mode: "Merge PDFs" | "Split PDF" | "Optimize PDF") {
  const user = userEvent.setup();
  render(<PdfTools />);
  await user.click(screen.getByRole("button", { name: mode, pressed: mode === "Merge PDFs" }));
  return user;
}
const input = () => screen.getByLabelText("Choose PDF") as HTMLInputElement;
const actionButton = (name: string) =>
  screen.getAllByRole("button", { name }).find((b) => !b.hasAttribute("aria-pressed"))!;

describe("PdfTools", () => {
  it("marks the selected mode for screen readers", async () => {
    const user = await setup("Merge PDFs");
    expect(screen.getByRole("button", { name: "Merge PDFs", pressed: true })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Split PDF", pressed: false }));
    expect(screen.getByRole("button", { name: "Split PDF", pressed: true })).toBeInTheDocument();
  });

  it("clears the file input so the same file can be chosen again", async () => {
    const user = await setup("Optimize PDF");
    await user.upload(input(), pdfFile("report.pdf"));
    expect(screen.getByText(/report\.pdf/)).toBeInTheDocument();
    expect(input().value).toBe("");
  });

  it("needs two files to merge, appends more files, and lists them in merge order", async () => {
    const user = await setup("Merge PDFs");
    await user.upload(input(), pdfFile("one.pdf"));
    expect(actionButton("Merge PDFs")).toBeDisabled();
    await user.upload(input(), [pdfFile("a.pdf"), pdfFile("b.pdf")]);
    expect(actionButton("Merge PDFs")).toBeEnabled();
    expect(screen.getByText(/1\. one\.pdf/)).toBeInTheDocument();
    expect(screen.getByText(/2\. a\.pdf/)).toBeInTheDocument();
    expect(screen.getByText(/3\. b\.pdf/)).toBeInTheDocument();
    expect(await screen.findByText(/3 files · 9 pages kept/)).toBeInTheDocument();
  });

  it("reorders with keyboard buttons and removes files and pages", async () => {
    vi.mocked(mergePdfItems).mockResolvedValue({ outputs: [output("merged.pdf", 900, 5)], warnings: [] });
    const user = await setup("Merge PDFs");
    await user.upload(input(), [pdfFile("a.pdf"), pdfFile("b.pdf")]);
    await user.click(screen.getByRole("button", { name: "Move down: a.pdf" }));
    expect(screen.getByText(/1\. b\.pdf/)).toBeInTheDocument();
    // Remove page 2 of the first listed file (b.pdf) via its chip.
    const chips = await screen.findAllByRole("button", { name: /Remove page 2/ });
    await user.click(chips[0]);
    await user.click(actionButton("Merge PDFs"));
    await waitFor(() => expect(mergePdfItems).toHaveBeenCalled());
    const items = vi.mocked(mergePdfItems).mock.calls[0][0];
    expect(items[0].file.name).toBe("b.pdf");
    expect(items[0].removedPages).toEqual([2]);
  });

  it("rejects a non-PDF with a specific message", async () => {
    await setup("Merge PDFs");
    const el = input();
    Object.defineProperty(el, "files", { value: [new File(["x"], "photo.jpg", { type: "image/jpeg" })], configurable: true });
    fireEvent.change(el);
    expect(await screen.findByRole("alert")).toHaveTextContent(/"photo\.jpg" is not a PDF/);
  });

  it("shows warnings returned by the library", async () => {
    vi.mocked(mergePdfItems).mockResolvedValue({
      outputs: [output("merged.pdf", 900, 3)],
      warnings: ['"form.pdf" has fillable form fields.'],
    });
    const user = await setup("Merge PDFs");
    await user.upload(input(), [pdfFile("a.pdf"), pdfFile("form.pdf")]);
    await user.click(actionButton("Merge PDFs"));
    expect(await screen.findByRole("status")).toHaveTextContent("Merged 2 files into one 3-page PDF.");
    expect(screen.getByText(/has fillable form fields/)).toBeInTheDocument();
  });

  it("reports the saving when optimizing helps", async () => {
    vi.mocked(optimizePdfFile).mockResolvedValue({ outputs: [output("r-optimized.pdf", 250)], warnings: [] });
    const user = await setup("Optimize PDF");
    await user.upload(input(), pdfFile("r.pdf", 1000));
    await user.click(actionButton("Optimize PDF"));
    expect(await screen.findByRole("status")).toHaveTextContent("75% smaller");
  });

  it("says so honestly when optimizing doesn't help", async () => {
    vi.mocked(optimizePdfFile).mockResolvedValue({ outputs: [output("scan-optimized.pdf", 998)], warnings: [] });
    const user = await setup("Optimize PDF");
    await user.upload(input(), pdfFile("scan.pdf", 1000));
    await user.click(actionButton("Optimize PDF"));
    expect(await screen.findByRole("status")).toHaveTextContent(/couldn.t be made noticeably smaller/);
  });

  it("passes the page range to split", async () => {
    vi.mocked(splitPdfFile).mockResolvedValue({ outputs: [output("x-page-2.pdf", 10)], warnings: [] });
    const user = await setup("Split PDF");
    await user.upload(input(), pdfFile("x.pdf"));
    const range = screen.getByLabelText("Pages to extract");
    await user.clear(range);
    await user.type(range, "2");
    await user.click(actionButton("Split PDF"));
    await waitFor(() => expect(splitPdfFile).toHaveBeenCalledWith(expect.any(File), "2", false, expect.objectContaining({ onProgress: expect.any(Function), cancelFlag: expect.any(Object) })));
    expect(await screen.findByRole("status")).toHaveTextContent("Extracted 1 page, one PDF each.");
  });

  it("shows user-facing errors but hides internal ones", async () => {
    vi.mocked(optimizePdfFile).mockRejectedValueOnce(userError('"s.pdf" is password-protected.'));
    const user = await setup("Optimize PDF");
    await user.upload(input(), pdfFile("s.pdf"));
    await user.click(actionButton("Optimize PDF"));
    expect(await screen.findByRole("alert")).toHaveTextContent('"s.pdf" is password-protected.');

    vi.mocked(optimizePdfFile).mockRejectedValueOnce(new TypeError("Cannot read properties of undefined"));
    await user.click(actionButton("Optimize PDF"));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/Something went wrong/));
    expect(screen.getByRole("alert")).not.toHaveTextContent(/undefined/);
  });

  it("discards a result that finishes after switching mode", async () => {
    let finish!: (v: Awaited<ReturnType<typeof optimizePdfFile>>) => void;
    vi.mocked(optimizePdfFile).mockImplementationOnce(() => new Promise((r) => (finish = r)));
    const user = await setup("Optimize PDF");
    await user.upload(input(), pdfFile("scan.pdf"));
    await user.click(actionButton("Optimize PDF"));
    await user.click(screen.getByRole("button", { name: "Split PDF", pressed: false }));
    finish({ outputs: [output("scan-optimized.pdf", 10)], warnings: [] });
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText("scan-optimized.pdf")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("PdfTools — keep split pages together", () => {
  it("passes the option to split and words the result accordingly", async () => {
    vi.mocked(splitPdfFile).mockResolvedValue({ outputs: [output("x-extracted.pdf", 10, 3)], warnings: [] });
    const user = userEvent.setup();
    render(<PdfTools fixedMode="split" />);
    await user.upload(input(), pdfFile("x.pdf"));
    await user.click(actionButton("Split PDF"));
    await waitFor(() => expect(splitPdfFile).toHaveBeenLastCalledWith(expect.any(File), "1-3, 5", false, expect.objectContaining({ onProgress: expect.any(Function) })));

    await user.click(screen.getByLabelText(/Keep the selected pages together/));
    await user.click(actionButton("Split PDF"));
    await waitFor(() => expect(splitPdfFile).toHaveBeenLastCalledWith(expect.any(File), "1-3, 5", true, expect.objectContaining({ onProgress: expect.any(Function) })));
    expect(await screen.findByRole("status")).toHaveTextContent("Extracted 3 pages into one PDF.");
  });

  it("is not offered for merge", () => {
    render(<PdfTools fixedMode="merge" />);
    expect(screen.queryByLabelText(/Keep the selected pages together/)).not.toBeInTheDocument();
  });
});

describe("PdfTools — fixed mode (dedicated merge/split pages)", () => {
  it("renders merge directly with no mode switcher", async () => {
    const user = userEvent.setup();
    render(<PdfTools fixedMode="merge" />);
    expect(screen.queryByRole("group", { name: "PDF action" })).not.toBeInTheDocument();
    expect(screen.getByText(/Add two or more PDFs/)).toBeInTheDocument();
    await user.upload(input(), [pdfFile("a.pdf"), pdfFile("b.pdf")]);
    expect(actionButton("Merge PDFs")).toBeEnabled();
  });

  it("renders split directly with the pages field and no mode switcher", async () => {
    const user = userEvent.setup();
    render(<PdfTools fixedMode="split" />);
    expect(screen.queryByRole("group", { name: "PDF action" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Pages to extract")).toBeInTheDocument();
    await user.upload(input(), pdfFile("x.pdf"));
    expect(actionButton("Split PDF")).toBeEnabled();
  });
});

describe("PdfTools — Batch 3 modes", () => {
  it("tap-to-select chips sync the range box", async () => {
    const user = userEvent.setup();
    render(<PdfTools fixedMode="split" />);
    await user.upload(input(), pdfFile("x.pdf"));
    const chip2 = await screen.findByRole("button", { name: /page 2 \(595/ });
    await user.click(chip2);
    // Default "1-3, 5" intersected with the 3-page file selects 1-3; tapping 2 leaves 1, 3.
    expect(screen.getByLabelText("Pages to extract")).toHaveValue("1, 3");
    expect(screen.getByText(/2 pages selected/)).toBeInTheDocument();
  });

  it("splits every N pages", async () => {
    vi.mocked(splitPdfEveryN).mockResolvedValue({
      outputs: [output("x-pages-1-2.pdf", 10, 2), output("x-page-3.pdf", 10, 1)],
      warnings: [],
    });
    const user = userEvent.setup();
    render(<PdfTools fixedMode="split" />);
    await user.upload(input(), pdfFile("x.pdf"));
    await user.click(screen.getByRole("button", { name: "Every N pages" }));
    await user.click(actionButton("Split PDF"));
    await waitFor(() => expect(splitPdfEveryN).toHaveBeenCalledWith(expect.any(File), 2, expect.objectContaining({ onProgress: expect.any(Function), cancelFlag: expect.any(Object) })));
    expect(await screen.findByRole("status")).toHaveTextContent("Split into 2 PDF files.");

    // One ZIP for all split outputs.
    const blobs: Blob[] = [];
    globalThis.URL.createObjectURL = vi.fn((b: Blob) => { blobs.push(b); return "blob:zip"; });
    globalThis.URL.revokeObjectURL = vi.fn();
    await user.click(screen.getByRole("button", { name: /download all 2 as zip/i }));
    await waitFor(() => expect(blobs).toHaveLength(1));
    expect(blobs[0].type).toBe("application/zip");
    const text = new TextDecoder().decode(new Uint8Array(await blobs[0].arrayBuffer()));
    expect(text).toContain("x-pages-1-2.pdf");
    expect(text).toContain("x-page-3.pdf");
  });

  it("compresses to a preset KB limit with before/after readout", async () => {
    vi.mocked(compressPdfToKb).mockResolvedValue({
      outputs: [output("scan-compressed.pdf", 90000, 2)],
      warnings: [],
      metTarget: true,
      targetBytes: 100000,
    });
    const user = userEvent.setup();
    render(<PdfTools fixedMode="compress" />);
    await user.upload(input(), pdfFile("scan.pdf", 400000));
    await user.click(screen.getByRole("button", { name: "100 KB" }));
    await user.click(actionButton("Compress PDF"));
    await waitFor(() => expect(compressPdfToKb).toHaveBeenCalledWith(expect.any(File), 100, undefined, expect.objectContaining({ onProgress: expect.any(Function), cancelFlag: expect.any(Object) })));
    expect(await screen.findByRole("status")).toHaveTextContent(/under your 100 KB limit/);
  });

  it("builds a PDF from images with page options", async () => {
    vi.mocked(imagesToPdf).mockResolvedValue({ outputs: [output("images.pdf", 5000, 2)], warnings: [] });
    const user = userEvent.setup();
    render(<PdfTools fixedMode="images" />);
    const imgInput = screen.getByLabelText("Choose images") as HTMLInputElement;
    await user.upload(imgInput, [
      new File(["x"], "a.jpg", { type: "image/jpeg" }),
      new File(["y"], "b.png", { type: "image/png" }),
    ]);
    await user.click(actionButton("Make PDF"));
    await waitFor(() =>
      expect(imagesToPdf).toHaveBeenCalledWith(
        [expect.objectContaining({ rotation: 0 }), expect.objectContaining({ rotation: 0 })],
        { pageSize: "a4", orientation: "auto", marginMm: 10 },
        expect.objectContaining({ onProgress: expect.any(Function), cancelFlag: expect.any(Object) }),
      ),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(/Made a 2-page PDF/);
  });
});
