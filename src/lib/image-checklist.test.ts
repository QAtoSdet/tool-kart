import { describe, it, expect } from "vitest";
import { buildChecklist, checklistAllPass } from "./image-checklist";

const ibpsPhoto = { minKb: 20, maxKb: 50, exactWidth: 200, exactHeight: 230 };

describe("buildChecklist", () => {
  it("passes size, exact dimensions and JPG format inside the spec", () => {
    const rows = buildChecklist(ibpsPhoto, {
      sizeBytes: 32_000,
      width: 200,
      height: 230,
      format: "image/jpeg",
    });
    expect(rows.map((r) => [r.id, r.pass])).toEqual([
      ["size", true],
      ["dimensions", true],
      ["format", true],
    ]);
    expect(checklistAllPass(rows)).toBe(true);
  });

  it("fails size below the minimum using the stricter 1,024-byte count", () => {
    // 20,000 bytes is "20 KB" at 1,000 bytes/KB but below 20 × 1,024.
    const rows = buildChecklist(ibpsPhoto, {
      sizeBytes: 20_000,
      width: 200,
      height: 230,
      format: "image/jpeg",
    });
    expect(rows.find((r) => r.id === "size")!.pass).toBe(false);
    expect(checklistAllPass(rows)).toBe(false);
  });

  it("fails size above the maximum and wrong dimensions", () => {
    const rows = buildChecklist(ibpsPhoto, {
      sizeBytes: 50_001,
      width: 800,
      height: 600,
      format: "image/jpeg",
    });
    expect(rows.find((r) => r.id === "size")!.pass).toBe(false);
    expect(rows.find((r) => r.id === "dimensions")!.pass).toBe(false);
  });

  it("omits the dimensions row when the notice states no exact size", () => {
    const rows = buildChecklist(
      { minKb: 10, maxKb: 20 },
      { sizeBytes: 15_000, width: 472, height: 236, format: "image/jpeg" },
    );
    expect(rows.map((r) => r.id)).toEqual(["size", "format"]);
  });

  it("fails a non-JPG format", () => {
    const rows = buildChecklist(
      { maxKb: 50 },
      { sizeBytes: 30_000, width: 200, height: 230, format: "image/png" },
    );
    expect(rows.find((r) => r.id === "format")!.pass).toBe(false);
  });
});
