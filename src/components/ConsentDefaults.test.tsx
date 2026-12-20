import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";

// Controllable mock of the ads/analytics config.
const mockState = { active: false, gaId: "" };
vi.mock("@/lib/ads", () => ({
  adsActive: () => mockState.active,
  get GA_ID() {
    return mockState.gaId;
  },
}));

// next/script does not render into the jsdom container; stub it as a plain
// script element so the inline consent code can be asserted.
vi.mock("next/script", () => ({
  default: ({ id, children }: { id?: string; children?: string }) => (
    <script id={id} dangerouslySetInnerHTML={{ __html: children ?? "" }} />
  ),
}));

import { ConsentDefaults, CONSENT_REQUIRED_REGIONS } from "./ConsentDefaults";

describe("ConsentDefaults", () => {
  it("renders nothing when neither GA4 nor ads are configured", () => {
    mockState.active = false;
    mockState.gaId = "";
    const { container } = render(<ConsentDefaults />);
    expect(container.firstChild).toBeNull();
  });

  it("denies storage by default in EEA/UK/CH regions when GA4 is configured", () => {
    mockState.active = false;
    mockState.gaId = "G-TEST";
    const { container } = render(<ConsentDefaults />);
    const script = container.querySelector("#consent-defaults");
    expect(script).toBeTruthy();
    expect(script?.textContent).toContain("ad_storage: 'denied'");
    expect(script?.textContent).toContain("analytics_storage: 'denied'");
    expect(script?.textContent).toContain("wait_for_update: 500");
    for (const region of ["DE", "FR", "GB", "CH"]) {
      expect(CONSENT_REQUIRED_REGIONS).toContain(region);
      expect(script?.textContent).toContain(`"${region}"`);
    }
    expect(CONSENT_REQUIRED_REGIONS).not.toContain("IN");
  });

  it("also renders when ads are active without GA4", () => {
    mockState.active = true;
    mockState.gaId = "";
    const { container } = render(<ConsentDefaults />);
    expect(container.querySelector("#consent-defaults")).toBeTruthy();
  });
});
