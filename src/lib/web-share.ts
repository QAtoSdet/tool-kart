/**
 * Web Share API helpers (Batch D, 2026-12-21).
 *
 * Two uses, both with honest fallbacks:
 * - shareFileOrDownload: hand a result file (image/PDF) to the OS share
 *   sheet where the browser supports file sharing; otherwise download it
 *   exactly as before. A user cancelling the share sheet is NOT an error
 *   and must not trigger a surprise download.
 * - sharePageOrCopy: share a page URL via the OS sheet; otherwise copy the
 *   link. Callers pass a clean canonical path — never a stateful URL with
 *   typed inputs on content pages (tool share-state links are unchanged
 *   and live elsewhere).
 *
 * The navigator/document seams are injectable so fallback logic is
 * unit-tested without a browser.
 */

export interface ShareNavigator {
  share?: (data: { title?: string; text?: string; url?: string; files?: File[] }) => Promise<void>;
  canShare?: (data: { files?: File[] }) => boolean;
  clipboard?: { writeText: (text: string) => Promise<void> };
}

export type ShareFileOutcome = "shared" | "downloaded" | "cancelled";
export type SharePageOutcome = "shared" | "copied" | "cancelled" | "failed";

function isAbort(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

/** True only when this browser can share files of this type. */
export function canShareFile(
  nav: ShareNavigator,
  fileName: string,
  mimeType: string,
): boolean {
  if (typeof nav.share !== "function" || typeof nav.canShare !== "function") return false;
  try {
    const probe = new File([], fileName, { type: mimeType || "application/octet-stream" });
    return nav.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export function downloadBlob(blob: Blob, fileName: string, doc: Document = document): void {
  const url = URL.createObjectURL(blob);
  const a = doc.createElement("a");
  a.href = url;
  a.download = fileName;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export async function shareFileOrDownload(
  blob: Blob,
  fileName: string,
  nav: ShareNavigator = typeof navigator === "undefined" ? {} : navigator,
  download: (blob: Blob, fileName: string) => void = downloadBlob,
): Promise<ShareFileOutcome> {
  const file = new File([blob], fileName, { type: blob.type || "application/octet-stream" });
  if (typeof nav.share === "function" && typeof nav.canShare === "function") {
    let supported = false;
    try {
      supported = nav.canShare({ files: [file] });
    } catch {
      supported = false;
    }
    if (supported) {
      try {
        await nav.share({ files: [file] });
        return "shared";
      } catch (err) {
        if (isAbort(err)) return "cancelled";
        // Share failed for a real reason — fall through to download so the
        // user still gets their file.
      }
    }
  }
  download(blob, fileName);
  return "downloaded";
}

export async function sharePageOrCopy(
  title: string,
  url: string,
  nav: ShareNavigator = typeof navigator === "undefined" ? {} : navigator,
): Promise<SharePageOutcome> {
  if (typeof nav.share === "function") {
    try {
      await nav.share({ title, url });
      return "shared";
    } catch (err) {
      if (isAbort(err)) return "cancelled";
      // fall through to copy
    }
  }
  try {
    if (!nav.clipboard) return "failed";
    await nav.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}

/** Strip any query/fragment so content-page shares never carry typed inputs. */
export function cleanShareUrl(siteUrl: string, path: string): string {
  const cleanPath = path.split(/[?#]/)[0] || "/";
  return `${siteUrl.replace(/\/$/, "")}${cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`}`;
}
