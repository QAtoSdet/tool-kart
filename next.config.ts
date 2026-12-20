import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Tools do processing client-side; no server image optimization needed for user uploads.
  // Keeping images unoptimized avoids Vercel image-optimization limits on the free tier.
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        // The service worker script itself must never be served stale, or
        // browsers would keep an old worker (and old cache rules) forever.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
