import type { NextConfig } from "next";

// The landing page reads the public showcase and media feeds, and posts demo requests, through
// /api/* on its own origin. This sends those calls to the Meridian backend (the FastAPI app in
// product_intelligence_engine). Set MERIDIAN_API_ORIGIN in .env.local; it defaults to the local backend.
const API_ORIGIN = (process.env.MERIDIAN_API_ORIGIN ?? "http://localhost:8001").replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
  // Showcase pictures are 1 MB PNGs served by the API. The landing asks Next's optimiser for them
  // (app/landing-page/_lib/api.ts, optimisedImage), which serves the same picture as WebP.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "api.getmeridian.tech", pathname: "/api/media/**" }],
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // The idle dev badge sits in the bottom-left corner of every page and gets
  // into screenshots of the first screens. Errors still show.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
