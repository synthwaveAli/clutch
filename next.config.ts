import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Copilot SDK loads a platform-specific native runtime.
  serverExternalPackages: ["@microsoft/copilot-sdk"],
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
