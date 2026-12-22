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
    expect(screen.getAllByText("₹11,61,695").length).toBeGreaterThan(0); // headline total value (also in year table)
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
    expect(screen.getByLabelText(/Starting monthly investment/)).toHaveValue("5,000");
    expect(screen.getByLabelText(/Annual step-up/)).toHaveValue(10);

    const expected = calculateStepUpSip({ monthlyInvestment: 5000, stepUpPercent: 10, annualRatePercent: 12, years: 10 });
    const regular = calculateSip({ monthlyInvestment: 5000, annualRatePercent: 12, years: 10 });
    expect(expected.futureValue).toBeGreaterThan(regular.futureValue); // premise of the mode

    expect(screen.getAllByText(formatINR(expected.futureValue)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(formatINR(expected.investedAmount)).length).toBeGreaterThan(0);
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
    expect(screen.getByLabelText(/One-time investment/)).toHaveValue("1,00,000");
    const expected = calculateLumpsum({ principal: 100000, annualRatePercent: 12, years: 10 });
    expect(screen.getAllByText(formatINR(expected.futureValue)).length).toBeGreaterThan(0);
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
    expect(screen.getByLabelText(/Target amount/)).toHaveValue("50,00,000");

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

const setField = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("SipCalculator — existing corpus, inflation and frequency", () => {
  it("adds an existing corpus: ₹1 lakh alongside the default SIP gives ₹14,91,734", () => {
    render(<SipCalculator />);
    setField(/Existing corpus/, "100000");
    expect(screen.getAllByText("₹14,91,734").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹7,00,000").length).toBeGreaterThan(0); // 6,00,000 of SIP + 1,00,000 corpus
    expect(screen.getByText("(including your existing corpus)")).toBeInTheDocument();
  });

  it("shows today's money only when inflation is entered: ₹6,48,685 at 6% over 10 years", () => {
    render(<SipCalculator />);
    expect(screen.queryByText("Value in today's money")).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Adjust for inflation/));
    setField("Inflation (% p.a., optional)", "6");
    expect(screen.getByText("Value in today's money")).toBeInTheDocument();
    expect(screen.getByText("₹6,48,685")).toBeInTheDocument();
    // The headline value is unchanged.
    expect(screen.getAllByText("₹11,61,695").length).toBeGreaterThan(0);
  });

  it("switches to a yearly SIP and relabels the amount: ₹10,000 a year at 10% for 3 years = ₹36,410", () => {
    render(<SipCalculator />);
    fireEvent.change(screen.getByLabelText("How often do you invest?"), { target: { value: "yearly" } });
    expect(screen.queryByLabelText("Monthly investment (₹)")).not.toBeInTheDocument();
    setField("Yearly investment (₹)", "10000");
    setField("Expected return (% p.a.)", "10");
    setField("Duration (years)", "3");
    expect(screen.getAllByText("₹36,410").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹30,000").length).toBeGreaterThan(0);
  });

  it("rejects a negative corpus or inflation", () => {
    render(<SipCalculator />);
    setField(/Existing corpus/, "-5");
    expect(screen.getByRole("alert")).toHaveTextContent("Existing corpus can't be negative.");
    expect(screen.queryByRole("img", { name: /SIP growth/ })).not.toBeInTheDocument();
    setField(/Existing corpus/, "");
    fireEvent.click(screen.getByLabelText(/Adjust for inflation/));
    setField("Inflation (% p.a., optional)", "-1");
    expect(screen.getByRole("alert")).toHaveTextContent("Inflation can't be negative.");
  });

  it("step-up and lumpsum take inflation too", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Lumpsum" }));
    fireEvent.click(screen.getByLabelText(/Adjust for inflation/));
    setField("Inflation (% p.a., optional)", "10");
    // 1,00,000 × 1.12^10 = 3,10,585; in today's money at 10% inflation: ÷ 1.1^10 = 1,19,737 (approx).
    expect(screen.getByText("Value in today's money")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Step-up SIP" }));
    expect(screen.getByLabelText(/Existing corpus/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Adjust for inflation/)).toBeInTheDocument();
  });
});

describe("SipCalculator — target amount with an existing corpus", () => {
  it("₹5 lakh already saved lowers the SIP needed for ₹50 lakh in 15 years to ₹3,968", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Target amount" }));
    setField(/Existing corpus/, "500000");
    expect(screen.getByText("₹3,968")).toBeInTheDocument();
    expect(screen.getByText("₹29,97,901")).toBeInTheDocument(); // what the corpus grows to
  });

  it("says no SIP is needed when the corpus alone reaches the target", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Target amount" }));
    setField(/Existing corpus/, "1000000");
    expect(screen.getByRole("status")).toHaveTextContent(/no SIP is needed/);
    expect(screen.queryByText("Monthly SIP needed")).not.toBeInTheDocument();
  });
});

