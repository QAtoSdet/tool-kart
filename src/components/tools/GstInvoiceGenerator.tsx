"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import QRCode from "qrcode";
import { Field, Input, Select } from "@/components/ui/Input";
import { formatPaise } from "@/components/tools/GstCalculator";
import {
  GST_STATES,
  INVOICE_TAX_RATES,
  INVOICE_UNITS,
  LEGACY_TAX_RATES,
  calculateInvoice,
  stateByCode,
  validateGstin,
  validateInvoiceNumber,
  type DocumentType,
  type InvoiceLineInput,
} from "@/lib/gst-invoice";
import { buildUpiPayload, isValidVpa } from "@/lib/qr-builders";
import { copyText } from "@/lib/share-state";

/** Every visible string, so the Hindi page reuses the same widget. */
export interface InvoiceLabels {
  docType: string;
  taxInvoice: string;
  billOfSupply: string;
  proforma: string;
  compositionNote: string;
  seller: string;
  buyer: string;
  businessName: string;
  buyerName: string;
  address: string;
  gstin: string;
  gstinHint: string;
  gstinValid: string;
  gstinInvalid: string;
  state: string;
  phone: string;
  email: string;
  invoiceNo: string;
  invoiceNoHint: string;
  invoiceDate: string;
  dueDate: string;
  placeOfSupply: string;
  placeOfSupplyHint: string;
  reverseCharge: string;
  yes: string;
  no: string;
  deliveryAddress: string;
  irn: string;
  irnHint: string;
  items: string;
  description: string;
  hsn: string;
  qty: string;
  unit: string;
  rate: string;
  discount: string;
  gstRate: string;
  cessRate: string;
  customRate: string;
  currentRates: string;
  legacyRates: string;
  addItem: string;
  removeItem: string;
  duplicateItem: string;
  taxInclusive: string;
  taxExclusive: string;
  priceMode: string;
  otherCharges: string;
  otherChargesRate: string;
  advancePaid: string;
  roundOff: string;
  theme: string;
  themeClassic: string;
  themeModern: string;
  themeMinimal: string;
  accent: string;
  logo: string;
  logoHint: string;
  signature: string;
  signatory: string;
  bankDetails: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  upiId: string;
  upiHint: string;
  terms: string;
  notes: string;
  printPdf: string;
  copySummary: string;
  copied: string;
  saveDraft: string;
  draftSaved: string;
  drafts: string;
  loadDraft: string;
  deleteDraft: string;
  newInvoice: string;
  draftPrivacy: string;
  noShareLink: string;
  checklist: string;
  warnCompositionInterState: string;
  warnSellerName: string;
  warnSellerGstin: string;
  warnInvoiceNo: string;
  warnBuyer: string;
  warnItems: string;
  warnHsn: string;
  allGood: string;
  supplyIntra: string;
  supplyInter: string;
  preview: string;
  billedTo: string;
  shipTo: string;
  amountWords: string;
  total: string;
  balanceDue: string;
  authorisedSignatory: string;
  forSeller: string;
  taxSummary: string;
  taxableValue: string;
  notAdvice: string;
  eInvoiceNote: string;
}

