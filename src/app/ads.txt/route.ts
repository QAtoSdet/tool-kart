import { adsTxtBody } from "@/lib/ads";

export const dynamic = "force-static";

/** Authorised-sellers file for AdSense. 404 until NEXT_PUBLIC_ADSENSE_CLIENT is set. */
export function GET() {
  const body = adsTxtBody();
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
