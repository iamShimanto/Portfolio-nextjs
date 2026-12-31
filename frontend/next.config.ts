import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    optimizePackageImports: ["three", "gsap"],
    // Single-page site with ~17 KB of CSS: inlining removes the
    // render-blocking stylesheet requests Lighthouse flagged.
    inlineCss: true,
  },
  async headers() {
    return [
      {
        // Hashed build assets: cache forever, name changes with content.
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/og.jpg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
