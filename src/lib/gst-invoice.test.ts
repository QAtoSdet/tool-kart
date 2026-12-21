import { describe, expect, it } from "vitest";
import {
  calculateInvoice,
  calculateLine,
  determineSupply,
  gstinCheckDigit,
  validateGstin,
  validateInvoiceNumber,
  type InvoiceLineInput,
} from "./gst-invoice";

const line = (patch: Partial<InvoiceLineInput> = {}): InvoiceLineInput => ({
  description: "Consulting",
  hsn: "9983",
  qty: 1,
  unit: "NOS",
  rate: 10000,
  discountPercent: 0,
  taxRate: 18,
  cessRate: 0,
  taxInclusive: false,
  ...patch,
});

const opts = {
  documentType: "tax-invoice" as const,
  sellerStateCode: "29",
  placeOfSupplyCode: "29",
  roundToRupee: true,
  otherCharges: 0,
  otherChargesTaxRate: 18,
  advancePaid: 0,
};

describe("GSTIN validation", () => {
  it("accepts a well-formed GSTIN and reads state + PAN", () => {
    const r = validateGstin("29ABCDE1234F1ZW");
    expect(r.valid).toBe(true);
    expect(r.stateCode).toBe("29");
    expect(r.stateName).toBe("Karnataka");
    expect(r.pan).toBe("ABCDE1234F");
  });

  it("normalises case and spaces", () => {
    expect(validateGstin(" 27aapfu0939f1zv ").valid).toBe(true);
    expect(validateGstin("27AAPFU0939F1ZV").stateName).toBe("Maharashtra");
  });

  it("rejects a wrong check digit", () => {
    const r = validateGstin("29ABCDE1234F1Z5");
    expect(r.valid).toBe(false);
    expect(r.errors).toContain("checksum");
  });

  it("rejects bad length, shape and unknown state code", () => {
    expect(validateGstin("29ABCDE1234F1Z").errors).toContain("length");
    expect(validateGstin("29ABCDE12341FZW").errors).toContain("format");
    expect(validateGstin("77ABCDE1234F1ZW").errors).toContain("state");
  });

  it("check digit round-trips", () => {
    expect(gstinCheckDigit("06ABCDE1234F1Z")).toBe("4");
    expect(validateGstin("06ABCDE1234F1Z4").valid).toBe(true);
  });
});

describe("invoice number (Rule 46(b))", () => {
  it("accepts letters, numbers, hyphen and slash up to 16 chars", () => {
    expect(validateInvoiceNumber("INV/2026-27/001").valid).toBe(true);
    expect(validateInvoiceNumber("A".repeat(16)).valid).toBe(true);
  });
  it("rejects empty, too long and illegal characters", () => {
    expect(validateInvoiceNumber("").error).toBe("empty");
    expect(validateInvoiceNumber("A".repeat(17)).error).toBe("tooLong");
    expect(validateInvoiceNumber("INV 001").error).toBe("chars");
    expect(validateInvoiceNumber("INV#001").error).toBe("chars");
  });
});

describe("supply determination", () => {
  it("same state is intra with SGST", () => {
    const s = determineSupply("29", "29");
    expect(s.kind).toBe("intra");
    expect(s.stateTaxLabel).toBe("SGST");
  });
  it("different state is inter (IGST)", () => {
    expect(determineSupply("29", "27").kind).toBe("inter");
  });
  it("UT without legislature uses UTGST", () => {
    expect(determineSupply("04", "04").stateTaxLabel).toBe("UTGST");
    expect(determineSupply("38", "38").stateTaxLabel).toBe("UTGST");
    // Delhi and Puducherry have legislatures: SGST.
    expect(determineSupply("07", "07").stateTaxLabel).toBe("SGST");
    expect(determineSupply("34", "34").stateTaxLabel).toBe("SGST");
  });
});

