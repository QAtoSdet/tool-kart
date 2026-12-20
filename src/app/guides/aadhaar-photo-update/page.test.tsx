import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AadhaarPhotoUpdateGuidePage from "./page";
import HindiAadhaarPhotoUpdatePage from "@/app/hi/guides/aadhaar-photo-update/page";

/**
 * Truth guard for the Aadhaar page: UIDAI captures the photo live at a centre;
 * there is no online upload and no KB/pixel size. If a future edit invents a
 * size or an upload route, this fails. Facts checked on uidai.gov.in
 * 20 December 2026 (see page.tsx header).
 */
describe("Aadhaar photo update guide", () => {
  it("states there is no online upload and no photo size", () => {
    const { container } = render(<AadhaarPhotoUpdateGuidePage />);
    const text = container.textContent ?? "";
    expect(text).toMatch(/cannot change your Aadhaar card photo online/i);
    expect(text).toMatch(/no official “Aadhaar photo size”/i);
    expect(text).not.toMatch(/\d+\s*×\s*\d+\s*(px|pixels)/i);
    expect(text).not.toMatch(/upload your (new )?photo (on|to|at) myAadhaar/i);
  });

  it("gives the official centre fee and online scope", () => {
    const { container } = render(<AadhaarPhotoUpdateGuidePage />);
    const text = container.textContent ?? "";
    expect(text).toContain("₹125");
    expect(text).toMatch(/free on the myAadhaar portal until 14 June 2027/i);
    expect(text).toMatch(/checked on 20 December 2026/i);
  });

  it("links to the tools for other forms and to UIDAI", () => {
    render(<AadhaarPhotoUpdateGuidePage />);
    expect(screen.getByRole("link", { name: /compress image to KB tool/i })).toHaveAttribute(
      "href",
      "/tools/compress-image-to-kb",
    );
    const uidai = screen.getAllByRole("link").filter((a) =>
      (a.getAttribute("href") ?? "").startsWith("https://uidai.gov.in/"),
    );
    expect(uidai.length).toBeGreaterThanOrEqual(3);
  });

  it("Hindi twin carries the same truth and fee", () => {
    const { container } = render(<HindiAadhaarPhotoUpdatePage />);
    const text = container.textContent ?? "";
    expect(text).toContain("₹125");
    expect(text).toMatch(/ऑनलाइन नहीं/);
    expect(text).not.toMatch(/\d+\s*×\s*\d+\s*(px|pixels)/i);
  });
});
