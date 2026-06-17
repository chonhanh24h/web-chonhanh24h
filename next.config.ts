import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/dang-nhap',
        destination: '/login',
      },
      {
        source: '/dang-ky',
        destination: '/register',
      },
      {
        source: '/tai-khoan/tin-dang-cua-toi',
        destination: '/my-ads',
      },
      {
        source: '/tai-khoan/tin-yeu-thich',
        destination: '/favorites',
      },
      {
        source: '/tai-khoan/thong-tin-ca-nhan',
        destination: '/profile',
      },
      {
        source: '/mua-ban/:path*',
        destination: '/search/:path*',
      },
      {
        source: '/quy-dinh',
        destination: '/sell-rules',
      },
      {
        source: '/meo-ban-hang',
        destination: '/sell-tips',
      },
      {
        source: '/lien-he',
        destination: '/contact',
      },
      {
        source: '/dang-tin',
        destination: '/post',
      },
    ];
  },
};

export default nextConfig;
