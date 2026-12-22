"use client";

import { useEffect, useMemo, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Field, Input, Select } from "@/components/ui/Input";
import {
  PAYMENT_MODES,
  buildReceipts,
  defaultStartMonth,
  formatRupees,
  rentWarnings,
  type PaymentMode,
  type RentReceiptInput,
} from "@/lib/rent-receipt";

/** Every visible string, so the Hindi page reuses the same widget. */
export interface RentReceiptLabels {
  tenantName: string;
  landlordName: string;
  landlordPan: string;
  landlordPanHint: string;
  propertyAddress: string;
  landlordAddress: string;
  monthlyRent: string;
  paymentMode: string;
  modeBank: string;
  modeUpi: string;
  modeCheque: string;
  modeCash: string;
  startMonth: string;
  months: string;
  changeMonth: string;
  changedRent: string;
  startNumber: string;
  printPdf: string;
  saveDraft: string;
  draftSaved: string;
  clearDraft: string;
  draftPrivacy: string;
  noShareLink: string;
  honesty: string;
  warnPanRequired: string;
  warnPanInvalid: string;
  warnTds: string;
  warnStampCash: string;
  warnStamp: string;
  noteOldRegime: string;
  annualTotal: string;
  preview: string;
  placeholderTenant: string;
  placeholderLandlord: string;
  placeholderAddress: string;
}

export const ENGLISH_RENT_LABELS: RentReceiptLabels = {
  tenantName: "Tenant name (you)",
  landlordName: "Landlord name",
  landlordPan: "Landlord PAN (optional)",
  landlordPanHint:
    "Needed by your employer when yearly rent exceeds ₹1,00,000. Format-checked here only; never uploaded, never in a link.",
  propertyAddress: "Rented property address",
  landlordAddress: "Landlord address (optional)",
  monthlyRent: "Monthly rent (₹)",
  paymentMode: "Payment mode",
  modeBank: "Bank transfer (NEFT/IMPS)",
  modeUpi: "UPI",
  modeCheque: "Cheque",
  modeCash: "Cash",
  startMonth: "First month",
  months: "Number of receipts (1–12)",
  changeMonth: "Rent changes from month (optional)",
  changedRent: "New monthly rent (₹)",
  startNumber: "First receipt number",
  printPdf: "Print / Save as PDF",
  saveDraft: "Save draft on this device",
  draftSaved: "Draft saved in this browser.",
  clearDraft: "Clear draft",
  draftPrivacy:
    "Drafts are stored only in this browser (localStorage) — anyone using this device/browser can open them. Nothing is uploaded.",
  noShareLink:
    "There is deliberately no shareable link: names, PAN and addresses should never sit in a URL. Print or save the PDF instead.",
  honesty:
    "For rent you actually paid. A receipt is only valid once your landlord signs it. Generating a receipt for rent not paid, or signing for the landlord, is fraud.",
  warnPanRequired:
    "Yearly rent exceeds ₹1,00,000 and no landlord PAN is entered: your employer will ask for the landlord's PAN (or, if the landlord has no PAN, a declaration from the landlord with name and address).",
  warnPanInvalid: "Landlord PAN does not match the AAAAA9999A format — re-check each character.",
  warnTds:
    "Monthly rent exceeds ₹50,000: as tenant you may have to deduct TDS at 2% on the rent (tenant TDS rule) and deposit/report it — check the current provision or ask a CA before paying the full amount.",
  warnStampCash:
    "Cash rent above ₹5,000: affix a ₹1 revenue stamp in the box on each receipt and have the landlord sign across it — employers usually insist on this for cash receipts.",
  warnStamp:
    "Receipts above ₹5,000 carry ₹1 stamp duty (Indian Stamp Act): the box on each receipt is for a ₹1 revenue stamp signed across by the landlord, if your employer asks for stamped receipts.",
  noteOldRegime:
    "HRA exemption is available only in the old tax regime. In the new regime these receipts do not reduce tax — check the exempt amount first with the HRA calculator.",
  annualTotal: "Total rent for these receipts",
  preview: "Receipt preview (prints 2–3 per A4 page, cut on the dashed lines)",
  placeholderTenant: "Your full name",
  placeholderLandlord: "Landlord's full name",
  placeholderAddress: "Flat/house, street, city, PIN",
};

const DRAFT_KEY = "toolkart-rent-receipt-draft";

interface DraftState {
  tenantName: string;
  landlordName: string;
  landlordPan: string;
  propertyAddress: string;
  landlordAddress: string;
  monthlyRent: string;
  paymentMode: PaymentMode;
  startMonth: string;
  months: string;
  changeMonth: string;
  changedRent: string;
  startNumber: string;
}

