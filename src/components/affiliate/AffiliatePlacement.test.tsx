import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AffiliatePlacement } from "./AffiliatePlacement";
import { ToolPage } from "@/components/tools/ToolPage";
import type { AffiliatePlacement as Placement } from "@/lib/affiliates";

const fixture: Placement[] = [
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
];

describe("AffiliatePlacement scaffold", () => {
  it("renders nothing by default (disabled, empty config)", () => {
    const { container } = render(
      <AffiliatePlacement cluster="finance" pageSlug="sip-calculator" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when disabled even with a fixture placement", () => {
    const { container } = render(
      <AffiliatePlacement
        cluster="finance"
        pageSlug="sip-calculator"
        placements={fixture}
        enabled={false}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("enabled fixture renders disclosure, sponsored rel and finance disclaimer", () => {
    render(
      <AffiliatePlacement
        cluster="finance"
        pageSlug="sip-calculator"
        placements={fixture}
        enabled
      />,
    );
    expect(screen.getByText(/Affiliate links:/)).toBeInTheDocument();
    expect(screen.getByText(/not financial advice/)).toBeInTheDocument();
    expect(screen.getByText(/No returns are guaranteed/)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Visit Example/ });
    expect(link).toHaveAttribute("rel", "sponsored nofollow noopener");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("data-affiliate-id", "example-finance");
  });

  it("Hindi locale renders Hindi disclosure", () => {
    render(
      <AffiliatePlacement
        cluster="exam"
        pageSlug="ssc-chsl-photo-signature-size"
        locale="hi"
        placements={[{ ...fixture[0], cluster: "exam", regulated: false }]}
        enabled
      />,
    );
    expect(screen.getByText(/एफिलिएट लिंक:/)).toBeInTheDocument();
  });

  it("finance ToolPage shows no affiliate markup while disabled, and tool comes first", () => {
    const { container } = render(
      <ToolPage
        slug="sip-calculator"
        title="SIP Calculator"
        description="d"
        explainer={<p>Explainer</p>}
      >
        <div data-testid="tool-widget">widget</div>
      </ToolPage>,
    );
    expect(container.querySelector("[data-affiliate-cluster]")).toBeNull();
    expect(screen.queryByText(/Affiliate links:/)).not.toBeInTheDocument();
    // Tool widget exists and precedes the explainer (placement would sit after
    // the explainer, never adjacent to the tool's own buttons).
    const widget = screen.getByTestId("tool-widget");
    const explainer = screen.getByText("Explainer");
    expect(
      widget.compareDocumentPosition(explainer) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
