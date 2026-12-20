import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { GstCalculator } from "./GstCalculator";

describe("GstCalculator", () => {
  it("defaults to CGST+SGST split with amount in words", () => {
    render(<GstCalculator />);
    expect(screen.getByText("CGST (9%)")).toBeInTheDocument();
    expect(screen.getByText("SGST (9%)")).toBeInTheDocument();
    expect(screen.getByText(/One Thousand One Hundred Eighty Rupees Only/)).toBeInTheDocument();
  });

  it("inter-state shows a single IGST line", () => {
    render(<GstCalculator />);
    fireEvent.click(screen.getByRole("button", { name: /To another state/ }));
    expect(screen.getByText("IGST (18%)")).toBeInTheDocument();
    expect(screen.queryByText("CGST (9%)")).not.toBeInTheDocument();
  });

  it("custom rate reveals its own input and calculates", () => {
    render(<GstCalculator />);
    fireEvent.change(screen.getByLabelText("GST rate"), { target: { value: "custom" } });
    fireEvent.change(screen.getByLabelText("Custom GST rate (%)"), { target: { value: "2.5" } });
    fireEvent.change(screen.getByLabelText("Amount (₹)"), { target: { value: "2000" } });
    expect(screen.getByText("₹2,050.00")).toBeInTheDocument();
  });

  it("invalid amount shows an explicit error, not silent zeros", () => {
    render(<GstCalculator />);
    fireEvent.change(screen.getByLabelText("Amount (₹)"), { target: { value: "0" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/greater than 0/i);
    expect(screen.queryByText("Invoice breakdown")).not.toBeInTheDocument();
  });

  it("links to the GST rates finder", () => {
    render(<GstCalculator />);
    expect(screen.getByRole("link", { name: /GST rates list by item/ })).toHaveAttribute(
      "href",
      "/guides/gst-rates-list-by-item",
    );
  });
});
