"use client";

import { useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";
import {
  ENGAGED_EVENT,
  getSavePromptState,
  isFavourite,
  markSavePromptDismissed,
  markSavePromptShown,
  markStarHintSeen,
  shouldShowSavePrompt,
  toggleFavourite,
} from "@/lib/retention";
import { trackToolEvent } from "@/lib/analytics";

/**
 * Post-success "save this tool" prompt (retention batch, 2026-12-22).
 *
 * Inline card below the tool panel — never a popup, modal, overlay or
 * fixed bar (audit rule: no popups/interstitials/dark patterns). It
 * appears only after a tool_complete moment (download/copy/print, the
 * ENGAGED_EVENT trackToolComplete dispatches), only when the tool is not
 * already a favourite, and is frequency-capped per tool: at most 3
 * shows, at least 7 days apart, and a dismissal buys 180 quiet days
 * (shouldShowSavePrompt in retention.ts). Accepting stars the tool so it
 * appears under "Your tools" on the homepage, hubs and tool pages.
 * Slug-only localStorage/GA. Hindi copy drafted, not native-reviewed.
 */
const LABELS = {
  en: {
    heading: "Save this tool for next time?",
    body: "Star it and it will be waiting under “Your tools” — saved only on this device, no account.",
    save: "Save tool",
    dismiss: "Not now",
    saved: "Saved — find it under “Your tools”.",
  },
  hi: {
    heading: "अगली बार के लिए यह टूल सेव करें?",
    body: "स्टार लगाएँ, यह “आपके टूल” में मिलेगा — सिर्फ़ इसी डिवाइस पर सेव, कोई अकाउंट नहीं।",
    save: "टूल सेव करें",
    dismiss: "अभी नहीं",
    saved: "सेव हो गया — “आपके टूल” में मिलेगा।",
  },
} as const;

export function SaveToolPrompt({
  slug,
  toolName,
  lang = "en",
}: {
  slug: string;
  toolName: string;
  lang?: "en" | "hi";
}) {
  const [visible, setVisible] = useState(false);
  const [saved, setSaved] = useState(false);
  const shownRef = useRef(false);
  const t = LABELS[lang];

  useEffect(() => {
    const onEngaged = () => {
      if (shownRef.current) return;
      const now = Date.now();
      if (
        !shouldShowSavePrompt({
          now,
          favourite: isFavourite(slug),
          state: getSavePromptState(slug),
        })
      ) {
        return;
      }
      shownRef.current = true;
      markSavePromptShown(slug, now);
      setVisible(true);
      trackToolEvent("save_prompt", { tool_slug: slug, language: lang, method: "shown" });
    };
    window.addEventListener(ENGAGED_EVENT, onEngaged);
    return () => window.removeEventListener(ENGAGED_EVENT, onEngaged);
  }, [slug, lang]);

  if (!visible) return null;

  if (saved) {
    return (
      <p
        role="status"
        className="mb-10 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
      >
        <span aria-hidden className="[&>svg]:fill-current">
          <Glyph def={INTENT_ICONS.star} className="h-5 w-5" />
        </span>
        {t.saved}
      </p>
    );
  }

  return (
    <div
      data-save-prompt
      className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.heading}</p>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{t.body}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (!isFavourite(slug)) toggleFavourite(slug);
            markStarHintSeen();
            setSaved(true);
            trackToolEvent("save_prompt", {
              tool_slug: slug,
              language: lang,
              method: "accepted",
            });
            trackToolEvent("favourite_toggle", {
              tool_slug: slug,
              language: lang,
              method: "add",
            });
          }}
          aria-label={`${t.save}: ${toolName}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Glyph def={INTENT_ICONS.star} className="h-4 w-4" />
          {t.save}
        </button>
        <button
          type="button"
          onClick={() => {
            markSavePromptDismissed(slug, Date.now());
            setVisible(false);
            trackToolEvent("save_prompt", {
              tool_slug: slug,
              language: lang,
              method: "dismissed",
            });
          }}
          className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:text-white"
        >
          {t.dismiss}
        </button>
      </div>
    </div>
  );
}
