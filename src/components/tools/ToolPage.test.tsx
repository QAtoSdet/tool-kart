import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToolPage } from "./ToolPage";

describe("ToolPage shell", () => {
  const renderShell = () =>
    render(
      <ToolPage
        slug="emi-calculator"
        title="Sample Tool"
        description="A sample description."
        explainer={<p>Explainer content here.</p>}
        faqs={[{ question: "Is it free?", answer: "Yes, totally free." }]}
      >
        <div data-testid="tool-widget">widget</div>
      </ToolPage>,
    );

  it("renders the title as an H1", () => {
    renderShell();
    expect(screen.getByRole("heading", { level: 1, name: "Sample Tool" })).toBeInTheDocument();
  });

  it("renders the tool widget, explainer and FAQ", () => {
    renderShell();
    expect(screen.getByTestId("tool-widget")).toBeInTheDocument();
    expect(screen.getByText("Explainer content here.")).toBeInTheDocument();
    expect(screen.getByText("Is it free?")).toBeInTheDocument();
    expect(screen.getByText("Yes, totally free.")).toBeInTheDocument();
  });

  it("shows the privacy badge", () => {
    renderShell();
    expect(screen.getByText(/Private by design/i)).toBeInTheDocument();
  });

  it("reserves ad slots (dev placeholders)", () => {
    const { container } = renderShell();
    // In the test env (NODE_ENV=test), AdSlot renders its placeholder with data-ad-slot.
    expect(container.querySelector('[data-ad-slot="tool-top"]')).toBeTruthy();
    expect(container.querySelector('[data-ad-slot="tool-bottom"]')).toBeTruthy();
  });

  it("links to the Hindi version only when one exists", () => {
    const { unmount } = render(
      <ToolPage slug="percentage-calculator" title="Percentage" description="d" explainer={<p>x</p>}>
        <div />
      </ToolPage>,
    );
    const link = screen.getByRole("link", { name: /हिंदी में देखें/ });
    expect(link).toHaveAttribute("href", "/hi/tools/percentage-calculator");
    expect(link).toHaveAttribute("hreflang", "hi");
    unmount();

    render(
      <ToolPage slug="no-such-tool" title="Unit" description="d" explainer={<p>x</p>}>
        <div />
      </ToolPage>,
    );
    expect(screen.queryByRole("link", { name: /हिंदी में देखें/ })).not.toBeInTheDocument();
  });

  it("shows a curated related-tools strip excluding the current tool", () => {
    renderShell();
    expect(
      screen.getByRole("heading", { name: /related free tools/i }),
    ).toBeInTheDocument();
    // The current tool (emi-calculator) should not link to itself here.
    const links = screen.getAllByRole("link");
    expect(links.some((l) => l.getAttribute("href") === "/tools/emi-calculator")).toBe(false);
    // Another tool should be linked.
    expect(links.some((l) => l.getAttribute("href") === "/tools/interest-calculator")).toBe(true);
  });
});
