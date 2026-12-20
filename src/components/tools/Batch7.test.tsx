import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PasswordGenerator } from "./PasswordGenerator";
import { WordCounter } from "./WordCounter";

describe("PasswordGenerator (Batch 7)", () => {
  it("shows exact entropy bits for the default 16-char all-sets password", () => {
    render(<PasswordGenerator />);
    // 16 × log2(85) = 102.6 bits
    expect(screen.getByText(/102\.6 bits of entropy/)).toBeInTheDocument();
    expect(screen.getByText(/Very strong/)).toBeInTheDocument();
  });

  it("passphrase mode: 6 words + number entropy and shape", async () => {
    const user = userEvent.setup();
    render(<PasswordGenerator />);
    await user.click(screen.getByRole("tab", { name: /passphrase/i }));
    // 6×8 + log2(10) = 51.3 bits
    expect(screen.getByText(/51\.3 bits of entropy/)).toBeInTheDocument();
    expect(screen.getByText(/Capitalising and the separator add no entropy/)).toBeInTheDocument();
  });

  it("bulk generate produces a list", async () => {
    const user = userEvent.setup();
    render(<PasswordGenerator />);
    await user.click(screen.getByRole("button", { name: /generate list/i }));
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
  });
});

describe("WordCounter (Batch 7)", () => {
  it("counts Hindi text with danda sentences and shows density", async () => {
    const user = userEvent.setup();
    render(<WordCounter />);
    const box = screen.getByLabelText("Text to analyze");
    await user.click(box);
    await user.paste("भारत एक बड़ा देश है। भारत की राजधानी दिल्ली है।");
    expect(screen.getByText("भारत", { selector: "td" })).toBeInTheDocument();
    expect(screen.getByText(/English formulas do not apply/)).toBeInTheDocument();
  });

  it("shows readability, limits and case conversion for English", async () => {
    const user = userEvent.setup();
    render(<WordCounter />);
    const box = screen.getByLabelText("Text to analyze");
    await user.click(box);
    await user.paste("The cat sat on the mat. The dog ran in the sun. We had fun all day long today.");
    expect(screen.getByText(/Reading ease/)).toBeInTheDocument();
    expect(screen.getByText(/X \(Twitter\) post/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "UPPERCASE" }));
    expect(box).toHaveValue(
      "THE CAT SAT ON THE MAT. THE DOG RAN IN THE SUN. WE HAD FUN ALL DAY LONG TODAY.",
    );
  });
});
