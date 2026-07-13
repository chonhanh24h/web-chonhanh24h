'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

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
    <header className="container">
      <div id="menu">
        <ul className="pull-right">
          <li><Link href="/meo-ban-hang">Mẹo bán hàng</Link></li>
          <li><Link href="/lien-he">Liên hệ</Link></li>
        </ul>
      </div>
      <div className="clearfix"></div>
      <div id="quan-bar">
        <div id="logo" className="pull-left" style={{ padding: '15px 0px' }}>
          <Link href="/">
            <img src="/images/logo.png" alt="Logo" style={{ width: '200px' }} />
          </Link>
        </div>
        <div id="login" className="pull-right" style={{ padding: '15px 0px' }}>
          {user ? (
            <div ref={dropdownRef} className="dropdown pull-left" id="logged" style={{ position: 'relative' }}>
              <button
                className="btn btn-default dropdown-toggle"
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{ color: '#fff', background: 'none', border: '1px solid #fff', borderRadius: '4px', fontWeight: 'bold' }}
              >
                <i className="glyphicon glyphicon-user"></i> {user.email ? user.email.split('@')[0] : 'Tài khoản'}
                <span className="caret" style={{ marginLeft: '5px' }}></span>
              </button>
              {dropdownOpen && (
                <ul className="dropdown-menu" style={{ display: 'block', background: '#F9423A', minWidth: '200px', position: 'absolute', top: '100%', left: 0, zIndex: 1000 }}>
                  <li><Link href="/tai-khoan/tin-dang-cua-toi" style={{ color: '#fff', padding: '10px', display: 'block' }} onClick={() => setDropdownOpen(false)}><i className="glyphicon glyphicon-camera"></i> Tin đăng của tôi</Link></li>
                  <li><Link href="/tai-khoan/tin-yeu-thich" style={{ color: '#fff', padding: '10px', display: 'block' }} onClick={() => setDropdownOpen(false)}><i className="glyphicon glyphicon-heart"></i> Yêu thích</Link></li>
                  <li><Link href="/tai-khoan/thong-tin-ca-nhan" style={{ color: '#fff', padding: '10px', display: 'block' }} onClick={() => setDropdownOpen(false)}><i className="glyphicon glyphicon-user"></i> Tài khoản</Link></li>
                  <li role="separator" className="divider" style={{ height: '1px', margin: '9px 0', overflow: 'hidden', backgroundColor: '#bf312c' }}></li>
                  <li><a href="#" style={{ color: '#fff', padding: '10px', display: 'block' }} onClick={(e) => { e.preventDefault(); logout(); setDropdownOpen(false); }}><i className="glyphicon glyphicon-log-out"></i> Đăng xuất</a></li>
                </ul>
              )}
            </div>
          ) : (
            <>
              <Link href="/dang-nhap" id="btn-login" className="pull-left" style={{ marginRight: '10px' }}><button className="btn btn-default" style={{ color: '#fff', background: 'none', border: 'none', fontWeight: 'bold', height: '50px', fontSize: '20px' }}>Đăng nhập</button></Link>
              <Link href="/dang-ky" id="btn-register" className="pull-left" style={{ marginRight: '10px' }}><button className="btn btn-default" style={{ color: '#fff', background: 'none', border: 'none', height: '50px', fontSize: '20px' }}>Đăng ký</button></Link>
            </>
          )}
          {user && (
            <Link href="/dang-tin" className="pull-left">
              <button className="btn btn-default btn-post" id="btn-post" style={{ height: '50px', color: '#fff', fontSize: '20px', border: 'none', fontWeight: 'bold', width: '250px', background: '#bf312c' }}>Đăng tin <i className="glyphicon glyphicon-camera"></i></button>
            </Link>
          )}
        </div>
        <div className="clearfix"></div>
      </div>
    </header>
  );
};

export default Header;
