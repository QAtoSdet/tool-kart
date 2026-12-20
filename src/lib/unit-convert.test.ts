import { describe, it, expect } from "vitest";
import { convert, formatResult } from "./unit-convert";

describe("convert — length", () => {
  it("converts metres to feet", () => {
    expect(convert("length", "m", "ft", 1)!).toBeCloseTo(3.28084, 4);
  });
  it("converts km to miles", () => {
    expect(convert("length", "km", "mi", 1)!).toBeCloseTo(0.621371, 5);
  });
  it("is identity for same unit", () => {
    expect(convert("length", "m", "m", 42)).toBe(42);
  });
});

describe("convert — weight", () => {
  it("converts kg to pounds", () => {
    expect(convert("weight", "kg", "lb", 1)!).toBeCloseTo(2.204623, 5);
  });
});

describe("convert — area", () => {
  it("converts square feet to square metres", () => {
    expect(convert("area", "sqft", "sqm", 1)!).toBeCloseTo(0.092903, 5);
  });
  it("converts square metres to square feet", () => {
    expect(convert("area", "sqm", "sqft", 100)!).toBeCloseTo(1076.391, 2);
  });
});

describe("convert — temperature (non-linear)", () => {
  it("converts Celsius to Fahrenheit", () => {
    expect(convert("temperature", "c", "f", 100)).toBe(212);
    expect(convert("temperature", "c", "f", 0)).toBe(32);
    expect(convert("temperature", "c", "f", 37)!).toBeCloseTo(98.6, 1);
  });
  it("converts Fahrenheit to Celsius", () => {
    expect(convert("temperature", "f", "c", 32)).toBe(0);
    expect(convert("temperature", "f", "c", 212)).toBe(100);
  });
  it("converts Celsius to Kelvin", () => {
    expect(convert("temperature", "c", "k", 0)).toBeCloseTo(273.15, 2);
  });
});

describe("convert — invalid", () => {
  it("returns null for unknown category or unit", () => {
    expect(convert("nope", "m", "ft", 1)).toBeNull();
    expect(convert("length", "m", "unknown", 1)).toBeNull();
  });
});

describe("formatResult", () => {
  it("strips trailing zeros", () => {
    expect(formatResult(1.5)).toBe("1.5");
    expect(formatResult(2)).toBe("2");
    expect(formatResult(3.280839895)).toBe("3.280839895");
  });
});

import { convertToAll, formatWithPrecision, getCategory } from "./unit-convert";

describe("Indian land units (state-labelled)", () => {
  const sqft = (id: string) => convert("area", id, "sqft", 1)!;
  it("guntha is 1/40 acre = 1089 sq ft; 40 guntha = 1 acre", () => {
    expect(sqft("guntha")).toBeCloseTo(1089, 6);
    expect(convert("area", "guntha", "acre", 40)).toBeCloseTo(1, 9);
  });
  it("cent/decimal is 1/100 acre = 435.6 sq ft", () => {
    expect(sqft("cent")).toBeCloseTo(435.6, 6);
  });
  it("West Bengal katha/chatak/bigha", () => {
    expect(sqft("katha-wb")).toBeCloseTo(720, 6);
    expect(sqft("chatak-wb")).toBeCloseTo(45, 6);
    expect(sqft("bigha-wb")).toBeCloseTo(14400, 6);
    expect(convert("area", "katha-wb", "bigha-wb", 20)).toBeCloseTo(1, 9);
  });
  it("Rajasthan bigha variants differ by jarib and are not the WB bigha", () => {
    expect(sqft("bigha-rj-shahjahani")).toBeCloseTo(27225, 6);
    expect(sqft("bigha-rj-gantari")).toBeCloseTo(17424, 6);
    expect(sqft("bigha-hr")).toBeCloseTo(9075, 6);
    expect(sqft("bigha-rj-shahjahani")).not.toBeCloseTo(sqft("bigha-wb"), 0);
  });
  it("every regional land unit carries a state note", () => {
    const area = getCategory("area")!;
    if (area.kind !== "linear") throw new Error("area must be linear");
    for (const id of ["guntha", "katha-wb", "bigha-wb", "bigha-rj-shahjahani", "bigha-rj-gantari", "bigha-hr"]) {
      expect(area.units.find((u) => u.id === id)?.note).toBeTruthy();
    }
  });
  it("acre/hectare/sq ft/sq m stay exact", () => {
    expect(convert("area", "acre", "sqft", 1)).toBeCloseTo(43560, 4);
    expect(convert("area", "hectare", "sqm", 1)).toBe(10000);
  });
});

describe("new categories", () => {
  it("volume, speed, data, time", () => {
    expect(convert("volume", "l", "ml", 1)).toBe(1000);
    expect(convert("volume", "gal-us", "l", 1)).toBeCloseTo(3.78541, 4);
    expect(convert("speed", "ms", "kmh", 10)).toBeCloseTo(36, 9);
    expect(convert("speed", "mph", "kmh", 60)).toBeCloseTo(96.56064, 4);
    expect(convert("data", "GB", "MB", 1)).toBe(1000);
    expect(convert("data", "GiB", "MiB", 1)).toBe(1024);
    expect(convert("data", "GB", "GiB", 1)).toBeCloseTo(0.93132, 4);
    expect(convert("time", "day", "h", 1)).toBe(24);
    expect(convert("weight", "quintal", "kg", 1)).toBe(100);
  });
  it("convertToAll covers every unit in the category", () => {
    const rows = convertToAll("area", "acre", 1);
    expect(rows.length).toBe(getCategory("area")!.units.length);
    expect(rows.find((r) => r.unitId === "guntha")?.value).toBeCloseTo(40, 9);
  });
  it("precision formatting with Indian grouping", () => {
    expect(formatWithPrecision(123456.789, 2)).toBe("1,23,456.79");
    expect(formatWithPrecision(1.5, "auto")).toBe("1.5");
    expect(formatWithPrecision(2, 2)).toBe("2.00");
  });
});
