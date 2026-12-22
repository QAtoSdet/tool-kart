import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SmallSavingsCalculator } from "./SmallSavingsCalculator";
import { HINDI_SMALL_SAVINGS_LABELS } from "@/lib/small-savings-labels-hi";

describe("PPF calculator", () => {
  it("defaults to ₹12,500/month at notified 7.1% → ₹39,44,599", () => {
    render(<SmallSavingsCalculator scheme="ppf" schemeName="PPF" />);
    expect(screen.getAllByText("₹39,44,599").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("₹22,50,000").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByDisplayValue("7.1")).toBeInTheDocument();
    expect(screen.getByText(/Rate as notified for Oct–Dec 2026/)).toBeInTheDocument();
  });

  it("yearly ₹1,50,000 by 5 April → ₹40,68,209; after 5th is less", async () => {
    const user = userEvent.setup();
    render(<SmallSavingsCalculator scheme="ppf" schemeName="PPF" />);
    await user.selectOptions(screen.getByLabelText("How often do you deposit?"), "yearly");
    const amt = screen.getByLabelText("Yearly deposit (₹)");
    await user.clear(amt);
    await user.type(amt, "150000");
    expect(screen.getAllByText("₹40,68,209").length).toBeGreaterThanOrEqual(1);
    await user.selectOptions(screen.getByLabelText("When do you deposit?"), "after-5th");
    expect(screen.queryByText("₹40,68,209")).not.toBeInTheDocument();
  });

  it("extension to 20 years with deposits → ₹66,58,288 at ₹1.5 lakh/year", async () => {
    const user = userEvent.setup();
    render(<SmallSavingsCalculator scheme="ppf" schemeName="PPF" />);
    await user.selectOptions(screen.getByLabelText("How often do you deposit?"), "yearly");
    const amt = screen.getByLabelText("Yearly deposit (₹)");
    await user.clear(amt);
    await user.type(amt, "150000");
    await user.selectOptions(screen.getByLabelText("Term (with 5-year extensions)"), "20");
    expect(screen.getAllByText("₹66,58,288").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByLabelText("Keep depositing during the extension")).toBeChecked();
  });

  it("rejects deposits above the ₹1.5 lakh yearly limit", async () => {
    const user = userEvent.setup();
    render(<SmallSavingsCalculator scheme="ppf" schemeName="PPF" />);
    const amt = screen.getByLabelText("Monthly deposit (₹)");
    await user.clear(amt);
    await user.type(amt, "20000");
    expect(screen.getByRole("alert")).toHaveTextContent(/above the ₹1,50,000 yearly limit/);
  });

  it("editable rate changes the result", async () => {
    const user = userEvent.setup();
    render(<SmallSavingsCalculator scheme="ppf" schemeName="PPF" />);
    const rate = screen.getByLabelText("Interest rate (% p.a.)");
    await user.clear(rate);
    await user.type(rate, "0");
    // 0% → maturity equals invested (shown twice: invested + maturity).
    expect(screen.getAllByText("₹22,50,000").length).toBeGreaterThanOrEqual(2);
  });
});

describe("Sukanya Samriddhi calculator", () => {
  it("defaults to ₹12,500/month at notified 8.2% → ₹69,32,648 at 21 years", () => {
    render(<SmallSavingsCalculator scheme="ssy" schemeName="Sukanya Samriddhi" />);
    expect(screen.getAllByText("₹69,32,648").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("at 21 years")).toBeInTheDocument();
    expect(screen.getByDisplayValue("8.2")).toBeInTheDocument();
  });

  it("year table shows no deposit after year 15", () => {
    render(<SmallSavingsCalculator scheme="ssy" schemeName="Sukanya Samriddhi" />);
    const rows = screen.getAllByRole("row");
    // header + 21 years
    expect(rows).toHaveLength(22);
    expect(rows[16]).toHaveTextContent("—"); // year 16 deposit
  });

  it("Hindi labels render (drafted, not native-reviewed)", () => {
    render(
      <SmallSavingsCalculator scheme="ssy" schemeName="सुकन्या समृद्धि" labels={HINDI_SMALL_SAVINGS_LABELS} />,
    );
    expect(screen.getAllByText("मैच्योरिटी मूल्य").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("₹69,32,648").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/अक्टूबर–दिसंबर 2026 के लिए घोषित दर/)).toBeInTheDocument();
    expect(
      screen.getByText(/ब्याज हर महीने 5 तारीख़ का दिन ख़त्म होने के बाद से महीने के अंत तक के सबसे कम बैलेंस पर बनता है/),
    ).toBeInTheDocument();
  });
});
