import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SiteSearch } from "./SiteSearch";
import { Input } from "@/components/ui/Input";
import { useState } from "react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("SiteSearch", () => {
  it("shows popular suggestions on focus and filters as you type", () => {
    render(<SiteSearch variant="hero" />);
    const box = screen.getByRole("combobox");
    fireEvent.focus(box);
    expect(screen.getByText("Popular")).toBeInTheDocument();
    fireEvent.change(box, { target: { value: "kiraya raseed" } });
    expect(screen.getByRole("option", { name: /Rent Receipt/ })).toBeInTheDocument();
  });

  it("Enter chooses the active result; arrows move it", () => {
    render(<SiteSearch variant="hero" />);
    const box = screen.getByRole("combobox");
    fireEvent.focus(box);
    fireEvent.change(box, { target: { value: "pdf" } });
    const options = screen.getAllByRole("option");
    const clicked: string[] = [];
    options.forEach((o) =>
      o.querySelector("a")?.addEventListener("click", (e) => {
        e.preventDefault();
        clicked.push(o.querySelector("a")!.getAttribute("href")!);
      }),
    );
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(clicked).toHaveLength(1);
    expect(clicked[0]).toMatch(/^\/tools\//);
  });

  it("empty state explains no matches", () => {
    render(<SiteSearch variant="hero" />);
    const box = screen.getByRole("combobox");
    fireEvent.change(box, { target: { value: "zzzzqqqq" } });
    expect(screen.getByText(/No matches/)).toBeInTheDocument();
  });
});

describe("Money Input", () => {
  function Harness() {
    const [v, setV] = useState("1000000");
    return (
      <>
        <label htmlFor="amt">Amount</label>
        <Input money id="amt" value={v} onChange={(e) => setV(e.target.value)} />
        <output>{v}</output>
      </>
    );
  }

  it("displays Indian grouping, state stays raw", () => {
    render(<Harness />);
    const box = screen.getByLabelText("Amount");
    expect(box).toHaveValue("10,00,000");
    fireEvent.change(box, { target: { value: "250000" } });
    expect(box).toHaveValue("2,50,000");
    expect(screen.getByText("250000")).toBeInTheDocument();
  });

  it("rejects non-numeric edits, keeps decimals", () => {
    render(<Harness />);
    const box = screen.getByLabelText("Amount");
    fireEvent.change(box, { target: { value: "12a3" } });
    expect(box).toHaveValue("10,00,000");
    fireEvent.change(box, { target: { value: "1500.50" } });
    expect(box).toHaveValue("1,500.50");
    expect(screen.getByText("1500.50")).toBeInTheDocument();
  });
});
