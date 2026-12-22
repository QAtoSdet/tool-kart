import {
  CATEGORY_ICONS,
  INTENT_ICONS,
  TOOL_ICONS,
  type IconDef,
} from "@/lib/tool-icons";
import { cn } from "@/lib/cn";

/**
 * Identity batch: consistent inline-SVG glyphs (1.8 stroke, round caps,
 * currentColor) replacing per-platform emoji. Decorative — always
 * aria-hidden, the adjacent label carries the meaning. Fixed-size tiles
 * mean no layout shift when they render.
 */
export function Glyph({
  def,
  className,
}: {
  def: IconDef;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      {def.rects?.map(([x, y, w, h, rx], i) => (
        <rect key={`r${i}`} x={x} y={y} width={w} height={h} rx={rx} />
      ))}
      {def.circles?.map(([cx, cy, r], i) => (
        <circle key={`c${i}`} cx={cx} cy={cy} r={r} />
      ))}
      {def.paths?.map((d, i) => <path key={`p${i}`} d={d} />)}
    </svg>
  );
}

const TILE =
  "inline-flex shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300";

/** Tinted tile with the tool's own glyph. `size` is the tile box. */
export function ToolIcon({
  slug,
  className,
  glyphClassName,
}: {
  slug: string;
  className?: string;
  glyphClassName?: string;
}) {
  const def = TOOL_ICONS[slug] ?? CATEGORY_ICONS.Documents;
  return (
    <span aria-hidden data-tool-icon={slug} className={cn(TILE, "h-10 w-10", className)}>
      <Glyph def={def} className={glyphClassName} />
    </span>
  );
}

export function CategoryIcon({
  category,
  className,
  glyphClassName,
}: {
  category: string;
  className?: string;
  glyphClassName?: string;
}) {
  const def = CATEGORY_ICONS[category] ?? CATEGORY_ICONS.Documents;
  return (
    <span
      aria-hidden
      data-category-icon={category}
      className={cn(TILE, "h-10 w-10", className)}
    >
      <Glyph def={def} className={glyphClassName} />
    </span>
  );
}

export function IntentIcon({
  kind,
  className,
  glyphClassName,
}: {
  kind: keyof typeof INTENT_ICONS;
  className?: string;
  glyphClassName?: string;
}) {
  return (
    <span aria-hidden className={cn(TILE, "h-10 w-10", className)}>
      <Glyph def={INTENT_ICONS[kind]} className={glyphClassName} />
    </span>
  );
}
