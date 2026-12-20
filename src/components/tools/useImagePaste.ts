"use client";

import { useEffect } from "react";

/**
 * Let the user paste an image (Ctrl/Cmd+V) anywhere on the tool page instead of
 * picking a file — handy for screenshots and photos copied from chat apps.
 * Ignores pastes aimed at text fields, so typing in a size box still works.
 */
export function useImagePaste(onFiles: (files: File[]) => void) {
  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length === 0) return;
      e.preventDefault();
      onFiles(files);
    };
    window.addEventListener("paste", handler);
    return () => window.removeEventListener("paste", handler);
  }, [onFiles]);
}
