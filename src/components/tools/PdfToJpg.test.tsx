import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PdfToJpg } from "./PdfToJpg";
import { PdfToolError } from "@/lib/pdf-pages";
import type { PdfEngine } from "@/lib/pdf-to-jpg";

function fakeEngine(numPages = 3): PdfEngine & { renderPage: ReturnType<typeof vi.fn> } {
  const renderPage = vi.fn(async () => new Blob(["jpeg-bytes"], { type: "image/jpeg" }));
  return {
    renderPage,
    open: vi.fn(async () => ({
      numPages,
      renderThumb: async (page: number) => ({
        page,
        url: `blob:thumb-${page}`,
        widthPt: 595.28,
        heightPt: 841.89,
      }),
      pageSizePt: async () => ({ widthPt: 595.28, heightPt: 841.89 }),
      renderPage,
      destroy: async () => undefined,
    })),
  };
}

async function upload(engine: PdfEngine) {
  const user = userEvent.setup();
  render(<PdfToJpg engine={engine} />);
  const input = screen.getByLabelText("Choose PDF");
  await user.upload(input, new File(["%PDF-1.7"], "certificate.pdf", { type: "application/pdf" }));
  return user;
}

describe("PdfToJpg", () => {
  it("opens a PDF, shows thumbnails, converts selected pages with ZIP", async () => {
    const engine = fakeEngine(3);
    const user = await upload(engine);
    expect(await screen.findByText(/certificate\.pdf · 3 pages/)).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Page 2" })).toBeInTheDocument();
    expect(screen.getByText(/3 pages selected/)).toBeInTheDocument();
    // Honest estimate at 150 DPI for A4.
    expect(screen.getByText(/1240 × 1754 pixels/)).toBeInTheDocument();

    // Deselect page 2 by tapping its thumbnail.
    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(screen.getByText(/2 pages selected/)).toBeInTheDocument();
    expect(screen.getByLabelText("Pages to convert")).toHaveValue("1, 3");

    await user.click(screen.getByRole("button", { name: "Convert 2 pages to JPG" }));
    expect(await screen.findByText(/Converted 2 pages/)).toBeInTheDocument();
    expect(screen.getByText(/certificate-page-1\.jpg/)).toBeInTheDocument();
    expect(screen.getByText(/certificate-page-3\.jpg/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download all 2 as ZIP" })).toBeInTheDocument();
    expect(engine.renderPage).toHaveBeenCalledWith(1, 150, "jpg", 0.85);
  });

  it("range typing selects pages; bad range shows a clear error", async () => {
    const engine = fakeEngine(10);
    const user = await upload(engine);
    const box = await screen.findByLabelText("Pages to convert");
    await user.clear(box);
    await user.type(box, "2-4");
    await waitFor(() => expect(screen.getByText(/3 pages selected/)).toBeInTheDocument());
    await user.clear(box);
    await user.type(box, "99");
    expect(await screen.findByRole("alert")).toHaveTextContent(/page 99 doesn't exist/);
  });

  it("password-protected error is honest and coded through", async () => {
    const engine: PdfEngine = {
      open: vi.fn(async () => {
        throw new PdfToolError(
          '"bank.pdf" is password-protected, so its pages can\'t be converted here. This tool does not remove passwords.',
          "password-protected",
          { name: "bank.pdf" },
        );
      }),
    };
    await upload(engine);
    expect(await screen.findByRole("alert")).toHaveTextContent(/does not remove passwords/);
  });

  it("Hindi labels render (drafted copy)", async () => {
    const engine = fakeEngine(2);
    const user = userEvent.setup();
    render(<PdfToJpg lang="hi" engine={engine} />);
    await user.upload(
      screen.getByLabelText("PDF चुनें"),
      new File(["%PDF-1.7"], "doc.pdf", { type: "application/pdf" }),
    );
    expect(await screen.findByText(/2 पेज चुने गए/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2 पेज JPG में बदलें" })).toBeInTheDocument();
  });
});
