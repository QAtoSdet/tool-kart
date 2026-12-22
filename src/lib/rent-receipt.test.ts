import { describe, it, expect } from "vitest";
import {
  amountInWordsHindi,
  buildReceipts,
  defaultStartMonth,
  isValidPan,
  rentWarnings,
  type RentReceiptInput,
} from "./rent-receipt";
import { getAvailableTools, getToolBySlug } from "./tools";
import { getAllRoutes } from "./routes";
import { findHindiPage } from "./hindi";
import { getRelatedTools, relatedInboundCounts } from "./related-tools";

const base: RentReceiptInput = {
  tenantName: "Test Tenant",
  landlordName: "Test Landlord",
  landlordPan: "",
  propertyAddress: "1 Test Street",
  landlordAddress: "",
  monthlyRent: 15000,
  paymentMode: "bank-transfer",
  startMonth: "2026-04",
  months: 12,
  changeMonth: "",
  changedRent: 0,
  startNumber: 1,
};

describe("rent receipt generation", () => {
  it("builds 12 numbered receipts April–March with month-end dates", () => {
    const receipts = buildReceipts(base);
    expect(receipts).toHaveLength(12);
    expect(receipts[0]).toMatchObject({ number: 1, month: "2026-04", monthLabel: "April 2026", date: "2026-04-30" });
    expect(receipts[11]).toMatchObject({ number: 12, month: "2027-03", date: "2027-03-31" });
    expect(receipts[0].amountWordsEn).toBe("Fifteen Thousand Rupees Only");
    expect(receipts[0].amountWordsHi).toBe("पंद्रह हज़ार रुपये मात्र");
  });

  it("clamps months to 1–12 and honours start number", () => {
    expect(buildReceipts({ ...base, months: 20 })).toHaveLength(12);
    expect(buildReceipts({ ...base, months: 0 })).toHaveLength(1);
    expect(buildReceipts({ ...base, months: 3, startNumber: 7 }).map((r) => r.number)).toEqual([7, 8, 9]);
  });

  it("applies mid-period rent change from the change month", () => {
    const receipts = buildReceipts({ ...base, changeMonth: "2026-10", changedRent: 16500 });
    expect(receipts[5].amount).toBe(15000); // Sep
    expect(receipts[6].amount).toBe(16500); // Oct
    expect(receipts[11].amount).toBe(16500);
  });

  it("defaults start month to April of current tax year", () => {
    expect(defaultStartMonth(new Date(2026, 11, 22))).toBe("2026-04");
    expect(defaultStartMonth(new Date(2027, 1, 15))).toBe("2026-04");
    expect(defaultStartMonth(new Date(2027, 3, 1))).toBe("2027-04");
  });
});

describe("rent warnings thresholds", () => {
  it("PAN required above ₹1,00,000 yearly, not at exactly ₹1,00,000", () => {
    const over = rentWarnings(base, buildReceipts(base)); // 12 × 15000 = 1,80,000
    expect(over.annualTotal).toBe(180000);
    expect(over.panRequiredMissing).toBe(true);
    const withPan = { ...base, landlordPan: "ABCDE1234F" };
    expect(rentWarnings(withPan, buildReceipts(withPan)).panRequiredMissing).toBe(false);
    const exact = { ...base, monthlyRent: 100000, months: 1 };
    expect(rentWarnings(exact, buildReceipts(exact)).panRequiredMissing).toBe(false);
  });

  it("stamp box above ₹5,000, not at exactly ₹5,000; cash flagged separately", () => {
    expect(buildReceipts({ ...base, monthlyRent: 5000, months: 1 })[0].needsStamp).toBe(false);
    expect(buildReceipts({ ...base, monthlyRent: 5001, months: 1 })[0].needsStamp).toBe(true);
    const cash = { ...base, paymentMode: "cash" as const };
    expect(rentWarnings(cash, buildReceipts(cash)).cashAboveStampThreshold).toBe(true);
    expect(rentWarnings(base, buildReceipts(base)).cashAboveStampThreshold).toBe(false);
    expect(rentWarnings(base, buildReceipts(base)).stampApplies).toBe(true);
  });

  it("tenant TDS above ₹50,000 monthly, not at exactly ₹50,000", () => {
    const at = { ...base, monthlyRent: 50000, months: 1 };
    expect(rentWarnings(at, buildReceipts(at)).tdsApplies).toBe(false);
    const over = { ...base, monthlyRent: 50001, months: 1 };
    expect(rentWarnings(over, buildReceipts(over)).tdsApplies).toBe(true);
  });

  it("PAN format validation", () => {
    expect(isValidPan("ABCDE1234F")).toBe(true);
    expect(isValidPan("abcde1234f")).toBe(true);
    expect(isValidPan("ABCD1234F")).toBe(false);
    expect(isValidPan("ABCDE12345")).toBe(false);
    expect(isValidPan("")).toBe(false);
    const bad = { ...base, landlordPan: "XYZ" };
    expect(rentWarnings(bad, buildReceipts(bad)).panInvalid).toBe(true);
  });
});

describe("Hindi amount in words", () => {
  it("Indian system: thousand, lakh, crore", () => {
    expect(amountInWordsHindi(1)).toBe("एक रुपया मात्र");
    expect(amountInWordsHindi(5000)).toBe("पाँच हज़ार रुपये मात्र");
    expect(amountInWordsHindi(8334)).toBe("आठ हज़ार तीन सौ चौंतीस रुपये मात्र");
    expect(amountInWordsHindi(100000)).toBe("एक लाख रुपये मात्र");
    expect(amountInWordsHindi(123456)).toBe("एक लाख तेईस हज़ार चार सौ छप्पन रुपये मात्र");
    expect(amountInWordsHindi(10000000)).toBe("एक करोड़ रुपये मात्र");
    expect(amountInWordsHindi(-5)).toBe("");
  });
});

describe("registry, sitemap and related links", () => {
  it("45 tools, sitemap 169 with both rent receipt URLs", () => {
    expect(getAvailableTools()).toHaveLength(45);
    expect(getToolBySlug("rent-receipt-generator")?.available).toBe(true);
    const routes = getAllRoutes();
    expect(routes).toHaveLength(169);
    expect(new Set(routes).size).toBe(169);
    expect(routes).toContain("/tools/rent-receipt-generator");
    expect(routes).toContain("/hi/tools/rent-receipt-generator");
    expect(findHindiPage("/tools/rent-receipt-generator")?.name).toContain("किराया रसीद");
  });

  it("related links: rent receipt cluster both ways, inbound ≥ 3", () => {
    const related = getRelatedTools("rent-receipt-generator").map((t) => t.slug);
    expect(related).toContain("hra-calculator");
    expect(related).toContain("salary-calculator");
    expect(related).toContain("income-tax-calculator");
    expect(relatedInboundCounts().get("rent-receipt-generator")).toBeGreaterThanOrEqual(3);
    const hindiRelated = getRelatedTools("rent-receipt-generator", "hi");
    expect(hindiRelated[0].href).toBe("/hi/tools/hra-calculator");
  });
});
