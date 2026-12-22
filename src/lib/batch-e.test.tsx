/**
 * Batch E (21 Dec 2026): EPF calculator, batch image panel, exam photo
 * checks, PDF crop/protect, small-gap analytics + keyboard brush.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import sitemap from "@/app/sitemap";
import { getAvailableTools } from "@/lib/tools";
import { languageAlternates } from "@/lib/hindi";
import { epfHinglish } from "@/lib/hinglish";
import { EpfCalculator, HINDI_EPF_LABELS } from "@/components/tools/EpfCalculator";
import { BatchImages } from "@/components/tools/BatchImages";
import { CropPdf, ProtectPdf, type PdfEditEngine } from "@/components/tools/PdfEditTools";
import { cropPdfFile, protectPdfFile, unlockPdfFile } from "@/lib/pdf-edit-engine";
import EpfPage from "@/app/tools/epf-calculator/page";
import HindiEpfPage from "@/app/hi/tools/epf-calculator/page";
import CropPage from "@/app/tools/crop-pdf/page";
import ProtectPage from "@/app/tools/protect-pdf/page";

describe("Batch E registry/sitemap", () => {
  it("45 tools, Batch E three have Hindi twins, sitemap 170 no duplicates", () => {
    expect(getAvailableTools()).toHaveLength(45);
    for (const slug of ["epf-calculator", "crop-pdf", "protect-pdf"]) {
      expect(languageAlternates(`/tools/${slug}`)?.hi).toBe(`/hi/tools/${slug}`);
    }
    const entries = sitemap();
    expect(entries).toHaveLength(170);
    expect(new Set(entries.map((e) => e.url)).size).toBe(170);
  });

  it("EPF Hinglish figures match the calculator", () => {
    const items = epfHinglish();
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items[0].answer).toContain("67,23,949");
    expect(items[0].answer).toContain("25000");
  });
});

describe("EpfCalculator", () => {
  it("renders split at the ₹25,000 ceiling and a retirement estimate", () => {
    render(<EpfCalculator />);
    expect(screen.getByText("Monthly split at today's salary")).toBeInTheDocument();
    expect(screen.getAllByText(/₹3,000/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/₹2,083/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/67,23,949/).length).toBeGreaterThan(0);
  });

  it("renders in Hindi", () => {
    render(<EpfCalculator labels={HINDI_EPF_LABELS} />);
    expect(screen.getByText("आज के वेतन पर हर महीने का बँटवारा")).toBeInTheDocument();
  });

  it("pages render with FAQs", () => {
    const { unmount } = render(<EpfPage />);
    expect(screen.getByText(/What is the current EPF interest rate/)).toBeInTheDocument();
    // Employer ₹3,000 = EPS ₹2,083 + EPF ₹917 (same money as salary tool);
    // reduced early EPS pension from 50, permanent cut.
    expect(document.body.textContent).toContain("that is the same ₹3,000");
    expect(document.body.textContent).toContain("reduced early pension from age 50");
    expect(document.body.textContent).toContain("para 12(7)");
    expect(document.body.textContent).toContain("balance eligible for withdrawal");
    unmount();
    render(<HindiEpfPage />);
    expect(screen.getByText(/EPF की ब्याज दर अभी कितनी है/)).toBeInTheDocument();
    expect(document.body.textContent).toContain("वही ₹3,000 है");
    expect(document.body.textContent).toContain("50 की उम्र से घटी हुई पेंशन");
    expect(document.body.textContent).toContain("निकासी के लिए योग्य बैलेंस");
  });
});

describe("BatchImages panel", () => {
  it("renders in both variants and Hindi", () => {
    const { unmount } = render(<BatchImages variant="compress" />);
    expect(screen.getByText("Batch: up to 20 images at once")).toBeInTheDocument();
    unmount();
    render(<BatchImages variant="convert" lang="hi" />);
    expect(screen.getByText("बैच: एक साथ 20 फ़ोटो तक")).toBeInTheDocument();
  });
});

function fakeEngine(): PdfEditEngine & Record<string, ReturnType<typeof vi.fn>> {
  const result = (fileName: string) => ({
    fileName,
    blob: new Blob(["%PDF-fake"], { type: "application/pdf" }),
    pageCount: 3,
    warnings: [],
    warningDetails: [],
  });
  return {
    inspect: vi.fn(async () => ({
      pageCount: 3,
      pages: [1, 2, 3].map((page) => ({ page, widthPt: 595, heightPt: 842, rotation: 0 })),
      isSigned: false,
    })),
    rotate: vi.fn(async () => result("doc-rotated.pdf")),
    addNumbers: vi.fn(async () => result("doc-numbered.pdf")),
    watermarkText: vi.fn(async () => result("doc-watermarked.pdf")),
    watermarkImage: vi.fn(async () => result("doc-watermarked.pdf")),
    crop: vi.fn(async () => result("doc-cropped.pdf")),
    protect: vi.fn(async () => result("doc-protected.pdf")),
    unlock: vi.fn(async () => result("doc-unlocked.pdf")),
    thumbs: vi.fn(async () => [{ page: 1, url: "blob:thumb-1" }]),
  } as PdfEditEngine & Record<string, ReturnType<typeof vi.fn>>;
}

const pdfFile = () => new File(["%PDF-1.7"], "doc.pdf", { type: "application/pdf" });

describe("CropPdf / ProtectPdf widgets", () => {
  it("crop applies margins and page range through the engine", async () => {
    const engine = fakeEngine();
    const user = userEvent.setup();
    render(<CropPdf engine={engine} />);
    const input = screen.getByLabelText("Choose PDF");
    fireEvent.change(input, { target: { files: [pdfFile()] } });
    await screen.findByText(/doc\.pdf · 3 pages/);
    await user.click(screen.getByRole("button", { name: "Create cropped PDF" }));
    await waitFor(() => expect(engine.crop).toHaveBeenCalled());
    expect(engine.crop.mock.calls[0][1]).toEqual({ left: 5, right: 5, top: 5, bottom: 5 });
    expect(await screen.findByText(/doc-cropped\.pdf/)).toBeInTheDocument();
  });

  it("protect requires matching passwords, then calls the engine", async () => {
    const engine = fakeEngine();
    const user = userEvent.setup();
    render(<ProtectPdf engine={engine} />);
    fireEvent.change(screen.getByLabelText("Choose PDF"), { target: { files: [pdfFile()] } });
    await user.type(screen.getByLabelText("Password to open the PDF"), "secret123");
    await user.type(screen.getByLabelText("Type the password again"), "different");
    await user.click(screen.getByRole("button", { name: "Protect PDF" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/don't match/);
    expect(engine.protect).not.toHaveBeenCalled();
    await user.clear(screen.getByLabelText("Type the password again"));
    await user.type(screen.getByLabelText("Type the password again"), "secret123");
    await user.click(screen.getByRole("button", { name: "Protect PDF" }));
    await waitFor(() => expect(engine.protect).toHaveBeenCalled());
    expect(engine.protect.mock.calls[0][1]).toMatchObject({ userPassword: "secret123" });
  });

  it("crop/protect pages render", () => {
    const { unmount } = render(<CropPage />);
    expect(screen.getByText(/Does cropping delete/)).toBeInTheDocument();
    unmount();
    render(<ProtectPage />);
    expect(screen.getByText(/How strong is the encryption/)).toBeInTheDocument();
  });
});

describe("PDF crop/protect engine (real pdf-lib + cantoo)", () => {
  async function makePdf(): Promise<File> {
    const doc = await PDFDocument.create();
    const page = doc.addPage([600, 800]);
    page.drawText("hello");
    doc.addPage([600, 800]);
    const bytes = await doc.save();
    return new File([bytes as BlobPart], "doc.pdf", { type: "application/pdf" });
  }

  it("crop sets the crop box on selected pages only", async () => {
    const file = await makePdf();
    const out = await cropPdfFile(file, { left: 10, right: 10, top: 10, bottom: 10 }, [1]);
    const doc = await PDFDocument.load(new Uint8Array(await out.blob.arrayBuffer()));
    expect(doc.getPage(0).getCropBox()).toMatchObject({ x: 60, y: 80, width: 480, height: 640 });
    expect(doc.getPage(1).getCropBox().width).toBe(600);
  });

  it("protect encrypts (AES-256) and unlock removes a known password", async () => {
    const file = await makePdf();
    const protectedOut = await protectPdfFile(file, {
      userPassword: "test1234",
      allowPrinting: true,
      allowCopying: false,
    });
    const protectedFile = new File([protectedOut.blob], "doc-protected.pdf", { type: "application/pdf" });
    // Plain pdf-lib cannot open it without the password.
    await expect(
      PDFDocument.load(new Uint8Array(await protectedOut.blob.arrayBuffer())),
    ).rejects.toThrow();
    // Wrong password is a clear error, not a crack.
    await expect(unlockPdfFile(protectedFile, "wrong-pass")).rejects.toThrow(/didn't open/);
    const unlocked = await unlockPdfFile(protectedFile, "test1234");
    const doc = await PDFDocument.load(new Uint8Array(await unlocked.blob.arrayBuffer()));
    expect(doc.getPageCount()).toBe(2);
    expect(doc.isEncrypted).toBe(false);
  });
});
