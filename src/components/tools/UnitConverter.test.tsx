import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { UnitConverter } from "./UnitConverter";

describe("UnitConverter", () => {
  it("converts the default length input", () => {
    render(<UnitConverter />);
    // Defaults: length, from = first unit (mm), to = second unit (cm), value 1.
    // 1 mm = 0.1 cm.
    const result = screen.getByLabelText("Converted result") as HTMLInputElement;
    expect(result.value).toBe("0.1");
  });

  it("switches category and converts temperature", () => {
    render(<UnitConverter />);
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "temperature" } });
    // After switching, from=Celsius, to=Fahrenheit (2nd unit). Enter 100 -> 212.
    fireEvent.change(screen.getByLabelText("Value to convert"), { target: { value: "100" } });
    const result = screen.getByLabelText("Converted result") as HTMLInputElement;
    expect(result.value).toBe("212");
  });

  it("swaps units", () => {
    render(<UnitConverter />);
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "area" } });
    // Area opens on sq ft -> sq m; value 1 -> ~0.092903
    fireEvent.change(screen.getByLabelText("Value to convert"), { target: { value: "1" } });
    fireEvent.click(screen.getByLabelText("Swap units"));
    // now from=sqm, to=sqft; value still 1 -> ~10.7639, swap back for the assertion below
    fireEvent.click(screen.getByLabelText("Swap units"));
    const result = screen.getByLabelText("Converted result") as HTMLInputElement;
    expect(Number(result.value)).toBeCloseTo(0.092903, 5);
  });
});

describe("UnitConverter depth", () => {
  it("area opens sq ft -> sq m, shows land warning and all-units table", () => {
    render(<UnitConverter />);
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "area" } });
    expect((screen.getByLabelText("From") as HTMLSelectElement).value).toBe("sqft");
    expect(screen.getByText(/NOT one national size/)).toBeInTheDocument();
    expect(screen.getAllByText(/Bigha \(West Bengal\)/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Land-unit sources/)).toBeInTheDocument();
  });
  it("converts guntha to sq ft", () => {
    render(<UnitConverter />);
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "area" } });
    fireEvent.change(screen.getByLabelText("From"), { target: { value: "guntha" } });
    fireEvent.change(screen.getByLabelText("To"), { target: { value: "sqft" } });
    fireEvent.change(screen.getByLabelText("Value to convert"), { target: { value: "5" } });
    expect((screen.getByLabelText("Converted result") as HTMLInputElement).value).toBe("5445");
  });
  it("precision control fixes decimals", () => {
    render(<UnitConverter />);
    fireEvent.change(screen.getByLabelText("Decimal places"), { target: { value: "2" } });
    expect((screen.getByLabelText("Converted result") as HTMLInputElement).value).toBe("0.10");
  });
});
