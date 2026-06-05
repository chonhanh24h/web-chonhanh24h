import React from 'react';
import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="container">
      <div id="menu-footer">
        <div className="col-lg-2 col-md-2 col-sm-4 col-xs-6">
          <ul>
            <li><Link href="/about">Rules</Link></li>
            <li><Link href="/about">Security</Link></li>
            <li><Link href="/about">Conditions</Link></li>
            <li><Link href="/about">Privacy</Link></li>
          </ul>
        </div>
        <div className="col-lg-2 col-md-2 col-sm-4 col-xs-6">
          <ul>
            <li><Link href="/about">Remode Ad</Link></li>
          </ul>
        </div>
        <div className="col-lg-2 col-md-2 col-sm-4 col-xs-6">
          <ul>
            <li><Link href="/about">About us</Link></li>
            <li><Link href="/about">Work with us</Link></li>
          </ul>
        </div>
        <div className="col-lg-2 col-md-2 col-sm-4 col-xs-6">
          <ul>
            <li><Link href="/about">CSR</Link></li>
          </ul>
        </div>
        <div className="col-lg-2 col-md-2 col-sm-4 col-xs-6">
          <ul>
            <li><a href="#"><i className="fa fa-facebook"></i> Facebook</a></li>
            <li><a href="#"><i className="fa fa-twitter"></i> Twitter</a></li>
          </ul>
        </div>
        <div className="clearfix"></div>
      </div>
      <div id="bottom-footer">
        <div className="logo-footer" style={{ margin: '0 auto 10px', width: '150px', height: '40px', backgroundImage: 'url(/images/logo.png)', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }}></div>
        <p>© 2026 Chợ Nhanh 24h. Phát triển bởi 23Sale Team</p>
      </div>
    </footer>
  );
};

export default Footer;
