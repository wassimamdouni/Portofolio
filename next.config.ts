import type { NextConfig } from "next";

// Screenshots and logos uploaded in the admin live in Supabase Storage
// (public "media" bucket); next/image may load them from there only.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : undefined;

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the home Wi-Fi (e.g. http://192.168.1.187:3000)
  // load the dev scripts. Without this, the page shows but taps do nothing.
  // No effect on production builds.
  allowedDevOrigins: ["192.168.1.*"],
  cacheComponents: true,
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/media/**" }]
      : [],
  },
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
