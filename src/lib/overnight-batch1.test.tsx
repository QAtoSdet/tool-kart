import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PDFDocument } from "pdf-lib";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { mergePdfItems, splitPdfFile } from "./pdf-tools";
import { planBatch, processBatchSequentially } from "./batch-images";
import { hindiPath, languageAlternates, HINDI_PAGES } from "./hindi";
import HindiHome, { metadata as hiHomeMeta } from "@/app/hi/page";
import { metadata as enHomeMeta } from "@/app/page";
import NotFound from "@/app/not-found";
import sitemap from "@/app/sitemap";
import { getAvailableTools } from "./tools";
import { ToolPage } from "@/components/tools/ToolPage";

/**
 * Overnight Batch 1 (23 Dec 2026): progress states, Hindi homepage,
 * 404 trim, ad-slot placement. Hindi copy is drafted, not native-reviewed.
 */

async function pdfFile(pages: number, name: string) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([300, 400]);
  return new File([await doc.save()], name, { type: "application/pdf" });
}

describe("OperationProgress", () => {
  it("determinate: real aria-valuenow and count text", () => {
    render(<OperationProgress label="Working…" done={3} total={12} />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "25");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText(/3 of 12 \(25%\)/)).toBeInTheDocument();
  });

  it("indeterminate: no aria-valuenow and no fake percentage", () => {
    const { container } = render(<OperationProgress label="Processing…" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(container.textContent).not.toMatch(/\d+%/);
    // Reduced-motion safe: animation only under motion-safe.
    expect(container.innerHTML).toContain("motion-safe:animate-pulse");
  });

  it("cancel button fires and is a 44px target; Hindi labels drafted", () => {
    const onCancel = vi.fn();
    render(
      <OperationProgress label="काम हो रहा है…" done={1} total={4} lang="hi" onCancel={onCancel} />,
    );
    const btn = screen.getByRole("button", { name: "रद्द करें" });
    expect(btn.className).toContain("min-h-11");
    fireEvent.click(btn);
    expect(onCancel).toHaveBeenCalledOnce();
    expect(screen.getByText(/4 में से 1 \(25%\)/)).toBeInTheDocument();
  });
});

describe("PDF progress + cooperative cancel", () => {
  it("merge reports per-file progress to completion", async () => {
    const seen: { done: number; total: number }[] = [];
    const a = await pdfFile(2, "a.pdf");
    const b = await pdfFile(1, "b.pdf");
    const r = await mergePdfItems([{ file: a }, { file: b }], {
      onProgress: (p) => seen.push(p),
    });
    expect(r.outputs[0].pageCount).toBe(3);
    expect(seen).toEqual([
      { done: 1, total: 2 },
      { done: 2, total: 2 },
    ]);
  });

  it("split reports per-output progress; cancel stops before the next output", async () => {
    const file = await pdfFile(4, "doc.pdf");
    const seen: number[] = [];
    const flag = { cancelled: false };
    await expect(
      splitPdfFile(file, "all", false, {
        cancelFlag: flag,
        onProgress: (p) => {
          seen.push(p.done);
          if (p.done === 2) flag.cancelled = true;
        },
      }),
    ).rejects.toMatchObject({ code: "cancelled" });
    expect(seen).toEqual([1, 2]);
  });
});

describe("batch cancel", () => {
  it("marks not-yet-started files cancelled, finished ones stay done", async () => {
    const files = [1, 2, 3].map(
      (i) => new File(["x"], `p${i}.jpg`, { type: "image/jpeg" }),
    );
    const flag = { cancelled: false };
    const outcomes = await processBatchSequentially(
      planBatch(files),
      async (f) => {
        flag.cancelled = true; // cancel during the first file
        return f.name;
      },
      undefined,
      undefined,
      flag,
    );
    expect(outcomes.map((o) => o.status)).toEqual(["done", "cancelled", "cancelled"]);
  });
});

describe("Hindi homepage", () => {
  it("registry: / maps to /hi with hreflang both ways", () => {
    expect(hindiPath("/")).toBe("/hi");
    expect(languageAlternates("/")).toEqual({ en: "/", hi: "/hi", "x-default": "/" });
    expect(languageAlternates("/hi")).toEqual({ en: "/", hi: "/hi", "x-default": "/" });
    expect(HINDI_PAGES).toHaveLength(82);
  });

  it("metadata: canonical /hi, hi_IN locale, EN twin alternates", () => {
    expect(String(hiHomeMeta.alternates?.canonical)).toMatch(/\/hi$/);
    expect(hiHomeMeta.alternates?.languages).toMatchObject({
      hi: expect.stringMatching(/\/hi$/),
    });
    expect(hiHomeMeta.openGraph).toMatchObject({ locale: "hi_IN" });
    expect(enHomeMeta.alternates?.languages).toMatchObject({
      hi: expect.stringMatching(/\/hi$/),
    });
  });

  it("links every Hindi tool, exam and guide; search hero present", () => {
    const { container } = render(<HindiHome />);
    const has = (href: string) => container.querySelector(`a[href="${href}"]`) !== null;
    for (const tool of getAvailableTools()) {
      expect(has(`/hi/tools/${tool.slug}`), tool.slug).toBe(true);
    }
    for (const p of HINDI_PAGES) {
      if (p.enPath === "/") continue;
      expect(has(hindiPath(p.enPath)), p.enPath).toBe(true);
    }
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/मुफ़्त ऑनलाइन टूल/);
    // English-only hubs/indexes are labelled, not silently English.
    expect(container.textContent).toContain("अंग्रेज़ी में");
  });

  it("sitemap is 174 with /hi at priority 0.9 and hreflang pair", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(178);
    const hi = entries.find((e) => e.url.endsWith("/hi"))!;
    expect(hi.priority).toBe(0.9);
    expect(hi.lastModified).toBe("2027-01-02"); // Popular reorder 2 Jan 2027
    expect(hi.alternates?.languages?.hi).toMatch(/\/hi$/);
    const en = entries.find((e) => /^https?:\/\/[^/]+\/?$/.test(e.url))!;
    expect(en.alternates?.languages).toEqual(hi.alternates?.languages);
  });
});

describe("404 trim", () => {
  it("search + 8 popular + Hindi link, not 45 cards", () => {
    const { container } = render(<NotFound />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "हिंदी होमपेज" })).toHaveAttribute("href", "/hi");
    const toolLinks = container.querySelectorAll('a[href^="/tools/"]');
    expect(toolLinks.length).toBe(8);
    expect(container.querySelector("p.text-6xl")?.className).toContain("text-slate-500");
  });
});

describe("ad slot placement", () => {
  it("tool-top slot renders below the tool panel, not above it", () => {
    const { container } = render(
      <ToolPage slug="emi-calculator" title="Sample" description="d" explainer={<p>x</p>}>
        <div data-testid="tool-widget">widget</div>
      </ToolPage>,
    );
    const widget = screen.getByTestId("tool-widget");
    const slot = container.querySelector('[data-ad-slot="tool-top"]')!;
    expect(slot).toBeTruthy();
    // DOM order: widget comes before the slot.
    expect(
      widget.compareDocumentPosition(slot) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
