import type { NextConfig } from "next";

const DOCS_HOST = "https://taktdocs.ravmax.xyz";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/docs", destination: `${DOCS_HOST}/` },
      { source: "/docs/:path*", destination: `${DOCS_HOST}/:path*` },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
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
