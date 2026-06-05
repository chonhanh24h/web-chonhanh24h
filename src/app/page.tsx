'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const categories = [
  { name: "Ô tô", iconClass: "fa fa-car", alias: "o-to" },
  { name: "Xe máy", iconClass: "fa fa-motorcycle", alias: "xe-may" },
  { name: "Bất động sản", iconClass: "fa fa-home", alias: "bat-dong-san" },
  { name: "Đồ gia dụng", iconClass: "fa fa-television", alias: "do-gia-dung" },
  { name: "Thời trang", iconClass: "fa fa-female", alias: "thoi-trang" },
  { name: "Dịch vụ", iconClass: "fa fa-suitcase", alias: "dich-vu" },
  { name: "Đồ điện tử", iconClass: "fa fa-desktop", alias: "do-dien-tu" },
  { name: "Tuyển dụng & việc làm", iconClass: "fa fa-graduation-cap", alias: "viec-lam-tuyen-dung" }
];

const areas = [
  { name: "Hà Nội", alias: "ha-noi" },
  { name: "TP. Hồ Chí Minh", alias: "ho-chi-minh" },
  { name: "Đà Nẵng", alias: "da-nang" },
  { name: "Cần Thơ", alias: "can-tho" },
  { name: "Hải Phòng", alias: "hai-phong" },
  { name: "Bình Dương", alias: "binh-duong" },
  { name: "Đồng Nai", alias: "dong-nai" }
];

