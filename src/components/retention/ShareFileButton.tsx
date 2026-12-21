"use client";

import { useEffect, useState } from "react";
import { canShareFile, shareFileOrDownload } from "@/lib/web-share";
import { pageContextFromPath, trackToolEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";

/**
 * "Share file" next to a download button (Batch D): hands the result file
 * to the OS share sheet (WhatsApp etc.) where supported. Renders nothing
 * where file sharing is unavailable, so the download button stays the one
 * clear action there. If sharing fails for a real reason, the file is
 * downloaded instead; cancelling the sheet does nothing. Hindi label is
 * drafted, not native-reviewed.
 */
export function ShareFileButton({
  fileName,
  mimeType,
  getBlob,
  variant = "secondary",
  size,
}: {
  fileName: string;
  mimeType: string;
  getBlob: () => Blob | Promise<Blob | null> | null;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
}) {
  const [supported, setSupported] = useState(false);
  const [hindi, setHindi] = useState(false);

  useEffect(() => {
    setSupported(canShareFile(navigator, fileName, mimeType));
    setHindi(window.location.pathname.startsWith("/hi/"));
  }, [fileName, mimeType]);

  if (!supported) return null;

  const onClick = async () => {
    const blob = await getBlob();
    if (!blob) return;
    const outcome = await shareFileOrDownload(blob, fileName);
    if (outcome === "shared") {
      trackToolEvent("web_share", {
        ...pageContextFromPath(window.location.pathname),
        method: "file",
      });
    }
  };

  return (
    <Button type="button" variant={variant} size={size} onClick={() => void onClick()}>
      <span aria-hidden>↗</span> {hindi ? "फ़ाइल शेयर करें" : "Share file"}
    </Button>
  );
}
