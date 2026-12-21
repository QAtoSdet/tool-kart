import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SalaryCalculator } from "./SalaryCalculator";
import { HraCalculator } from "./HraCalculator";
import { HINDI_SALARY_LABELS, HINDI_HRA_LABELS } from "@/lib/salary-labels-hi";

describe("SalaryCalculator", () => {
  it("defaults: ₹12L CTC → about ₹93,796/month in-hand, new regime lower tax", () => {
    render(<SalaryCalculator />);
    expect(screen.getAllByText("₹93,796").length).toBeGreaterThan(0);
    expect(screen.getByText("Monthly in-hand (new regime)")).toBeInTheDocument();
    expect(screen.getByText("Lower tax")).toBeInTheDocument();
    // Breakup honesty: employer cost vs take-home.
    expect(screen.getByText(/about 93\.8% of CTC/)).toBeInTheDocument();
    expect(screen.getByText("Employer PF (in CTC, not in hand)")).toBeInTheDocument();
  });

  it("professional tax is taken as typed, with no state table", () => {
    render(<SalaryCalculator />);
    const pt = screen.getByLabelText("Professional tax (₹/month)");
    fireEvent.change(pt, { target: { value: "0" } });
    // ₹200/month less deduction → ₹200/month more in-hand.
    expect(screen.getAllByText("₹93,996").length).toBeGreaterThan(0);
    expect(screen.getByText(/deliberately has no state table/)).toBeInTheDocument();
  });

  it("turning off the PF ceiling raises PF to 12% of full basic", () => {
    render(<SalaryCalculator />);
    fireEvent.click(screen.getByLabelText(/PF on ₹15,000\/month wage ceiling/));
    // Employee PF ₹72,000/yr = ₹6,000/month appears in the breakup.
    expect(screen.getAllByText("-₹6,000").length).toBeGreaterThan(0);
  });

  it("assumptions exceeding CTC show an error instead of results", () => {
    render(<SalaryCalculator />);
    fireEvent.change(screen.getByLabelText("Basic salary (% of CTC)"), {
      target: { value: "90" },
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/negative special allowance/);
  });

  it("renders in Hindi with loanword labels", () => {
    render(<SalaryCalculator labels={HINDI_SALARY_LABELS} />);
    expect(screen.getByLabelText("सालाना CTC (₹)")).toBeInTheDocument();
    expect(screen.getAllByText("₹93,796").length).toBeGreaterThan(0);
    expect(screen.getByText("शेयर लिंक कॉपी करें")).toBeInTheDocument();
  });
});

describe("HraCalculator", () => {
  it("defaults: Bengaluru TY 2026-27, rent limb binds at ₹2,40,000", () => {
    render(<HraCalculator />);
    expect(screen.getAllByText("₹2,40,000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹60,000").length).toBeGreaterThan(0);
    expect(screen.getByText(/City cap applied: 50%/)).toBeInTheDocument();
  });

  it("FY 2025-26 period drops Bengaluru back to the 40% cap", () => {
    render(<HraCalculator />);
    fireEvent.change(screen.getByLabelText("Rent paid (₹/month)"), {
      target: { value: "30000" },
    });
    // TY 2026-27: exemption ₹3,00,000.
    expect(screen.getAllByText("₹3,00,000").length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText("Tax period"), {
      target: { value: "fy2025-26" },
    });
    expect(screen.getByText(/City cap applied: 40%/)).toBeInTheDocument();
    expect(screen.getAllByText("₹2,40,000").length).toBeGreaterThan(0);
  });

  it("no rent means no exemption", () => {
    render(<HraCalculator />);
    fireEvent.change(screen.getByLabelText("Rent paid (₹/month)"), {
      target: { value: "0" },
    });
    expect(screen.getAllByText("₹0").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹3,00,000").length).toBeGreaterThan(0); // taxable HRA
  });

  it("renders in Hindi with the eight-city note", () => {
    render(<HraCalculator labels={HINDI_HRA_LABELS} />);
    expect(screen.getByLabelText("बेसिक + DA (₹/महीना)")).toBeInTheDocument();
    expect(screen.getAllByText(/आठ शहरों में 50% सीमा/).length).toBeGreaterThan(0);
    expect(screen.getByText("शेयर लिंक कॉपी करें")).toBeInTheDocument();
  });
});
