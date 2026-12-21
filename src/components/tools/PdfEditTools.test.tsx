import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddPageNumbers, RotatePdf, WatermarkPdf, type PdfEditEngine } from "./PdfEditTools";
import { PdfToolError } from "@/lib/pdf-pages";
import HindiRotatePage from "@/app/hi/tools/rotate-pdf/page";
import HindiNumbersPage from "@/app/hi/tools/add-page-numbers/page";
import HindiWatermarkPage from "@/app/hi/tools/watermark-pdf/page";

function fakeEngine(pages = 3): PdfEditEngine & Record<string, ReturnType<typeof vi.fn>> {
  const result = (fileName: string) => ({
    fileName,
    blob: new Blob(["%PDF-fake"], { type: "application/pdf" }),
    pageCount: pages,
    warnings: [],
    warningDetails: [],
  });
  return {
    inspect: vi.fn(async () => ({
      pageCount: pages,
      pages: Array.from({ length: pages }, (_, i) => ({ page: i + 1, widthPt: 595, heightPt: 842, rotation: 0 })),
      isSigned: false,
    })),
    rotate: vi.fn(async () => result("doc-rotated.pdf")),
    addNumbers: vi.fn(async () => result("doc-numbered.pdf")),
    watermarkText: vi.fn(async () => result("doc-watermarked.pdf")),
    watermarkImage: vi.fn(async () => result("doc-watermarked.pdf")),
    crop: vi.fn(async () => result("doc-cropped.pdf")),
    protect: vi.fn(async () => result("doc-protected.pdf")),
    unlock: vi.fn(async () => result("doc-unlocked.pdf")),
    thumbs: vi.fn(async (_file: File, max: number) =>
      Array.from({ length: Math.min(pages, max) }, (_, i) => ({ page: i + 1, url: `blob:thumb-${i + 1}` })),
    ),
  } as PdfEditEngine & Record<string, ReturnType<typeof vi.fn>>;
}

const pdfFile = () => new File(["%PDF-1.7"], "doc.pdf", { type: "application/pdf" });