describe("SipCalculator — find my return", () => {
  const open = async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("tab", { name: "Find my return" }));
    return user;
  };

  it("works out 12% for the value that ₹5,000 a month produces over 10 years", async () => {
    await open();
    setField("Worth now (₹)", "1161695");
    expect(screen.getByText("12.00% a year")).toBeInTheDocument();
    expect(screen.getByText("₹6,00,000")).toBeInTheDocument(); // 5,000 × 120 invested
  });

  it("gives the CAGR of a one-time investment: doubling in 6 years is 12.25% a year", async () => {
    await open();
    fireEvent.change(screen.getByLabelText("What did you invest?"), { target: { value: "lump" } });
    expect(screen.getByLabelText("Amount invested (₹)")).toHaveValue("1,00,000");
    expect(screen.getByText("12.25% a year")).toBeInTheDocument();
  });

  it("calls it a loss when the value is below what was invested", async () => {
    await open();
    setField("Monthly investment (₹)", "1000");
    setField("Time invested (years)", "1");
    setField("Worth now (₹)", "11000");
    expect(screen.getByText("Loss")).toBeInTheDocument();
    expect(screen.getByText("₹1,000")).toBeInTheDocument(); // 12,000 invested − 11,000 now
  });

  it("explains when no return can be found", async () => {
    await open();
    // ₹1,000 a month for 1 year can't reach 10^15 even at the 1,000% a year search limit.
    setField("Monthly investment (₹)", "1000");
    setField("Time invested (years)", "1");
    setField("Worth now (₹)", "1000000000000000");
    expect(screen.getByRole("alert")).toHaveTextContent(/couldn't work out a return/);
    setField("Worth now (₹)", "0");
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

describe("SipCalculator — year table, tax estimate, sliders (Batch 5)", () => {
  it("shows a year-by-year table and LTCG tax estimate for the defaults", () => {
    render(<SipCalculator />);
    expect(screen.getAllByText("Year-by-year table").length).toBeGreaterThan(0);
    expect(screen.getByText(/Estimated tax on gains/)).toBeInTheDocument();
    // Gains ₹5,61,695; LTCG taxable above ₹1.25L at 12.5% + cess.
    expect(screen.getByText("₹4,36,695")).toBeInTheDocument();
    expect(screen.getByText("Value after estimated tax")).toBeInTheDocument();
  });

  it("switching to short-term applies 20% with no exemption", async () => {
    const user = userEvent.setup();
    render(<SipCalculator />);
    await user.click(screen.getByRole("button", { name: /Short-term/ }));
    // ₹5,61,695 × 20% × 1.04 = ₹1,16,833 (rounded)
    expect(screen.getByText("₹1,16,833")).toBeInTheDocument();
  });

  it("sliders are synced with the typed monthly amount", () => {
    render(<SipCalculator />);
    fireEvent.change(screen.getByLabelText("Amount slider"), { target: { value: "10000" } });
    expect(screen.getByLabelText("Monthly investment (₹)")).toHaveValue("10,000");
  });
});
