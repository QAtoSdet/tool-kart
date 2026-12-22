"use client";

import { useEffect, useState } from "react";
import { Glyph } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";
import {
  RETENTION_EVENT,
  isFavourite,
  markStarHintSeen,
  toggleFavourite,
} from "@/lib/retention";
import { trackToolEvent } from "@/lib/analytics";

/**
 * Star toggle for a tool (Batch D). Favourites live only in this browser's
 * localStorage. 44px touch target, aria-pressed, and it stays in sync with
 * every other star for the same tool via RETENTION_EVENT + storage events.
 * Hindi labels are drafted, not native-reviewed (house term: टूल).
 */
export function FavouriteButton({
  slug,
  toolName,
  lang = "en",
  className = "",
}: {
  slug: string;
  toolName: string;
  lang?: "en" | "hi";
  className?: string;
}) {
  const [fav, setFav] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const sync = () => setFav(isFavourite(slug));
    sync();
    setMounted(true);
    window.addEventListener(RETENTION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RETENTION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  const label = fav
    ? lang === "hi"
      ? `${toolName} को पसंदीदा से हटाएँ`
      : `Remove ${toolName} from favourites`
    : lang === "hi"
      ? `${toolName} को पसंदीदा में जोड़ें`
      : `Add ${toolName} to favourites`;

  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const nowFav = toggleFavourite(slug);
        if (nowFav) markStarHintSeen(); // hint retired once star is used
        setFav(nowFav);
        trackToolEvent("favourite_toggle", {
          tool_slug: slug,
          language: lang,
          method: nowFav ? "add" : "remove",
        });
      }}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        fav
          ? "text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40"
          : "text-slate-500 hover:bg-slate-100 hover:text-amber-600 dark:text-slate-400 dark:hover:bg-slate-800"
      } ${mounted ? "" : "invisible"} ${className}`}
    >
      <span aria-hidden className={fav ? "[&>svg]:fill-current" : undefined}><Glyph def={INTENT_ICONS.star} className="h-5 w-5" /></span>
    </button>
  );
}