export const ENGLISH_INVOICE_LABELS: InvoiceLabels = {
  docType: "Document type",
  taxInvoice: "Tax Invoice",
  billOfSupply: "Bill of Supply (composition)",
  proforma: "Proforma Invoice",
  compositionNote:
    "Composition dealers issue a bill of supply and must not collect GST from the buyer, so no tax is charged below. The bill must carry the words “composition taxable person, not eligible to collect tax on supplies”.",
  seller: "Seller (supplier)",
  buyer: "Buyer (recipient)",
  businessName: "Business name",
  buyerName: "Buyer name",
  address: "Address",
  gstin: "GSTIN (optional for buyer)",
  gstinHint: "Format + checksum checked here only — verify the registration is active on gst.gov.in.",
  gstinValid: "GSTIN format and checksum look right",
  gstinInvalid: "GSTIN does not pass format/checksum — re-check each character",
  state: "State",
  phone: "Phone (optional)",
  email: "Email (optional)",
  invoiceNo: "Invoice number",
  invoiceNoHint: "Rule 46(b): max 16 characters — letters, numbers, “-” and “/” — unique for the financial year.",
  invoiceDate: "Invoice date",
  dueDate: "Due date (optional)",
  placeOfSupply: "Place of supply (state)",
  placeOfSupplyHint:
    "Defaults to the buyer's state. The legal place of supply depends on the supply (IGST Act) — confirm it for services, exports and bill-to/ship-to cases.",
  reverseCharge: "Tax payable on reverse charge?",
  yes: "Yes",
  no: "No",
  deliveryAddress: "Delivery address (if different)",
  irn: "IRN (only if already generated on an IRP)",
  irnHint:
    "This generator does not file e-invoices and cannot create an IRN. Paste one only if you obtained it from an Invoice Registration Portal.",
  items: "Items / services",
  description: "Description",
  hsn: "HSN / SAC",
  qty: "Qty",
  unit: "Unit",
  rate: "Rate (₹)",
  discount: "Discount %",
  gstRate: "GST %",
  cessRate: "Cess %",
  customRate: "Custom…",
  currentRates: "Current slabs (from 22 Sep 2025)",
  legacyRates: "Legacy 12/28% (old bills; some tobacco goods still on 28% + cess)",
  addItem: "+ Add item",
  removeItem: "Remove",
  duplicateItem: "Duplicate",
  taxInclusive: "Rates include GST",
  taxExclusive: "Rates exclude GST (added on top)",
  priceMode: "Price mode",
  otherCharges: "Other charges — freight/packing (₹, excl. GST)",
  otherChargesRate: "GST % on other charges",
  advancePaid: "Advance paid (₹)",
  roundOff: "Round total to nearest rupee",
  theme: "Invoice design",
  themeClassic: "Classic",
  themeModern: "Modern",
  themeMinimal: "Minimal",
  accent: "Accent colour",
  logo: "Business logo (optional)",
  logoHint: "Stays on this device; not saved in drafts, never uploaded.",
  signature: "Signature image (optional)",
  signatory: "Signatory name",
  bankDetails: "Payment details (optional)",
  bankName: "Bank & branch",
  accountNo: "Account number",
  ifsc: "IFSC",
  upiId: "UPI ID for payment QR (optional)",
  upiHint: "QR carries the balance due. Ask the payer to verify your name in their UPI app.",
  terms: "Terms & conditions",
  notes: "Notes",
  printPdf: "Print / Save as PDF",
  copySummary: "Copy summary",
  copied: "Copied!",
  saveDraft: "Save draft on this device",
  draftSaved: "Draft saved on this device.",
  drafts: "Saved drafts",
  loadDraft: "Load",
  deleteDraft: "Delete",
  newInvoice: "Start new invoice",
  draftPrivacy:
    "Drafts are stored only in this browser (localStorage) — anyone using this device/browser can open them. Logo and signature images are not saved.",
  noShareLink:
    "No shareable link is offered for invoices: business names, GSTINs and amounts must never sit in a URL. Send the printed/PDF invoice instead.",
  checklist: "Rule 46 checklist",
  warnCompositionInterState:
    "⚠ Composition dealers cannot make inter-state supplies: the place of supply is in a different state from the seller, so this bill of supply cannot be issued for this supply. Composition supplies must stay within your own state.",
  warnSellerName: "Add the seller name and address (Rule 46(a)).",
  warnSellerGstin: "Add a valid seller GSTIN for a tax invoice (Rule 46(a)).",
  warnInvoiceNo: "Invoice number must be ≤16 characters: letters, numbers, “-”, “/” (Rule 46(b)).",
  warnBuyer: "Add buyer name/address; GSTIN if registered (Rule 46(d)–(f)).",
  warnItems: "Add at least one item with quantity and rate.",
  warnHsn: "Add HSN/SAC codes — digits required depend on turnover (Rule 46(g)).",
  allGood: "Core Rule 46 particulars are filled. Still verify rates, place of supply and GSTIN status before issuing.",
  supplyIntra: "Seller state = place of supply, so this is an intra-state supply: CGST + {stateTax}.",
  supplyInter: "Seller state ≠ place of supply, so this is an inter-state supply: IGST.",
  preview: "Invoice preview (A4)",
  billedTo: "Billed to",
  shipTo: "Ship to / delivery address",
  amountWords: "Amount in words",
  total: "Total",
  balanceDue: "Balance due",
  authorisedSignatory: "Authorised signatory",
  forSeller: "For",
  taxSummary: "Tax summary",
  taxableValue: "Taxable value",
  notAdvice:
    "Free document generator, not tax advice and not government-approved. Verify GSTIN status, HSN/SAC, rate and place of supply before issuing; keep records as the law requires.",
  eInvoiceNote:
    "E-invoicing is mandatory for B2B invoices if aggregate turnover exceeded ₹5 crore in any financial year from 2017-18 (Notification 10/2023-Central Tax). Such invoices need an IRN from an IRP — this tool does not generate one.",
};

interface ItemState {
  description: string;
  hsn: string;
  qty: string;
  unit: string;
  rate: string;
  discount: string;
  taxRateChoice: string;
  customTaxRate: string;
  cessRate: string;
}

interface DraftData {
  docType: DocumentType;
  sellerName: string; sellerAddress: string; sellerGstin: string; sellerState: string;
  sellerPhone: string; sellerEmail: string;
  buyerName: string; buyerAddress: string; buyerGstin: string; buyerState: string;
  deliveryAddress: string;
  invoiceNo: string; invoiceDate: string; dueDate: string; placeOfSupply: string;
  reverseCharge: boolean; irn: string;
  items: ItemState[]; taxInclusive: boolean;
  otherCharges: string; otherChargesRate: string; advancePaid: string; roundOff: boolean;
  theme: string; accent: string; signatory: string;
  bankName: string; accountNo: string; ifsc: string; upiId: string;
  terms: string; notes: string;
}

const blankItem = (): ItemState => ({
  description: "", hsn: "", qty: "1", unit: "NOS", rate: "",
  discount: "0", taxRateChoice: "18", customTaxRate: "", cessRate: "0",
});

const initialDraft = (): DraftData => ({
  docType: "tax-invoice",
  sellerName: "", sellerAddress: "", sellerGstin: "", sellerState: "29",
  sellerPhone: "", sellerEmail: "",
  buyerName: "", buyerAddress: "", buyerGstin: "", buyerState: "29",
  deliveryAddress: "",
  invoiceNo: "INV/2026-27/001", invoiceDate: "", dueDate: "", placeOfSupply: "29",
  reverseCharge: false, irn: "",
  items: [{ ...blankItem(), description: "", rate: "1000" }],
  taxInclusive: false,
  otherCharges: "", otherChargesRate: "18", advancePaid: "", roundOff: true,
  theme: "modern", accent: "#1d4ed8", signatory: "",
  bankName: "", accountNo: "", ifsc: "", upiId: "",
  terms: "", notes: "",
});

const DRAFT_KEY = "toolkart-gst-invoice-drafts-v1";

interface SavedDraft { id: string; savedAt: string; name: string; data: DraftData }

const num = (s: string) => {
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
};

function readImage(file: File | undefined, set: (v: string) => void) {
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => set(String(reader.result ?? ""));
  reader.readAsDataURL(file);
}

