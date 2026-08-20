import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // output: 'standalone', // cần thiết cho production build docker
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
      {
        source: '/tin-dang/:category_alias/:title_alias/:id',
        destination: '/posts/:id',
      },
      {
        source: '/chinh-sua-tin-dang/:id',
        destination: '/post/:id',
      },
    ];
  },
};

export default nextConfig;
