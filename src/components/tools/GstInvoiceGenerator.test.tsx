import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GstInvoiceGenerator } from "./GstInvoiceGenerator";
import { HINDI_INVOICE_LABELS } from "@/lib/gst-invoice-labels-hi";

function fillSellerBuyer() {
  fireEvent.change(screen.getByLabelText("Business name"), { target: { value: "Acme Studio" } });
  fireEvent.change(screen.getByLabelText("Buyer name"), { target: { value: "Beta Traders" } });
  const addresses = screen.getAllByLabelText("Address");
  fireEvent.change(addresses[0], { target: { value: "MG Road, Bengaluru" } });
  fireEvent.change(addresses[1], { target: { value: "FC Road, Pune" } });
}

describe("GstInvoiceGenerator", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders a printable tax invoice preview with totals and words", () => {
    const { container } = render(<GstInvoiceGenerator />);
    const sheet = container.querySelector(".invoice-print");
    expect(sheet).not.toBeNull();
    expect(within(sheet as HTMLElement).getByText("TAX INVOICE")).toBeInTheDocument();
    // Default item ₹1,000 at 18% intra-state.
    expect(sheet?.textContent).toContain("₹1,180.00");
    expect(sheet?.textContent).toContain("One Thousand One Hundred Eighty Rupees Only");
    expect(sheet?.textContent).toContain("CGST");
    expect(sheet?.textContent).toContain("SGST");
    expect(screen.getByRole("button", { name: /Print \/ Save as PDF/ })).toBeInTheDocument();
  });

  it("GSTIN entry validates checksum and derives the state", () => {
    render(<GstInvoiceGenerator />);
    const gstins = screen.getAllByLabelText(/GSTIN \(optional for buyer\)/);
    fireEvent.change(gstins[0], { target: { value: "27AAPFU0939F1ZV" } });
    expect(screen.getByText(/format and checksum look right/)).toBeInTheDocument();
    expect(screen.getAllByText(/Maharashtra/)[0]).toBeInTheDocument();
    expect((screen.getByLabelText("State", { selector: "#seller-state" }) as HTMLSelectElement).value).toBe("27");
    fireEvent.change(gstins[0], { target: { value: "27AAPFU0939F1Z9" } });
    expect(screen.getByText(/does not pass format\/checksum/)).toBeInTheDocument();
  });

  it("switching place of supply to another state switches CGST/SGST to IGST", () => {
    const { container } = render(<GstInvoiceGenerator />);
    fireEvent.change(screen.getByLabelText(/Place of supply/), { target: { value: "27" } });
    expect(screen.getByText(/inter-state supply: IGST/)).toBeInTheDocument();
    const sheet = container.querySelector(".invoice-print") as HTMLElement;
    expect(within(sheet).getAllByText("IGST").length).toBeGreaterThan(0);
    expect(sheet.textContent).toContain("Maharashtra (27)");
  });

  it("bill of supply (composition) charges no tax and prints the required words", () => {
    const { container } = render(<GstInvoiceGenerator />);
    fireEvent.change(screen.getByLabelText("Document type"), { target: { value: "bill-of-supply" } });
    const sheet = container.querySelector(".invoice-print") as HTMLElement;
    expect(within(sheet).getByText("BILL OF SUPPLY")).toBeInTheDocument();
    expect(sheet.textContent).toContain("Composition taxable person, not eligible to collect tax");
    expect(sheet.textContent).toContain("₹1,000.00");
    expect(sheet.textContent).not.toContain("₹1,180.00");
  });

  it("adds items and updates the total", () => {
    const { container } = render(<GstInvoiceGenerator />);
    fireEvent.click(screen.getByRole("button", { name: "+ Add item" }));
    fireEvent.change(screen.getByLabelText("Description 2"), { target: { value: "Hosting" } });
    fireEvent.change(screen.getAllByLabelText("Rate (₹)")[1], { target: { value: "500" } });
    const sheet = container.querySelector(".invoice-print") as HTMLElement;
    expect(sheet.textContent).toContain("Hosting");
    expect(sheet.textContent).toContain("₹1,770.00"); // (1000+500) * 1.18
  });

  it("tax-inclusive mode backs GST out of the rate", () => {
    const { container } = render(<GstInvoiceGenerator />);
    fireEvent.change(screen.getAllByLabelText("Rate (₹)")[0], { target: { value: "1180" } });
    fireEvent.change(screen.getByLabelText("Price mode"), { target: { value: "inclusive" } });
    const sheet = container.querySelector(".invoice-print") as HTMLElement;
    expect(sheet.textContent).toContain("₹1,000.00");
    expect(sheet.textContent).toContain("₹1,180.00");
  });

  it("saves and reloads a draft from localStorage only", () => {
    render(<GstInvoiceGenerator />);
    fillSellerBuyer();
    fireEvent.click(screen.getByRole("button", { name: /Save draft/ }));
    expect(screen.getByText(/Draft saved on this device/)).toBeInTheDocument();
    const raw = window.localStorage.getItem("toolkart-gst-invoice-drafts-v1");
    expect(raw).toContain("Acme Studio");
    fireEvent.click(screen.getByRole("button", { name: "Start new invoice" }));
    expect((screen.getByLabelText("Business name") as HTMLInputElement).value).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Load" }));
    expect((screen.getByLabelText("Business name") as HTMLInputElement).value).toBe("Acme Studio");
  });

  it("print button calls window.print", () => {
    const print = vi.fn();
    window.print = print;
    render(<GstInvoiceGenerator />);
    fireEvent.click(screen.getByRole("button", { name: /Print \/ Save as PDF/ }));
    expect(print).toHaveBeenCalled();
  });

  it("shows the Rule 46 checklist and e-invoice honesty note", () => {
    render(<GstInvoiceGenerator />);
    expect(screen.getByText("Rule 46 checklist")).toBeInTheDocument();
    expect(screen.getByText(/does not file e-invoices/)).toBeInTheDocument();
    expect(screen.getByText(/No shareable link is offered/)).toBeInTheDocument();
  });

  it("renders Hindi labels with the same totals", () => {
    const { container } = render(<GstInvoiceGenerator labels={HINDI_INVOICE_LABELS} />);
    expect(screen.getByLabelText("बिज़नेस का नाम")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /प्रिंट \/ PDF/ })).toBeInTheDocument();
    const sheet = container.querySelector(".invoice-print") as HTMLElement;
    expect(sheet.textContent).toContain("₹1,180.00");
  });
});
