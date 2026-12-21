import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NpsCalculator } from "./NpsCalculator";
import { GratuityCalculator } from "./GratuityCalculator";
import { HINDI_NPS_LABELS, HINDI_GRATUITY_LABELS } from "@/lib/nps-gratuity-labels-hi";

describe("NpsCalculator", () => {
  it("shows default corpus, 80/20 split and tax gap", () => {
    render(<NpsCalculator />);
    expect(screen.getAllByText(/2,27,93,253/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/1,82,34,603/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/exemption still covers only 60%/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/80CCD\(1B\)/).length).toBeGreaterThan(0);
  });
  it("government sector clamps lump sum to 60%", () => {
    render(<NpsCalculator />);
    fireEvent.change(screen.getByLabelText(/Subscriber type/), { target: { value: "government" } });
    expect(screen.getAllByText(/1,36,75,952/).length).toBeGreaterThan(0);
  });
  it("renders Hindi labels", () => {
    render(<NpsCalculator labels={HINDI_NPS_LABELS} />);
    expect(screen.getAllByText(/हर महीने का योगदान/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/टैक्स-मुक्त हिस्सा/).length).toBeGreaterThan(0);
  });
});

describe("GratuityCalculator", () => {
  it("shows default gratuity and eligibility", () => {
    render(<GratuityCalculator />);
    expect(screen.getAllByText(/2,88,462/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Eligible on these inputs/).length).toBeGreaterThan(0);
  });
  it("under 5 years is ineligible; death/disablement is not", () => {
    render(<GratuityCalculator />);
    fireEvent.change(screen.getAllByLabelText(/Years of service/)[0], { target: { value: "4" } });
    expect(screen.getAllByText(/Not eligible yet/).length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText(/Why is employment ending/), { target: { value: "death-disablement" } });
    expect(screen.getAllByText(/Eligible on these inputs/).length).toBeGreaterThan(0);
  });
  it("renders Hindi labels", () => {
    render(<GratuityCalculator labels={HINDI_GRATUITY_LABELS} />);
    expect(screen.getAllByText(/आख़िरी बेसिक/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/मिलने वाली ग्रेच्युटी/).length).toBeGreaterThan(0);
    // Covered/non-covered explained in plain Hindi; fixed-term pro-rata plain.
    expect(document.body.textContent).toContain("कानून के दायरे में आने वाला संस्थान (covered");
    expect(document.body.textContent).toContain("कानून के दायरे से बाहर (non-covered");
    expect(document.body.textContent).toContain("सेवा की अवधि के अनुपात में");
    expect(document.body.textContent).not.toContain("ठीक सेवा के अनुपात में");
  });
});