const featuredPosts = [
  { 
    id: 1, 
    title: "Honda Civic 2022 - Đẹp xuất sắc, giá hời", 
    price: "750,000,000 VND", 
    location: "TP. Hồ Chí Minh", 
    image: "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=400",
    date: "10 phút trước"
  },
  { 
    id: 2, 
    title: "Căn hộ 2PN Vinhomes Grand Park view hồ", 
    price: "3,200,000,000 VND", 
    location: "TP. Hồ Chí Minh", 
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=400",
    date: "25 phút trước"
  },
  { 
    id: 3, 
    title: "iPhone 15 Pro Max 256GB VN/A", 
    price: "24,500,000 VND", 
    location: "Hà Nội", 
    image: "https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=400",
    date: "1 giờ trước"
  },
  { 
    id: 4, 
    title: "MacBook Air M2 Silver 8G/256", 
    price: "18,900,000 VND", 
    location: "Đà Nẵng", 
    image: "https://images.unsplash.com/photo-1611186871348-b1ec696e52c9?auto=format&fit=crop&q=80&w=400",
    date: "3 giờ trước"
  },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('toan-quoc');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    let url = `/search?area=${area}`;
    if (category) url += `&category=${category}`;
    if (query) url += `&q=${query}`;
    router.push(url);
  };

  return (
    <div>
      <style>{`
        .btn-1 {
          width: 100%;
          height: 48px;
          display: block;
          border: 2px solid rgba(247, 245, 241, 1);
          padding: 13px 0 0;
          position: relative;
          margin-bottom: 10px;
          text-decoration: none;
        }
        .btn-2 {
          float: left;
          width: 49%;
          height: 48px;
          display: block;
          border: 2px solid rgba(247, 245, 241, 1);
          padding: 13px 0 0;
          position: relative;
          margin-bottom: 10px;
          text-decoration: none;
        }
        .btn-1:hover, .btn-2:hover {
          text-decoration: none;
        }
        .btn-2:nth-child(odd) {
          margin-left: 1%;
        }
        .btn-2:nth-child(even) {
          margin-right: 1%;
        }
        .btn-1 p, .btn-2 p {
          color: #0097A6;
          text-align: center;
          text-transform: uppercase;  
          font-weight: bold;
          font-size: 14px;
        }
        .line_1 {
          position: absolute;
          top: -2px;
          left: 0px;
          width: 0px;
          height: 2px;
          background: #0097A6;
          transition: .4s width ease-out .5s;
        }
        .line_2 {
          position: absolute;
          top: -2px;
          right: -2px;
          background: #0097A6;
          width: 2px;
          height: 0px;
          transition: .4s height ease-out .1s;
        }
        .line_3 {
          position: absolute;
          bottom: -2px;
          right: 0px;
          width: 0px;
          height: 2px;
          background: #0097A6;
          transition: .4s width ease-out .5s;
        }
        .line_4 {
          position: absolute;
          bottom: -2px;
          left: -2px;
          background: #0097A6;
          width: 2px;
          height: 0px;
          transition: .4s height ease-out .1s;
        }
        .btn-1:hover .line_1, .btn-2:hover .line_1 {
          width: 100%;
          transition: .4s width ease-out .1s;
        }
        .btn-1:hover .line_2, .btn-2:hover .line_2 {
          height: 48px;
          transition: .4s height ease-out .5s;
        }
        .btn-1:hover .line_3, .btn-2:hover .line_3 {
          width: 100%;
          transition: .4s width ease-out .1s;
        }
        .btn-1:hover .line_4, .btn-2:hover .line_4 {
          height: 48px;
          transition: .4s height ease-out .5s;
        }
        
        /* Product Cards styling matching detail page sidebar list */
        .post-card-grid {
          margin-top: 40px;
          margin-bottom: 40px;
        }
        .post-card-grid h2 {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 20px;
          color: #5A5A5A;
        }
        .post-card-item {
          border: 1px solid #ccc;
          border-radius: 5px;
          background: #fff;
          margin-bottom: 20px;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .post-card-item:hover {
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
        .post-card-item img {
          width: 100%;
          height: 180px;
          object-cover: cover;
        }
        .post-card-body {
          padding: 15px;
        }
        .post-card-body h3 {
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 10px 0;
          height: 40px;
          overflow: hidden;
          color: #5A5A5A;
        }
        .post-card-body .price {
          font-size: 18px;
          font-weight: bold;
          color: #F9423A;
        }
        .post-card-body .location {
          font-size: 12px;
          color: #969696;
          margin-top: 5px;
        }
      `}</style>

      <div id="search">
        <form className="form-inline" onSubmit={handleSearch}>
          <h3 className="col-md-2 col-sm-12 col-xs-12 text-center" style={{ margin: 0, padding: '10px 5px 10px 0px', fontWeight: 'bold' }}>Bạn cần tìm?</h3>
          <div className="form-group col-md-3 col-sm-4 col-xs-12" style={{ paddingRight: 0 }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Samsung galaxy S7, Exciter 2015"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ width: '100%', height: '50px' }}
            />
          </div>
          <div className="form-group col-md-3 col-sm-4 col-xs-6" style={{ paddingRight: 0 }}>
            <select 
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ width: '100%', height: '50px' }}
            >
              <option value="">Danh mục</option>
              {categories.map(cat => (
                <option key={cat.alias} value={cat.alias}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group col-md-3 col-sm-4 col-xs-6" style={{ paddingRight: 0 }}>
            <select 
              className="form-control"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              style={{ width: '100%', height: '50px' }}
            >
              <option value="toan-quoc">Khu vực</option>
              {areas.map(a => (
                <option key={a.alias} value={a.alias}>{a.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group col-md-1 col-sm-12 col-xs-12" style={{ paddingRight: 0 }}>
            <button type="submit" className="btn btn-default search-submit" style={{ width: '100%', height: '50px', background: '#0097A6', color: '#fff', fontSize: '20px', fontWeight: 'bold', border: 'none' }}>
              <i className="glyphicon glyphicon-search"></i>
            </button>
          </div>
          <div className="clearfix"></div>
        </form>
      </div>

      <div id="content">
        <div id="category-hot" className="col-md-6 col-sm-6 col-xs-12" style={{ margin: '40px 0px' }}>
          <h2 style={{ margin: '0px 0px 15px', fontWeight: 'bold' }}>Những danh mục hàng đầu</h2>
          <div id="category-hot-top" style={{ background: '#e4f2f2', padding: '10px 0px', borderRadius: '5px', marginBottom: '15px' }}>
            <p style={{ fontSize: '16px', lineHeight: '34px', textAlign: 'center', margin: 0, color: '#0097A6' }}>
              Các mục được tìm kiếm hàng đầu!
            </p>
            {categories.slice(0, 4).map(cat => (
              <Link key={cat.alias} href={`/search?category=${cat.alias}`} className="cat-hot-item col-md-3 col-sm-6 col-xs-6">
                <div>
                  <div className="cat-icon" style={{ height: '80px', textAlign: 'center', fontSize: '60px', paddingTop: '5px' }}><i className={cat.iconClass}></i></div>
                  <div className="cat-name" style={{ padding: '5px', fontSize: '16px', textAlign: 'center', fontWeight: 'bold' }}>{cat.name}</div>
                </div>
              </Link>
            ))}
            <div className="clearfix"></div>
          </div>

          <div id="category-hot-list">
            {categories.slice(4).map(cat => (
              <Link key={cat.alias} href={`/search?category=${cat.alias}`} className="cat-hot-item col-md-4 col-sm-6 col-xs-12">
                <div>
                  <div className="cat-icon" style={{ height: '80px', textAlign: 'center', fontSize: '60px', paddingTop: '5px' }}><i className={cat.iconClass}></i></div>
                  <div className="cat-name" style={{ padding: '5px', fontSize: '16px', textAlign: 'center', fontWeight: 'bold' }}>{cat.name}</div>
                </div>
              </Link>
            ))}
            <div className="clearfix"></div>
          </div>
        </div>

        <div id="area" className="col-md-6 col-sm-6 col-xs-12" style={{ margin: '40px 0px' }}>
          <h2 style={{ margin: '0px 0px 15px', fontWeight: 'bold' }}>Mạng lưới mua bán rộng khắp</h2>
          <div style={{ marginTop: '20px' }}>
            <Link className="btn-1" href="/search?area=toan-quoc">
              <div className="line_1"></div><div className="line_2"></div><div className="line_3"></div><div className="line_4"></div>
              <p>Toàn quốc</p>
            </Link>
            {areas.map(a => (
              <Link key={a.alias} className="btn-2" href={`/search?area=${a.alias}`}>
                <div className="line_1"></div><div className="line_2"></div><div className="line_3"></div><div className="line_4"></div>
                <p>{a.name}</p>
              </Link>
            ))}
            <div className="clearfix"></div>
          </div>
        </div>

        <div className="clearfix"></div>

        <div id="banner" className="col-md-12 col-sm-12 col-xs-12 text-center" style={{ marginBottom: '30px' }}>
          <Link href="/register"><img src="/images/banner_homepage.gif" alt="Đăng ký ngay" style={{ width: '100%' }} /></Link>
        </div>

        <div className="clearfix"></div>

        {/* Featured Posts Grid matching traditional timmuaraoban layout */}
        <div className="post-card-grid col-md-12">
          <h2>Tin đăng mới nổi bật</h2>
          <div className="row">
            {featuredPosts.map(post => (
              <div key={post.id} className="col-md-3 col-sm-6 col-xs-12">
                <div className="post-card-item">
                  <Link href={`/posts/${post.id}`}>
                    <img src={post.image} alt={post.title} />
                  </Link>
                  <div className="post-card-body">
                    <Link href={`/posts/${post.id}`} style={{ textDecoration: 'none' }}>
                      <h3>{post.title}</h3>
                    </Link>
                    <p className="price">{post.price}</p>
                    <p className="location"><i className="fa fa-map-marker"></i> {post.location} • {post.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="clearfix"></div>
      </div>
    </div>
  );
}
