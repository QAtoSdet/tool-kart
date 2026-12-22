import Link from "next/link";
import { Glyph } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";

/**
 * "Private by design" badge shown on every tool page.
 *
 * The claim it makes is accurate by construction: the tools in this app process
 * data entirely in the browser, so inputs/files are never uploaded or stored by us.
 * The only data collected is standard ads/analytics usage data, disclosed in the
 * privacy policy — which is exactly what the copy here says, so we never overclaim.
 */
export function PrivacyBadge({
  processedInBrowser = true,
  lang = "en",
  hindiText,
}: {
  processedInBrowser?: boolean;
  /** Hindi badge (UI/UX Batch 2); strings drafted, not native-reviewed. */
  lang?: "en" | "hi";
  /** Hindi sentence after "पूरी तरह निजी।" — page-specific wording. */
  hindiText?: string;
}) {
  if (lang === "hi") {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm text-green-900 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-200">
        <Glyph def={INTENT_ICONS.lock} className="mt-0.5 h-4 w-4 text-green-700 dark:text-green-300" />
        <p>
          <span className="font-semibold">पूरी तरह निजी।</span>{" "}
          {hindiText ??
            "सारी गणना आपके ब्राउज़र में ही होती है। आपके डाले गए नंबर हमारे सर्वर पर न भेजे जाते हैं, न सेव होते हैं।"}{" "}
          <Link href="/hi/privacy" className="font-medium underline underline-offset-2">
            गोपनीयता नीति
          </Link>
        </p>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm text-green-900 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-200">
      <Glyph def={INTENT_ICONS.lock} className="mt-0.5 h-4 w-4 text-green-700 dark:text-green-300" />
      <p>
        <span className="font-semibold">Private by design.</span>{" "}
        {processedInBrowser ? (
          <>
            Everything runs in your browser — your data is never uploaded to or stored on our
            servers.
          </>
        ) : (
          <>We don&apos;t store the data you enter here.</>
        )}{" "}
        <Link href="/privacy" className="font-medium underline underline-offset-2">
          How we handle data
        </Link>
      </p>
    </div>
  );
}
