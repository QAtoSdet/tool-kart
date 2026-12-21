import { describe, expect, it } from "vitest";
import { MAX_BATCH_IMAGES, planBatch, processBatchSequentially, summariseBatch } from "./batch-images";

const img = (name: string, size = 1000, type = "image/jpeg") =>
  new File([new Uint8Array(size)], name, { type });

describe("planBatch", () => {
  it("caps at 20 and flags problems per file without rejecting the batch", () => {
    const files = Array.from({ length: 22 }, (_, i) => img(`p${i}.jpg`));
    files[1] = img("empty.jpg", 0);
    files[2] = img("doc.pdf", 1000, "application/pdf");
    const plan = planBatch(files);
    expect(plan).toHaveLength(22);
    expect(plan[0].problem).toBeNull();
    expect(plan[1].problem).toBe("empty");
    expect(plan[2].problem).toBe("unsupported");
    expect(plan[MAX_BATCH_IMAGES].problem).toBe("over-cap");
    expect(plan[21].problem).toBe("over-cap");
  });
});

describe("processBatchSequentially", () => {
  it("processes in order, records failures, and continues", async () => {
    const order: string[] = [];
    const plan = planBatch([img("a.jpg"), img("bad.jpg"), img("c.jpg"), img("empty.jpg", 0)]);
    const outcomes = await processBatchSequentially(
      plan,
      async (f) => {
        order.push(f.name);
        if (f.name === "bad.jpg") throw new Error("decode failed");
        return f.name.toUpperCase();
      },
      undefined,
      (item) => `skipped: ${item.problem}`,
    );
    expect(order).toEqual(["a.jpg", "bad.jpg", "c.jpg"]);
    expect(outcomes.map((o) => o.status)).toEqual(["done", "error", "done", "skipped"]);
    expect(outcomes[1].error).toBe("decode failed");
    expect(outcomes[3].error).toBe("skipped: empty");
    expect(outcomes[0].result).toBe("A.JPG");
  });

  it("emits progress snapshots", async () => {
    const seen: string[] = [];
    await processBatchSequentially(planBatch([img("a.jpg")]), async () => 1, (o) =>
      seen.push(o[0].status),
    );
    expect(seen).toEqual(["ready", "working", "done"]);
  });
});

describe("summariseBatch", () => {
  it("totals only finished files", () => {
    const s = summariseBatch([
      { status: "done", originalBytes: 1000, outputBytes: 400 },
      { status: "done", originalBytes: 1000, outputBytes: 600 },
      { status: "error", originalBytes: 5000 },
      { status: "skipped", originalBytes: 5000 },
    ]);
    expect(s).toMatchObject({ done: 2, failed: 1, skipped: 1, originalBytes: 2000, outputBytes: 1000, savedPercent: 50 });
  });
});