const initialDraft = (): DraftState => ({
  tenantName: "",
  landlordName: "",
  landlordPan: "",
  propertyAddress: "",
  landlordAddress: "",
  monthlyRent: "15000",
  paymentMode: "bank-transfer",
  startMonth: defaultStartMonth(),
  months: "12",
  changeMonth: "",
  changedRent: "",
  startNumber: "1",
});

const num = (s: string) => {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const MODE_LABEL_EN: Record<PaymentMode, string> = {
  "bank-transfer": "bank transfer",
  upi: "UPI",
  cheque: "cheque",
  cash: "cash",
};

export function RentReceiptGenerator({ labels = ENGLISH_RENT_LABELS }: { labels?: RentReceiptLabels }) {
  const L = labels;
  const [d, setD] = useState<DraftState>(initialDraft);
  const [message, setMessage] = useState("");
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        setD({ ...initialDraft(), ...(JSON.parse(raw) as Partial<DraftState>) });
        setHasDraft(true);
      }
    } catch { /* private mode: drafts simply unavailable */ }
  }, []);

  const set = <K extends keyof DraftState>(key: K, value: DraftState[K]) =>
    setD((prev) => ({ ...prev, [key]: value }));

  const input: RentReceiptInput = {
    tenantName: d.tenantName,
    landlordName: d.landlordName,
    landlordPan: d.landlordPan.toUpperCase(),
    propertyAddress: d.propertyAddress,
    landlordAddress: d.landlordAddress,
    monthlyRent: num(d.monthlyRent),
    paymentMode: d.paymentMode,
    startMonth: d.startMonth || defaultStartMonth(),
    months: Math.min(12, Math.max(1, Math.floor(num(d.months)) || 1)),
    changeMonth: d.changeMonth,
    changedRent: num(d.changedRent),
    startNumber: Math.max(1, Math.floor(num(d.startNumber)) || 1),
  };

  const receipts = useMemo(() => buildReceipts(input), [JSON.stringify(input)]); // eslint-disable-line react-hooks/exhaustive-deps
  const warnings = rentWarnings(input, receipts);

  const saveDraft = () => {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
      setHasDraft(true);
      setMessage(L.draftSaved);
    } catch { /* ignore */ }
  };

  const clearDraft = () => {
    try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setHasDraft(false);
    setD(initialDraft());
    setMessage("");
  };

  const modeOptions: { value: PaymentMode; label: string }[] = [
    { value: "bank-transfer", label: L.modeBank },
    { value: "upi", label: L.modeUpi },
    { value: "cheque", label: L.modeCheque },
    { value: "cash", label: L.modeCash },
  ];
  void PAYMENT_MODES;

  const warnBox = "rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100";

  return (
    <div>
      <div className="invoice-editor">
        <p className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900 dark:border-red-700 dark:bg-red-950 dark:text-red-100">
          {L.honesty}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L.tenantName} htmlFor="rr-tenant">
            <Input id="rr-tenant" value={d.tenantName} placeholder={L.placeholderTenant} autoComplete="off"
              onChange={(e) => set("tenantName", e.target.value)} />
          </Field>
          <Field label={L.landlordName} htmlFor="rr-landlord">
            <Input id="rr-landlord" value={d.landlordName} placeholder={L.placeholderLandlord} autoComplete="off"
              onChange={(e) => set("landlordName", e.target.value)} />
          </Field>
          <Field label={L.landlordPan} htmlFor="rr-pan" hint={L.landlordPanHint}>
            <Input id="rr-pan" value={d.landlordPan} maxLength={10} autoComplete="off" placeholder="ABCDE1234F"
              onChange={(e) => set("landlordPan", e.target.value.toUpperCase())} />
          </Field>
          <Field label={L.monthlyRent} htmlFor="rr-rent">
            <Input money id="rr-rent" inputMode="numeric" value={d.monthlyRent}
              onChange={(e) => set("monthlyRent", e.target.value)} />
          </Field>
          <Field label={L.propertyAddress} htmlFor="rr-address">
            <Input id="rr-address" value={d.propertyAddress} placeholder={L.placeholderAddress} autoComplete="off"
              onChange={(e) => set("propertyAddress", e.target.value)} />
          </Field>
          <Field label={L.landlordAddress} htmlFor="rr-landlord-address">
            <Input id="rr-landlord-address" value={d.landlordAddress} autoComplete="off"
              onChange={(e) => set("landlordAddress", e.target.value)} />
          </Field>
          <Field label={L.paymentMode} htmlFor="rr-mode">
            <Select id="rr-mode" value={d.paymentMode} onChange={(e) => set("paymentMode", e.target.value as PaymentMode)}>
              {modeOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </Select>
          </Field>
          <Field label={L.startMonth} htmlFor="rr-start">
            <Input id="rr-start" type="month" value={d.startMonth}
              onChange={(e) => set("startMonth", e.target.value)} />
          </Field>
          <Field label={L.months} htmlFor="rr-months">
            <Input id="rr-months" inputMode="numeric" min={1} max={12} value={d.months}
              onChange={(e) => set("months", e.target.value)} />
          </Field>
          <Field label={L.startNumber} htmlFor="rr-number">
            <Input id="rr-number" inputMode="numeric" min={1} value={d.startNumber}
              onChange={(e) => set("startNumber", e.target.value)} />
          </Field>
          <Field label={L.changeMonth} htmlFor="rr-change-month">
            <Input id="rr-change-month" type="month" value={d.changeMonth}
              onChange={(e) => set("changeMonth", e.target.value)} />
          </Field>
          <Field label={L.changedRent} htmlFor="rr-changed-rent">
            <Input money id="rr-changed-rent" inputMode="numeric" value={d.changedRent}
              onChange={(e) => set("changedRent", e.target.value)} />
          </Field>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <p className="text-sm text-slate-700 dark:text-slate-200">
            {L.annualTotal}: <strong>{formatRupees(warnings.annualTotal)}</strong>
          </p>
          {warnings.panRequiredMissing && <p className={warnBox}>{L.warnPanRequired}</p>}
          {warnings.panInvalid && <p className={warnBox}>{L.warnPanInvalid}</p>}
          {warnings.tdsApplies && <p className={warnBox}>{L.warnTds}</p>}
          {warnings.cashAboveStampThreshold ? (
            <p className={warnBox}>{L.warnStampCash}</p>
          ) : warnings.stampApplies ? (
            <p className={warnBox}>{L.warnStamp}</p>
          ) : null}
          <p className="text-sm text-slate-600 dark:text-slate-300">{L.noteOldRegime}</p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button"
            onClick={() => { trackToolComplete("print"); window.print(); }}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">
            {L.printPdf}
          </button>
          <button type="button" onClick={saveDraft}
            className="rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800">
            {L.saveDraft}
          </button>
          {hasDraft && (
            <button type="button" onClick={clearDraft}
              className="rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800">
              {L.clearDraft}
            </button>
          )}
          {message && <span className="text-sm text-green-700 dark:text-green-400">{message}</span>}
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{L.draftPrivacy} {L.noShareLink}</p>
        <h2 className="mb-3 mt-8 text-lg font-semibold text-slate-900 dark:text-white">{L.preview}</h2>
      </div>

      <div className="invoice-print rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm sm:p-6">
        {receipts.map((r) => (
          <article key={r.number} className="rent-receipt border-b border-dashed border-slate-400 py-5 first:pt-0 last:border-b-0">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-base font-bold uppercase tracking-wide">Rent Receipt</h3>
              <div className="text-right text-sm">
                <p>Receipt No. {r.number}</p>
                <p>Date: {r.date}</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6">
              Received from <strong>{input.tenantName || "______________"}</strong> the sum of{" "}
              <strong>{formatRupees(r.amount)}</strong> ({r.amountWordsEn}) towards rent for the
              month of <strong>{r.monthLabel}</strong> for the property at{" "}
              {input.propertyAddress || "______________"}, paid by {MODE_LABEL_EN[input.paymentMode]}.
            </p>
            <p className="mt-1 text-sm leading-6">शब्दों में रकम: {r.amountWordsHi}</p>
            <div className="mt-5 flex items-end justify-between gap-6">
              <div className="text-sm">
                <p>Landlord: <strong>{input.landlordName || "______________"}</strong></p>
                {input.landlordAddress && <p>{input.landlordAddress}</p>}
                {input.landlordPan && <p>PAN: {input.landlordPan}</p>}
              </div>
              <div className="flex items-end gap-6">
                {r.needsStamp && (
                  <div className="flex h-16 w-20 items-center justify-center border border-dashed border-slate-500 text-center text-[10px] leading-tight text-slate-600">
                    Affix ₹1 revenue stamp
                  </div>
                )}
                <div className="text-center text-sm">
                  <div className="mb-1 h-10 w-44 border-b border-slate-700" />
                  <p>Landlord signature</p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
