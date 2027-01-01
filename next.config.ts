import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        source: "/settings",
        destination: "/settings/profile",
        permanent: false,
      },
      {
        source: "/organizations/new",
        destination: "/organizations/sync",
        permanent: false,
      },
      {
        source: "/teams/:id",
        destination: "/organizations/:id",
        permanent: false,
      },
    ];
  },
  allowedDevOrigins: [
    "**.run.app",
    "*.run.app",
    "**.aistudio.google.com",
    "*.aistudio.google.com",
    "localhost",
    "127.0.0.1",
  ],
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
