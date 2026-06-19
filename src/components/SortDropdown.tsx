'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';

type SortOption = {
  label: string;
  value: string;
};

const DEFAULT_OPTIONS: SortOption[] = [
  { label: 'Mới nhất', value: 'time_desc' },
  { label: 'Giá tăng dần', value: 'price_asc' },
  { label: 'Giá giảm dần', value: 'price_desc' },
];

interface SortDropdownProps {
  options?: SortOption[];
  onSelect?: (option: SortOption) => void;
}

export default function SortDropdown({
  options = DEFAULT_OPTIONS,
  onSelect,
}: SortDropdownProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SortOption>(options[0]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentSort = searchParams.get('sort');
    if (currentSort) {
      const opt = options.find((o) => o.value === currentSort);
      if (opt) setSelected(opt);
    }
  }, [searchParams, options]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelect = (option: SortOption) => {
    setSelected(option);
    setOpen(false);
    
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', option.value);
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
    
    onSelect?.(option);
  };

  return (
    <div id="sort-bar">
      <div className={`dropdown${open ? ' open' : ''}`} ref={ref}>
        <button
          className="btn btn-default dropdown-toggle"
          type="button"
          id="dropdownMenu1"
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          Sắp xếp: <strong>{selected.label}</strong>
          <span className="fa fa-sort" style={{ marginLeft: '5px' }}></span>
        </button>
        <ul className="dropdown-menu" aria-labelledby="dropdownMenu1" style={{ display: open ? 'block' : 'none' }}>
          {options.map((opt) => (
            <li key={opt.value}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(opt);
                }}
              >
                {opt.value === selected.value && (
                  <i className="fa fa-check" style={{ marginRight: '8px', color: '#0097A6' }}></i>
                )}
                {opt.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