describe("line calculation", () => {
  it("exclusive: adds GST on taxable value after discount", () => {
    const l = calculateLine(line({ qty: 2, rate: 500, discountPercent: 10 }), "intra", true);
    expect(l.gross).toBe(1000);
    expect(l.discount).toBe(100);
    expect(l.taxable).toBe(900);
    expect(l.cgst).toBe(81);
    expect(l.sgst).toBe(81);
    expect(l.total).toBe(1062);
  });

  it("inter-state: whole tax is IGST", () => {
    const l = calculateLine(line(), "inter", true);
    expect(l.igst).toBe(1800);
    expect(l.cgst).toBe(0);
    expect(l.sgst).toBe(0);
    expect(l.total).toBe(11800);
  });

  it("inclusive: backs GST out of the rate and reconciles to the paisa", () => {
    const l = calculateLine(line({ rate: 1180, taxInclusive: true }), "intra", true);
    expect(l.taxable).toBe(1000);
    expect(l.cgst + l.sgst).toBe(180);
    expect(l.taxable + l.cgst + l.sgst + l.cess).toBe(l.total);
    expect(l.total).toBe(1180);
  });

  it("inclusive with cess splits tax and cess", () => {
    const l = calculateLine(
      line({ rate: 1280, taxRate: 18, cessRate: 10, taxInclusive: true }),
      "inter",
      true,
    );
    expect(l.taxable).toBe(1000);
    expect(l.igst).toBe(180);
    expect(l.cess).toBe(100);
    expect(l.total).toBe(1280);
  });

  it("odd paisa goes to SGST so halves sum to the tax", () => {
    const l = calculateLine(line({ rate: 101, taxRate: 5 }), "intra", true);
    expect(l.cgst + l.sgst).toBe(5.05);
  });

  it("bill of supply charges no tax (composition)", () => {
    const l = calculateLine(line(), "intra", false);
    expect(l.cgst + l.sgst + l.igst + l.cess).toBe(0);
    expect(l.total).toBe(10000);
  });

  it("zero rate and invalid numbers stay at zero", () => {
    expect(calculateLine(line({ taxRate: 0 }), "intra", true).total).toBe(10000);
    expect(calculateLine(line({ qty: -1, rate: Number.NaN }), "intra", true).total).toBe(0);
  });
});

describe("invoice totals", () => {
  it("worked example: ₹10,000 at 18% intra = ₹11,800 with words", () => {
    const t = calculateInvoice([line()], opts);
    expect(t.taxable).toBe(10000);
    expect(t.cgst).toBe(900);
    expect(t.sgst).toBe(900);
    expect(t.payable).toBe(11800);
    expect(t.amountInWords).toBe("Eleven Thousand Eight Hundred Rupees Only");
    expect(t.taxSummary).toEqual([
      { rate: 18, taxable: 10000, cgst: 900, sgst: 900, igst: 0, cess: 0 },
    ]);
  });

  it("multi-rate invoice groups the tax summary by slab", () => {
    const t = calculateInvoice(
      [line({ rate: 1000, taxRate: 5 }), line({ rate: 1000, taxRate: 18 }), line({ rate: 500, taxRate: 5 })],
      opts,
    );
    expect(t.taxSummary.map((r) => r.rate)).toEqual([5, 18]);
    expect(t.taxSummary[0].taxable).toBe(1500);
    expect(t.payable).toBe(1500 + 75 + 1000 + 180);
  });

  it("round-off to nearest rupee is shown and payable reconciles", () => {
    const t = calculateInvoice([line({ rate: 999.6, taxRate: 0 })], opts);
    expect(t.grandTotal).toBe(999.6);
    expect(t.roundOff).toBe(0.4);
    expect(t.payable).toBe(1000);
    const noRound = calculateInvoice([line({ rate: 999.6, taxRate: 0 })], { ...opts, roundToRupee: false });
    expect(noRound.payable).toBe(999.6);
    expect(noRound.roundOff).toBe(0);
  });

  it("other charges are taxed and included; advance reduces balance", () => {
    const t = calculateInvoice([line()], { ...opts, otherCharges: 500, advancePaid: 2000 });
    expect(t.otherChargesTax).toBe(90);
    expect(t.payable).toBe(11800 + 590);
    expect(t.balanceDue).toBe(11800 + 590 - 2000);
  });

  it("advance is capped at the payable amount", () => {
    const t = calculateInvoice([line()], { ...opts, advancePaid: 999999 });
    expect(t.balanceDue).toBe(0);
  });

  it("inter-state totals carry IGST only", () => {
    const t = calculateInvoice([line()], { ...opts, placeOfSupplyCode: "27" });
    expect(t.igst).toBe(1800);
    expect(t.cgst + t.sgst).toBe(0);
    expect(t.supply.kind).toBe("inter");
  });

  it("amount in words uses lakh/crore", () => {
    const t = calculateInvoice([line({ rate: 123456, taxRate: 0 })], opts);
    expect(t.amountInWords).toContain("One Lakh Twenty-Three Thousand");
  });
});
