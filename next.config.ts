import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/mua-ban/:path*',
        destination: '/search/:path*',
      },
    ];
  },
};

export default nextConfig;
