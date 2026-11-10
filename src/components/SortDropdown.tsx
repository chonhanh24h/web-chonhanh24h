'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import styles from './SortDropdown.module.css';

export type SortOption = {
  label: string;
  value: string;
};

export const DEFAULT_SORT_OPTIONS: SortOption[] = [
  { label: 'Thời gian (mới nhất)', value: 'time_desc' },
  { label: 'Giá tăng dần', value: 'price_asc' },
  { label: 'Giá giảm dần', value: 'price_desc' },
];

export interface SortDropdownProps {
  options?: SortOption[];
  onSelect?: (option: SortOption) => void;
  className?: string;
}

export default function SortDropdown({
  options = DEFAULT_SORT_OPTIONS,
  onSelect,
  className = '',
}: SortDropdownProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SortOption>(options[0]);
  const ref = useRef<HTMLDivElement>(null);

  // Sync selected state with URL query param `sort`
  useEffect(() => {
    const currentSort = searchParams.get('sort');
    if (currentSort) {
      const opt = options.find((o) => o.value === currentSort);
      if (opt) {
        setSelected(opt);
        return;
      }
    }
    // Default fallback to first option
    setSelected(options[0]);
  }, [searchParams, options]);

  // Click outside and ESC key listener to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelect = (option: SortOption) => {
    setSelected(option);
    setOpen(false);

    const params = new URLSearchParams(searchParams.toString());
    // If selecting default sort, remove param for cleaner URL, otherwise set it
    if (option.value === options[0].value) {
      params.delete('sort');
    } else {
      params.set('sort', option.value);
    }
    params.delete('page');

    const queryString = params.toString();
    router.push(`${pathname}${queryString ? `?${queryString}` : ''}`);

    onSelect?.(option);
  };

  return (
    <div id="sort-bar" className={`${styles.wrapper} ${className}`.trim()} ref={ref}>
      <button
        className={`${styles.button} ${open ? styles.buttonOpen : ''}`}
        type="button"
        id="dropdownMenu1"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={styles.buttonContent}>
          <span className={styles.label}>Sắp xếp:</span>
          <strong className={styles.value}>{selected.label}</strong>
        </span>
        <i
          className={`fa fa-chevron-down ${styles.icon} ${open ? styles.iconRotated : ''}`}
          aria-hidden="true"
        ></i>
      </button>

      {open && (
        <ul
          className={styles.menu}
          role="menu"
          aria-labelledby="dropdownMenu1"
        >
          {options.map((opt) => {
            const isSelected = opt.value === selected.value;
            return (
              <li key={opt.value} className={styles.menuItem} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={`${styles.optionButton} ${isSelected ? styles.optionSelected : ''}`}
                  onClick={() => handleSelect(opt)}
                >
                  <span>{opt.label}</span>
                  {isSelected && (
                    <i className={`fa fa-check ${styles.checkIcon}`} aria-hidden="true"></i>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
