import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PercentageCalculator } from "./PercentageCalculator";

describe("PercentageCalculator depth modes", () => {
  it("marks mode sums subject marks and shows division", () => {
    render(<PercentageCalculator />);
    expect(screen.getByText(/202\/250/)).toBeInTheDocument();
    expect(screen.getByText(/80.8%/)).toBeInTheDocument();
    expect(screen.getByText(/Distinction/)).toBeInTheDocument();
  });
  it("discount mode: 40% off 1999", () => {
    render(<PercentageCalculator />);
    expect(screen.getByText(/₹1,199.4/)).toBeInTheDocument();
    expect(screen.getByText(/GST calculator \(remove GST\)/)).toBeInTheDocument();
  });
  it("discount from selling price and invalid above MRP", () => {
    render(<PercentageCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Selling price (₹)" }));
    fireEvent.change(screen.getByLabelText("Selling price (₹)"), { target: { value: "999.5" } });
    expect(screen.getByText(/\(50%\)/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Selling price (₹)"), { target: { value: "3000" } });
    expect(screen.getByText(/markup, not a discount/)).toBeInTheDocument();
  });
  it("increase/decrease and percentage difference", () => {
    render(<PercentageCalculator />);
    expect(screen.getByText("1180")).toBeInTheDocument();
    expect(screen.getByText(/22.2222%/)).toBeInTheDocument();
  });
  it("validation instead of silent blanks for marks", () => {
    render(<PercentageCalculator />);
    fireEvent.change(screen.getAllByLabelText("Obtained")[0], { target: { value: "150" } });
    expect(screen.getByText(/obtained marks cannot exceed/)).toBeInTheDocument();
  });
});
