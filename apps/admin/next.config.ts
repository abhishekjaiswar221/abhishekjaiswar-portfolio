import type { NextConfig } from "next";

/* sent with every answer */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "same-origin" },
  /* nothing may put the admin in a frame; the first is for old browsers */
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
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
  experimental: {
    /* an uploaded track is up to 15 MB, plus the form around it */
    serverActions: { bodySizeLimit: "16mb" },
  },
};

export default nextConfig;
