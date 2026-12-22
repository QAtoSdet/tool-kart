"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Field, Input, Select } from "@/components/ui/Input";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  calculateGst,
  amountInWords,
  GST_RATES,
  OLD_GST_RATES,
  type GstMode,
  type GstSupplyType,
} from "@/lib/gst";
import { copyText, enumParam, numericParam, shareUrl } from "@/lib/share-state";

/** Every visible string, so the Hindi page can reuse the widget. */
export interface GstLabels {
  amount: string;
  rate: string;
  currentRates: string;
  oldRates: string;
  customRate: string;
  customRateLabel: string;
  mode: string;
  add: string;
  remove: string;
  supply: string;
  intra: string;
  inter: string;
  base: string;
  totalGst: string;
  total: string;
  amountWords: string;
  invoiceHeading: string;
  copyTotal: string;
  copyInvoice: string;
  copied: string;
  finderLink: string;
  errorAmount: string;
  errorRate: string;
  notAdvice: string;
  copyLink: string;
  shareNote: string;
}

export const ENGLISH_GST_LABELS: GstLabels = {
  amount: "Amount (₹)",
  rate: "GST rate",
  currentRates: "Current rates (from 22 Sep 2025)",
  oldRates: "Old rates (bills before 22 Sep 2025)",
  customRate: "Custom rate…",
  customRateLabel: "Custom GST rate (%)",
  mode: "Mode",
  add: "Add GST (exclusive)",
  remove: "Remove GST (inclusive)",
  supply: "Supply type",
  intra: "Within same state (CGST + SGST)",
  inter: "To another state (IGST)",
  base: "Base amount",
  totalGst: "Total GST",
  total: "Total amount",
  amountWords: "Amount in words",
  invoiceHeading: "Invoice breakdown",
  copyTotal: "Copy total",
  copyInvoice: "Copy invoice breakdown",
  copied: "Copied!",
  finderLink: "Not sure of the rate? Check the GST rates list by item",
  errorAmount: "Enter an amount greater than 0.",
  errorRate: "Enter a GST rate between 0 and 100.",
  notAdvice:
    "Calculation aid only, not tax advice. Confirm the rate and place-of-supply rules for your item before invoicing.",
  copyLink: "Copy shareable link",
  shareNote: "The link contains only the amount, rate and options above — nothing else.",
};

/** Rupees with paise, Indian grouping — invoice lines must reconcile to the paisa. */
export function formatPaise(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-slate-600 dark:text-slate-400">{label}</span>
      <span
        className={
          strong
            ? "text-lg font-bold text-blue-600 dark:text-blue-400"
            : "font-medium text-slate-900 dark:text-white"
        }
      >
        {value}
      </span>
    </div>
  );
}

