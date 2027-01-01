import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FaqSection } from "./FaqSection";
import { getHubBySlug } from "@/lib/categories";

describe("FaqSection (position/CTR batch, 1 Jan 2027)", () => {
  it("renders visible FAQs with matching FAQPage schema", () => {
    const { container } = render(
      <FaqSection
        heading="Frequently asked questions"
        faqs={[{ question: "Is it free?", answer: "Yes, free with no sign-up." }]}
      />,
    );
    expect(screen.getByText("Is it free?")).toBeInTheDocument();
    expect(screen.getByText("Yes, free with no sign-up.")).toBeInTheDocument();
    const ld = container.querySelector('script[type="application/ld+json"]');
    const parsed = JSON.parse(ld!.textContent!);
    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed.mainEntity[0].acceptedAnswer.text).toBe("Yes, free with no sign-up.");
  });

  it("document-tools hub no longer targets the PDF Tools query", () => {
    const hub = getHubBySlug("document-tools")!;
    // Cannibalisation fix: /tools/pdf-tools owns "PDF tools merge split";
    // the hub targets scanner/form-document intent instead.
    expect(hub.title).not.toMatch(/merge/i);
    expect(hub.title).toMatch(/scanner/i);
    expect(hub.description).not.toMatch(/merge, split/i);
  });
});
