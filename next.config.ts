import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The room replaces this in a later change, so the redirect must stay temporary.
  async redirects() {
    return [{ source: "/", destination: "/text", permanent: false }];
  },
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
