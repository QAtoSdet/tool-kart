import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BmiCalculator, BmrCalculator, HINDI_HEALTH_LABELS } from "./HealthCalculators";
import BmiPage from "@/app/tools/bmi-calculator/page";
import BmrPage from "@/app/tools/bmr-calculator/page";
import HindiBmiPage from "@/app/hi/tools/bmi-calculator/page";
import HindiBmrPage from "@/app/hi/tools/bmr-calculator/page";
import HealthHubPage from "@/app/health-calculators/page";
import { getAvailableTools } from "@/lib/tools";
import { getHubBySlug } from "@/lib/categories";
import { getAllRoutes } from "@/lib/routes";
import { relatedInboundCounts } from "@/lib/related-tools";
import { languageAlternates } from "@/lib/hindi";
import { bmiHinglish, bmrHinglish } from "@/lib/hinglish";

describe("health wiring", () => {
  it("45 tools, health hub, sitemap 169 with the five new URLs", () => {
    expect(getAvailableTools()).toHaveLength(45);
    expect(getHubBySlug("health-calculators")?.category).toBe("Health");
    const routes = getAllRoutes();
    expect(routes).toHaveLength(169);
    expect(new Set(routes).size).toBe(169);
    for (const r of [
      "/health-calculators",
      "/tools/bmi-calculator",
      "/hi/tools/bmi-calculator",
      "/tools/bmr-calculator",
      "/hi/tools/bmr-calculator",
    ]) {
      expect(routes).toContain(r);
    }
    expect(languageAlternates("/tools/bmi-calculator")?.hi).toBe("/hi/tools/bmi-calculator");
    expect(languageAlternates("/tools/bmr-calculator")?.hi).toBe("/hi/tools/bmr-calculator");
  });

  it("related inbound ≥3 for both health tools", () => {
    const counts = relatedInboundCounts();
    expect(counts.get("bmi-calculator")!).toBeGreaterThanOrEqual(3);
    expect(counts.get("bmr-calculator")!).toBeGreaterThanOrEqual(3);
  });

  it("hinglish figures match the calculators", () => {
    expect(bmiHinglish()[0].answer).toContain("24.2");
    expect(bmrHinglish()[0].answer).toContain("1,618");
    expect(bmrHinglish()[0].answer).toContain("2,507");
  });
});

describe("BMI calculator", () => {
  it("default 170 cm / 70 kg: BMI 24.2, WHO normal, Indian overweight, both ranges", () => {
    render(<BmiCalculator />);
    expect(screen.getByText("24.2")).toBeInTheDocument();
    expect(screen.getByText("Normal weight")).toBeInTheDocument();
    expect(screen.getByText("Overweight")).toBeInTheDocument();
    expect(screen.getByText(/53\.5–66\.5 kg/)).toBeInTheDocument();
    expect(screen.getByText(/53\.5–72\.3 kg/)).toBeInTheDocument();
    // No share link with body data — copy result only.
    expect(screen.queryByRole("button", { name: /shareable link/i })).toBeNull();
  });

  it("ft/in toggle and waist-to-height", () => {
    render(<BmiCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "ft / in" }));
    expect(screen.getByLabelText("Feet")).toHaveValue(5);
    fireEvent.change(screen.getByLabelText(/Waist/), { target: { value: "90" } });
    expect(screen.getByText(/Waist-to-height ratio 0\.53/)).toBeInTheDocument();
    expect(screen.getByText(/cut-off for you: 90 cm/)).toBeInTheDocument();
  });

  it("child age is rejected with the adult-bands message", () => {
    render(<BmiCalculator />);
    fireEvent.change(screen.getByLabelText(/Age/), { target: { value: "12" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/not for children/);
  });

  it("Hindi labels render the same default result", () => {
    render(<BmiCalculator labels={HINDI_HEALTH_LABELS} bmrHref="/hi/tools/bmr-calculator" />);
    expect(screen.getByText("24.2")).toBeInTheDocument();
    expect(screen.getByText("सामान्य वज़न")).toBeInTheDocument();
    expect(screen.getByText(/अधिक वज़न/)).toBeInTheDocument();
  });
});

