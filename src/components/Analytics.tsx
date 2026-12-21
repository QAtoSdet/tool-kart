"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { GA_ID } from "@/lib/ads";
import { pageViewParams, scrubbedLocationParams } from "@/lib/analytics";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Google Analytics 4 (gtag) loader. Loads only in production and only when a
 * measurement ID is configured. ConsentDefaults (root layout) sets Consent
 * Mode defaults before this runs: analytics storage is denied by default in
 * EEA/UK/CH regions.
 *
 * Privacy (Batch A, 2026-12-21): automatic page_view is disabled because
 * share links carry calculator inputs (date of birth, salary, tax values)
 * in the query string and GA4 would otherwise send the full URL — including
 * on Enhanced Measurement history-change events. Instead this component
 * sends one page_view per pathname change with the URL scrubbed to
 * origin + pathname (see src/lib/analytics.ts), custom events carry the
 * same scrubbed page_location, and gtag('set', …) pins it for Enhanced
 * Measurement auto-events. Query strings and fragments never reach GA.
 */
export function Analytics() {
  const pathname = usePathname();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !GA_ID || !pathname) return;
    if (lastSent.current === pathname) return;
    lastSent.current = pathname;
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
    // Pin scrubbed location for any Enhanced Measurement auto-events
    // (scroll/outbound) GA4 may fire on this page, then send page_view.
    window.gtag(
      "set",
      scrubbedLocationParams(window.location.href, document.referrer),
    );
    window.gtag(
      "event",
      "page_view",
      pageViewParams(window.location.href, document.referrer, document.title),
    );
  }, [pathname]);

  if (process.env.NODE_ENV !== "production" || !GA_ID) return null;
  return (
    <>
      <Script
        id="ga-src"
        async
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { send_page_view: false });
        `}
      </Script>
    </>
  );
}
