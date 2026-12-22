import { cn } from "@/lib/cn";

/**
 * Tool Kart logo mark (identity batch): a toolbox in the brand teal with a
 * warm amber latch — the same mark as public/icon.svg, the PWA icons and
 * the OG images, replacing the 🧰 emoji that rendered differently on every
 * platform. Decorative; the adjacent site name is the accessible label.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 64 64"
      className={cn("h-7 w-7 shrink-0", className)}
      data-logo-mark
    >
      <rect width="64" height="64" rx="14" fill="#0f766e" />
      <path
        d="M26 26v-3a6 6 0 0 1 12 0v3"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M20 26h24a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3V29a3 3 0 0 1 3-3Z"
        fill="#ffffff"
      />
      <rect x="28" y="33" width="8" height="6" rx="1.5" fill="#f59e0b" />
    </svg>
  );
}
