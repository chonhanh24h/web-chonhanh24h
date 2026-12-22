'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { User, Camera, Heart, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import styles from './Header.module.css';

const Header = () => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  return (
    <header className={`container ${styles.header}`}>
      <div className={styles.topMenu}>
        <ul className={styles.topMenuList}>
          <li><Link href="/meo-ban-hang">Mẹo bán hàng</Link></li>
          <li><Link href="/lien-he">Liên hệ</Link></li>
        </ul>
      </div>
      <div className={styles.headerBar}>
        <div className={styles.logoWrapper}>
          <Link href="/">
            <img src="/images/logo.png" alt="Logo" className={styles.logoImg} />
          </Link>
        </div>
        <div className={styles.authWrapper}>
          {user ? (
            <div ref={dropdownRef} className={styles.dropdownWrapper}>
              <button
                className={styles.navBtnOutline}
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                {user.email ? user.email.split('@')[0] : 'Tài khoản'}
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {dropdownOpen && (
                <ul className={styles.dropdownMenu}>
                  <li><Link href="/tai-khoan/tin-dang-cua-toi" onClick={() => setDropdownOpen(false)}><Camera className="w-4 h-4 shrink-0" aria-hidden="true" /> Tin đăng của tôi</Link></li>
                  <li><Link href="/tai-khoan/tin-yeu-thich" onClick={() => setDropdownOpen(false)}><Heart className="w-4 h-4 shrink-0" aria-hidden="true" /> Yêu thích</Link></li>
                  <li><Link href="/tai-khoan/thong-tin-ca-nhan" onClick={() => setDropdownOpen(false)}><User className="w-4 h-4 shrink-0" aria-hidden="true" /> Tài khoản</Link></li>
                  <li role="separator" className={styles.dropdownDivider}></li>
                  <li><a href="#" onClick={(e) => { e.preventDefault(); logout(); setDropdownOpen(false); }}><LogOut className="w-4 h-4 shrink-0" aria-hidden="true" /> Đăng xuất</a></li>
                </ul>
              )}
            </div>
          ) : (
            <>
              <Link href="/dang-nhap">
                <button className={styles.navBtn} type="button">Đăng nhập</button>
              </Link>
              <Link href="/dang-ky">
                <button className={styles.navBtn} type="button">Đăng ký</button>
              </Link>
            </>
          )}
          {user && (
            <Link href="/dang-tin">
              <button className={styles.postBtn} type="button">
                Đăng tin <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
