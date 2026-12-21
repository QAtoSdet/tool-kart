"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { pageContextFromPath, toolContextFromPath, trackToolEvent, type ShareMethod } from "@/lib/analytics";
import { cleanShareUrl, sharePageOrCopy } from "@/lib/web-share";

/**
 * Social share buttons for tool pages. Encourages free distribution —
 * especially via WhatsApp, which is the dominant sharing channel in India.
 *
 * Renders nothing during SSR/build (the URL is constructed client-side from the
 * current location), so it adds no crawlable noise.
 */
export interface ShareLabels {
  heading: string;
  copyLink: string;
  copied: string;
  /** Web Share API button; defaults to English "Share…". */
  share?: string;
}

const ENGLISH_SHARE_LABELS: ShareLabels = { heading: "Share this tool", copyLink: "Copy link", copied: "Copied!", share: "Share…" };

export function ShareButtons({
  title,
  path,
  labels = ENGLISH_SHARE_LABELS,
}: {
  title: string;
  path: string;
  labels?: ShareLabels;
}) {
  const [copied, setCopied] = useState(false);
  const [canWebShare, setCanWebShare] = useState(false);

  useEffect(() => {
    setCanWebShare(typeof navigator.share === "function");
  }, []);

  const trackShare = (method: ShareMethod) => {
    const ctx = toolContextFromPath(path);
    if (ctx) {
      trackToolEvent("share_click", { ...ctx, method });
    } else {
      // Guide/exam/hub pages (Batch D): page slug + language + method only.
      trackToolEvent("web_share", { ...pageContextFromPath(path), method: "page" });
    }
  };

  const handleWebShare = async () => {
    // Clean canonical URL only — content shares never carry query params
    // with typed inputs. (Tool share-state links are separate, unchanged.)
    const outcome = await sharePageOrCopy(title, cleanShareUrl(SITE.url, path));
    if (outcome === "shared") trackShare("web_share");
    else if (outcome === "copied") {
      trackShare("copy_link");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopy = async () => {
    trackShare("copy_link");
    const url = `${SITE.url.replace(/\/$/, "")}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available — ignore silently.
    }
  };

  const shareUrl = `${SITE.url.replace(/\/$/, "")}${path}`;
  const shareText = `${title} — ${SITE.name}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  return (
    <section aria-labelledby="share-heading" className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-700">
      <h2 id="share-heading" className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
        {labels.heading}
      </h2>
      <div className="flex flex-wrap items-center gap-2">
        {canWebShare ? (
          <button
            onClick={() => void handleWebShare()}
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span aria-hidden>↗</span> {labels.share ?? "Share…"}
          </button>
        ) : null}
        <a
          href={whatsappUrl}
          onClick={() => trackShare("whatsapp")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-green-300 hover:bg-green-50 hover:text-green-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-green-800 dark:hover:bg-green-950/20 dark:hover:text-green-300"
        >
          <span aria-hidden>💬</span> WhatsApp
        </a>
        <a
          href={twitterUrl}
          onClick={() => trackShare("twitter")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <span aria-hidden>𝕏</span> Twitter
        </a>
        <button
          onClick={handleCopy}
          type="button"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <span aria-hidden>{copied ? "✓" : "🔗"}</span> {copied ? labels.copied : labels.copyLink}
        </button>
      </div>
    </section>
  );
}
