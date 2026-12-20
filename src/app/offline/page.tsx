import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "You are offline",
  description: "You are offline. Tool Kart pages and tools you have already visited on this device can reopen without internet.",
  robots: { index: false, follow: false },
};

/**
 * Offline fallback served by the service worker when a page was never
 * visited (so it is not cached) and the network is unavailable. Precached
 * on first visit. Bilingual on one page — the worker cannot know which
 * language the failed navigation wanted.
 */
export default function OfflinePage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-xl text-center">
        <p aria-hidden className="text-5xl">📴</p>
        <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
          You are offline
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          This page has not been opened on this device before, so it is not
          saved for offline use. Pages and tools you have already visited
          can reopen without internet — try one of those, or reconnect and
          reload.
        </p>
        <p lang="hi" className="mt-3 text-slate-600 dark:text-slate-300">
          आप ऑफ़लाइन हैं। यह पेज इस डिवाइस पर पहले नहीं खुला, इसलिए ऑफ़लाइन
          के लिए सेव नहीं है। पहले खोले गए पेज और टूल बिना इंटरनेट के फिर
          खुल सकते हैं।
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Home / होम
          </Link>
          <Link
            href="/tools/compress-image-to-kb"
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Compress image to KB
          </Link>
        </div>
      </div>
    </Container>
  );
}
