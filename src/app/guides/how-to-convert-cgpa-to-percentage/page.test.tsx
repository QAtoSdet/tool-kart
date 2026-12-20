import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import CgpaGuidePage from "./page";

describe("CGPA guide (explain intent)", () => {
  it("sends calculator-intent readers to the tool and board pages in one click, early", () => {
    render(<CgpaGuidePage />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "CGPA to Percentage Formula Explained: Why Every Board Differs",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Just need the number\? Use a calculator/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "CBSE CGPA calculator" })).toHaveAttribute(
      "href",
      "/tools/cgpa-to-percentage/cbse",
    );
    expect(screen.getByRole("link", { name: "VTU CGPA calculator" })).toHaveAttribute(
      "href",
      "/tools/cgpa-to-percentage/vtu",
    );
    expect(screen.getByRole("link", { name: "GTU CGPA calculator" })).toHaveAttribute(
      "href",
      "/tools/cgpa-to-percentage/gtu",
    );
    const toolLinks = screen.getAllByRole("link", {
      name: /CGPA to Percentage Calculator|CGPA to percentage calculator/,
    });
    expect(toolLinks.some((l) => l.getAttribute("href") === "/tools/cgpa-to-percentage")).toBe(
      true,
    );
  });
});
