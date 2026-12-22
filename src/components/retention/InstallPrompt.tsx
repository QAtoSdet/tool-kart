"use client";

import { useEffect, useRef, useState } from "react";
import {
  ENGAGED_EVENT,
  getInstallDismissedAt,
  hasEngaged,
  isInstallEligible,
  isIosSafari,
  markEngaged,
  markInstallDismissed,
  markInstalled,
  recordVisit,
  wasInstalled,
} from "@/lib/retention";
import { pageContextFromPath, trackToolEvent } from "@/lib/analytics";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * PWA install prompt, done politely (Batch D):
 * - Never on first paint or first visit: only after a tool is completed
 *   (engagement) or on a repeat visit, and only where install is actually
 *   possible (beforeinstallprompt on Chromium, manual steps on iOS Safari,
 *   which has no install API).
 * - "Not now" is remembered for 90 days (localStorage, this device only).
 * - Fixed-position card like the service-worker update prompt: no CLS.
 * - Hindi copy is drafted, not native-reviewed.
 */
export function InstallPrompt() {
  const [mode, setMode] = useState<"chromium" | "ios" | null>(null);
  const deferred = useRef<BeforeInstallPromptEvent | null>(null);
  const shownTracked = useRef(false);
  const hindi =
    typeof window !== "undefined" && window.location.pathname.startsWith("/hi/");

  useEffect(() => {
    const visits = recordVisit();
    let engaged = hasEngaged();

    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (navigator as { standalone?: boolean }).standalone === true;
    const ios = isIosSafari(navigator.userAgent);

    const maybeShow = () => {
      const canInstall = deferred.current !== null || ios;
      if (
        isInstallEligible({
          now: Date.now(),
          dismissedAt: getInstallDismissedAt(),
          installed: wasInstalled(),
          standalone,
          engaged,
          visits,
          canInstall,
        })
      ) {
        setMode(deferred.current ? "chromium" : "ios");
      }
    };

    const onBeforeInstall = (e: Event) => {
      e.preventDefault(); // we choose when to surface it, not the browser
      deferred.current = e as BeforeInstallPromptEvent;
      maybeShow();
    };
    const onEngaged = () => {
      engaged = true;
      markEngaged();
      maybeShow();
    };
    const onInstalled = () => {
      markInstalled();
      setMode(null);
      trackToolEvent("install_prompt", {
        ...pageContextFromPath(window.location.pathname),
        method: "accepted",
      });
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener(ENGAGED_EVENT, onEngaged);
    window.addEventListener("appinstalled", onInstalled);
    maybeShow(); // repeat-visit / previously-engaged path (incl. iOS)
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener(ENGAGED_EVENT, onEngaged);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (mode && !shownTracked.current) {
      shownTracked.current = true;
      trackToolEvent("install_prompt", {
        ...pageContextFromPath(window.location.pathname),
        method: "shown",
      });
    }
  }, [mode]);

  if (!mode) return null;

  const dismiss = () => {
    markInstallDismissed(Date.now());
    trackToolEvent("install_prompt", {
      ...pageContextFromPath(window.location.pathname),
      method: "dismissed",
    });
    setMode(null);
  };

  const install = async () => {
    const promptEvent = deferred.current;
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    deferred.current = null;
    if (choice.outcome === "accepted") {
      markInstalled();
      trackToolEvent("install_prompt", {
        ...pageContextFromPath(window.location.pathname),
        method: "accepted",
      });
    } else {
      // Declining the native sheet counts as a dismissal: 90 quiet days.
      markInstallDismissed(Date.now());
      trackToolEvent("install_prompt", {
        ...pageContextFromPath(window.location.pathname),
        method: "dismissed",
      });
    }
    setMode(null);
  };

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-900"
    >
      <p className="text-sm font-semibold text-slate-900 dark:text-white">
        {hindi ? "Tool Kart को होम स्क्रीन पर जोड़ें" : "Add Tool Kart to your home screen"}
      </p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        {mode === "ios"
          ? hindi
            ? "Safari में शेयर बटन दबाएँ, फिर “Add to Home Screen” चुनें। पहले खोले गए टूल ऑफ़लाइन भी खुलेंगे।"
            : "In Safari, tap the Share button, then “Add to Home Screen”. Tools you have opened will also work offline."
          : hindi
            ? "एक टैप में टूल खोलें — पहले खोले गए टूल ऑफ़लाइन भी काम करेंगे।"
            : "Open your tools in one tap — pages you have visited also work offline."}
      </p>
      <div className="mt-3 flex items-center gap-2">
        {mode === "chromium" ? (
          <button
            type="button"
            onClick={() => void install()}
            className="inline-flex min-h-11 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {hindi ? "इंस्टॉल करें" : "Install"}
          </button>
        ) : null}
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:text-slate-200"
        >
          {hindi ? "अभी नहीं" : "Not now"}
        </button>
      </div>
    </div>
  );
}
