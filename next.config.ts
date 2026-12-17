import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
// The custom domain serves the site from the root. Set NEXT_PUBLIC_BASE_PATH if it is ever hosted under a subpath.
const basePath = isGitHubPages ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") : "";

if (process.env.NODE_ENV === "development" && !isGitHubPages) {
  import("@opennextjs/cloudflare").then((module) =>
    module.initOpenNextCloudflareForDev({ configPath: "./freebuff.wrangler.jsonc" }),
  );
}

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  ...(isGitHubPages
    ? {
        output: "export" as const,
        basePath,
        assetPrefix: basePath,
        trailingSlash: true,
      }
    : {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