export function GstInvoiceGenerator({ labels = ENGLISH_INVOICE_LABELS }: { labels?: InvoiceLabels }) {
  const L = labels;
  const [d, setD] = useState<DraftData>(initialDraft);
  const [logo, setLogo] = useState("");
  const [signatureImg, setSignatureImg] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [message, setMessage] = useState("");
  const posTouched = useRef(false);

  useEffect(() => {
    const today = new Date();
    const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setD((prev) => (prev.invoiceDate ? prev : { ...prev, invoiceDate: iso }));
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) setDrafts(JSON.parse(raw) as SavedDraft[]);
    } catch { /* private mode: drafts simply unavailable */ }
  }, []);

  const set = <K extends keyof DraftData>(key: K, value: DraftData[K]) =>
    setD((prev) => ({ ...prev, [key]: value }));

  const sellerGstin = useMemo(() => validateGstin(d.sellerGstin), [d.sellerGstin]);
  const buyerGstin = useMemo(() => validateGstin(d.buyerGstin), [d.buyerGstin]);
  const invoiceNoCheck = validateInvoiceNumber(d.invoiceNo);

  const onGstin = (who: "seller" | "buyer", value: string) => {
    const result = validateGstin(value);
    setD((prev) => {
      const next = { ...prev };
      if (who === "seller") {
        next.sellerGstin = value.toUpperCase();
        if (result.stateName) next.sellerState = result.stateCode;
      } else {
        next.buyerGstin = value.toUpperCase();
        if (result.stateName) {
          next.buyerState = result.stateCode;
          if (!posTouched.current) next.placeOfSupply = result.stateCode;
        }
      }
      return next;
    });
  };

  const lineInputs: InvoiceLineInput[] = d.items.map((it) => ({
    description: it.description,
    hsn: it.hsn,
    qty: num(it.qty),
    unit: it.unit,
    rate: num(it.rate),
    discountPercent: num(it.discount),
    taxRate: it.taxRateChoice === "custom" ? num(it.customTaxRate) : num(it.taxRateChoice),
    cessRate: num(it.cessRate),
    taxInclusive: d.taxInclusive,
  }));

  const totals = useMemo(
    () =>
      calculateInvoice(lineInputs, {
        documentType: d.docType,
        sellerStateCode: d.sellerState,
        placeOfSupplyCode: d.placeOfSupply,
        roundToRupee: d.roundOff,
        otherCharges: num(d.otherCharges),
        otherChargesTaxRate: num(d.otherChargesRate),
        advancePaid: num(d.advancePaid),
      }),
    // lineInputs rebuilt each render; depend on its JSON to avoid loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(lineInputs), d.docType, d.sellerState, d.placeOfSupply, d.roundOff, d.otherCharges, d.otherChargesRate, d.advancePaid],
  );

  const upiAmount = totals.balanceDue > 0 ? totals.balanceDue : totals.payable;
  useEffect(() => {
    let cancelled = false;
    if (!isValidVpa(d.upiId) || upiAmount <= 0) {
      setQrDataUrl("");
      return;
    }
    const payload = buildUpiPayload({
      vpa: d.upiId,
      name: d.sellerName || undefined,
      amount: upiAmount.toFixed(2),
      note: d.invoiceNo ? `Invoice ${d.invoiceNo}`.slice(0, 80) : undefined,
    });
    if (!payload.ok) { setQrDataUrl(""); return; }
    QRCode.toDataURL(payload.payload, { width: 220, margin: 1 })
      .then((url) => { if (!cancelled) setQrDataUrl(url); })
      .catch(() => { if (!cancelled) setQrDataUrl(""); });
    return () => { cancelled = true; };
  }, [d.upiId, d.sellerName, d.invoiceNo, upiAmount]);

  const warnings: string[] = [];
  if (!d.sellerName.trim() || !d.sellerAddress.trim()) warnings.push(L.warnSellerName);
  if (d.docType === "tax-invoice" && !sellerGstin.valid) warnings.push(L.warnSellerGstin);
  if (!invoiceNoCheck.valid) warnings.push(L.warnInvoiceNo);
  if (!d.buyerName.trim() || !d.buyerAddress.trim()) warnings.push(L.warnBuyer);
  if (!d.items.some((it) => num(it.qty) > 0 && num(it.rate) > 0)) warnings.push(L.warnItems);
  if (d.items.some((it) => it.description.trim() && !it.hsn.trim())) warnings.push(L.warnHsn);

  const persistDrafts = (next: SavedDraft[]) => {
    setDrafts(next);
    try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const saveDraft = () => {
    const entry: SavedDraft = {
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
      name: d.invoiceNo || "Invoice",
      data: d,
    };
    persistDrafts([entry, ...drafts].slice(0, 20));
    setMessage(L.draftSaved);
  };

  const copySummary = async () => {
    const lines = [
      `${d.docType === "bill-of-supply" ? "Bill of Supply" : d.docType === "proforma" ? "Proforma Invoice" : "Tax Invoice"} ${d.invoiceNo} dated ${d.invoiceDate}`,
      d.sellerName ? `Seller: ${d.sellerName}${d.sellerGstin ? ` (GSTIN ${d.sellerGstin})` : ""}` : "",
      d.buyerName ? `Buyer: ${d.buyerName}${d.buyerGstin ? ` (GSTIN ${d.buyerGstin})` : ""}` : "",
      `Taxable value: ${formatPaise(totals.taxable)}`,
      totals.cgst > 0 ? `CGST: ${formatPaise(totals.cgst)}` : "",
      totals.sgst > 0 ? `${totals.supply.stateTaxLabel}: ${formatPaise(totals.sgst)}` : "",
      totals.igst > 0 ? `IGST: ${formatPaise(totals.igst)}` : "",
      totals.cess > 0 ? `Cess: ${formatPaise(totals.cess)}` : "",
      `Total: ${formatPaise(totals.payable)} (${totals.amountInWords})`,
      totals.advancePaid > 0 ? `Balance due: ${formatPaise(totals.balanceDue)}` : "",
    ].filter(Boolean);
    if (await copyText(lines.join("\n"))) setMessage(L.copied);
  };

  const stateOptions = GST_STATES.map((s) => (
    <option key={s.code} value={s.code}>{s.code} — {s.name}</option>
  ));

  const gstinField = (who: "seller" | "buyer", value: string, result: typeof sellerGstin) => (
    <Field label={L.gstin} htmlFor={`${who}-gstin`} hint={L.gstinHint}>
      <Input
        id={`${who}-gstin`}
        value={value}
        maxLength={15}
        autoComplete="off"
        placeholder="29ABCDE1234F1ZW"
        onChange={(e) => onGstin(who, e.target.value)}
      />
      {value.trim() ? (
        <span className={result.valid ? "text-xs text-green-700 dark:text-green-400" : "text-xs text-red-600 dark:text-red-400"} role="status">
          {result.valid
            ? `${L.gstinValid} · ${result.stateCode} ${result.stateName} · PAN ${result.pan}`
            : L.gstinInvalid}
        </span>
      ) : null}
    </Field>
  );

  const docTitle =
    d.docType === "bill-of-supply" ? "BILL OF SUPPLY" : d.docType === "proforma" ? "PROFORMA INVOICE" : "TAX INVOICE";
  const showCess = totals.cess > 0 || d.items.some((it) => num(it.cessRate) > 0);
  const intra = totals.supply.kind === "intra";
  const accent = /^#[0-9a-f]{6}$/i.test(d.accent) ? d.accent : "#1d4ed8";

  const setItem = (idx: number, patch: Partial<ItemState>) =>
    setD((prev) => ({ ...prev, items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) }));

  return (
    <div className="flex flex-col gap-6">
      {/* ---------- Editor (never printed) ---------- */}
      <div className="invoice-editor flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={L.docType} htmlFor="doc-type">
            <Select id="doc-type" value={d.docType} onChange={(e) => set("docType", e.target.value as DocumentType)}>
              <option value="tax-invoice">{L.taxInvoice}</option>
              <option value="bill-of-supply">{L.billOfSupply}</option>
              <option value="proforma">{L.proforma}</option>
            </Select>
          </Field>
          <Field label={L.theme} htmlFor="theme">
            <Select id="theme" value={d.theme} onChange={(e) => set("theme", e.target.value)}>
              <option value="classic">{L.themeClassic}</option>
              <option value="modern">{L.themeModern}</option>
              <option value="minimal">{L.themeMinimal}</option>
            </Select>
          </Field>
          <Field label={L.accent} htmlFor="accent">
            <Input id="accent" type="color" value={accent} onChange={(e) => set("accent", e.target.value)} />
          </Field>
        </div>
        {d.docType === "bill-of-supply" ? (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{L.compositionNote}</p>
        ) : null}

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 font-semibold text-slate-900 dark:text-white">{L.seller}</legend>
          <Field label={L.businessName} htmlFor="seller-name">
            <Input id="seller-name" value={d.sellerName} onChange={(e) => set("sellerName", e.target.value)} autoComplete="organization" />
          </Field>
          {gstinField("seller", d.sellerGstin, sellerGstin)}
          <Field label={L.address} htmlFor="seller-address">
            <textarea id="seller-address" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800" rows={2} value={d.sellerAddress} onChange={(e) => set("sellerAddress", e.target.value)} />
          </Field>
          <div className="grid gap-4">
            <Field label={L.state} htmlFor="seller-state">
              <Select id="seller-state" value={d.sellerState} onChange={(e) => set("sellerState", e.target.value)}>{stateOptions}</Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={L.phone} htmlFor="seller-phone">
                <Input id="seller-phone" value={d.sellerPhone} onChange={(e) => set("sellerPhone", e.target.value)} autoComplete="tel" />
              </Field>
              <Field label={L.email} htmlFor="seller-email">
                <Input id="seller-email" type="email" value={d.sellerEmail} onChange={(e) => set("sellerEmail", e.target.value)} autoComplete="email" />
              </Field>
            </div>
          </div>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 font-semibold text-slate-900 dark:text-white">{L.buyer}</legend>
          <Field label={L.buyerName} htmlFor="buyer-name">
            <Input id="buyer-name" value={d.buyerName} onChange={(e) => set("buyerName", e.target.value)} />
          </Field>
          {gstinField("buyer", d.buyerGstin, buyerGstin)}
          <Field label={L.address} htmlFor="buyer-address">
            <textarea id="buyer-address" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800" rows={2} value={d.buyerAddress} onChange={(e) => set("buyerAddress", e.target.value)} />
          </Field>
          <div className="grid gap-4">
            <Field label={L.state} htmlFor="buyer-state">
              <Select
                id="buyer-state"
                value={d.buyerState}
                onChange={(e) => {
                  const v = e.target.value;
                  setD((prev) => ({ ...prev, buyerState: v, placeOfSupply: posTouched.current ? prev.placeOfSupply : v }));
                }}
              >{stateOptions}</Select>
            </Field>
            <Field label={L.deliveryAddress} htmlFor="delivery-address">
              <Input id="delivery-address" value={d.deliveryAddress} onChange={(e) => set("deliveryAddress", e.target.value)} />
            </Field>
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={L.invoiceNo} htmlFor="invoice-no" hint={L.invoiceNoHint}>
            <Input id="invoice-no" value={d.invoiceNo} maxLength={20} onChange={(e) => set("invoiceNo", e.target.value)} />
            {!invoiceNoCheck.valid ? <span className="text-xs text-red-600 dark:text-red-400">{L.warnInvoiceNo}</span> : null}
          </Field>
          <Field label={L.invoiceDate} htmlFor="invoice-date">
            <Input id="invoice-date" type="date" value={d.invoiceDate} onChange={(e) => set("invoiceDate", e.target.value)} />
          </Field>
          <Field label={L.dueDate} htmlFor="due-date">
            <Input id="due-date" type="date" value={d.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
          </Field>
          <Field label={L.placeOfSupply} htmlFor="place-of-supply" hint={L.placeOfSupplyHint}>
            <Select
              id="place-of-supply"
              value={d.placeOfSupply}
              onChange={(e) => { posTouched.current = true; set("placeOfSupply", e.target.value); }}
            >{stateOptions}</Select>
          </Field>
          <Field label={L.reverseCharge} htmlFor="reverse-charge">
            <Select id="reverse-charge" value={d.reverseCharge ? "yes" : "no"} onChange={(e) => set("reverseCharge", e.target.value === "yes")}>
              <option value="no">{L.no}</option>
              <option value="yes">{L.yes}</option>
            </Select>
          </Field>
          <Field label={L.priceMode} htmlFor="price-mode">
            <Select id="price-mode" value={d.taxInclusive ? "inclusive" : "exclusive"} onChange={(e) => set("taxInclusive", e.target.value === "inclusive")}>
              <option value="exclusive">{L.taxExclusive}</option>
              <option value="inclusive">{L.taxInclusive}</option>
            </Select>
          </Field>
        </div>
        <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900 dark:bg-blue-950/40 dark:text-blue-200" role="status">
          {intra
            ? L.supplyIntra.replace("{stateTax}", totals.supply.stateTaxLabel)
            : L.supplyInter}{" "}
          ({stateByCode(d.sellerState)?.name ?? d.sellerState} → {stateByCode(d.placeOfSupply)?.name ?? d.placeOfSupply})
        </p>
        {d.docType === "bill-of-supply" && d.placeOfSupply !== d.sellerState ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-900 dark:bg-red-950/40 dark:text-red-200" role="alert">
            {L.warnCompositionInterState}
          </p>
        ) : null}
        <Field label={L.irn} htmlFor="irn" hint={L.irnHint}>
          <Input id="irn" value={d.irn} onChange={(e) => set("irn", e.target.value.trim())} autoComplete="off" />
        </Field>

        <fieldset>
          <legend className="mb-2 font-semibold text-slate-900 dark:text-white">{L.items}</legend>
          <div className="flex flex-col gap-4">
            {d.items.map((it, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={`${L.description} ${idx + 1}`} htmlFor={`item-desc-${idx}`}>
                    <Input id={`item-desc-${idx}`} value={it.description} onChange={(e) => setItem(idx, { description: e.target.value })} />
                  </Field>
                  <Field label={L.hsn} htmlFor={`item-hsn-${idx}`}>
                    <Input id={`item-hsn-${idx}`} value={it.hsn} inputMode="numeric" onChange={(e) => setItem(idx, { hsn: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                  <Field label={L.qty} htmlFor={`item-qty-${idx}`}>
                    <Input id={`item-qty-${idx}`} type="number" min="0" step="any" value={it.qty} onChange={(e) => setItem(idx, { qty: e.target.value })} />
                  </Field>
                  <Field label={L.unit} htmlFor={`item-unit-${idx}`}>
                    <Select id={`item-unit-${idx}`} value={it.unit} onChange={(e) => setItem(idx, { unit: e.target.value })}>
                      {INVOICE_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                    </Select>
                  </Field>
                  <Field label={L.rate} htmlFor={`item-rate-${idx}`}>
                    <Input money id={`item-rate-${idx}`} type="number" min="0" step="any" value={it.rate} onChange={(e) => setItem(idx, { rate: e.target.value })} />
                  </Field>
                  <Field label={L.discount} htmlFor={`item-disc-${idx}`}>
                    <Input id={`item-disc-${idx}`} type="number" min="0" max="100" step="any" value={it.discount} onChange={(e) => setItem(idx, { discount: e.target.value })} />
                  </Field>
                  <Field label={L.gstRate} htmlFor={`item-gst-${idx}`}>
                    <Select id={`item-gst-${idx}`} value={it.taxRateChoice} onChange={(e) => setItem(idx, { taxRateChoice: e.target.value })}>
                      <optgroup label={L.currentRates}>
                        {INVOICE_TAX_RATES.map((r) => <option key={r} value={String(r)}>{r}%</option>)}
                      </optgroup>
                      <optgroup label={L.legacyRates}>
                        {LEGACY_TAX_RATES.map((r) => <option key={r} value={String(r)}>{r}%</option>)}
                      </optgroup>
                      <option value="custom">{L.customRate}</option>
                    </Select>
                  </Field>
                  {it.taxRateChoice === "custom" ? (
                    <Field label={`${L.gstRate} (custom)`} htmlFor={`item-gst-custom-${idx}`}>
                      <Input id={`item-gst-custom-${idx}`} type="number" min="0" step="any" value={it.customTaxRate} onChange={(e) => setItem(idx, { customTaxRate: e.target.value })} />
                    </Field>
                  ) : null}
                  <Field label={L.cessRate} htmlFor={`item-cess-${idx}`}>
                    <Input id={`item-cess-${idx}`} type="number" min="0" step="any" value={it.cessRate} onChange={(e) => setItem(idx, { cessRate: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {formatPaise(totals.lines[idx]?.total ?? 0)}
                  </span>
                  <span className="flex gap-2">
                    <button type="button" className="text-sm text-blue-600 underline" onClick={() => setD((p) => ({ ...p, items: [...p.items.slice(0, idx + 1), { ...p.items[idx] }, ...p.items.slice(idx + 1)] }))}>
                      {L.duplicateItem}
                    </button>
                    {d.items.length > 1 ? (
                      <button type="button" className="text-sm text-red-600 underline" onClick={() => setD((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))}>
                        {L.removeItem}
                      </button>
                    ) : null}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="mt-3 rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-300" onClick={() => setD((p) => ({ ...p, items: [...p.items, blankItem()] }))}>
            {L.addItem}
          </button>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-4">
          <Field label={L.otherCharges} htmlFor="other-charges">
            <Input money id="other-charges" type="number" min="0" step="any" value={d.otherCharges} onChange={(e) => set("otherCharges", e.target.value)} />
          </Field>
          <Field label={L.otherChargesRate} htmlFor="other-charges-rate">
            <Input id="other-charges-rate" type="number" min="0" step="any" value={d.otherChargesRate} onChange={(e) => set("otherChargesRate", e.target.value)} />
          </Field>
          <Field label={L.advancePaid} htmlFor="advance">
            <Input money id="advance" type="number" min="0" step="any" value={d.advancePaid} onChange={(e) => set("advancePaid", e.target.value)} />
          </Field>
          <label className="flex items-end gap-2 pb-2 text-sm text-slate-700 dark:text-slate-200">
            <input type="checkbox" checked={d.roundOff} onChange={(e) => set("roundOff", e.target.checked)} />
            {L.roundOff}
          </label>
        </div>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 font-semibold text-slate-900 dark:text-white">{L.bankDetails}</legend>
          <Field label={L.bankName} htmlFor="bank-name">
            <Input id="bank-name" value={d.bankName} onChange={(e) => set("bankName", e.target.value)} />
          </Field>
          <Field label={L.upiId} htmlFor="upi-id" hint={L.upiHint}>
            <Input id="upi-id" value={d.upiId} onChange={(e) => set("upiId", e.target.value.trim())} autoComplete="off" placeholder="business@okhdfcbank" />
          </Field>
          <Field label={L.accountNo} htmlFor="account-no">
            <Input id="account-no" value={d.accountNo} onChange={(e) => set("accountNo", e.target.value)} autoComplete="off" />
          </Field>
          <Field label={L.ifsc} htmlFor="ifsc">
            <Input id="ifsc" value={d.ifsc} onChange={(e) => set("ifsc", e.target.value.toUpperCase())} autoComplete="off" />
          </Field>
          <Field label={L.logo} htmlFor="logo" hint={L.logoHint}>
            <Input id="logo" type="file" accept="image/*" onChange={(e) => readImage(e.target.files?.[0], setLogo)} />
          </Field>
          <Field label={L.signature} htmlFor="signature-img">
            <Input id="signature-img" type="file" accept="image/*" onChange={(e) => readImage(e.target.files?.[0], setSignatureImg)} />
          </Field>
          <Field label={L.signatory} htmlFor="signatory">
            <Input id="signatory" value={d.signatory} onChange={(e) => set("signatory", e.target.value)} />
          </Field>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L.terms} htmlFor="terms">
            <textarea id="terms" rows={3} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800" value={d.terms} onChange={(e) => set("terms", e.target.value)} />
          </Field>
          <Field label={L.notes} htmlFor="notes">
            <textarea id="notes" rows={3} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800" value={d.notes} onChange={(e) => set("notes", e.target.value)} />
          </Field>
        </div>

        {d.docType === "tax-invoice" ? (
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <h2 className="font-semibold text-slate-900 dark:text-white">{L.checklist}</h2>
            {warnings.length ? (
              <ul className="mt-2 list-disc pl-5 text-sm text-amber-800 dark:text-amber-300">
                {warnings.map((w) => <li key={w}>{w}</li>)}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-green-700 dark:text-green-400">{L.allGood}</p>
            )}
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{L.eInvoiceNote}</p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => { trackToolComplete("print"); window.print(); }} className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">
            {L.printPdf}
          </button>
          <button type="button" onClick={copySummary} className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium dark:border-slate-600">
            {L.copySummary}
          </button>
          <button type="button" onClick={saveDraft} className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium dark:border-slate-600">
            {L.saveDraft}
          </button>
          <button
            type="button"
            onClick={() => { setD(initialDraft()); setLogo(""); setSignatureImg(""); posTouched.current = false; }}
            className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium dark:border-slate-600"
          >
            {L.newInvoice}
          </button>
        </div>
        {message ? <p role="status" className="text-sm text-green-700 dark:text-green-400">{message}</p> : null}
        <p className="text-xs text-slate-500 dark:text-slate-400">{L.draftPrivacy} {L.noShareLink}</p>

        {drafts.length ? (
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">{L.drafts}</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {drafts.map((dr) => (
                <li key={dr.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
                  <span>{dr.name} · {dr.savedAt.slice(0, 10)}</span>
                  <span className="flex gap-3">
                    <button type="button" className="text-blue-600 underline" onClick={() => setD({ ...initialDraft(), ...dr.data })}>{L.loadDraft}</button>
                    <button type="button" className="text-red-600 underline" onClick={() => persistDrafts(drafts.filter((x) => x.id !== dr.id))}>{L.deleteDraft}</button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {/* ---------- Printable invoice ---------- */}
      <div>
        <h2 className="invoice-editor mb-2 font-semibold text-slate-900 dark:text-white">{L.preview}</h2>
        <article
          className={`invoice-print bg-white text-slate-900 shadow-sm ${d.theme === "classic" ? "border-2 p-6 font-serif" : d.theme === "minimal" ? "p-6" : "rounded-xl border p-6"}`}
          style={d.theme === "classic" ? { borderColor: accent } : undefined}
          aria-label={docTitle}
        >
          <header
            className={d.theme === "modern" ? "-m-6 mb-6 p-6 text-white" : "mb-6 flex items-start justify-between gap-4 border-b pb-4"}
            style={d.theme === "modern" ? { backgroundColor: accent } : d.theme === "minimal" ? { borderColor: accent } : undefined}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" className="max-h-16 max-w-32 object-contain" />
                ) : null}
                <div>
                  <p className="text-xl font-bold">{d.sellerName || "Your Business"}</p>
                  {d.sellerAddress ? <p className="whitespace-pre-line text-sm opacity-90">{d.sellerAddress}</p> : null}
                  <p className="text-sm opacity-90">
                    {[d.sellerGstin ? `GSTIN: ${d.sellerGstin}` : "", d.sellerPhone, d.sellerEmail].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold tracking-wide">{docTitle}</p>
                <p className="text-sm">No: {d.invoiceNo || "—"}</p>
                <p className="text-sm">Date: {d.invoiceDate || "—"}</p>
                {d.dueDate ? <p className="text-sm">Due: {d.dueDate}</p> : null}
              </div>
            </div>
          </header>

          {d.docType === "bill-of-supply" ? (
            <p className="mb-4 text-sm font-medium">
              Composition taxable person, not eligible to collect tax on supplies.
            </p>
          ) : null}

          <div className="mb-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: accent }}>{L.billedTo}</p>
              <p className="font-semibold">{d.buyerName || "—"}</p>
              {d.buyerAddress ? <p className="whitespace-pre-line text-sm">{d.buyerAddress}</p> : null}
              <p className="text-sm">
                {d.buyerGstin ? `GSTIN: ${d.buyerGstin} · ` : ""}
                {stateByCode(d.buyerState)?.name} ({d.buyerState})
              </p>
              {d.deliveryAddress ? (
                <p className="mt-2 text-sm"><span className="font-medium">{L.shipTo}:</span> {d.deliveryAddress}</p>
              ) : null}
            </div>
            <dl className="text-sm">
              <div className="flex justify-between gap-4"><dt>Place of supply</dt><dd className="font-medium">{stateByCode(d.placeOfSupply)?.name} ({d.placeOfSupply})</dd></div>
              <div className="flex justify-between gap-4"><dt>Reverse charge</dt><dd className="font-medium">{d.reverseCharge ? "Yes" : "No"}</dd></div>
              {d.irn ? <div className="mt-1 break-all"><dt className="inline">IRN: </dt><dd className="inline font-mono text-xs">{d.irn}</dd></div> : null}
            </dl>
          </div>

          <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr style={d.theme === "minimal" ? { borderBottom: `2px solid ${accent}` } : { backgroundColor: accent, color: "#fff" }}>
                  <th className="p-2 text-left">#</th>
                  <th className="p-2 text-left">{L.description}</th>
                  <th className="p-2 text-left">HSN/SAC</th>
                  <th className="p-2 text-right">{L.qty}</th>
                  <th className="p-2 text-right">{L.rate}</th>
                  <th className="p-2 text-right">{L.taxableValue}</th>
                  {d.docType !== "bill-of-supply" ? (
                    intra ? (
                      <>
                        <th className="p-2 text-right">CGST</th>
                        <th className="p-2 text-right">{totals.supply.stateTaxLabel}</th>
                      </>
                    ) : (
                      <th className="p-2 text-right">IGST</th>
                    )
                  ) : null}
                  {showCess ? <th className="p-2 text-right">Cess</th> : null}
                  <th className="p-2 text-right">{L.total}</th>
                </tr>
              </thead>
              <tbody>
                {totals.lines.map((l, i) => (
                  <tr key={i} className="border-b border-slate-200">
                    <td className="p-2">{i + 1}</td>
                    <td className="p-2">
                      {l.description || "—"}
                      {l.discount > 0 ? <span className="block text-xs text-slate-500">Discount {formatPaise(l.discount)}</span> : null}
                    </td>
                    <td className="p-2">{l.hsn || "—"}</td>
                    <td className="p-2 text-right">{l.qty} {l.unit}</td>
                    <td className="p-2 text-right">{formatPaise(l.rate)}</td>
                    <td className="p-2 text-right">{formatPaise(l.taxable)}</td>
                    {d.docType !== "bill-of-supply" ? (
                      intra ? (
                        <>
                          <td className="p-2 text-right">{formatPaise(l.cgst)}<span className="block text-xs text-slate-500">{(l.taxRate / 2).toFixed(2).replace(/\.?0+$/, "")}%</span></td>
                          <td className="p-2 text-right">{formatPaise(l.sgst)}<span className="block text-xs text-slate-500">{(l.taxRate / 2).toFixed(2).replace(/\.?0+$/, "")}%</span></td>
                        </>
                      ) : (
                        <td className="p-2 text-right">{formatPaise(l.igst)}<span className="block text-xs text-slate-500">{l.taxRate}%</span></td>
                      )
                    ) : null}
                    {showCess ? <td className="p-2 text-right">{formatPaise(l.cess)}</td> : null}
                    <td className="p-2 text-right font-medium">{formatPaise(l.total)}</td>
                  </tr>
                ))}
                {totals.otherChargesTaxable > 0 ? (
                  <tr className="border-b border-slate-200">
                    <td className="p-2">{totals.lines.length + 1}</td>
                    <td className="p-2">Other charges (freight/packing)</td>
                    <td className="p-2">—</td>
                    <td className="p-2 text-right">1</td>
                    <td className="p-2 text-right">{formatPaise(totals.otherChargesTaxable)}</td>
                    <td className="p-2 text-right">{formatPaise(totals.otherChargesTaxable)}</td>
                    {d.docType !== "bill-of-supply" ? (
                      intra ? (
                        <>
                          <td className="p-2 text-right">{formatPaise(totals.otherChargesTax / 2)}</td>
                          <td className="p-2 text-right">{formatPaise(totals.otherChargesTax - totals.otherChargesTax / 2)}</td>
                        </>
                      ) : (
                        <td className="p-2 text-right">{formatPaise(totals.otherChargesTax)}</td>
                      )
                    ) : null}
                    {showCess ? <td className="p-2 text-right">{formatPaise(0)}</td> : null}
                    <td className="p-2 text-right font-medium">{formatPaise(totals.otherChargesTaxable + totals.otherChargesTax)}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="text-sm">
              <p><span className="font-medium">{L.amountWords}:</span> {totals.amountInWords}</p>
              {d.docType !== "bill-of-supply" && totals.taxSummary.length ? (
                <table className="mt-4 w-full border-collapse text-xs">
                  <caption className="pb-1 text-left font-semibold">{L.taxSummary}</caption>
                  <thead>
                    <tr className="border-b">
                      <th className="p-1 text-left">GST %</th>
                      <th className="p-1 text-right">{L.taxableValue}</th>
                      {intra ? <><th className="p-1 text-right">CGST</th><th className="p-1 text-right">{totals.supply.stateTaxLabel}</th></> : <th className="p-1 text-right">IGST</th>}
                      {showCess ? <th className="p-1 text-right">Cess</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {totals.taxSummary.map((r) => (
                      <tr key={r.rate} className="border-b border-slate-100">
                        <td className="p-1">{r.rate}%</td>
                        <td className="p-1 text-right">{formatPaise(r.taxable)}</td>
                        {intra ? <><td className="p-1 text-right">{formatPaise(r.cgst)}</td><td className="p-1 text-right">{formatPaise(r.sgst)}</td></> : <td className="p-1 text-right">{formatPaise(r.igst)}</td>}
                        {showCess ? <td className="p-1 text-right">{formatPaise(r.cess)}</td> : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              {(d.bankName || d.accountNo || d.ifsc) ? (
                <p className="mt-4">
                  <span className="font-medium">{L.bankDetails}:</span><br />
                  {[d.bankName, d.accountNo ? `A/c ${d.accountNo}` : "", d.ifsc ? `IFSC ${d.ifsc}` : ""].filter(Boolean).join(" · ")}
                </p>
              ) : null}
              {qrDataUrl ? (
                <div className="mt-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrDataUrl} alt={`UPI payment QR for ${formatPaise(upiAmount)}`} width={140} height={140} />
                  <p className="text-xs">Scan to pay {formatPaise(upiAmount)} via UPI ({d.upiId})</p>
                </div>
              ) : null}
            </div>
            <dl className="text-sm">
              <div className="flex justify-between py-1"><dt>{L.taxableValue}</dt><dd>{formatPaise(totals.taxable)}</dd></div>
              {totals.discount > 0 ? <div className="flex justify-between py-1"><dt>Discount (included above)</dt><dd>−{formatPaise(totals.discount)}</dd></div> : null}
              {totals.cgst > 0 ? <div className="flex justify-between py-1"><dt>CGST</dt><dd>{formatPaise(totals.cgst)}</dd></div> : null}
              {totals.sgst > 0 ? <div className="flex justify-between py-1"><dt>{totals.supply.stateTaxLabel}</dt><dd>{formatPaise(totals.sgst)}</dd></div> : null}
              {totals.igst > 0 ? <div className="flex justify-between py-1"><dt>IGST</dt><dd>{formatPaise(totals.igst)}</dd></div> : null}
              {totals.cess > 0 ? <div className="flex justify-between py-1"><dt>Cess</dt><dd>{formatPaise(totals.cess)}</dd></div> : null}
              {totals.roundOff !== 0 ? <div className="flex justify-between py-1"><dt>Round off</dt><dd>{totals.roundOff > 0 ? "+" : "−"}{formatPaise(Math.abs(totals.roundOff))}</dd></div> : null}
              <div className="flex justify-between border-t-2 py-2 text-base font-bold" style={{ borderColor: accent }}>
                <dt>{L.total}</dt><dd>{formatPaise(totals.payable)}</dd>
              </div>
              {totals.advancePaid > 0 ? (
                <>
                  <div className="flex justify-between py-1"><dt>{L.advancePaid}</dt><dd>−{formatPaise(totals.advancePaid)}</dd></div>
                  <div className="flex justify-between py-1 font-semibold"><dt>{L.balanceDue}</dt><dd>{formatPaise(totals.balanceDue)}</dd></div>
                </>
              ) : null}
            </dl>
          </div>

          {(d.terms || d.notes) ? (
            <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              {d.terms ? <p className="whitespace-pre-line"><span className="font-medium">{L.terms}:</span><br />{d.terms}</p> : null}
              {d.notes ? <p className="whitespace-pre-line"><span className="font-medium">{L.notes}:</span><br />{d.notes}</p> : null}
            </div>
          ) : null}

          <footer className="mt-10 flex items-end justify-between gap-6">
            <p className="text-xs text-slate-500">Generated with Tool-Kart GST Invoice Generator — verify before issuing.</p>
            <div className="text-right text-sm">
              <p>{L.forSeller} {d.sellerName || "—"}</p>
              {signatureImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={signatureImg} alt="" className="ml-auto max-h-16 object-contain" />
              ) : (
                <div className="h-14" />
              )}
              <p className="border-t border-slate-300 pt-1">
                {d.signatory ? `${d.signatory} · ` : ""}{L.authorisedSignatory}
              </p>
            </div>
          </footer>
        </article>
        <p className="invoice-editor mt-3 text-xs text-slate-500 dark:text-slate-400">{L.notAdvice}</p>
      </div>
    </div>
  );
}
