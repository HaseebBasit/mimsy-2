import type { NextConfig } from "next";

function getApiOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL || "https://mimsy-crochets.onrender.com/api";
  try {
    return new URL(raw).origin;
  } catch {
    return "https://mimsy-crochets.onrender.com";
  }
}

const apiOrigin = getApiOrigin();
const isProd = process.env.NODE_ENV === "production";

const connectSrcList = Array.from(
  new Set([
    "'self'",
    "https://mimsy-crochets.onrender.com",
    "https://*.onrender.com",
    "https://res.cloudinary.com",
    ...(isProd ? [] : ["http://localhost:5000", apiOrigin]),
  ])
).join(" ");

const mediaSrcList = Array.from(
  new Set([
    "'self'",
    "data:",
    "blob:",
    "https://res.cloudinary.com",
    "https://mimsy-crochets.onrender.com",
    "https://*.onrender.com",
    apiOrigin,
  ])
).join(" ");

const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://res.cloudinary.com https://i.ytimg.com https://img.youtube.com ${apiOrigin}`,
  `media-src ${mediaSrcList}`,
  "font-src 'self' data:",
  "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
  `connect-src ${connectSrcList}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://mimsy-crochets.onrender.com/api/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: cspDirectives,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
