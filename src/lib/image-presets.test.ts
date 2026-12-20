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

  it.each(FORM_PRESETS.map((p) => [p.id, p] as const))(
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

  it("does not invent Aadhaar/PAN/passport-seva presets (no sourced upload spec)", () => {
    for (const p of FORM_PRESETS) {
      expect(p.id).not.toMatch(/aadhaar|aadhar|pan-|passport-seva/);
    }
  });
});
