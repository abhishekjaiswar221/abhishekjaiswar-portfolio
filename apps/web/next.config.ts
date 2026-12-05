import type { NextConfig } from "next";

/* sent with every answer */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  /* only the site may show itself in a frame; the first is for old browsers */
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  /* browsers heed it only over https */
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  images: {
    /* every image is served as high-quality WebP; with 90 as the only allowed
       quality, next/image's default of 75 is raised to it */
    formats: ["image/webp"],
    qualities: [90],
  },
};

export default nextConfig;