describe("RotatePdf", () => {
  it("select pages, rotate, reset, create", async () => {
    const engine = fakeEngine(3);
    const user = userEvent.setup();
    render(<RotatePdf engine={engine} />);
    await user.upload(screen.getByLabelText("Choose PDF"), pdfFile());
    expect(await screen.findByText(/doc\.pdf · 3 pages/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Select page 1" }));
    await user.click(screen.getByRole("button", { name: "Select page 3" }));
    await user.click(screen.getByRole("button", { name: /Rotate selected 90° ↻ \(2\)/ }));
    expect(screen.getByText(/2 pages will be rotated/)).toBeInTheDocument();
    expect(screen.getByText(/Page 1 · \+90°/)).toBeInTheDocument();

    // Per-page quick rotate adds another quarter turn to page 1.
    await user.click(screen.getByRole("button", { name: "Rotate page 1 90 degrees clockwise" }));
    expect(screen.getByText(/Page 1 · \+180°/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Create rotated PDF" }));
    expect(await screen.findByText(/doc-rotated\.pdf/)).toBeInTheDocument();
    expect(engine.rotate).toHaveBeenCalledWith(expect.any(File), { 1: 180, 3: 90 });

    await user.click(screen.getByRole("button", { name: "Reset all rotations" }));
    expect(screen.getByText(/No page rotated yet/)).toBeInTheDocument();
  });

  it("rotate all covers every page", async () => {
    const engine = fakeEngine(2);
    const user = userEvent.setup();
    render(<RotatePdf engine={engine} />);
    await user.upload(screen.getByLabelText("Choose PDF"), pdfFile());
    await screen.findByText(/doc\.pdf · 2 pages/);
    await user.click(screen.getByRole("button", { name: "Rotate all pages 90°" }));
    expect(screen.getByText(/2 pages will be rotated/)).toBeInTheDocument();
  });

  it("password error is shown honestly", async () => {
    const engine = fakeEngine(2);
    engine.inspect.mockRejectedValue(
      new PdfToolError('"doc.pdf" is password-protected.', "password-protected", { name: "doc.pdf" }),
    );
    const user = userEvent.setup();
    render(<RotatePdf engine={engine} />);
    await user.upload(screen.getByLabelText("Choose PDF"), pdfFile());
    expect(await screen.findByRole("alert")).toHaveTextContent(/password-protected/);
  });
});

describe("AddPageNumbers", () => {
  it("settings flow into the engine; preview shows format", async () => {
    const engine = fakeEngine(10);
    const user = userEvent.setup();
    render(<AddPageNumbers engine={engine} />);
    await user.upload(screen.getByLabelText("Choose PDF"), pdfFile());
    await screen.findByText(/doc\.pdf · 10 pages/);

    await user.selectOptions(screen.getByLabelText("Format"), "of-total");
    expect(screen.getByText("1 of 10")).toBeInTheDocument();
    await user.click(screen.getByLabelText(/Skip the first page/));
    await user.type(screen.getByLabelText(/Pages \(blank = all\)/), "2-5");
    await user.click(screen.getByRole("button", { name: "Add page numbers" }));
    expect(await screen.findByText(/doc-numbered\.pdf/)).toBeInTheDocument();
    expect(engine.addNumbers).toHaveBeenCalledWith(
      expect.any(File),
      expect.objectContaining({ format: "of-total", skipFirstPage: true, pages: [2, 3, 4, 5] }),
    );
  });

  it("bad range shows an error and does not call the engine", async () => {
    const engine = fakeEngine(3);
    const user = userEvent.setup();
    render(<AddPageNumbers engine={engine} />);
    await user.upload(screen.getByLabelText("Choose PDF"), pdfFile());
    await screen.findByText(/doc\.pdf · 3 pages/);
    await user.type(screen.getByLabelText(/Pages \(blank = all\)/), "9");
    await user.click(screen.getByRole("button", { name: "Add page numbers" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/page 9 doesn't exist/);
    expect(engine.addNumbers).not.toHaveBeenCalled();
  });
});

describe("WatermarkPdf", () => {
  it("text watermark with honesty note", async () => {
    const engine = fakeEngine(2);
    const user = userEvent.setup();
    render(<WatermarkPdf engine={engine} />);
    expect(screen.getByText(/visual only/)).toBeInTheDocument();
    await user.upload(screen.getByLabelText("Choose PDF"), pdfFile());
    await screen.findByText(/doc\.pdf · 2 pages/);
    await user.click(screen.getByRole("button", { name: "CONFIDENTIAL" }));
    await user.selectOptions(screen.getByLabelText("Layout"), "tile");
    await user.click(screen.getByRole("button", { name: "Add watermark" }));
    expect(await screen.findByText(/doc-watermarked\.pdf/)).toBeInTheDocument();
    expect(engine.watermarkText).toHaveBeenCalledWith(
      expect.any(File),
      expect.objectContaining({ text: "CONFIDENTIAL", layout: "tile" }),
    );
  });

  it("image watermark needs a logo first", async () => {
    const engine = fakeEngine(2);
    const user = userEvent.setup();
    render(<WatermarkPdf engine={engine} />);
    await user.upload(screen.getByLabelText("Choose PDF"), pdfFile());
    await screen.findByText(/doc\.pdf · 2 pages/);
    await user.selectOptions(screen.getByLabelText("Watermark type"), "image");
    await user.click(screen.getByRole("button", { name: "Add watermark" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Choose a logo image first/);
    const logo = new File(["png"], "logo.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Choose logo image"), logo);
    await user.click(screen.getByRole("button", { name: "Add watermark" }));
    expect(await screen.findByText(/doc-watermarked\.pdf/)).toBeInTheDocument();
    expect(engine.watermarkImage).toHaveBeenCalled();
  });
});

describe("Hindi pages (drafted)", () => {
  it("render Hindi widgets with Hinglish blocks", () => {
    const { container, unmount } = render(<HindiRotatePage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("button", { name: "PDF चुनें" })).toBeInTheDocument();
    expect(screen.getByText("PDF ko rotate kaise kare?")).toBeInTheDocument();
    unmount();
    const second = render(<HindiNumbersPage />);
    expect(screen.getByText("PDF me page number kaise lagaye?")).toBeInTheDocument();
    expect(screen.getAllByText(/1 of 10/).length).toBeGreaterThan(0);
    second.unmount();
    render(<HindiWatermarkPage />);
    expect(screen.getByText("PDF par watermark kaise lagaye?")).toBeInTheDocument();
    expect(screen.getAllByText(/सिर्फ़ दिखने के लिए है/).length).toBeGreaterThan(0);
  });
});
