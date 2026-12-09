import type { NextConfig } from "next";

const lucraFrameSources = [
  "https://api.onlucra.com",
  "https://api-sandbox.onlucra.com",
  process.env["LUCRA_BASE_URL"],
]
  .filter((value): value is string => Boolean(value))
  .map((value) => {
    try {
      return new URL(value).origin;
    } catch {
      return null;
    }
  })
  .filter((value): value is string => value !== null);

const uniqueFrameSources = [...new Set(lucraFrameSources)].join(" ");

const nextConfig: NextConfig = {
  typedRoutes: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-src 'self' ${uniqueFrameSources};`,
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
