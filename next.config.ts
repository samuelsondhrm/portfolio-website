import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The home page re-renders on the server once a day (GitHub data), so the
  // deployed function needs the files that lib/projects.ts reads.
  outputFileTracingIncludes: {
    "/": ["./data/**/*", "./content/**/*", "./public/projects/**/*"],
  },
};

export default nextConfig;
