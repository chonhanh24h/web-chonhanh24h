'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SearchBar from '@/components/SearchBar';
import api from '@/services/api';

const categoryIcons: Record<string, string> = {
  'o-to': 'fa fa-car',
  'xe-may': 'fa fa-motorcycle',
  'bat-dong-san': 'fa fa-home',
  'do-gia-dung': 'fa fa-television',
  'thoi-trang': 'fa fa-female',
  'dich-vu': 'fa fa-suitcase',
  'do-dien-tu': 'fa fa-desktop',
  'viec-lam-tuyen-dung': 'fa fa-graduation-cap',
};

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
  const [categories, setCategories] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catsRes, citiesRes] = await Promise.all([
          api.get('/categories'),
          api.get('/cities'),
        ]);
        setCategories(catsRes.data);
        setAreas(citiesRes.data);
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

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
        {!isLoading && (
          <SearchBar
            categories={categories.map((cat: any) => ({ value: cat.alias, label: cat.name, level: cat.level, parent_id: cat.parent_id, _id: cat._id }))}
            locations={areas.map((a: any) => ({ value: a.alias, label: a.name }))}
            defaultLocation="toan-quoc"
            onSearch={(q: string, cat: string, loc: string) => {
              let url = `/search?area=${loc}`;
              if (cat) url += `&category=${cat}`;
              if (q) url += `&q=${q}`;
              router.push(url);
            }}
          />
        )}
      </div>

      <div id="content">
        <div id="category-hot" className="col-md-6 col-sm-6 col-xs-12" style={{ margin: '40px 0px' }}>
          <div id="category-hot-top">
            <h4 className="text-center" style={{ color: '#0097A6' }}><i className="fa fa-star"></i> Các mục được tìm kiếm hàng đầu!</h4>
            <a href="/mua-ban/toan-quoc/o-to" className="cat-hot-item col-md-3 col-sm-6 col-xs-6">
              <div>
                <div className="cat-icon"><i className="fa fa-car"></i></div>
                <div className="cat-name">Ô tô</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/xe-may" className="cat-hot-item col-md-3 col-sm-6 col-xs-6">
              <div>
                <div className="cat-icon"><i className="fa fa-motorcycle"></i></div>
                <div className="cat-name">Xe máy</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/bat-dong-san" className="cat-hot-item col-md-3 col-sm-6 col-xs-6">
              <div>
                <div className="cat-icon"><i className="fa fa-home"></i></div>
                <div className="cat-name">Bất động sản</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/do-gia-dung" className="cat-hot-item col-md-3 col-sm-6 col-xs-6">
              <div>
                <div className="cat-icon"><i className="fa fa-television"></i></div>
                <div className="cat-name">Đồ gia dụng</div>
              </div>
            </a>

            <div className="clearfix"></div>
          </div>

          <div id="category-hot-list">
            <a href="/mua-ban/toan-quoc/xe-co" className="cat-hot-item col-md-4 col-sm-6 col-xs-12">
              <div>
                <div className="cat-icon"><i className="fa fa-car"></i><i className="fa fa-motorcycle" style={{ fontSize: '40px', marginLeft: '-5px' }}></i></div>
                <div className="cat-name">Xe cộ</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/thoi-trang" className="cat-hot-item col-md-4 col-sm-6 col-xs-12">
              <div>
                <div className="cat-icon"><i className="fa fa-female"></i></div>
                <div className="cat-name">Thời trang</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/dich-vu" className="cat-hot-item col-md-4 col-sm-6 col-xs-12">
              <div>
                <div className="cat-icon"><i className="fa fa-suitcase"></i></div>
                <div className="cat-name">Dịch vụ</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/do-dien-tu" className="cat-hot-item col-md-4 col-sm-6 col-xs-12">
              <div>
                <div className="cat-icon"><i className="fa fa-desktop"></i><i className="fa fa-mobile" style={{ fontSize: '40px', marginLeft: '-5px' }}></i></div>
                <div className="cat-name">Đồ điện tử</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/the-thao-giai-tri" className="cat-hot-item col-md-4 col-sm-6 col-xs-12">
              <div>
                <div className="cat-icon"><i className="fa fa-futbol-o"></i></div>
                <div className="cat-name">Thể thao & giải trí</div>
              </div>
            </a>
            <a href="/mua-ban/toan-quoc/viec-lam-tuyen-dung" className="cat-hot-item col-md-4 col-sm-6 col-xs-12">
              <div>
                <div className="cat-icon"><i className="fa fa-graduation-cap"></i></div>
                <div className="cat-name">Tuyển dụng & việc làm</div>
              </div>
            </a>
            <div className="clearfix"></div>
          </div>
        </div>

        <div id="area" className="col-md-6 col-sm-6 col-xs-12" style={{ margin: '40px 0px' }}>
          <div>
            <Link className="btn-1" href="/search?area=toan-quoc">
              <div className="line_1"></div><div className="line_2"></div><div className="line_3"></div><div className="line_4"></div>
              <p>Toàn quốc</p>
            </Link>
            {areas.map((a: any) => (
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
      </div>
    </div>
  );
}