export function GstCalculator({
  labels = ENGLISH_GST_LABELS,
  finderHref = "/guides/gst-rates-list-by-item",
}: {
  labels?: GstLabels;
  finderHref?: string;
}) {
  const [amount, setAmount] = useState("1000");
  const [rateChoice, setRateChoice] = useState("18");
  const [customRate, setCustomRate] = useState("");
  const [mode, setMode] = useState<GstMode>("add");
  const [supplyType, setSupplyType] = useState<GstSupplyType>("intra");
  const [linkCopied, setLinkCopied] = useState(false);

  // Shareable state (Batch 9): reopen with the sender's inputs. Only the
  // numbers/options typed here go in the link; history is never auto-written.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const amt = numericParam(q, "amt");
    if (amt) setAmount(amt);
    const rateParam = numericParam(q, "rate");
    if (rateParam) {
      if ([...GST_RATES, ...OLD_GST_RATES].some((r) => String(r) === rateParam)) {
        setRateChoice(rateParam);
      } else {
        setRateChoice("custom");
        setCustomRate(rateParam);
      }
    }
    const m = enumParam(q, "mode", ["add", "remove"] as const);
    if (m) setMode(m);
    const supply = enumParam(q, "supply", ["intra", "inter"] as const);
    if (supply) setSupplyType(supply);
  }, []);

  const copyLink = async () => {
    const ok = await copyText(
      shareUrl({ amt: amount, rate: String(rate), mode, supply: supplyType }),
    );
    setLinkCopied(ok);
  };

  const rate = rateChoice === "custom" ? Number(customRate) : Number(rateChoice);

  const { result, error } = useMemo(() => {
    if (!amount || (rateChoice === "custom" && !customRate)) return { result: null, error: null };
    const a = Number(amount);
    if (!(a > 0)) return { result: null, error: labels.errorAmount };
    if (!(rate >= 0) || rate > 100) return { result: null, error: labels.errorRate };
    return { result: calculateGst({ amount: a, ratePercent: rate, mode, supplyType }), error: null };
  }, [amount, rate, rateChoice, customRate, mode, supplyType, labels]);

  const halfRate = rate / 2;
  const taxLines = result
    ? supplyType === "inter"
      ? [{ label: `IGST (${rate}%)`, value: result.igst }]
      : [
          { label: `CGST (${halfRate}%)`, value: result.cgst },
          { label: `SGST (${halfRate}%)`, value: result.sgst },
        ]
    : [];

  const invoiceText = result
    ? [
        `${labels.base}: ${formatPaise(result.base)}`,
        ...taxLines.map((l) => `${l.label}: ${formatPaise(l.value)}`),
        `${labels.totalGst}: ${formatPaise(result.gst)}`,
        `${labels.total}: ${formatPaise(result.total)}`,
        `${labels.amountWords}: ${amountInWords(result.total)}`,
      ].join("\n")
    : "";

  const toggleBtn = (active: boolean) =>
    "inline-flex min-h-11 items-center rounded-full px-3 py-1.5 text-sm font-medium " +
    (active
      ? "bg-blue-600 text-white dark:bg-blue-500"
      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={labels.amount} htmlFor="amount">
          <Input
            id="amount"
            money
            min={0}
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        <Field label={labels.rate} htmlFor="rate">
          <Select id="rate" value={rateChoice} onChange={(e) => setRateChoice(e.target.value)}>
            <optgroup label={labels.currentRates}>
              {GST_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}%
                </option>
              ))}
            </optgroup>
            <optgroup label={labels.oldRates}>
              {OLD_GST_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}%
                </option>
              ))}
            </optgroup>
            <option value="custom">{labels.customRate}</option>
          </Select>
        </Field>
        <Field label={labels.mode} htmlFor="mode">
          <Select id="mode" value={mode} onChange={(e) => setMode(e.target.value as GstMode)}>
            <option value="add">{labels.add}</option>
            <option value="remove">{labels.remove}</option>
          </Select>
        </Field>
      </div>

      {rateChoice === "custom" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={labels.customRateLabel} htmlFor="custom-rate">
            <Input
              id="custom-rate"
              type="number"
              min={0}
              max={100}
              step="0.01"
              inputMode="decimal"
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
            />
          </Field>
        </div>
      ) : null}

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">{labels.supply}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={supplyType === "intra"}
            className={toggleBtn(supplyType === "intra")}
            onClick={() => setSupplyType("intra")}
          >
            {labels.intra}
          </button>
          <button
            type="button"
            aria-pressed={supplyType === "inter"}
            className={toggleBtn(supplyType === "inter")}
            onClick={() => setSupplyType("inter")}
          >
            {labels.inter}
          </button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}

      {result ? (
        <div aria-live="polite" className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{labels.invoiceHeading}</h2>
          <div className="divide-y divide-slate-100 rounded-lg bg-slate-50 px-4 dark:divide-slate-700 dark:bg-slate-800/60">
            <Row label={labels.base} value={formatPaise(result.base)} />
            {taxLines.map((l) => (
              <Row key={l.label} label={l.label} value={formatPaise(l.value)} />
            ))}
            <Row label={labels.totalGst} value={formatPaise(result.gst)} />
            <Row label={labels.total} value={formatPaise(result.total)} strong />
            <div className="py-2">
              <span className="text-sm text-slate-600 dark:text-slate-400">{labels.amountWords}: </span>
              <span className="font-medium text-slate-900 dark:text-white">{amountInWords(result.total)}</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <CopyButton value={formatPaise(result.total)} label={labels.copyTotal} copiedLabel={labels.copied} />
            <CopyButton value={invoiceText} label={labels.copyInvoice} copiedLabel={labels.copied} />
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {linkCopied ? labels.copied : labels.copyLink}
            </button>
          </div>
          <p className="text-right text-xs text-slate-500 dark:text-slate-400">{labels.shareNote}</p>
        </div>
      ) : null}

      <p className="text-sm">
        <Link href={finderHref} className="text-blue-600 underline dark:text-blue-400">
          {labels.finderLink}
        </Link>
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{labels.notAdvice}</p>
    </div>
  );
}
