import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { getGuideBySlug } from "./guides";
import { getHindiGuideCopy } from "./hindi-guides";
import { findHindiPage } from "./hindi";
import sitemap from "@/app/sitemap";
import HraDeclarationGuidePage from "@/app/guides/hra-exemption-and-rent-declaration/page";

/**
 * Daily growth batch 26 Dec 2026: the HRA guide deepened into the January
 * investment-proof hub (no new URLs; sitemap stays 172). Hindi copy drafted,
 * not native-reviewed. Facts pinned so the deepening cannot move the
 * ₹1,00,000 landlord-PAN threshold, the eight 50% cities or least-of-three.
 */

const ANCHOR = "/guides/hra-exemption-and-rent-declaration#investment-proof-checklist";

describe("HRA January investment-proof checklist (EN)", () => {
  it("renders the checklist section with anchor, claim proofs and tool links", () => {
    const { container } = render(<HraDeclarationGuidePage />);
    const heading = screen.getByRole("heading", {
      name: /Investment proof submission in January 2027: the full checklist/i,
    });
    expect(heading).toHaveAttribute("id", "investment-proof-checklist");
    const text = container.textContent ?? "";
    for (const claim of [
      "commonly called 80C",
      "commonly called 80D",
      "interest certificate",
      "LTC/LTA travel",
      "Form 124 from Tax Year 2026-27, replacing Form 12BB",
      "New tax regime? You probably submit almost nothing",
      "Missed your employer's cut-off?",
      "not a statutory date",
    ]) {
      expect(text, claim).toContain(claim);
    }
    const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    for (const href of [
      "/tools/ppf-calculator",
      "/tools/sukanya-samriddhi-calculator",
      "/tools/nps-calculator",
      "/tools/rent-receipt-generator",
      "/guides/old-vs-new-tax-regime",
    ]) {
      expect(hrefs, href).toContain(href);
    }
  });

  it("adds the three January FAQs to the page and FAQ schema", () => {
    const { container } = render(<HraDeclarationGuidePage />);
    const text = container.textContent ?? "";
    for (const q of [
      "What documents do I submit for HRA in January?",
      "What is the last date to submit investment proofs to my employer?",
      "What replaced Form 12BB?",
    ]) {
      expect(text, q).toContain(q);
    }
    const ld = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map(
      (s) => JSON.parse(s.textContent ?? "{}"),
    );
    const faq = ld
      .flatMap((x) => x["@graph"] ?? [x])
      .find((x: { "@type": string }) => x["@type"] === "FAQPage");
    expect(faq).toBeDefined();
    const questions = faq.mainEntity.map((e: { name: string }) => e.name);
    expect(questions).toContain("What replaced Form 12BB?");
    expect(questions).toContain(
      "What is the last date to submit investment proofs to my employer?",
    );
  });

  it("keeps the unchanged HRA facts pinned", () => {
    const { container } = render(<HraDeclarationGuidePage />);
    const text = container.textContent ?? "";
    expect(text).toContain("least of three");
    expect(text).toContain("₹1,00,000");
    for (const city of [
      "Delhi",
      "Mumbai",
      "Kolkata",
      "Chennai",
      "Hyderabad",
      "Pune",
      "Ahmedabad",
      "Bengaluru",
    ]) {
      expect(text, city).toContain(city);
    }
  });
});

describe("HRA January investment-proof checklist (Hindi, drafted)", () => {
  it("has the checklist, regime and missed-cut-off sections plus FAQs", () => {
    const copy = getHindiGuideCopy("hra-exemption-and-rent-declaration")!;
    const headings = copy.sections.map((s) => s.heading);
    expect(headings).toContain("जनवरी 2027 में निवेश प्रमाण जमा करना: पूरी जाँच-सूची");
    expect(headings).toContain("नई कर व्यवस्था? शायद लगभग कुछ भी जमा न करना पड़े");
    expect(headings).toContain("नियोक्ता की अंतिम तिथि चूक गए?");
    const body = JSON.stringify(copy.sections);
    expect(body).toContain("₹1,00,000");
    expect(body).toContain("Form 124");
    expect(body).toContain("Form 12BB");
    const questions = copy.faqs.map((f) => f.question);
    expect(questions).toContain("जनवरी में HRA के लिए कौन-से दस्तावेज़ जमा करें?");
    expect(questions).toContain("नियोक्ता को निवेश प्रमाण जमा करने की अंतिम तिथि क्या है?");
    expect(questions).toContain("Form 12BB की जगह क्या आया?");
  });
});

describe("HRA checklist internal links and dates", () => {
  it("each source tool page links once to the checklist anchor", () => {
    for (const slug of [
      "rent-receipt-generator",
      "hra-calculator",
      "income-tax-calculator",
      "salary-calculator",
    ]) {
      const src = readFileSync(
        join(process.cwd(), `src/app/tools/${slug}/page.tsx`),
        "utf8",
      );
      expect(src.split(ANCHOR).length - 1, slug).toBe(1);
    }
  });

  it("bumps only this guide's modified date and adds no sitemap URLs", () => {
    expect(getGuideBySlug("hra-exemption-and-rent-declaration")!.lastModified).toBe("2027-01-01"); // CTR audit 1 Jan 2027
    expect(findHindiPage("/guides/hra-exemption-and-rent-declaration")!.lastModified).toBe(
      "2027-01-01",
    );
    expect(sitemap()).toHaveLength(176); // 176 after attendance PG exam page (29 Dec 2026)
  });
});
