'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import styles from './SearchBar.module.css';

interface Option {
  value: string;
  label: string;
  level?: number;
  parent_id?: string;
  _id?: string;
}

interface SearchBarProps {
  categories: Option[];
  locations: Option[];
  /** For controlled mode with callback (used by homepage) */
  onSearch?: (query: string, category: string, location: string) => void;
  /** Default/initial values */
  defaultQuery?: string;
  defaultCategory?: string;
  defaultLocation?: string;
  /** Placeholder for the search input */
  queryPlaceholder?: string;
  /** Whether to show/hide the "Bạn cần tìm?" heading */
  showTitle?: boolean;
  /** Value for the default "Khu vực" option */
  locationDefaultValue?: string;
  /** Value for the default "Danh mục" option */
  categoryDefaultValue?: string;
}

export default function SearchBar({
  categories,
  locations,
  onSearch,
  defaultQuery = '',
  defaultCategory = '',
  defaultLocation = '',
  queryPlaceholder = 'Nội dung tìm kiếm',
  showTitle = true,
  locationDefaultValue = 'toan-quoc',
  categoryDefaultValue = 'tat-ca-danh-muc',
}: SearchBarProps) {
  const router = useRouter();
  const isControlled = typeof onSearch === 'function';

  const [query, setQuery] = useState(defaultQuery);
  const [category, setCategory] = useState(defaultCategory || categoryDefaultValue);
  const [location, setLocation] = useState(defaultLocation || locationDefaultValue);

  React.useEffect(() => {
    setQuery(defaultQuery);
  }, [defaultQuery]);

  React.useEffect(() => {
    setCategory(defaultCategory || categoryDefaultValue);
  }, [defaultCategory, categoryDefaultValue]);

  React.useEffect(() => {
    setLocation(defaultLocation || locationDefaultValue);
  }, [defaultLocation, locationDefaultValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isControlled) {
      onSearch(query, category, location);
    } else {
      const loc = location || locationDefaultValue;
      const cat = category || categoryDefaultValue;
      const catPath = cat === categoryDefaultValue ? '' : `/${cat}`;
      const url = `/mua-ban/${loc}${catPath}${query ? `?q=${encodeURIComponent(query)}` : ''}`;
      router.push(url);
    }
  };

  // Filter and sort categories to show hierarchy (level 1 and 2)
  let displayCategories = categories;
  if (categories.length > 0 && categories[0].level !== undefined) {
    const level1 = categories.filter((c) => c.level === 1);
    const level2 = categories.filter((c) => c.level === 2);

    const sortedCategories: Option[] = [];
    level1.forEach((p) => {
      sortedCategories.push(p);
      const children = level2.filter((c) => c.parent_id === p._id);
      children.forEach((c) => sortedCategories.push(c));
    });

    displayCategories = sortedCategories;
  }

  return (
    <form
      className={showTitle ? styles.searchForm : `${styles.searchForm} ${styles.searchFormNoTitle}`}
      onSubmit={handleSubmit}
    >
      {showTitle && (
        <h3 className={styles.searchTitle}>
          Bạn cần tìm?
        </h3>
      )}
      <div className={`${styles.formGroup} ${styles.formGroupInput}`}>
        <input
          type="text"
          className={styles.formInput}
          placeholder={queryPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className={styles.formGroup}>
        <select
          className={styles.formSelect}
          value={category}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCategory(e.target.value)}
        >
          <option value={categoryDefaultValue}>Danh mục</option>
          {displayCategories.map((cat) => (
            <option
              key={cat.value}
              value={cat.value}
              className={cat.level === 1 ? styles.categoryOptParent : styles.categoryOptChild}
            >
              {cat.level === 2 ? `\u00A0\u00A0\u00A0\u00A0${cat.label}` : cat.label}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.formGroup}>
        <select
          className={styles.formSelect}
          value={location}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setLocation(e.target.value)}
        >
          <option value={locationDefaultValue}>Khu vực</option>
          {locations.map((loc) => (
            <option key={loc.value} value={loc.value}>
              {loc.label}
            </option>
          ))}
        </select>
      </div>
      <div className={`${styles.formGroup} ${styles.formGroupButton}`}>
        <button
          type="submit"
          className={styles.submitBtn}
          title="Tìm kiếm"
          aria-label="Tìm kiếm"
        >
          <Search size={20} strokeWidth={2.5} />
        </button>
      </div>
    </form>
  );
}