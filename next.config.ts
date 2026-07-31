import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Keep type/lint safety in the build pipeline. Previously this was set to
  // `true`, which silently swallowed security-relevant type errors (e.g. a
  // missing isAdmin() call) and let them ship to production.
  typescript: {
    ignoreBuildErrors: false,
  },
  // Defense in depth (the middleware also sets these; redundant on purpose so
  // they apply even if middleware is bypassed for static routes).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  // reactStrictMode was false — restore it so dev surfaces unsafe patterns.
  reactStrictMode: true,
};

export default nextConfig;
