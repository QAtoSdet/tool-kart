import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AgeCalculator } from "./AgeCalculator";

describe("AgeCalculator", () => {
  it("computes age from a date of birth and reference date", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText("Date of birth"), {
      target: { value: "1990-06-15" },
    });
    fireEvent.change(screen.getByLabelText("Age as of"), {
      target: { value: "2024-06-15" },
    });
    expect(screen.getByText(/34 years, 0 months and 0 days/)).toBeInTheDocument();
  });

  it("errors when DOB is after the reference date", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText("Date of birth"), {
      target: { value: "2030-01-01" },
    });
    fireEvent.change(screen.getByLabelText("Age as of"), {
      target: { value: "2024-01-01" },
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/can't be after/i);
  });

  it("computes days between two dates", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText("Start date"), {
      target: { value: "2024-01-01" },
    });
    fireEvent.change(screen.getByLabelText("End date"), {
      target: { value: "2024-01-11" },
    });
    expect(screen.getByText(/between these dates/)).toHaveTextContent(/10 days/);
  });
});

describe("AgeCalculator depth (Batch 2)", () => {
  it("accepts typed DD/MM/YYYY and shows totals + next birthday", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText(/type it/i), { target: { value: "15/08/2001" } });
    fireEvent.change(screen.getByLabelText("Age as of"), { target: { value: "2027-01-01" } });
    // getAllByText: on 1 Jan 2027 the default as-of date equals the typed
    // one, so the worked example on the page shows the same age string.
    expect(screen.getAllByText(/25 years, 4 months and 17 days/).length).toBeGreaterThan(0);
    expect(screen.getByText("Completed years")).toBeInTheDocument();
    expect(screen.getByText(/15\/8\/2027/)).toBeInTheDocument();
  });

  it("rejects an impossible typed date with a specific error", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText(/type it/i), { target: { value: "29/02/2023" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/real date of birth/i);
  });

  it("eligibility: turning 18 exactly on the cut-off meets the minimum", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText(/type it/i), { target: { value: "01/01/2009" } });
    fireEvent.change(screen.getByLabelText("Cut-off date"), { target: { value: "2027-01-01" } });
    fireEvent.change(screen.getByLabelText(/Minimum age/), { target: { value: "18" } });
    fireEvent.change(screen.getByLabelText(/Maximum age/), { target: { value: "27" } });
    expect(screen.getByText(/Within the age limits/)).toBeInTheDocument();
    expect(screen.getByText(/18 completed years/)).toBeInTheDocument();
  });

  it("eligibility: one day short of the minimum is outside", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText(/type it/i), { target: { value: "02/01/2009" } });
    fireEvent.change(screen.getByLabelText("Cut-off date"), { target: { value: "2027-01-01" } });
    fireEvent.change(screen.getByLabelText(/Minimum age/), { target: { value: "18" } });
    expect(screen.getByText(/Outside the age limits/)).toBeInTheDocument();
  });

  it("adds months with month-end clamping", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText("From date"), { target: { value: "2023-01-31" } });
    fireEvent.change(screen.getByLabelText("months"), { target: { value: "1" } });
    expect(screen.getByText(/28 February 2023/)).toBeInTheDocument();
  });

  it("subtracts years from a date", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText("From date"), { target: { value: "2027-01-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Subtract" }));
    fireEvent.change(screen.getByLabelText("years"), { target: { value: "18" } });
    expect(screen.getByText(/1 January 2009/)).toBeInTheDocument();
  });

  it("days between shows weekdays count", () => {
    render(<AgeCalculator />);
    fireEvent.change(screen.getByLabelText("Start date"), { target: { value: "2026-12-18" } });
    fireEvent.change(screen.getByLabelText("End date"), { target: { value: "2026-12-21" } });
    expect(screen.getByText(/Weekdays \(Mon–Fri\) in between: 1/)).toBeInTheDocument();
  });
});
