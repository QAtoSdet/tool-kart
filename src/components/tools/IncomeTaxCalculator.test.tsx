import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { IncomeTaxCalculator } from "./IncomeTaxCalculator";

const totals = () =>
  screen.getByRole("row", { name: /total tax/i }).querySelectorAll("td");

describe("IncomeTaxCalculator", () => {
  it("compares both regimes for the default ₹15L salary with ₹1.5L deductions", () => {
    render(<IncomeTaxCalculator />);
    const [newTotal, oldTotal] = totals();
    expect(newTotal).toHaveTextContent("₹97,500");
    expect(oldTotal).toHaveTextContent("₹2,10,600");
    expect(screen.getAllByRole("status").some((el) => /new regime.*saves.*₹1,13,100/i.test(el.textContent ?? ""))).toBe(true);
  });

  it("recommends the old regime when deductions are large", () => {
    render(<IncomeTaxCalculator />);
    fireEvent.change(screen.getByLabelText("Annual income (₹)"), { target: { value: "2000000" } });
    // Default 80C ₹1.5L plus ₹6.5L other deductions = ₹8L total.
    fireEvent.change(screen.getByLabelText(/Other deductions/), { target: { value: "650000" } });
    expect(screen.getAllByRole("status").some((el) => /old regime.*saves.*₹28,600/i.test(el.textContent ?? ""))).toBe(true);
  });

  it("shows an error for a negative income", () => {
    render(<IncomeTaxCalculator />);
    fireEvent.change(screen.getByLabelText("Annual income (₹)"), { target: { value: "-1" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/valid annual income/i);
  });
});
