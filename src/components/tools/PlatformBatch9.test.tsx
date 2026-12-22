import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MoreTools } from "./MoreTools";
import { GstCalculator } from "./GstCalculator";
import { PercentageCalculator } from "./PercentageCalculator";
import manifest from "@/app/manifest";
import { getRelatedGuides } from "@/lib/guides";

describe("MoreTools curated strip", () => {
  it("shows six curated neighbours, not all other tools", () => {
    render(<MoreTools currentSlug="emi-calculator" />);
    expect(screen.getByRole("heading", { name: "Related free tools" })).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(6);
    expect(links[0]).toHaveAttribute("href", "/tools/loan-eligibility-calculator");
    expect(screen.queryByRole("link", { name: /EMI Calculator/ })).not.toBeInTheDocument();
  });

  it("Hindi variant links to Hindi pages with Hindi heading", () => {
    render(<MoreTools currentSlug="emi-calculator" lang="hi" />);
    expect(screen.getByRole("heading", { name: "संबंधित मुफ़्त टूल" })).toBeInTheDocument();
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("href")).toMatch(/^\/hi\/tools\//);
    }
  });
});

describe("shareable state: GST + percentage (Batch 9)", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } });
  });

  it("GST reopens from URL params and copies a link with only typed inputs", async () => {
    window.history.replaceState({}, "", "/tools/gst-calculator?amt=1180&rate=18&mode=remove&supply=inter");
    render(<GstCalculator />);
    expect(await screen.findByDisplayValue("1,180")).toBeInTheDocument();
    expect(screen.getByText(/IGST \(18%\)/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Copy shareable link" }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining("/tools/gst-calculator?amt=1180&rate=18&mode=remove&supply=inter"),
    );
  });

  it("GST ignores junk params", async () => {
    window.history.replaceState({}, "", "/tools/gst-calculator?amt=abc&mode=hack&supply=moon");
    render(<GstCalculator />);
    expect(await screen.findByDisplayValue("1,000")).toBeInTheDocument();
  });

  it("percentage reopens marks/discount from URL params and copies link", async () => {
    window.history.replaceState(
      {},
      "",
      "/tools/percentage-calculator?marks=91:100,41:50&mrp=2000&off=25&p=20&v=500",
    );
    render(<PercentageCalculator />);
    expect(await screen.findByDisplayValue("91")).toBeInTheDocument();
    expect(screen.getByDisplayValue("2,000")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Copy shareable link" }));
    const copied = vi.mocked(navigator.clipboard.writeText).mock.calls[0][0];
    expect(copied).toContain("marks=91%3A100%2C41%3A50");
    expect(copied).toContain("mrp=2000");
  });
});

describe("manifest + related guides", () => {
  it("manifest is installable-shaped: id, scope, 192/512/maskable PNG icons", () => {
    const m = manifest();
    expect(m.id).toBe("/");
    expect(m.scope).toBe("/");
    expect(m.display).toBe("standalone");
    const sizes = (m.icons ?? []).map((i) => `${i.sizes}:${i.purpose}`);
    expect(sizes).toContain("192x192:any");
    expect(sizes).toContain("512x512:any");
    expect(sizes).toContain("512x512:maskable");
  });

  it("related guides cap at four, same category first, never self", () => {
    const related = getRelatedGuides("how-to-calculate-emi");
    expect(related).toHaveLength(4);
    expect(related.map((g) => g.slug)).not.toContain("how-to-calculate-emi");
    expect(related[0].category).toBe("Finance");
  });
});
