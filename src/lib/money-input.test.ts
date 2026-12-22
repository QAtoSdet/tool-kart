import { describe, it, expect } from "vitest";
import { formatIndianGrouping, parseMoneyInput } from "./money-input";

describe("Indian digit grouping", () => {
  it("groups lakh/crore style", () => {
    expect(formatIndianGrouping("100")).toBe("100");
    expect(formatIndianGrouping("1000")).toBe("1,000");
    expect(formatIndianGrouping("100000")).toBe("1,00,000");
    expect(formatIndianGrouping("1000000")).toBe("10,00,000");
    expect(formatIndianGrouping("12345678")).toBe("1,23,45,678");
  });

  it("keeps decimals, trailing dot/zeros and sign as typed", () => {
    expect(formatIndianGrouping("1500.50")).toBe("1,500.50");
    expect(formatIndianGrouping("1500.")).toBe("1,500.");
    expect(formatIndianGrouping("-250000")).toBe("-2,50,000");
    expect(formatIndianGrouping("")).toBe("");
    expect(formatIndianGrouping("-")).toBe("-");
  });

  it("parse strips commas/₹/spaces and rejects non-numeric edits", () => {
    expect(parseMoneyInput("10,00,000")).toBe("1000000");
    expect(parseMoneyInput("₹ 1,500.50")).toBe("1500.50");
    expect(parseMoneyInput("")).toBe("");
    expect(parseMoneyInput("-2500")).toBe("-2500");
    expect(parseMoneyInput("12a3")).toBeNull();
    expect(parseMoneyInput("1.2.3")).toBeNull();
  });

  it("round-trips raw → grouped → raw", () => {
    for (const raw of ["0", "999", "50000", "1000000", "1234567.89", "-75000"]) {
      expect(parseMoneyInput(formatIndianGrouping(raw))).toBe(raw);
    }
  });
});
