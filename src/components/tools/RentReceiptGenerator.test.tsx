import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RentReceiptGenerator } from "./RentReceiptGenerator";
import { HINDI_RENT_LABELS } from "@/lib/rent-receipt-labels-hi";

describe("RentReceiptGenerator", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders 12 numbered receipts with words, stamp box and signature line", () => {
    const { container } = render(<RentReceiptGenerator />);
    const sheet = container.querySelector(".invoice-print") as HTMLElement;
    expect(sheet).not.toBeNull();
    expect(within(sheet).getAllByText("Rent Receipt")).toHaveLength(12);
    expect(sheet.textContent).toContain("Receipt No. 1");
    expect(sheet.textContent).toContain("Receipt No. 12");
    expect(sheet.textContent).toContain("Fifteen Thousand Rupees Only");
    expect(sheet.textContent).toContain("पंद्रह हज़ार रुपये मात्र");
    expect(within(sheet).getAllByText(/Affix ₹1 revenue stamp/)).toHaveLength(12);
    expect(within(sheet).getAllByText("Landlord signature")).toHaveLength(12);
    expect(screen.getByRole("button", { name: /Print \/ Save as PDF/ })).toBeInTheDocument();
  });

  it("shows PAN-required warning above ₹1L yearly and clears it with a valid PAN", () => {
    render(<RentReceiptGenerator />);
    // Default 12 × ₹15,000 = ₹1,80,000, no PAN.
    expect(screen.getByText(/Yearly rent exceeds ₹1,00,000/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Landlord PAN/), { target: { value: "ABCDE1234F" } });
    expect(screen.queryByText(/Yearly rent exceeds ₹1,00,000/)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Landlord PAN/), { target: { value: "XYZ" } });
    expect(screen.getByText(/does not match the AAAAA9999A format/)).toBeInTheDocument();
  });

  it("warns on tenant TDS above ₹50,000/month and cash stamp insistence", () => {
    render(<RentReceiptGenerator />);
    fireEvent.change(screen.getByLabelText(/Monthly rent/), { target: { value: "60000" } });
    expect(screen.getByText(/deduct TDS at 2%/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Monthly rent/), { target: { value: "15000" } });
    fireEvent.change(screen.getByLabelText("Payment mode"), { target: { value: "cash" } });
    expect(screen.getByText(/Cash rent above ₹5,000/)).toBeInTheDocument();
  });

  it("anti-fraud framing and no share link are pinned", () => {
    const { container } = render(<RentReceiptGenerator />);
    expect(screen.getByText(/only valid once your landlord signs it/)).toBeInTheDocument();
    expect(screen.getByText(/Generating a receipt for rent not paid/)).toBeInTheDocument();
    expect(screen.getByText(/deliberately no shareable link/)).toBeInTheDocument();
    // No share/copy-link button anywhere in the widget.
    const buttons = within(container).getAllByRole("button").map((b) => b.textContent ?? "");
    expect(buttons.some((t) => /share|copy link/i.test(t))).toBe(false);
  });

  it("draft saves to localStorage only and clear removes it", () => {
    render(<RentReceiptGenerator />);
    fireEvent.change(screen.getByLabelText(/Tenant name/), { target: { value: "Asha Verma" } });
    fireEvent.click(screen.getByRole("button", { name: /Save draft/ }));
    const raw = window.localStorage.getItem("toolkart-rent-receipt-draft");
    expect(raw).toContain("Asha Verma");
    fireEvent.click(screen.getByRole("button", { name: /Clear draft/ }));
    expect(window.localStorage.getItem("toolkart-rent-receipt-draft")).toBeNull();
  });

  it("Hindi labels render with drafted copy and English receipt document", () => {
    const { container } = render(<RentReceiptGenerator labels={HINDI_RENT_LABELS} />);
    expect(screen.getByLabelText(/किरायेदार का नाम/)).toBeInTheDocument();
    expect(screen.getByText(/धोखाधड़ी है/)).toBeInTheDocument();
    const sheet = container.querySelector(".invoice-print") as HTMLElement;
    expect(within(sheet).getAllByText("Rent Receipt")).toHaveLength(12);
    expect(sheet.textContent).toContain("पंद्रह हज़ार रुपये मात्र");
  });
});
