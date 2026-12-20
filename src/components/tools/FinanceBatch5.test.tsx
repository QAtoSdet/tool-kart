import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IncomeTaxCalculator } from "./IncomeTaxCalculator";
import { InterestCalculator } from "./InterestCalculator";

describe("IncomeTaxCalculator (Batch 5)", () => {
  it("compares regimes with deduction breakdown and verdict for defaults", () => {
    render(<IncomeTaxCalculator />);
    // ₹15L salaried, 80C ₹1.5L: new taxable ₹14.25L tax ₹97,500; old taxable ₹13L tax ₹2,10,600
    expect(screen.getByText(/New regime.*saves you/)).toBeInTheDocument();
    expect(screen.getByText("₹97,500")).toBeInTheDocument();
    expect(screen.getByText("Total old-regime deductions counted: ₹1,50,000")).toBeInTheDocument();
    expect(screen.getByText("Effective rate on gross income")).toBeInTheDocument();
    expect(screen.getByText("Slab-by-slab breakdown")).toBeInTheDocument();
  });

  it("caps 80C above ₹1.5 lakh and says so", () => {
    render(<IncomeTaxCalculator />);
    fireEvent.change(screen.getByLabelText("80C — PF, PPF, ELSS, insurance (₹)"), { target: { value: "300000" } });
    expect(screen.getByText(/Counted as ₹1,50,000/)).toBeInTheDocument();
    expect(screen.getByText("Total old-regime deductions counted: ₹1,50,000")).toBeInTheDocument();
  });

  it("HRA exemption is the least of the three limits", () => {
    render(<IncomeTaxCalculator />);
    fireEvent.change(screen.getByLabelText(/Basic \+ DA/), { target: { value: "600000" } });
    fireEvent.change(screen.getByLabelText(/HRA received/), { target: { value: "300000" } });
    fireEvent.change(screen.getByLabelText(/Rent paid/), { target: { value: "240000" } });
    expect(screen.getByText(/HRA exemption.*₹1,80,000/)).toBeInTheDocument();
  });
});

describe("InterestCalculator (Batch 5)", () => {
  it("FD mode: ₹1L at 7% for 5 years matures at ₹1,41,478 quarterly-compounded", () => {
    render(<InterestCalculator />);
    expect(screen.getAllByText("₹1,41,478").length).toBeGreaterThan(0);
    expect(screen.getByText(/more than simple interest/)).toBeInTheDocument();
    expect(screen.getByText(/TDS/)).toBeInTheDocument();
  });

  it("RD mode: ₹5,000/month at 7% for 5 years matures at about ₹3,59,664", async () => {
    const user = userEvent.setup();
    render(<InterestCalculator />);
    await user.click(screen.getByRole("tab", { name: /Recurring deposit/ }));
    expect(screen.getAllByText("₹3,59,664").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹3,00,000").length).toBeGreaterThan(0);
  });

  it("compare mode still shows simple vs compound side by side", async () => {
    const user = userEvent.setup();
    render(<InterestCalculator />);
    await user.click(screen.getByRole("tab", { name: /Simple vs compound/ }));
    expect(screen.getByText("Simple interest")).toBeInTheDocument();
    expect(screen.getByText("Compound interest")).toBeInTheDocument();
  });
});
