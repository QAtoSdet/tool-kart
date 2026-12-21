import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";

const mockState = { gaId: "G-TEST", pathname: "/tools/age-calculator" };
vi.mock("@/lib/ads", () => ({
  get GA_ID() {
    return mockState.gaId;
  },
}));
vi.mock("next/navigation", () => ({
  usePathname: () => mockState.pathname,
}));
vi.mock("next/script", () => ({
  default: ({ id, children }: { id?: string; children?: string }) => (
    <script id={id} dangerouslySetInnerHTML={{ __html: children ?? "" }} />
  ),
}));

import { Analytics } from "./Analytics";

describe("Analytics", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    window.history.replaceState({}, "", "/tools/age-calculator?dob=1990-05-01");
    (window as { dataLayer?: unknown[] }).dataLayer = [];
    delete (window as { gtag?: unknown }).gtag;
  });

  it("disables automatic page_view so full share-link URLs are never sent", () => {
    const { container } = render(<Analytics />);
    const init = container.querySelector("#ga-init");
    expect(init?.textContent).toContain("send_page_view: false");
  });

  it("sends a scrubbed page_view with no query-string values", () => {
    render(<Analytics />);
    const layer = (window as { dataLayer?: unknown[] }).dataLayer ?? [];
    const serialized = JSON.stringify(layer);
    expect(serialized).toContain("page_view");
    expect(serialized).not.toContain("1990");
    expect(serialized).not.toContain("dob=");
  });
});
