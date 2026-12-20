import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EmiCalculator, emiChartSummary } from "./EmiCalculator";

describe("EmiCalculator", () => {
  it("shows an EMI for the default inputs", () => {
    render(<EmiCalculator />);
    // Default 10,00,000 @ 8.5% for 10y -> EMI ≈ ₹12,399
    expect(screen.getByText("Monthly EMI")).toBeInTheDocument();
    expect(screen.getByText(/₹12,399|₹12,398/)).toBeInTheDocument();
  });

  it("recomputes when inputs change", () => {
    render(<EmiCalculator />);
    fireEvent.change(screen.getByLabelText("Loan amount (₹)"), { target: { value: "120000" } });
    fireEvent.change(screen.getByLabelText("Interest rate (% p.a.)"), { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText("Tenure (years)"), { target: { value: "1" } });
    // 1,20,000 at 0% over 12 months = ₹10,000/month
    expect(screen.getByText("₹10,000")).toBeInTheDocument();
  });

  it("errors on an invalid loan amount", () => {
    render(<EmiCalculator />);
    fireEvent.change(screen.getByLabelText("Loan amount (₹)"), { target: { value: "0" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/greater than 0/i);
  });
});

describe("EmiCalculator charts", () => {
  it("shows the principal/interest split with amounts and percentages in text", () => {
    render(<EmiCalculator />);
    // Default 10,00,000 @ 8.5% for 10y: total interest ≈ ₹4,87,8xx, about 33% of the total.
    expect(screen.getByText("Where your money goes")).toBeInTheDocument();
    expect(screen.getByText("(67%)")).toBeInTheDocument();
    expect(screen.getByText("(33%)")).toBeInTheDocument();
  });

  it("describes the yearly chart for screen readers", () => {
    render(<EmiCalculator />);
    const chart = screen.getByRole("img", { name: /yearly payments/ });
    const name = chart.getAttribute("aria-label")!;
    const [first, last] = [...name.matchAll(/(\d+)%/g)].map((m) => Number(m[1]));
    expect(name).toMatch(/over 10 years/);
    expect(first).toBeGreaterThan(last); // interest share falls as the loan is repaid
  });
});

describe("emiChartSummary", () => {
  it("uses the first and final year's interest share", () => {
    const rows = [
      { month: 12, principalPaid: 40, interestPaid: 60, balance: 60 },
      { month: 24, principalPaid: 90, interestPaid: 10, balance: 0 },
    ];
    expect(emiChartSummary(rows)).toBe(
      "Chart of yearly payments split into principal and interest over 2 years. In year 1, 60% of what you pay goes to interest; by the final year it is 10%.",
    );
  });

  it("handles a loan shorter than a year", () => {
    expect(emiChartSummary([{ month: 6, principalPaid: 75, interestPaid: 25, balance: 0 }])).toBe(
      "Chart of yearly payments: 25% of what you pay goes to interest.",
    );
  });
});

describe("EmiCalculator depth", () => {
  it("tenure toggle converts years to months and back", () => {
    render(<EmiCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Months" }));
    expect(screen.getByLabelText("Tenure (months)")).toHaveValue(120);
    fireEvent.change(screen.getByLabelText("Tenure (months)"), { target: { value: "18" } });
    fireEvent.click(screen.getByRole("button", { name: "Years" }));
    expect(screen.getByLabelText("Tenure (years)")).toHaveValue(1.5);
  });

  it("prepayment shows interest saved and early finish", () => {
    render(<EmiCalculator />);
    fireEvent.change(screen.getByLabelText("One-time prepayment (₹)"), { target: { value: "100000" } });
    // Default ₹10L @8.5%/10y, ₹1L in month 12, reduce-tenure: saves ~₹1,02,886, 16 months early.
    expect(screen.getByText(/Interest saved by prepaying: ₹1,02,886/)).toBeInTheDocument();
    expect(screen.getByText("Loan finishes 16 months early")).toBeInTheDocument();
  });

  it("reduce-EMI keeps end date and shows the lower EMI", () => {
    render(<EmiCalculator />);
    fireEvent.change(screen.getByLabelText("One-time prepayment (₹)"), { target: { value: "100000" } });
    fireEvent.click(screen.getByRole("button", { name: /Reduce EMI/ }));
    expect(screen.getByText(/EMI after prepayment: ₹11,071/)).toBeInTheDocument();
    expect(screen.getByText("Loan cleared in 120 months")).toBeInTheDocument();
  });

  it("processing fee switches the headline to effective cost", () => {
    render(<EmiCalculator />);
    fireEvent.change(screen.getByLabelText("Processing fee (₹, optional)"), { target: { value: "10000" } });
    expect(screen.getByText("Effective cost incl. fee")).toBeInTheDocument();
    expect(screen.getByText("₹14,97,828")).toBeInTheDocument();
  });

  it("monthly schedule expands", () => {
    render(<EmiCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Show monthly schedule" }));
    expect(screen.getByRole("button", { name: "Hide monthly schedule" })).toBeInTheDocument();
  });

  it("validates prepayment month against tenure", () => {
    render(<EmiCalculator />);
    fireEvent.change(screen.getByLabelText("One-time prepayment (₹)"), { target: { value: "1000" } });
    fireEvent.change(screen.getByLabelText("Paid in month"), { target: { value: "999" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/within the loan tenure/i);
  });
});
