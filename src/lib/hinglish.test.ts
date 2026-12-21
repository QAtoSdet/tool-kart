import { describe, expect, it } from "vitest";
import { ageHinglish, emiHinglish, gstHinglish, incomeTaxHinglish, interestHinglish, percentageHinglish, sipHinglish } from "./hinglish";

const answerFor = (items: { question: string; answer: string }[], startsWith: string) => {
  const item = items.find((i) => i.question.startsWith(startsWith));
  if (!item) throw new Error(`no question starting with "${startsWith}"`);
  return item.answer;
};

// Every figure below is worked out by hand, so the test checks the arithmetic, not just that the
// text and the calculator agree with each other.
describe("percentageHinglish", () => {
  const items = percentageHinglish();

  it("answers the exact searches seen in Search Console, in the searchers' spelling", () => {
    const questions = items.map((i) => i.question);
    expect(questions).toContain("20000 ka 36 percent kitna hoga?");
    expect(questions).toContain("51000 ka 75 percent kitna hoga?");
  });

  it("20000 × 36 ÷ 100 = 7,200 and 51000 × 75 ÷ 100 = 38,250", () => {
    expect(answerFor(items, "20000 ka 36")).toContain("= 7,200.");
    expect(answerFor(items, "51000 ka 75")).toContain("= 38,250.");
  });

  it("435 out of 500 marks is 87%, and 200 → 250 is a 25% rise", () => {
    expect(answerFor(items, "Marks ka")).toContain("435 ÷ 500 × 100 = 87%");
    expect(answerFor(items, "Percent badhat")).toContain("badhat = 25%");
  });
});

describe("gstHinglish", () => {
  const items = gstHinglish();

  it("5100 at 18% GST: GST ₹918, total ₹6,018", () => {
    const a = answerFor(items, "5100 ka 18 GST");
    expect(a).toContain("₹918");
    expect(a).toContain("₹6,018");
  });

  it("1000 at 18%: GST ₹180, total ₹1,180, split ₹90 CGST + ₹90 SGST", () => {
    const a = answerFor(items, "GST kaise jode");
    expect(a).toContain("₹180");
    expect(a).toContain("₹1,180");
    expect(a).toContain("₹90 CGST");
    expect(a).toContain("₹90 SGST");
  });

  it("1180 including 18% GST is a base of ₹1,000 and GST of ₹180, not 18% of 1180", () => {
    const a = answerFor(items, "GST kaise ghataye");
    expect(a).toContain("1180 ÷ 1.18 = ₹1,000");
    expect(a).toContain("GST = ₹180");
  });

  it("states the current slabs (5, 18, 40, 0 and 3% on gold) and that 12% and 28% are gone", () => {
    const a = answerFor(items, "Abhi GST");
    for (const part of ["5% ya 18%", "40%", "0%", "3%", "12% aur 28%"]) expect(a).toContain(part);
  });
});

describe("emiHinglish", () => {
  const items = emiHinglish();

  it("₹10 lakh at 8.5%: ≈ ₹12,399 over 10 years (₹4,87,828 interest), ≈ ₹8,678 over 20 (₹10,82,776 interest)", () => {
    const a = answerFor(items, "10 lakh");
    expect(a).toContain("₹12,399");
    expect(a).toContain("₹4,87,828");
    expect(a).toContain("₹8,678");
    expect(a).toContain("₹10,82,776");
  });

  it("gives the formula with r as the monthly rate and n as the number of months", () => {
    const a = answerFor(items, "EMI kaise nikale");
    expect(a).toContain("EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)");
    expect(a).toContain("saalana dar ÷ 12 ÷ 100");
  });
});

describe("all Hinglish answers", () => {
  it("are written in Roman script only (no Devanagari), so lang=hi-Latn is accurate", () => {
    for (const item of [...percentageHinglish(), ...gstHinglish(), ...emiHinglish(), ...ageHinglish()]) {
      expect(`${item.question} ${item.answer}`).not.toMatch(/[\u0900-\u097F]/);
    }
  });

  it("have unique questions within a page", () => {
    for (const items of [percentageHinglish(), gstHinglish(), emiHinglish(), ageHinglish()]) {
      expect(new Set(items.map((i) => i.question)).size).toBe(items.length);
    }
  });
});

describe("sipHinglish", () => {
  it("₹5,000 SIP at 12% for 10 years → ₹6,00,000 in, ₹11,61,695 out; LTCG estimate ₹56,770", () => {
    const items = sipHinglish();
    expect(answerFor(items, "5000 ki SIP")).toContain("₹11,61,695");
    expect(answerFor(items, "SIP par tax")).toContain("₹56,770");
  });
});

describe("incomeTaxHinglish", () => {
  it("₹15L salary: new ₹97,500 vs old ₹2,10,600; HRA example ₹1,80,000", () => {
    const items = incomeTaxHinglish();
    expect(answerFor(items, "15 lakh salary")).toContain("₹97,500");
    expect(answerFor(items, "15 lakh salary")).toContain("₹2,10,600");
    expect(answerFor(items, "HRA exemption")).toContain("₹1,80,000");
  });
});

