import { describe, it, expect } from "vitest";
import {
  AFFILIATE_PLACEMENTS,
  getAffiliatePlacements,
  type AffiliatePlacement,
} from "./affiliates";

const fixture: AffiliatePlacement[] = [
  {
    id: "example-finance",
    cluster: "finance",
    partner: "Example",
    title: "Example service",
    description: "Fixture only — not a real programme.",
    ctaLabel: "Visit Example",
    url: "https://example.com/?ref=fixture",
    regulated: true,
  },
  {
    id: "example-exam-ssc",
    cluster: "exam",
    pageSlugs: ["ssc-chsl-photo-signature-size"],
    partner: "Example",
    title: "Example test series",
    description: "Fixture only.",
    ctaLabel: "Visit Example",
    url: "https://example.com/exam",
  },
  {
    id: "insecure",
    cluster: "finance",
    partner: "Example",
    title: "Insecure",
    description: "Must be filtered out.",
    ctaLabel: "Visit",
    url: "http://example.com/",
  },
];

describe("affiliate config", () => {
  it("ships empty: no programme joined, no links configured", () => {
    expect(AFFILIATE_PLACEMENTS).toEqual([]);
    expect(getAffiliatePlacements("finance", "sip-calculator")).toEqual([]);
    expect(getAffiliatePlacements("exam", "ssc-chsl-photo-signature-size")).toEqual([]);
  });

  it("renders nothing while disabled, even with placements configured", () => {
    expect(getAffiliatePlacements("finance", "sip-calculator", fixture, false)).toEqual([]);
  });

  it("filters by cluster and page slug when enabled", () => {
    expect(
      getAffiliatePlacements("finance", "sip-calculator", fixture, true).map((p) => p.id),
    ).toEqual(["example-finance"]);
    expect(
      getAffiliatePlacements("exam", "ssc-chsl-photo-signature-size", fixture, true).map(
        (p) => p.id,
      ),
    ).toEqual(["example-exam-ssc"]);
    expect(getAffiliatePlacements("exam", "neet-ug-photo-signature-size", fixture, true)).toEqual([]);
  });

  it("rejects non-https URLs", () => {
    const ids = getAffiliatePlacements("finance", "emi-calculator", fixture, true).map((p) => p.id);
    expect(ids).not.toContain("insecure");
  });
});
