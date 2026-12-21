import { describe, it, expect } from "vitest";
import { FORM_PRESETS, getFormPreset } from "./image-presets";
import { EXAMS } from "./exams";
import { dimensionsFromPhysical } from "./image-compression";

/**
 * Presets must never drift from the sourced exam data: every figure is checked
 * against the matching upload in exams.ts, where the official notice is cited.
 */
describe("FORM_PRESETS", () => {
  it("has unique ids and Hindi labels for every preset", () => {
    const ids = FORM_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of FORM_PRESETS) {
      expect(p.labelHi.length).toBeGreaterThan(0);
      expect(p.noteHi.length).toBeGreaterThan(0);
    }
  });

  it.each(FORM_PRESETS.filter((p) => p.examSlug).map((p) => [p.id, p] as const))(
    "%s matches its sourced exams.ts upload",
    (_id, preset) => {
      const exam = EXAMS.find((e) => e.slug === preset.examSlug);
      expect(exam, `exam ${preset.examSlug}`).toBeDefined();
      const upload = exam!.uploads.find((u) => u.id === preset.uploadId);
      expect(upload, `upload ${preset.uploadId}`).toBeDefined();
      expect(upload!.uploadable).toBe(true);
      expect(preset.minKb).toBe(upload!.minKb);
      expect(preset.maxKb).toBe(upload!.maxKb);
      // Exact pixels must match the structured size on the sourced upload,
      // so the KB-tool preset and exam-page resizer can never disagree.
      expect(preset.exactWidth).toBe(upload!.exactWidth);
      expect(preset.exactHeight).toBe(upload!.exactHeight);
      expect(preset.minKb).toBeLessThan(preset.maxKb);
    },
  );

  it("exact pixel sizes match the dimensions stated in exams.ts", () => {
    // IBPS/SBI: "200 × 230 pixels (preferred)" photo, "140 × 60 pixels (preferred)" signature.
    expect(getFormPreset("ibps-photo")).toMatchObject({ exactWidth: 200, exactHeight: 230 });
    expect(getFormPreset("ibps-signature")).toMatchObject({ exactWidth: 140, exactHeight: 60 });
    // CTET: "3.5 cm (width) × 4.5 cm (height)", made at 300 DPI.
    const ctet = getFormPreset("ctet-photo")!;
    expect({ width: ctet.exactWidth, height: ctet.exactHeight }).toEqual(
      dimensionsFromPhysical(3.5, 4.5, "cm", 300),
    );
  });

  it("does not invent Aadhaar/passport-seva presets (no sourced upload spec)", () => {
    // Aadhaar: biometric capture at a centre, no upload. Passport Seva: photo
    // captured live at the PSK/POPSK; passportindia.gov.in publishes no online
    // photo-upload KB/pixel spec (checked 20 Dec 2026), so no preset.
    for (const p of FORM_PRESETS) {
      expect(p.id).not.toMatch(/aadhaar|aadhar|passport/);
    }
  });

  it("PAN presets match Protean's official scanned-upload spec (checked 2026-12-20)", () => {
    // tin.tin.proteantech.in/pan/form49Adsc.html: photo colour JPEG 200 DPI
    // 3.5x2.5 cm max 20 KB; signature 2x4.5 cm max 10 KB. Pixels are the
    // cm-at-200-DPI conversion, like the CTET preset.
    const photo = getFormPreset("pan-protean-photo")!;
    expect(photo).toMatchObject({ minKb: 0, maxKb: 20 });
    expect({ width: photo.exactWidth, height: photo.exactHeight }).toEqual(
      dimensionsFromPhysical(2.5, 3.5, "cm", 200),
    );
    const sig = getFormPreset("pan-protean-signature")!;
    expect(sig).toMatchObject({ minKb: 0, maxKb: 10 });
    expect({ width: sig.exactWidth, height: sig.exactHeight }).toEqual(
      dimensionsFromPhysical(4.5, 2, "cm", 200),
    );
    for (const p of [photo, sig]) {
      // UTIITSL honesty: no verified equivalent spec, in either language.
      expect(p.noteHi).toContain("सत्यापित रूप से नहीं मिला");
      expect(p.note).toContain("no equivalent upload spec we could verify");
      expect(p.sourceUrl).toContain("proteantech.in");
      expect(p.examSlug).toBeUndefined();
    }
  });

  it("Sarathi DL presets match the official PhotoSign guideline (checked 2026-12-21)", () => {
    // sarathi.parivahan.gov.in/sarathiservice/pdf/PhotoSign.pdf: photo
    // 420 × 525 px preferred, signature 256 × 64 px, both JPG 10–20 KB.
    const photo = getFormPreset("sarathi-dl-photo")!;
    expect(photo).toMatchObject({ minKb: 10, maxKb: 20, exactWidth: 420, exactHeight: 525 });
    const sig = getFormPreset("sarathi-dl-signature")!;
    expect(sig).toMatchObject({ minKb: 10, maxKb: 20, exactWidth: 256, exactHeight: 64 });
    for (const p of [photo, sig]) {
      expect(p.sourceUrl).toContain("sarathi.parivahan.gov.in");
      expect(p.examSlug).toBeUndefined();
      // State-variation honesty in both languages.
      expect(p.note).toContain("upload screen prevails");
      expect(p.noteHi).toContain("अपलोड स्क्रीन ही अंतिम है");
    }
  });

  it("does not invent a voter ID preset (no verified ECI KB/pixel upload limit)", () => {
    // ECI Form 6 guidelines state the printed size (4.5 × 3.5 cm, white
    // background) but publish no KB/pixel upload limit we could verify on
    // an official page (checked 21 Dec 2026) — guide only, no preset.
    for (const p of FORM_PRESETS) {
      expect(p.id).not.toMatch(/voter|epic|form-?6/);
    }
  });
});
