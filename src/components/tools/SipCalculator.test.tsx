import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SipCalculator, sipChartSummary } from "./SipCalculator";
import {
  calculateSip,
  calculateStepUpSip,
  calculateLumpsum,
  calculateReverseSip,
  formatINR,
} from "@/lib/sip";

describe("SipCalculator", () => {
  it("shows the headline result and a growth chart for the defaults", () => {
    render(<SipCalculator />);
    expect(screen.getByText("₹11,61,695")).toBeInTheDocument(); // headline total value
    const chart = screen.getByRole("img", { name: /SIP growth/ });
    // Defaults: ₹5,000/month, 12%, 10 years.
    expect(chart).toHaveAccessibleName(/after 10 yr, ₹6,00,000 invested grows to an estimated ₹11,61,695/);
    expect(chart).toHaveAccessibleName(/most of the growth comes in the later years/);
  });

  it("removes the chart when the input is invalid", () => {
    render(<SipCalculator />);
    fireEvent.change(screen.getByLabelText("Monthly investment (₹)"), { target: { value: "0" } });
    expect(screen.queryByRole("img", { name: /SIP growth/ })).not.toBeInTheDocument();
  });
});

describe("SipCalculator — step-up mode", () => {
  it("computes a step-up SIP that beats the regular SIP and shows the final monthly amount", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Step-up SIP" }));
    expect(screen.getByLabelText(/Starting monthly investment/)).toHaveValue(5000);
    expect(screen.getByLabelText(/Annual step-up/)).toHaveValue(10);

    const expected = calculateStepUpSip({ monthlyInvestment: 5000, stepUpPercent: 10, annualRatePercent: 12, years: 10 });
    const regular = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    expect(expected.futureValue).toBeGreaterThan(regular.futureValue); // premise of the mode

    expect(screen.getByText(formatINR(expected.futureValue))).toBeInTheDocument();
    expect(screen.getByText(formatINR(expected.investedAmount))).toBeInTheDocument();
    expect(screen.getByText(formatINR(expected.finalMonthlyInvestment))).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Step-up SIP/ })).toBeInTheDocument();
  });

  it("validates the step-up input", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Step-up SIP" }));
    fireEvent.change(screen.getByLabelText(/Starting monthly investment/), { target: { value: "0" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/greater than 0/);
    expect(screen.queryByRole("img", { name: /Step-up SIP/ })).not.toBeInTheDocument();
  });
});

describe("SipCalculator — lumpsum mode", () => {
  it("computes a lumpsum value for the defaults", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Lumpsum" }));
    expect(screen.getByLabelText(/One-time investment/)).toHaveValue(100000);
    const expected = calculateLumpsum({ principal: 100000, annualRatePercent: 12, years: 10 });
    expect(screen.getByText(formatINR(expected.futureValue))).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Lumpsum/ })).toBeInTheDocument();
  });

  it("validates the principal", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Lumpsum" }));
    fireEvent.change(screen.getByLabelText(/One-time investment/), { target: { value: "0" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/greater than 0/);
  });
});

describe("SipCalculator — target amount mode", () => {
  it("shows a monthly SIP whose regular-SIP value meets the target", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Target amount" }));
    expect(screen.getByLabelText(/Target amount/)).toHaveValue(5000000);

    const expected = calculateReverseSip({ targetAmount: 5000000, annualRatePercent: 12, years: 15 });
    expect(screen.getByText(formatINR(expected.requiredMonthlyInvestment))).toBeInTheDocument();
    // Round-trip: that monthly SIP reaches at least the target.
    const check = calculateSip({ monthlyInvestment: expected.requiredMonthlyInvestment, annualRatePercent: 12, years: 15 });
    expect(check.futureValue).toBeGreaterThanOrEqual(5000000);
  });

  it("validates the target input", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Target amount" }));
    fireEvent.change(screen.getByLabelText(/Target amount/), { target: { value: "0" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/greater than 0/);
  });
});

describe("sipChartSummary", () => {
  const point = (years: number, invested: number, value: number) => ({ years, invested, value });

  it("doesn't claim back-loaded growth at a 0% return", () => {
    const s = sipChartSummary([point(1, 100, 100), point(2, 200, 200), point(3, 300, 300), point(4, 400, 400)]);
    expect(s).not.toMatch(/most of the growth/);
    expect(s).toMatch(/Halfway, after 2 yr/);
  });

  it("describes a part-year tenure", () => {
    expect(sipChartSummary([point(0.5, 6000, 6100)])).toMatch(/after 6 mo, ₹6,000 invested/);
  });
});
