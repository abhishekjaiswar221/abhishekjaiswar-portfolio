import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    /* an uploaded track is up to 15 MB, plus the form around it */
    serverActions: { bodySizeLimit: "16mb" },
  },
};

export default nextConfig;
