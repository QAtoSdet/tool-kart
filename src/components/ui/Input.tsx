import { cn } from "@/lib/cn";
import { formatIndianGrouping, parseMoneyInput } from "@/lib/money-input";

const inputBase =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /**
   * Money amount: displays Indian digit grouping (10,00,000) while the
   * value/onChange contract stays the raw numeric string, so parsing,
   * sliders and share-state URLs are unchanged. Renders type="text" with
   * inputMode="decimal" (type="number" cannot show commas).
   */
  money?: boolean;
}

export const Input = (props: InputProps) => {
  const { className, money, value, onChange, type, min, max, step, ...rest } = props;
  void min; void max; void step;
  if (!money) {
    return <input className={cn(inputBase, className)} type={type} min={min} max={max} step={step} value={value} onChange={onChange} {...rest} />;
  }
  const raw = value === undefined || value === null ? "" : String(value);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseMoneyInput(e.target.value);
    if (parsed === null) return; // invalid character: keep previous value
    const el = e.target;
    const caret = el.selectionStart ?? el.value.length;
    const digitsBeforeCaret = el.value.slice(0, caret).replace(/[^\d.]/g, "").length;
    // Emit the raw string through the existing onChange contract.
    const event = {
      ...e,
      target: { ...el, value: parsed },
      currentTarget: { ...el, value: parsed },
    } as React.ChangeEvent<HTMLInputElement>;
    onChange?.(event);
    // Restore the caret after grouping commas shift positions: place it
    // after the same number of digits/decimal point as before the edit.
    requestAnimationFrame(() => {
      const formatted = formatIndianGrouping(parsed);
      let seen = 0;
      let pos = formatted.length;
      for (let i = 0; i < formatted.length; i++) {
        if (/[\d.]/.test(formatted[i])) seen++;
        if (seen >= digitsBeforeCaret) {
          pos = i + 1;
          break;
        }
      }
      try {
        el.setSelectionRange(pos, pos);
      } catch {
        /* input may have unmounted */
      }
    });
  };
  return (
    <input
      className={cn(inputBase, "tabular-nums", className)}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={formatIndianGrouping(raw)}
      onChange={handleChange}
      {...rest}
    />
  );
};

export const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => {
  const { className, ...rest } = props;
  return <select className={cn(inputBase, className)} {...rest} />;
};

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </div>
  );
}
