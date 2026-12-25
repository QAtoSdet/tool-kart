import { describe, expect, it } from "vitest";
import { MAX_INTEGER_DIGITS, numberToWords } from "./number-to-words";

const words = (input: string, system: "indian" | "international" = "indian", mode: "plain" | "rupees" = "plain") => {
  const r = numberToWords(input, system, mode);
  if (!r.ok) throw new Error(`expected ok for ${input}, got ${r.error}`);
  return r.words;
};

describe("numberToWords — Indian system", () => {
  it("zero, ones, teens and tens", () => {
    expect(words("0")).toBe("Zero");
    expect(words("7")).toBe("Seven");
    expect(words("19")).toBe("Nineteen");
    expect(words("40")).toBe("Forty");
    expect(words("99")).toBe("Ninety-Nine");
  });

  it("hundreds and thousands", () => {
    expect(words("100")).toBe("One Hundred");
    expect(words("456")).toBe("Four Hundred Fifty-Six");
    expect(words("1000")).toBe("One Thousand");
    expect(words("12345")).toBe("Twelve Thousand Three Hundred Forty-Five");
  });

  it("lakh and crore", () => {
    expect(words("100000")).toBe("One Lakh");
    expect(words("123456")).toBe("One Lakh Twenty-Three Thousand Four Hundred Fifty-Six");
    expect(words("10000000")).toBe("One Crore");
    expect(words("12345678")).toBe(
      "One Crore Twenty-Three Lakh Forty-Five Thousand Six Hundred Seventy-Eight",
    );
  });

  it("beyond crore: arab, kharab, neel, padma, shankh", () => {
    expect(words("1000000000")).toBe("One Arab");
    expect(words("100000000000")).toBe("One Kharab");
    expect(words("10000000000000")).toBe("One Neel");
    expect(words("1000000000000000")).toBe("One Padma");
    expect(words("100000000000000000")).toBe("One Shankh");
    expect(words("999999999999999999")).toBe(
      "Nine Shankh Ninety-Nine Padma Ninety-Nine Neel Ninety-Nine Kharab " +
        "Ninety-Nine Arab Ninety-Nine Crore Ninety-Nine Lakh Ninety-Nine Thousand " +
        "Nine Hundred Ninety-Nine",
    );
  });

  it("skips zero groups", () => {
    expect(words("100001")).toBe("One Lakh One");
    expect(words("10000001")).toBe("One Crore One");
    expect(words("101000")).toBe("One Lakh One Thousand");
  });

  it("groups Indian-style in the grouped echo", () => {
    expect(numberToWords("100000")).toMatchObject({ ok: true, grouped: "1,00,000" });
    expect(numberToWords("12345678.50")).toMatchObject({ ok: true, grouped: "1,23,45,678.50" });
  });
});

describe("numberToWords — international system", () => {
  it("thousand, million, billion and beyond", () => {
    expect(words("100000", "international")).toBe("One Hundred Thousand");
    expect(words("1000000", "international")).toBe("One Million");
    expect(words("1234567", "international")).toBe(
      "One Million Two Hundred Thirty-Four Thousand Five Hundred Sixty-Seven",
    );
    expect(words("1000000000", "international")).toBe("One Billion");
    expect(words("1000000000000", "international")).toBe("One Trillion");
    expect(words("999000000000000000", "international")).toBe("Nine Hundred Ninety-Nine Quadrillion");
  });

  it("same number, different words and grouping", () => {
    expect(words("10000000", "indian")).toBe("One Crore");
    expect(words("10000000", "international")).toBe("Ten Million");
    expect(numberToWords("10000000", "international")).toMatchObject({ grouped: "10,000,000" });
  });
});

