/**
 * Indian digit grouping for money inputs (UI/UX Batch 1, 22 Dec 2026).
 *
 * Display: 1000000 → "10,00,000". State stays the raw numeric string
 * ("1000000") so existing parsing, sliders and share-state URLs are
 * untouched — grouping is presentation only.
 */

/** Group the integer part Indian-style; keep sign and decimal part as typed. */
export function formatIndianGrouping(raw: string): string {
  if (raw === "" || raw === "-" || raw === "." || raw === "-.") return raw;
  const negative = raw.startsWith("-");
  const body = negative ? raw.slice(1) : raw;
  const dot = body.indexOf(".");
  const intPart = dot === -1 ? body : body.slice(0, dot);
  const decPart = dot === -1 ? null : body.slice(dot + 1);
  if (!/^\d*$/.test(intPart)) return raw;
  let grouped = intPart;
  if (intPart.length > 3) {
    const last3 = intPart.slice(-3);
    let rest = intPart.slice(0, -3);
    const parts: string[] = [];
    while (rest.length > 2) {
      parts.unshift(rest.slice(-2));
      rest = rest.slice(0, -2);
    }
    if (rest) parts.unshift(rest);
    grouped = [...parts, last3].join(",");
  }
  return (negative ? "-" : "") + grouped + (decPart === null ? "" : `.${decPart}`);
}

/**
 * Clean what the user typed/pasted into a raw numeric string, or null when
 * the edit contains characters a money amount cannot have (caller keeps the
 * previous value). Accepts commas, spaces and a leading ₹ from paste.
 */
export function parseMoneyInput(typed: string): string | null {
  const cleaned = typed.replace(/[₹,\s]/g, "");
  if (cleaned === "") return "";
  if (!/^-?\d*\.?\d*$/.test(cleaned)) return null;
  if (cleaned === "-" || cleaned === "." || cleaned === "-.") return cleaned;
  return cleaned;
}
