'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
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
      <div id="menu" className={styles.topMenu}>
        <ul className={styles.topMenuList}>
          <li><Link href="/meo-ban-hang">Mẹo bán hàng</Link></li>
          <li><Link href="/lien-he">Liên hệ</Link></li>
        </ul>
      </div>
      <div id="quan-bar" className={styles.headerBar}>
        <div id="logo" className={styles.logoWrapper}>
          <Link href="/">
            <img src="/images/logo.png" alt="Logo" className={styles.logoImg} />
          </Link>
        </div>
        <div id="login" className={styles.authWrapper}>
          {user ? (
            <div ref={dropdownRef} className={styles.dropdownWrapper} id="logged">
              <button
                className={styles.navBtnOutline}
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <i className="glyphicon glyphicon-user"></i>
                {user.email ? user.email.split('@')[0] : 'Tài khoản'}
                <span className="caret"></span>
              </button>
              {dropdownOpen && (
                <ul className={styles.dropdownMenu}>
                  <li><Link href="/tai-khoan/tin-dang-cua-toi" onClick={() => setDropdownOpen(false)}><i className="glyphicon glyphicon-camera"></i> Tin đăng của tôi</Link></li>
                  <li><Link href="/tai-khoan/tin-yeu-thich" onClick={() => setDropdownOpen(false)}><i className="glyphicon glyphicon-heart"></i> Yêu thích</Link></li>
                  <li><Link href="/tai-khoan/thong-tin-ca-nhan" onClick={() => setDropdownOpen(false)}><i className="glyphicon glyphicon-user"></i> Tài khoản</Link></li>
                  <li role="separator" className={styles.dropdownDivider}></li>
                  <li><a href="#" onClick={(e) => { e.preventDefault(); logout(); setDropdownOpen(false); }}><i className="glyphicon glyphicon-log-out"></i> Đăng xuất</a></li>
                </ul>
              )}
            </div>
          ) : (
            <>
              <Link href="/dang-nhap" id="btn-login">
                <button className={styles.navBtn} type="button">Đăng nhập</button>
              </Link>
              <Link href="/dang-ky" id="btn-register">
                <button className={styles.navBtn} type="button">Đăng ký</button>
              </Link>
            </>
          )}
          {user && (
            <Link href="/dang-tin">
              <button className={styles.postBtn} id="btn-post" type="button">
                Đăng tin <i className="glyphicon glyphicon-camera"></i>
              </button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
