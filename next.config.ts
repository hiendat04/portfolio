import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 90 is for the portrait; Next only serves qualities listed here.
  images: { qualities: [75, 90] },
};

export default nextConfig;
