import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CgpaCalculator } from "./CgpaCalculator";

describe("CgpaCalculator", () => {
  it("converts with the CBSE formula by default and shows its source", () => {
    render(<CgpaCalculator />);
    expect(screen.getByRole("status")).toHaveTextContent("77.9%"); // 8.2 × 9.5
    expect(screen.getByText(/CBSE Circular No. 24/)).toBeInTheDocument();
  });

  it("recalculates when the university changes", () => {
    render(<CgpaCalculator />);
    fireEvent.change(screen.getByLabelText("Board or university"), {
      target: { value: "vtu-2015-2021" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("74.5%");
  });

  it("supports a custom formula", () => {
    render(<CgpaCalculator />);
    fireEvent.change(screen.getByLabelText("Board or university"), { target: { value: "custom" } });
    fireEvent.change(screen.getByLabelText("Subtract from CGPA"), { target: { value: "0.5" } });
    fireEvent.change(screen.getByLabelText("Multiply by"), { target: { value: "10" } });
    expect(screen.getByRole("status")).toHaveTextContent("77%"); // (8.2 − 0.5) × 10
  });

  it("shows an error for a CGPA above 10", () => {
    render(<CgpaCalculator />);
    fireEvent.change(screen.getByLabelText("Your CGPA (out of 10)"), { target: { value: "11" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/between 0 and 10/);
  });
});

describe("CgpaCalculator depth modes", () => {
  it("shows credit-weighted SGPA/CGPA builder and target planner", () => {
    render(<CgpaCalculator />);
    // Sem1 (4*9+4*8+3*10+2*7)/13=8.62, sem2 (4*8+3*9+3*8)/10=8.3, CGPA=(13*8.62+10*8.3)/23=8.48
    expect(screen.getByText(/Cumulative CGPA/)).toBeInTheDocument();
    expect(screen.getByText("8.48")).toBeInTheDocument();
    // Default target: (8.5*80-8*60)/20 = 10
    expect(screen.getByText(/SGPA needed next semester/)).toBeInTheDocument();
  });
  it("reverse percentage to CGPA uses selected board and rejects impossible", () => {
    render(<CgpaCalculator />);
    fireEvent.change(screen.getByLabelText("Your percentage"), { target: { value: "95" } });
    expect(screen.getByText(/Equivalent CGPA/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Your percentage"), { target: { value: "98" } });
    expect(screen.getByText(/highest possible percentage is 95%/)).toBeInTheDocument();
  });
  it("adds a subject row", () => {
    render(<CgpaCalculator />);
    const before = screen.getAllByLabelText("Credits").length;
    fireEvent.click(screen.getAllByText("Add subject")[0]);
    expect(screen.getAllByLabelText("Credits").length).toBe(before + 1);
  });
});
