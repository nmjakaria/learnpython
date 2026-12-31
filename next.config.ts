import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    // Required for SharedArrayBuffer (used by the Python worker for synchronous input()).
    // Keeps execution isolated to same-origin.
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
        ],
      },
    ];
  },
  async redirects() {
    // Backward-compat redirects: Chapters 3–9 were previously grouped under the
    // `variables-and-data` module slug. The curriculum hierarchy was corrected to
    // one module per chapter, which changes those canonical URLs. These redirects
    // preserve old deep links without rewriting Chapter 1–9 lesson content.
    const moved = [
      "operators",
      "conditions",
      "loops",
      "collections",
      "strings",
      "functions",
      "recursion",
    ];
    return moved.flatMap((chapter) => [
      {
        source: `/learn/variables-and-data/${chapter}`,
        destination: `/learn/${chapter}/${chapter}`,
        permanent: true,
      },
      {
        source: `/learn/variables-and-data/${chapter}/:lesson`,
        destination: `/learn/${chapter}/${chapter}/:lesson`,
        permanent: true,
      },
    ]);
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
