'use client';

import Link from 'next/link';
import SearchBar from '@/components/SearchBar';
import { useHomeData } from '@/hooks/useHomeData';
import styles from './page.module.css';

// ─── Search bar section ───────────────────────────────────────────────────────
// Rendered above #content in page.tsx

export function HomeSearchSection() {
  const { categories, areas, isLoading } = useHomeData();

  if (isLoading) return null;

  return (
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
  );
}

// ─── Area link buttons ────────────────────────────────────────────────────────
// Rendered inside #content (right column) in page.tsx

export function HomeAreaSection() {
  const { areas } = useHomeData();

  return (
    <div className={styles.areaList}>
      <Link className={styles.btn1} href="/mua-ban/toan-quoc">
        <div className={styles.line1} />
        <div className={styles.line2} />
        <div className={styles.line3} />
        <div className={styles.line4} />
        <p>Toàn quốc</p>
      </Link>

      {areas.map((a) => (
        <Link key={a.alias} className={styles.btn2} href={`/mua-ban/${a.alias}`}>
          <div className={styles.line1} />
          <div className={styles.line2} />
          <div className={styles.line3} />
          <div className={styles.line4} />
          <p>{a.name}</p>
        </Link>
      ))}

      <div className="clearfix" />
    </div>
  );
}
