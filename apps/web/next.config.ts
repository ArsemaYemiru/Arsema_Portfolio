import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The admin dashboard and the contact form talk to the NestJS API through
  // this same-origin proxy, so the admin session cookie stays first-party.
  async rewrites() {
    return [{ source: "/backend/:path*", destination: `${process.env.API_URL ?? "http://localhost:3001"}/:path*` }];
  },
  partialPrefetching: true,
  turbopack: {
    // Monorepo: dependencies are installed at the workspace root by pnpm.
    root: path.join(__dirname, "../.."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
