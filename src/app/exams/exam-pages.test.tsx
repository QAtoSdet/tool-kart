import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ExamPage, { generateStaticParams } from "./[slug]/page";
import ExamsHub from "./page";
import { EXAMS } from "@/lib/exams";

const renderExam = async (slug: string) =>
  render(await ExamPage({ params: Promise.resolve({ slug }) }));

describe("exam pages", () => {
  it("pre-renders one page per exam", () => {
    expect(generateStaticParams()).toEqual(EXAMS.map((e) => ({ slug: e.slug })));
  });

  it("shows the requirements table, check date and official source", async () => {
    await renderExam("upsc-photo-signature-size");
    const table = screen.getByRole("table", { name: /UPSC photo and signature requirements/ });
    expect(within(table).getByRole("row", { name: /Passport-size photograph.*20–200 KB/ })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: /Live photograph.*captured live/ })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: /Triple signature.*20–100 KB/ })).toBeInTheDocument();
    expect(screen.getByText(/Checked against the official document on/)).toHaveTextContent("21 December 2026");
    expect(screen.getByRole("link", { name: /Instructions for uploading the photo/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^https:\/\/upsconline\.nic\.in\//),
    );
  });

  it("presets the resizer to the selected document's limits", async () => {
    const user = userEvent.setup();
    await renderExam("ibps-sbi-photo-signature-size");
    // Live-only items get no button; the four uploads do.
    const group = screen.getByRole("group", { name: /Which document are you preparing/ });
    expect(within(group).getAllByRole("button")).toHaveLength(4);
    expect(screen.getByLabelText("Custom size in KB")).toHaveValue(50); // photo first
    await user.click(within(group).getByRole("button", { name: "Signature" }));
    expect(screen.getByLabelText("Custom size in KB")).toHaveValue(20);
    expect(screen.getByText("Signature:", { selector: "strong" }).closest("p")).toHaveTextContent("10–20 KB");
  });

  it("has no document picker when only one item is uploaded (SSC: signature only)", async () => {
    await renderExam("ssc-cgl-photo-signature-size");
    expect(screen.queryByRole("group", { name: /Which document/ })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Custom size in KB")).toHaveValue(20);
    expect(screen.getByText(/paragraph 9.6 says about 6.0 × 2.0 cm/)).toBeInTheDocument();
  });

  it("links to curated related exams and back to the hub, not every other exam", async () => {
    await renderExam("neet-ug-photo-signature-size");
    const related = screen.getByRole("heading", { name: "Related exams" }).parentElement!;
    const links = within(related)
      .getAllByRole("link")
      .filter((l) => /^\/exams\/.+-photo-signature-size$/.test(l.getAttribute("href") ?? ""));
    expect(links).toHaveLength(3);
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/exams/jee-main-photo-signature-size",
      "/exams/cuet-pg-photo-signature-size",
      "/exams/ctet-photo-signature-size",
    ]);
    expect(
      within(related).getByRole("link", { name: /all exam photo and signature sizes/ }),
    ).toHaveAttribute("href", "/exams");
  });

  it("shows a quick answer and cycle status for a finished cycle", async () => {
    await renderExam("neet-ug-photo-signature-size");
    expect(screen.getByRole("heading", { name: /quick answer/ })).toBeInTheDocument();
    expect(screen.getByText(/Cycle status:/).closest("p")).toHaveTextContent(/2026 cycle has finished/);
    expect(screen.getByText(/aim for 50–200 KB, which satisfies both/)).toBeInTheDocument();
  });

  it("answers the SSC passport-photo search wording on CHSL too", async () => {
    await renderExam("ssc-chsl-photo-signature-size");
    expect(
      screen.getByText("What is the SSC CHSL photo size (passport photo size)?"),
    ).toBeInTheDocument();
    expect(screen.getByText(/How do I resize my SSC signature to 10–20 KB/)).toBeInTheDocument();
  });
});

describe("exams hub", () => {
  it("links to every exam page, grouped, with check dates", () => {
    render(<ExamsHub />);
    for (const e of EXAMS) {
      expect(screen.getByRole("link", { name: new RegExp(e.name.replace(/[&]/g, "\\&")) })).toHaveAttribute(
        "href",
        `/exams/${e.slug}`,
      );
    }
    for (const group of ["SSC & Railways", "Banking & insurance", "Entrance exams", "Civil services & teaching", "State exams"]) {
      expect(screen.getByRole("heading", { name: group })).toBeInTheDocument();
    }
    expect(screen.getAllByText(/Checked against the official notice on/)).toHaveLength(EXAMS.length);
    expect(screen.getByRole("heading", { name: "Before you upload" })).toBeInTheDocument();
  });
});
