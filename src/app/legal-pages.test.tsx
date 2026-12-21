import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/layout/Footer";
import { getAvailableHubs } from "@/lib/categories";
import PrivacyPage from "./privacy/page";
import TermsPage from "./terms/page";
import AboutPage from "./about/page";
import ContactPage from "./contact/page";

describe("Legal/info pages", () => {
  it("Privacy page renders and discloses ads + client-side processing", () => {
    render(<PrivacyPage />);
    expect(screen.getByRole("heading", { level: 1, name: /privacy policy/i })).toBeInTheDocument();
    expect(screen.getByText(/never uploaded to or stored on our/i)).toBeInTheDocument();
    expect(screen.getByText(/AdSense/i)).toBeInTheDocument();
    // Analytics is named accurately (GA4, env-gated), not an unnamed tool.
    expect(screen.getAllByText(/Google Analytics 4/).length).toBeGreaterThan(0);
    expect(screen.getByText(/strip query strings/i)).toBeInTheDocument();
    expect(screen.getAllByText(/local\s+storage/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/service worker/i)).toBeInTheDocument();
    expect(screen.getByText(/no consent banner/i)).toBeInTheDocument();
    expect(screen.getByText(/advertising is not currently enabled/i)).toBeInTheDocument();
    expect(screen.queryByText(/privacy-conscious analytics tool/i)).toBeNull();
  });

  it("Terms page renders", () => {
    render(<TermsPage />);
    expect(screen.getByRole("heading", { level: 1, name: /terms of use/i })).toBeInTheDocument();
  });

  it("About page renders", () => {
    render(<AboutPage />);
    expect(screen.getByRole("heading", { level: 1, name: /about/i })).toBeInTheDocument();
  });

  it("Contact page renders with an email", () => {
    render(<ContactPage />);
    expect(screen.getByRole("heading", { level: 1, name: /contact us/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /@/ })).toBeInTheDocument();
  });

  it("Footer links to all four legal/info pages", () => {
    render(<Footer />);
    const expected = {
      About: "/about",
      Contact: "/contact",
      "Privacy Policy": "/privacy",
      Terms: "/terms",
    };
    for (const [label, href] of Object.entries(expected)) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });
});

describe("Footer explore links", () => {
  it("links to the guides index and every category hub", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: "Explore" });
    const hrefs = Array.from(nav.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/guides");
    for (const hub of getAvailableHubs()) expect(hrefs).toContain(`/${hub.slug}`);
  });
});
