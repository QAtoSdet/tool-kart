import Script from "next/script";
import { adsActive, GA_ID } from "@/lib/ads";

/**
 * Regions where Google requires consent before personalised ads / analytics
 * cookies: EEA + UK + Switzerland (ISO 3166-1 alpha-2 codes).
 */
export const CONSENT_REQUIRED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/**
 * Google Consent Mode defaults, loaded before Analytics/AdSense.
 *
 * In consent-required regions every storage purpose starts denied, so no
 * non-essential cookies are set before the visitor chooses. Google's
 * Privacy & messaging European regulations message (enabled in AdSense at
 * application time) is the certified CMP that updates these states when the
 * visitor consents. Outside those regions the defaults are granted, matching
 * the site's current behaviour.
 *
 * Renders nothing until GA4 or ads are configured, so the pre-launch site
 * still injects no Google tag markup at all.
 */
export function ConsentDefaults() {
  if (!GA_ID && !adsActive()) return null;
  const regions = JSON.stringify(CONSENT_REQUIRED_REGIONS);
  return (
    // Rendered only from the root layout, where beforeInteractive is supported;
    // consent defaults must be set before GA/AdSense tags load.
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script id="consent-defaults" strategy="beforeInteractive">
      {`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('consent', 'default', {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          analytics_storage: 'denied',
          region: ${regions},
          wait_for_update: 500
        });
        gtag('consent', 'default', {
          ad_storage: 'granted',
          ad_user_data: 'granted',
          ad_personalization: 'granted',
          analytics_storage: 'granted'
        });
      `}
    </Script>
  );
}
