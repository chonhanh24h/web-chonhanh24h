/**
 * Home page — Next.js Server Component (RSC).
 *
 * Static markup (hot categories, banner) is server-rendered for SEO.
 * Dynamic data (categories, areas) is fetched client-side via the shared
 *
 * Layout (Bootstrap float grid):
 *   <div id="search">          ← SearchBar   (above #content)
 *   <div id="content">
 *     <div id="category-hot"  col-md-6>  LEFT  — RSC, static
 *     <div id="area"          col-md-6>  RIGHT — client, dynamic areas
 *     <div id="banner"        col-md-12> full-width banner
 */

import Link from 'next/link';
import Image from 'next/image';
import SearchBar from '@/components/SearchBar';
import { type Area, type Category } from '@/types';
import styles from './page.module.css';

// ─── Static hot-category data ─────────────────────────────────────────────────

interface HotCategory {
  href: string;
  icon: string;
  label: string;
  secondaryIcon?: string;
  secondaryIconStyle?: React.CSSProperties;
  colClass: string;
}

const HOT_CATEGORIES_TOP: HotCategory[] = [
  { href: '/mua-ban/toan-quoc/o-to',          icon: 'fa fa-car',        label: 'Ô tô',         colClass: 'col-md-3 col-sm-6 col-xs-6' },
  { href: '/mua-ban/toan-quoc/xe-may',         icon: 'fa fa-motorcycle', label: 'Xe máy',       colClass: 'col-md-3 col-sm-6 col-xs-6' },
  { href: '/mua-ban/toan-quoc/bat-dong-san',   icon: 'fa fa-home',       label: 'Bất động sản', colClass: 'col-md-3 col-sm-6 col-xs-6' },
  { href: '/mua-ban/toan-quoc/do-gia-dung',    icon: 'fa fa-television', label: 'Đồ gia dụng',  colClass: 'col-md-3 col-sm-6 col-xs-6' },
];

