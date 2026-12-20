import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import CgpaBoardPage, { generateMetadata, generateStaticParams } from "./page";
import { CGPA_BOARDS, cgpaBoardPath } from "@/lib/cgpa-boards";

const renderBoard = async (board: string) =>
  render(await CgpaBoardPage({ params: Promise.resolve({ board }) }));

describe("per-board CGPA pages", () => {
  it("pre-renders one page per board", () => {
    expect(generateStaticParams()).toEqual(CGPA_BOARDS.map((b) => ({ board: b.slug })));
  });

  it("returns 404 for a board that has no page (Anna University, typos)", async () => {
    await expect(CgpaBoardPage({ params: Promise.resolve({ board: "anna-university" }) })).rejects.toThrow();
    expect(await generateMetadata({ params: Promise.resolve({ board: "anna-university" }) })).toEqual({});
  });

  it.each(CGPA_BOARDS.map((b) => [b.slug, b.title] as const))("%s: heading, breadcrumb and canonical", async (slug, title) => {
    const { container } = await renderBoard(slug);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getByRole("link", { name: "CGPA to Percentage" })).toHaveAttribute(
      "href",
      "/tools/cgpa-to-percentage",
    );
    // Structured data for the page itself.
    const ld = [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent ?? "");
    expect(ld.some((t) => t.includes(`/tools/cgpa-to-percentage/${slug}`))).toBe(true);
    const meta = await generateMetadata({ params: Promise.resolve({ board: slug }) });
    expect(String(meta.alternates?.canonical)).toMatch(new RegExp(`${cgpaBoardPath(slug)}$`));
  });

  it("CBSE opens on the CBSE formula and shows one chart column", async () => {
    await renderBoard("cbse");
    expect(screen.getByLabelText("Board or university")).toHaveValue("cbse");
    // Default CGPA 8.2 × 9.5 = 77.9%.
    expect(screen.getByRole("status")).toHaveTextContent("77.9%");
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("columnheader")).toHaveLength(2); // CGPA + CBSE
    expect(within(table).getByRole("row", { name: /^8\.5 80\.75%$/ })).toBeInTheDocument();
  });

  it("VTU opens on the 2022 scheme and charts both schemes without mentioning Anna University", async () => {
    await renderBoard("vtu");
    expect(screen.getByLabelText("Board or university")).toHaveValue("vtu-2022");
    expect(screen.getByRole("status")).toHaveTextContent("82%"); // 8.2 × 10
    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: /VTU 2022.*CGPA × 10/ })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: /VTU 2015–2021.*\(CGPA − 0\.75\) × 10/ })).toBeInTheDocument();
    expect(within(table).queryByRole("columnheader", { name: /Anna/ })).not.toBeInTheDocument();
    expect(within(table).getByRole("row", { name: /^8\.5 85% 77\.5%$/ })).toBeInTheDocument();
  });

  it("GTU opens on the GTU formula (8.2 → 77%) and cites its notification", async () => {
    await renderBoard("gtu");
    expect(screen.getByLabelText("Board or university")).toHaveValue("gtu");
    expect(screen.getByRole("status")).toHaveTextContent("77%");
    expect(screen.getAllByText(/GTU Academic Council Notification 1\/2012/).length).toBeGreaterThan(0);
  });

  it("shows a quick answer with hand-computed 8.5 and 9.8 figures (VTU, both schemes)", async () => {
    await renderBoard("vtu");
    const quick = screen.getByRole("region", { name: "VTU CGPA quick answer" });
    // 2022: 8.5 × 10 = 85, 9.8 × 10 = 98. 2015–2021: (8.5 − 0.75) × 10 = 77.5, (9.8 − 0.75) × 10 = 90.5.
    expect(quick).toHaveTextContent("8.5 CGPA is 85% and 9.8 CGPA is 98%");
    expect(quick).toHaveTextContent("8.5 CGPA is 77.5% and 9.8 CGPA is 90.5%");
    expect(
      screen.getByRole("link", { name: /why every board's CGPA formula differs/ }),
    ).toHaveAttribute("href", "/guides/how-to-convert-cgpa-to-percentage");
    expect(screen.getByRole("link", { name: "percentage calculator" })).toHaveAttribute(
      "href",
      "/tools/percentage-calculator",
    );
  });

  it("links to the other boards and back to the main calculator", async () => {
    await renderBoard("cbse");
    expect(screen.getByRole("link", { name: "VTU CGPA to percentage" })).toHaveAttribute(
      "href",
      "/tools/cgpa-to-percentage/vtu",
    );
    expect(screen.getByRole("link", { name: "GTU CGPA to percentage" })).toHaveAttribute(
      "href",
      "/tools/cgpa-to-percentage/gtu",
    );
    expect(screen.queryByRole("link", { name: "CBSE CGPA to percentage" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /All boards, Anna University/ })).toHaveAttribute(
      "href",
      "/tools/cgpa-to-percentage",
    );
  });
});
