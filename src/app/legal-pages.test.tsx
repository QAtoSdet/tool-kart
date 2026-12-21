import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/layout/Footer";
import { getAvailableHubs } from "@/lib/categories";
import PrivacyPage, { metadata as privacyEnMeta } from "./privacy/page";
import TermsPage from "./terms/page";
import AboutPage from "./about/page";
import ContactPage from "./contact/page";
import HindiPrivacyPage, { metadata as privacyHiMeta } from "./hi/privacy/page";
import HindiTermsPage from "./hi/terms/page";
import HindiAboutPage from "./hi/about/page";

const mockPath = vi.hoisted(() => ({ pathname: "/" as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => mockPath.pathname }));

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

describe("Hindi legal/info pages (drafted, not native-reviewed)", () => {
  it("Hindi privacy renders with GA scrub, localStorage and share-link disclosures", () => {
    mockPath.pathname = "/hi/privacy";
    const { container } = render(<HindiPrivacyPage />);
    expect(screen.getByRole("heading", { level: 1, name: "गोपनीयता नीति" })).toBeInTheDocument();
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(container.textContent).toContain("कभी अपलोड या संग्रहीत नहीं होतीं");
    expect(container.textContent).toContain("Google Analytics 4");
    expect(container.textContent).toContain("क्वेरी स्ट्रिंग और फ़्रैगमेंट हटाए जाते हैं");
    expect(container.textContent).toContain("localStorage");
    expect(container.textContent).toContain("विज्ञापन वर्तमान में सक्षम नहीं है");
    // Developer/health data never in URLs.
    expect(container.textContent).toContain("चिपकाई गई सामग्री कभी अपलोड नहीं होती और लिंक में नहीं जाती");
    expect(container.textContent).toContain("ऊँचाई, वज़न और उम्र कभी लिंक में नहीं जाती");
  });

  it("Hindi terms and about render, about states non-affiliation", () => {
    const { container: terms } = render(<HindiTermsPage />);
    expect(screen.getByRole("heading", { level: 1, name: "उपयोग की शर्तें" })).toBeInTheDocument();
    expect(terms.textContent).toContain("भारत के कानूनों से शासित हैं");
    const { container: about } = render(<HindiAboutPage />);
    expect(screen.getByRole("heading", { level: 1, name: /के बारे में/ })).toBeInTheDocument();
    expect(about.textContent).toContain("कोई सरकारी वेबसाइट नहीं है");
    expect(about.textContent).toContain("सुधार नीति");
  });

  it("hreflang alternates pair EN and HI privacy pages", () => {
    expect(privacyHiMeta.alternates?.languages).toEqual(privacyEnMeta.alternates?.languages);
    expect(privacyHiMeta.alternates?.languages).toMatchObject({
      hi: expect.stringMatching(/\/hi\/privacy$/),
      en: expect.stringMatching(/[^i]\/privacy$/),
    });
  });

  it("footer links Hindi legal pages on Hindi paths, English elsewhere", () => {
    mockPath.pathname = "/hi/tools/emi-calculator";
    const { unmount } = render(<Footer />);
    expect(screen.getByRole("link", { name: "हमारे बारे में" })).toHaveAttribute("href", "/hi/about");
    expect(screen.getByRole("link", { name: "गोपनीयता नीति" })).toHaveAttribute("href", "/hi/privacy");
    expect(screen.getByRole("link", { name: "उपयोग की शर्तें" })).toHaveAttribute("href", "/hi/terms");
    unmount();
    mockPath.pathname = "/tools/emi-calculator";
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    mockPath.pathname = "/";
  });
});