const HOT_CATEGORIES_LIST: HotCategory[] = [
  {
    href: '/mua-ban/toan-quoc/xe-co',
    icon: 'fa fa-car',
    secondaryIcon: 'fa fa-motorcycle',
    secondaryIconStyle: { fontSize: '40px', marginLeft: '-5px' },
    label: 'Xe cộ',
    colClass: 'col-md-4 col-sm-6 col-xs-12',
  },
  { href: '/mua-ban/toan-quoc/thoi-trang',          icon: 'fa fa-female',        label: 'Thời trang',            colClass: 'col-md-4 col-sm-6 col-xs-12' },
  { href: '/mua-ban/toan-quoc/dich-vu',             icon: 'fa fa-suitcase',      label: 'Dịch vụ',               colClass: 'col-md-4 col-sm-6 col-xs-12' },
  {
    href: '/mua-ban/toan-quoc/do-dien-tu',
    icon: 'fa fa-desktop',
    secondaryIcon: 'fa fa-mobile',
    secondaryIconStyle: { fontSize: '40px', marginLeft: '-5px' },
    label: 'Đồ điện tử',
    colClass: 'col-md-4 col-sm-6 col-xs-12',
  },
  { href: '/mua-ban/toan-quoc/the-thao-giai-tri',   icon: 'fa fa-futbol-o',      label: 'Thể thao & giải trí',   colClass: 'col-md-4 col-sm-6 col-xs-12' },
  { href: '/mua-ban/toan-quoc/viec-lam-tuyen-dung', icon: 'fa fa-graduation-cap',label: 'Tuyển dụng & việc làm', colClass: 'col-md-4 col-sm-6 col-xs-12' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function HotCategoryItem({ item }: { item: HotCategory }) {
  return (
    <Link href={item.href} className={`cat-hot-item ${item.colClass}`}>
      <div>
        <div className="cat-icon">
          <i className={item.icon} />
          {item.secondaryIcon && (
            <i className={item.secondaryIcon} style={item.secondaryIconStyle} />
          )}
        </div>
        <div className="cat-name">{item.label}</div>
      </div>
    </Link>
  );
}

// Hàm fetch dữ liệu trực tiếp trên Server (tận dụng Data Cache của Next.js)
async function getHomeData() {
  // Use the server-side base URL (API_SERVER_URL) so SSR requests hit the
  // API gateway directly, not the Next.js app itself.
  const baseUrl = process.env.API_SERVER_URL || 'http://localhost:3000';

  try {
    const [catsRes, citiesRes] = await Promise.all([
      fetch(`${baseUrl}/categories`, { next: { revalidate: 60 } }),
      fetch(`${baseUrl}/cities`, { next: { revalidate: 60 } }),
    ]);

    if (!catsRes.ok) throw new Error(`/categories returned ${catsRes.status}`);
    if (!citiesRes.ok) throw new Error(`/cities returned ${citiesRes.status}`);

    const [categories, areas]: [Category[], Area[]] = await Promise.all([
      catsRes.json(),
      citiesRes.json(),
    ]);

    return { categories, areas };
  } catch (err) {
    console.error('Failed to fetch home data on server', err);
    return { categories: [], areas: [] };
  }
}

export default async function HomePage() {
  // Lấy dữ liệu trực tiếp trên Server khi có request
  const { categories, areas } = await getHomeData();

  return (
    <div>
      {/* ── Search bar — truyền dữ liệu từ Server xuống qua props ──────── */}
      <div id="search">
        <SearchBar
          categories={categories.map((cat) => ({
            value: cat.alias,
            label: cat.name,
            level: cat.level,
            parent_id: cat.parent_id ?? undefined,
            _id: cat._id,
          }))}
          locations={areas.map((a) => ({ value: a.alias, label: a.name }))}
          defaultLocation="toan-quoc"
          defaultCategory="tat-ca-danh-muc"
        />
      </div>

      <div id="content">
        {/* ── LEFT col: hot categories (Server Component) ────────────── */}
        <div
          id="category-hot"
          className={`col-md-6 col-sm-6 col-xs-12 ${styles.section}`}
        >
          <div id="category-hot-top">
            <h4 className={`text-center ${styles.sectionTitle}`}>
              <i className="fa fa-star" /> Các mục được tìm kiếm hàng đầu!
            </h4>

            {HOT_CATEGORIES_TOP.map((item) => (
              <HotCategoryItem key={item.href} item={item} />
            ))}

            <div className="clearfix" />
          </div>

          <div id="category-hot-list">
            {HOT_CATEGORIES_LIST.map((item) => (
              <HotCategoryItem key={item.href} item={item} />
            ))}
            <div className="clearfix" />
          </div>
        </div>

        {/* ── RIGHT col: area buttons (Render thẳng trên Server, bỏ 'use client') */}
        <div id="area" className={`col-md-6 col-sm-6 col-xs-12 ${styles.section}`}>
          <div className={styles.areaList}>
            <Link className={styles.btn1} href="/mua-ban/toan-quoc">
              <div className={styles.line1} /><div className={styles.line2} />
              <div className={styles.line3} /><div className={styles.line4} />
              <p>Toàn quốc</p>
            </Link>

            {areas.map((a) => (
              <Link key={a.alias} className={styles.btn2} href={`/mua-ban/${a.alias}`}>
                <div className={styles.line1} /><div className={styles.line2} />
                <div className={styles.line3} /><div className={styles.line4} />
                <p>{a.name}</p>
              </Link>
            ))}
            <div className="clearfix" />
          </div>
        </div>

        <div className="clearfix" />

        {/* ── Banner ───────────────────────────────────────────────────────── */}
        <div id="banner" className={`col-md-12 col-sm-12 col-xs-12 text-center ${styles.bannerWrapper}`}>
          <Link href="/dang-ky">
            <Image
              src="/images/banner_homepage.gif"
              alt="Đăng ký ngay"
              width={1200}
              height={200}
              className={styles.bannerImage}
              priority
              unoptimized
            />
          </Link>
        </div>
      </div>
    </div>
  );
}