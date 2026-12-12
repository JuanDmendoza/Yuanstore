import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Las imágenes de productos (hasta 4 MB) viajan en el Server Action.
    serverActions: { bodySizeLimit: "5mb" },
  },
  // Se empaquetan en el build: como paquetes externos, OpenNext necesita crear symlinks
  // (falla en Windows sin permisos) para que el Worker los encuentre.
  transpilePackages: ["mongoose", "mongodb"],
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

// Da acceso a los bindings de Cloudflare durante `next dev`.
initOpenNextCloudflareForDev();
