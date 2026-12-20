import { describe, it, expect } from "vitest";
import {
  buildPool,
  generatePassword,
  passwordStrength,
  type PasswordOptions,
} from "./password";

const base: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
};

describe("buildPool", () => {
  it("includes selected sets only", () => {
    const pool = buildPool({ ...base, symbols: false, numbers: false });
    expect(/[A-Z]/.test(pool)).toBe(true);
    expect(/[a-z]/.test(pool)).toBe(true);
    expect(/[0-9]/.test(pool)).toBe(false);
  });
  it("is empty when nothing selected", () => {
    expect(
      buildPool({ length: 10, uppercase: false, lowercase: false, numbers: false, symbols: false }),
    ).toBe("");
  });
});

describe("generatePassword", () => {
  it("produces a password of the requested length", () => {
    expect(generatePassword({ ...base, length: 20 })).toHaveLength(20);
  });
  it("returns empty when no character set selected", () => {
    expect(
      generatePassword({ length: 12, uppercase: false, lowercase: false, numbers: false, symbols: false }),
    ).toBe("");
  });
  it("only uses characters from the selected pool", () => {
    const pw = generatePassword({ ...base, symbols: false, numbers: false });
    expect(/^[A-Za-z]+$/.test(pw)).toBe(true);
  });
});

describe("passwordStrength", () => {
  it("rates short/simple as weak", () => {
    expect(passwordStrength({ ...base, length: 6, symbols: false, numbers: false, uppercase: false })).toBe("Weak");
  });
  it("rates long + all sets as very strong", () => {
    expect(passwordStrength({ ...base, length: 20 })).toBe("Very strong");
  });
});

import {
  generatePassphrase, passphraseEntropyBits, passwordEntropyBits,
  secureRandomInt, PASSPHRASE_WORDS, generateBulk,
} from "./password";

describe("entropy maths (honest, exact)", () => {
  it("password entropy = length × log2(pool)", () => {
    // lowercase only: pool 26, length 10
    const bits = passwordEntropyBits({ length: 10, uppercase: false, lowercase: true, numbers: false, symbols: false });
    expect(bits).toBeCloseTo(10 * Math.log2(26), 6);
    // all sets: 26+26+10+23 = 85
    expect(passwordEntropyBits(base)).toBeCloseTo(16 * Math.log2(85), 6);
  });
  it("exclude-ambiguous shrinks the pool and the entropy", () => {
    const withAmb = passwordEntropyBits(base);
    const without = passwordEntropyBits({ ...base, excludeAmbiguous: true });
    expect(without).toBeLessThan(withAmb);
    const pw = generatePassword({ ...base, length: 64, excludeAmbiguous: true });
    expect(/[0Oo1lI]/.test(pw)).toBe(false);
  });
  it("wordlist has exactly 256 unique words = 8 bits each", () => {
    expect(PASSPHRASE_WORDS).toHaveLength(256);
    expect(new Set(PASSPHRASE_WORDS).size).toBe(256);
  });
  it("passphrase entropy counts only random choices", () => {
    const plain = { words: 6, separator: "-", capitalise: false, addNumber: false, addSymbol: false };
    expect(passphraseEntropyBits(plain)).toBe(48);
    // capitalise + separator change add nothing
    expect(passphraseEntropyBits({ ...plain, capitalise: true, separator: "." })).toBe(48);
    expect(passphraseEntropyBits({ ...plain, addNumber: true })).toBeCloseTo(48 + Math.log2(10), 6);
    expect(passphraseEntropyBits({ ...plain, words: 8 })).toBe(64);
  });
  it("generates passphrases in the requested shape", () => {
    const p = generatePassphrase({ words: 5, separator: "-", capitalise: true, addNumber: true, addSymbol: false });
    expect(p).toMatch(/^([A-Z][a-z]+-){4}[A-Z][a-z]+\d$/);
  });
  it("secureRandomInt stays in range; bulk caps at 50", () => {
    for (let i = 0; i < 200; i++) {
      const v = secureRandomInt(7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(7);
    }
    expect(generateBulk(100, () => "x")).toHaveLength(50);
  });
});
