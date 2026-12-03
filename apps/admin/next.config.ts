import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    /* an uploaded image is up to 5 MB, plus the form around it */
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
