import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { CgpaChart } from "./CgpaChart";

describe("CgpaChart limited to one board", () => {
  it("shows only that board's columns and names, with its own heading and intro", () => {
    render(<CgpaChart formulaIds={["vtu-2022", "vtu-2015-2021"]} heading="VTU chart" intro="Read across." />);
    expect(screen.getByRole("heading", { name: "VTU chart" })).toBeInTheDocument();
    expect(screen.getByText("Read across.")).toBeInTheDocument();
    const headers = screen.getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toEqual(["CGPA", "VTU 2022CGPA × 10", "VTU 2015–2021(CGPA − 0.75) × 10"]);
    // The screen-reader caption names only the boards shown, not every board on the site.
    expect(
      screen.getByRole("table", { name: "CGPA converted to percentage using the VTU 2022, VTU 2015–2021 formulas" }),
    ).toBeInTheDocument();
  });

  it("uses the singular for a single-formula chart", () => {
    render(<CgpaChart formulaIds={["gtu"]} />);
    expect(screen.getByRole("table", { name: "CGPA converted to percentage using the GTU formula" })).toBeInTheDocument();
  });
});

describe("CgpaChart", () => {
  it("renders an accessible table with a row per 0.1 CGPA from 4.0 to 10.0", () => {
    render(<CgpaChart />);
    const table = screen.getByRole("table", { name: /CGPA converted to percentage/ });
    // 61 data rows + 1 header row.
    expect(within(table).getAllByRole("row")).toHaveLength(62);
    expect(within(table).getByRole("columnheader", { name: /CBSE.*CGPA × 9\.5/ })).toBeInTheDocument();
    expect(
      within(table).getByRole("columnheader", { name: /VTU 2022 \/ Anna University.*CGPA × 10/ }),
    ).toBeInTheDocument();
  });

  it("answers exact-value searches: 8.5 and 9.8 CGPA", () => {
    render(<CgpaChart />);
    const table = screen.getByRole("table");
    // Columns: CGPA, CBSE ×9.5, ×10, VTU 2015–21, GTU.
    const r85 = within(table).getByRole("row", { name: /^8\.5 80\.75% 85% 77\.5% 80%$/ });
    expect(r85).toBeInTheDocument();
    const r98 = within(table).getByRole("row", { name: /^9\.8 93\.1% 98% 90\.5% 93%$/ });
    expect(r98).toBeInTheDocument();
  });

  it("is keyboard-scrollable and labelled", () => {
    render(<CgpaChart />);
    const region = screen.getByRole("region", { name: /scrollable/ });
    expect(region).toHaveAttribute("tabindex", "0");
  });
});