describe("interestHinglish", () => {
  it("FD ₹1L 7% 5y → ₹1,41,478; RD ₹5,000 7% 5y → ₹3,59,664", () => {
    const items = interestHinglish();
    expect(answerFor(items, "1 lakh ki FD")).toContain("₹1,41,478");
    expect(answerFor(items, "5000 ki RD")).toContain("₹3,59,664");
  });
});

import { cgpaHinglish, unitHinglish } from "./hinglish";

describe("cgpa/unit Hinglish (Batch 6)", () => {
  it("8.5 CGPA: CBSE 80.75%, VTU 2022 85%; target example needs 8.8", () => {
    const items = cgpaHinglish();
    expect(answerFor(items, "8.5 CGPA")).toContain("80.75%");
    expect(answerFor(items, "8.5 CGPA")).toContain("85%");
    expect(answerFor(items, "Target CGPA")).toContain("SGPA 8.8");
  });
  it("guntha/bigha figures are state-labelled and computed", () => {
    const items = unitHinglish();
    expect(answerFor(items, "1 guntha")).toContain("5,445");
    expect(answerFor(items, "1 bigha")).toContain("14,400");
    expect(answerFor(items, "1 bigha")).toContain("27,225");
  });
  it("discount and marks-needed answers", () => {
    const items = percentageHinglish();
    expect(answerFor(items, "Discount ke baad")).toContain("1,199.4");
    expect(answerFor(items, "500 mein se 90")).toContain("450 marks");
  });
  it("Roman script only", () => {
    for (const item of [...cgpaHinglish(), ...unitHinglish()]) {
      expect(`${item.question} ${item.answer}`).not.toMatch(/[\u0900-\u097F]/);
    }
  });
});

import { passwordHinglish, qrHinglish, wordCounterHinglish } from "./hinglish";

describe("generator/text Hinglish (Batch 7)", () => {
  it("password answers carry computed entropy figures", () => {
    const items = passwordHinglish();
    expect(items[0].answer).toContain("103 bits");
    expect(items[1].answer).toContain("64 bits");
  });
  it("word counter answer carries computed Hindi counts", () => {
    expect(wordCounterHinglish()[0].answer).toContain("9 shabd");
    expect(wordCounterHinglish()[0].answer).toContain("2 vaakya");
  });
  it("qr answers warn to verify payee name", () => {
    expect(qrHinglish()[1].answer).toMatch(/Payment bilkul na karein/);
  });
});

import { formatConverterHinglish, imageCompressorHinglish, pdfToolsHinglish } from "./hinglish";
import { dimensionsFromPhysical, scaleDimensions } from "./image-compression";

describe("image/PDF Hinglish (Batch 8)", () => {
  it("compressor answers carry computed pixel figures", () => {
    const passport = dimensionsFromPhysical(3.5, 4.5, "cm", 300);
    const half = scaleDimensions({ width: 4000, height: 3000 }, 50);
    const items = imageCompressorHinglish();
    expect(items[1].answer).toContain(`${passport.width} × ${passport.height} pixel`);
    expect(items[2].answer).toContain(`${half.width} × ${half.height} pixel`);
  });
  it("converter answers cover PNG→JPG transparency and HEIC", () => {
    const items = formatConverterHinglish();
    expect(items[0].answer).toMatch(/transparent hissa safed/);
    expect(items[2].answer).toMatch(/HEIC\/HEIF photo yahin khul jaati hai/);
  });
  it("PDF answers carry the computed page list", () => {
    expect(pdfToolsHinglish()[1].answer).toContain("4 page (1, 2, 3, 5)");
  });
});

import { pdfToJpgHinglish } from "./hinglish";
import { pagePixels } from "./pdf-to-jpg";

describe("PDF-to-JPG Hinglish (Overnight Batch 3)", () => {
  it("answers carry the computed A4 pixel figure and password honesty", () => {
    const a4 = pagePixels(595.28, 841.89, 150);
    const items = pdfToJpgHinglish();
    expect(items[1].answer).toContain(`${a4.width} × ${a4.height} pixel`);
    expect(items[2].answer).toMatch(/password nahi hatata/);
    expect(items[0].answer).toMatch(/upload nahi hoti/);
  });
});

import { pageNumbersHinglish, rotatePdfHinglish, watermarkPdfHinglish } from "./hinglish";

describe("PDF batch 2 Hinglish (21 Dec 2026)", () => {
  it("rotate answers carry password honesty and no-upload", () => {
    const items = rotatePdfHinglish();
    expect(items[0].answer).toMatch(/upload nahi hoti/);
    expect(items[2].answer).toMatch(/password nahi hatata/);
  });
  it("page-number answers carry computed formats and roman", () => {
    const items = pageNumbersHinglish();
    expect(items[0].answer).toContain("1 of 10");
    expect(items[2].answer).toContain("iv");
  });
  it("watermark answers state visual-only honestly", () => {
    const items = watermarkPdfHinglish();
    expect(items[1].answer).toMatch(/lock ya encrypt nahi karta/);
    expect(items[0].answer).toMatch(/upload nahi hoti/);
  });
});
