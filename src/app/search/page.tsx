'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/services/api';
import Link from 'next/link';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, catsRes, citiesRes] = await Promise.all([
          api.get('/posts', { params: Object.fromEntries(searchParams.entries()) }),
          api.get('/categories'),
          api.get('/cities'),
        ]);
        setPosts(postsRes.data);
        setCategories(catsRes.data);
        setCities(citiesRes.data);
      } catch (err) {
        console.error('Failed to fetch search data', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [searchParams]);

  return (
    <div>
      <link href="/css/category.css" rel="stylesheet" />
      <div id="search2">
        <div id="breadcrumbs">
          <ol className="breadcrumb">
            <li><Link href="/">Trang chủ</Link></li>
            <li className="active">Tìm kiếm</li>
          </ol>
        </div>
        <form className="form-inline" action="/search" method="GET">
          <h3 className="col-md-2 col-sm-2 col-xs-12">Bạn cần tìm?</h3>
          <div className="form-group col-md-3 col-sm-3 col-xs-4">
            <input type="text" name="search" defaultValue={searchParams.get('search') || ''} className="form-control" placeholder="Tên sản phẩm..." />
          </div>
          <div className="form-group col-md-3 col-sm-3 col-xs-3">
            <select name="categoryID" defaultValue={searchParams.get('categoryID') || ''} className="form-control">
              <option value="">Danh mục</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group col-md-3 col-sm-3 col-xs-3">
            <select name="cityID" defaultValue={searchParams.get('cityID') || ''} className="form-control">
              <option value="">Khu vực</option>
              {cities.map(city => (
                <option key={city._id} value={city._id}>{city.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group col-md-1 col-sm-1 col-xs-2">
            <button type="submit" className="btn btn-default search-submit"><i className="glyphicon glyphicon-search"></i> </button>
          </div>
          <div className="clearfix"></div>
        </form>
      </div>

      <div id="ads-main-top" className="col-md-12 col-sm-12 col-xs-12"></div>

      <div id="content">
        <div id="post-list" className="col-md-9 col-sm-9 col-xs-12 no-padding">
          <div id="sort-bar">
            <div className="dropdown">
              <button className="btn btn-default dropdown-toggle" type="button" id="dropdownMenu1" data-toggle="dropdown" aria-haspopup="true" aria-expanded="true">
                Sắp xếp: <strong>Thời gian</strong>
                <span className="fa fa-sort" style={{ marginLeft: '5px' }}></span>
              </button>
              <ul className="dropdown-menu" aria-labelledby="dropdownMenu1">
                <li><a href="#">Thời gian</a></li>
                <li><a href="#">Giá tăng dần</a></li>
                <li><a href="#">Giá giảm dần</a></li>
              </ul>
            </div>
          </div>

          <h1>{isLoading ? 'Đang tìm kiếm...' : `${posts.length} kết quả tìm được`}</h1>

          <div id="posts">
            {isLoading ? (
              <p className="text-center" style={{ padding: '20px' }}>Đang tải danh sách tin đăng...</p>
            ) : posts.length === 0 ? (
              <div className="text-center" style={{ padding: '40px' }}>
                <h3>Không tìm thấy kết quả nào</h3>
                <p>Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm của bạn.</p>
              </div>
            ) : (
              posts.map((post) => (
                <article key={post._id} className="post-item col-sm-12">
                  <div className="post-img">
                    <img 
                      src={post.image?.[0] || 'https://via.placeholder.com/400x300?text=No+Image'} 
                      alt={post.title} 
                    />
                    <div className="post-num-pic">
                      <span>{post.image?.length || 0}</span>
                    </div>
                  </div>
                  <div className="post-content">
                    <h3><Link href={`/posts/${post._id}`}>{post.title}</Link></h3>
                    <p className="item-price">{post.price?.toLocaleString('vi-VN')} đ</p>
                    <p>{post.address}</p>
                    <p>{new Date(post.createdAt).toLocaleDateString('vi-VN')} - {post.city}</p>
                    <div className="favorite"><i className="fa fa-heart-o"></i></div>
                  </div>
                  <div className="clearfix"></div>
                </article>
              ))
            )}
          </div>
        </div>

        <div id="post-list-hot" className="col-md-3 col-sm-3 hidden-xs">
          <ul>
            <li>
              <a href="#">
                <img src="/images/post/post_hot01.jpg" alt="" />
                <div className="post-num-pic"><span>5</span></div>
                <div className="post-hot-desc">
                  <h3>Camera singola</h3>
                  <span>300 €</span>
                </div>
              </a>
            </li>
          </ul>
        </div>

        <div id="category" className="col-md-12 col-sm-12 col-xs-12" style={{ marginTop: '30px' }}>
          <h4>Tất cả danh mục</h4>
          <ul>
            {categories.map((cat, idx) => (
              <li key={cat._id} className="col-md-2 col-sm-2 col-xs-6" style={{ marginBottom: '20px' }}>
                <h4>{cat.name}</h4>
                <ul>
                  <li><Link href={`/search?categoryID=${cat._id}`}>Xem tất cả</Link></li>
                </ul>
              </li>
            ))}
          </ul>
        </div>

        <div className="clearfix"></div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Đang tải trang tìm kiếm...</p>
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