describe("BMR calculator", () => {
  it("default man 30/70/170 moderate: BMR 1,618, TDEE 2,507, HB 1,672, targets", () => {
    render(<BmrCalculator />);
    expect(screen.getByText(/1,618 kcal\/day/)).toBeInTheDocument();
    expect(screen.getAllByText(/2,507 kcal\/day/).length).toBeGreaterThan(0);
    expect(screen.getByText(/1,672 kcal\/day/)).toBeInTheDocument();
    expect(screen.getByText(/1,957 kcal\/day/)).toBeInTheDocument(); // lose 0.5 kg/week
    expect(screen.getByText(/3,057 kcal\/day/)).toBeInTheDocument(); // gain 0.5 kg/week
    expect(screen.getByText(/188 g\/day/)).toBeInTheDocument(); // protein, balanced
    expect(screen.queryByRole("button", { name: /shareable link/i })).toBeNull();
  });

  it("warns when the steady-loss target falls below the caution floor", () => {
    render(<BmrCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Female" }));
    fireEvent.change(screen.getAllByLabelText(/Weight/)[0], { target: { value: "45" } });
    fireEvent.change(screen.getByLabelText(/Activity level/), { target: { value: "sedentary" } });
    expect(screen.getByText(/below 1,200 kcal\/day/)).toBeInTheDocument();
  });

  it("Hindi labels render the same default BMR/TDEE", () => {
    render(<BmrCalculator labels={HINDI_HEALTH_LABELS} bmiHref="/hi/tools/bmi-calculator" />);
    expect(screen.getByText(/1,618 kcal\/दिन/)).toBeInTheDocument();
    expect(screen.getAllByText(/2,507 kcal\/दिन/).length).toBeGreaterThan(0);
  });
});

describe("health pages", () => {
  it("EN BMI page: both systems, ICMR-NIN disagreement, not medical advice", () => {
    const { container } = render(<BmiPage />);
    expect(container.textContent).toContain("24.2");
    expect(container.textContent).toContain("ICMR-NIN");
    expect(container.textContent).toContain("27.5");
    expect(container.textContent).toMatch(/not medical advice/i);
    expect(container.querySelector('a[href="/tools/bmr-calculator"]')).not.toBeNull();
    expect(container.querySelector('a[href="/tools/age-calculator"]')).not.toBeNull();
  });

  it("EN BMR page: Mifflin–St Jeor, floors, no crash diet", () => {
    const { container } = render(<BmrPage />);
    expect(container.textContent).toContain("Mifflin");
    expect(container.textContent).toContain("1,618");
    expect(container.textContent).toContain("2,507");
    expect(container.textContent).toMatch(/never crash/i);
    expect(container.querySelector('a[href="/tools/bmi-calculator"]')).not.toBeNull();
  });

  it("Hindi pages render with Hinglish blocks", () => {
    const bmi = render(<HindiBmiPage />);
    expect(bmi.container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(bmi.container.textContent).toContain("BMI kaise nikale");
    expect(bmi.container.textContent).toContain("24.2");
    bmi.unmount();
    const bmr = render(<HindiBmrPage />);
    expect(bmr.container.textContent).toContain("Roz kitni calorie chahiye");
    expect(bmr.container.textContent).toContain("2,507");
  });

  it("health hub lists both tools with YMYL framing", () => {
    const { container } = render(<HealthHubPage />);
    expect(container.querySelector('a[href="/tools/bmi-calculator"]')).not.toBeNull();
    expect(container.querySelector('a[href="/tools/bmr-calculator"]')).not.toBeNull();
    expect(container.textContent).toMatch(/not medical advice/i);
  });
});
