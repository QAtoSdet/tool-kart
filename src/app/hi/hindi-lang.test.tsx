import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import HindiLayout from "./layout";

describe("Hindi layout language", () => {
  it("wraps Hindi content in lang=hi for SSR and screen readers", () => {
    const { container } = render(
      <HindiLayout>
        <p>हिंदी सामग्री</p>
      </HindiLayout>,
    );
    expect(container.querySelector('[lang="hi"]')).toBeTruthy();
    expect(container.textContent).toContain("हिंदी सामग्री");
  });
});
