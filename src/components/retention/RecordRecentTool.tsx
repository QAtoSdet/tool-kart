"use client";

import { useEffect } from "react";
import { recordRecent } from "@/lib/retention";

/**
 * Records this tool in the local-only "recently used" list when its page
 * mounts (Batch D). Only the slug is stored, on this device. Renders
 * nothing, so no layout shift.
 */
export function RecordRecentTool({ slug }: { slug: string }) {
  useEffect(() => {
    recordRecent(slug);
  }, [slug]);
  return null;
}
