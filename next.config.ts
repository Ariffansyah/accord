import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["accord.arpthef.my.id"],
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