describe("numberToWords — rupees and paise mode", () => {
  it("cheque wording with paise", () => {
    expect(words("123456.78", "indian", "rupees")).toBe(
      "Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Paise Seventy-Eight Only",
    );
  });

  it("whole rupees end in Only, singular Rupee for one", () => {
    expect(words("100000", "indian", "rupees")).toBe("Rupees One Lakh Only");
    expect(words("1", "indian", "rupees")).toBe("Rupee One Only");
    expect(words("1.01", "indian", "rupees")).toBe("Rupee One and Paise One Only");
  });

  it("zero and paise-only amounts", () => {
    expect(words("0", "indian", "rupees")).toBe("Rupees Zero Only");
    expect(words("0.50", "indian", "rupees")).toBe("Rupees Zero and Paise Fifty Only");
    expect(words("0.05", "indian", "rupees")).toBe("Rupees Zero and Paise Five Only");
  });

  it("one decimal digit is tens of paise, trailing zero paise is whole rupees", () => {
    expect(words("10.5", "indian", "rupees")).toBe("Rupees Ten and Paise Fifty Only");
    expect(words("10.00", "indian", "rupees")).toBe("Rupees Ten Only");
  });

  it("more than two decimal digits is an error, never silently rounded", () => {
    expect(numberToWords("10.005", "indian", "rupees")).toEqual({ ok: false, error: "paise-decimals" });
    expect(numberToWords("10.999", "indian", "rupees")).toEqual({ ok: false, error: "paise-decimals" });
  });

  it("international system still words rupees in million/billion", () => {
    expect(words("1000000.25", "international", "rupees")).toBe(
      "Rupees One Million and Paise Twenty-Five Only",
    );
  });
});

describe("numberToWords — decimals, negatives, input hygiene", () => {
  it("plain decimals are read digit by digit, trailing zeros kept", () => {
    expect(words("12.5")).toBe("Twelve Point Five");
    expect(words("12.50")).toBe("Twelve Point Five Zero");
    expect(words("0.001")).toBe("Zero Point Zero Zero One");
  });

  it("negatives say Minus; negative zero is just Zero", () => {
    expect(words("-42")).toBe("Minus Forty-Two");
    expect(words("-0")).toBe("Zero");
    expect(words("-0.00", "indian", "rupees")).toBe("Rupees Zero Only");
    expect(words("-1500.25", "indian", "rupees")).toBe(
      "Minus Rupees One Thousand Five Hundred and Paise Twenty-Five Only",
    );
  });

  it("accepts commas, spaces and a leading ₹ from paste; strips leading zeros", () => {
    expect(words("₹1,00,000")).toBe("One Lakh");
    expect(words(" 00042 ")).toBe("Forty-Two");
    expect(words(".5")).toBe("Zero Point Five");
  });

  it("empty and invalid input are errors, not guesses", () => {
    expect(numberToWords("")).toEqual({ ok: false, error: "empty" });
    expect(numberToWords("abc")).toEqual({ ok: false, error: "invalid" });
    expect(numberToWords("12a34")).toEqual({ ok: false, error: "invalid" });
    expect(numberToWords("1.2.3")).toEqual({ ok: false, error: "invalid" });
    expect(numberToWords("-")).toEqual({ ok: false, error: "invalid" });
    expect(numberToWords("1e5")).toEqual({ ok: false, error: "invalid" });
  });

  it("caps very large input with a clear error instead of wrong words", () => {
    const atCap = "9".repeat(MAX_INTEGER_DIGITS);
    expect(numberToWords(atCap).ok).toBe(true);
    expect(numberToWords("1" + "0".repeat(MAX_INTEGER_DIGITS))).toEqual({
      ok: false,
      error: "too-large",
    });
    expect(numberToWords("1234567890123456789", "international")).toEqual({
      ok: false,
      error: "too-large",
    });
  });

  it("caps plain-mode decimal digits", () => {
    expect(numberToWords("1.1234567890").ok).toBe(true);
    expect(numberToWords("1.12345678901")).toEqual({ ok: false, error: "too-many-decimals" });
  });
});
