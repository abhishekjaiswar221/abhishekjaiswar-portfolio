import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /* every image is served as high-quality WebP; with 90 as the only allowed
       quality, next/image's default of 75 is raised to it */
    formats: ["image/webp"],
    qualities: [90],
  },
};

export default nextConfig;
