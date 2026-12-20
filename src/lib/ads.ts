/**
 * Ad + analytics configuration, read from public env vars.
 *
 * Ads stay OFF until NEXT_PUBLIC_ADS_ENABLED === "true" AND a client ID is set,
 * so the site renders no ad markup before the AdSense application. At
 * application time both vars are set and the site redeployed BEFORE review is
 * requested, so the AdSense code and /ads.txt are live for the reviewer
 * (ads may not fill until approval). See docs/SEO-ADSENSE.md.
 */

export const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === "true";
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

/** True only when ads should actually render (flag on + client configured). */
export function adsActive(): boolean {
  return ADS_ENABLED && ADSENSE_CLIENT.length > 0;
}

/**
 * AdSense ad-unit slot IDs, keyed by our logical slot names. Fill these in with
 * the numeric slot IDs from your AdSense account after you create ad units.
 * Leaving a value empty means that slot renders responsive auto-ads markup.
 */
export const AD_UNIT_IDS: Record<string, string> = {
  "tool-top": process.env.NEXT_PUBLIC_AD_SLOT_TOOL_TOP ?? "",
  "tool-bottom": process.env.NEXT_PUBLIC_AD_SLOT_TOOL_BOTTOM ?? "",
  /** Exam and guide pages: one unit after the main content. */
  "content-bottom": process.env.NEXT_PUBLIC_AD_SLOT_CONTENT_BOTTOM ?? "",
};

/**
 * Body of /ads.txt for the configured publisher, or null when no client ID is set.
 * AdSense expects `google.com, pub-XXXX, DIRECT, f08c47fec0942fa0` (the last field is Google's
 * fixed certification authority ID). Missing ads.txt makes AdSense show an "earnings at risk" warning.
 */
export function adsTxtBody(client: string = ADSENSE_CLIENT): string | null {
  const m = /^ca-(pub-\d{10,20})$/.exec(client.trim());
  return m ? `google.com, ${m[1]}, DIRECT, f08c47fec0942fa0\n` : null;
}
