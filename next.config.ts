import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the home Wi-Fi (e.g. http://192.168.1.187:3000)
  // load the dev scripts. Without this, the page shows but taps do nothing.
  // No effect on production builds.
  allowedDevOrigins: ["192.168.1.*"],
  cacheComponents: true,
  experimental: {
    // app/global-not-found.tsx: each language has its own root layout, so the
    // 404 page needs its own (see that file).
    globalNotFound: true,
  },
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
