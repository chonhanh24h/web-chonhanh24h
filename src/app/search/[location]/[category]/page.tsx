'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/services/api';
import Link from 'next/link';
import SearchBar from '@/components/SearchBar';

function SearchPageContent({ params }: { params: Promise<{ location: string, category: string }> | { location: string, category: string } }) {
  // In Next.js 15+, params is a Promise. In older versions it's an object. 
  // We can use React.use() to unwrap if it's a promise, or just use it directly.
  const resolvedParams = params instanceof Promise ? React.use(params) : params;
  const { location, category } = resolvedParams;
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Redirect to /mua-ban/[location] when category is "tat-ca-danh-muc"
  useEffect(() => {
    if (category === 'tat-ca-danh-muc') {
      const searchStr = searchParams.toString();
      router.replace(`/mua-ban/${location}${searchStr ? `?${searchStr}` : ''}`);
    }
  }, [category, location, router, searchParams]);

  if (category === 'tat-ca-danh-muc') {
    return (
      <div className="container" style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Đang chuyển hướng...</p>
      </div>
    );
  }
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const createPageUrl = (pageNumber: number) => {
    const queryParams = new URLSearchParams(searchParams.toString());
    queryParams.set('page', pageNumber.toString());
    Array.from(queryParams.keys()).forEach(key => {
      if (!queryParams.get(key)) {
        queryParams.delete(key);
      }
    });
    return `/mua-ban/${location}/${category}?${queryParams.toString()}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      const paramsObj = Object.fromEntries(searchParams.entries());
      const cleanedParams = Object.fromEntries(
        Object.entries(paramsObj).filter(([_, v]) => v !== '')
      );

      const apiParams: any = { ...cleanedParams };
      if (location !== 'toan-quoc') {
        apiParams.area_alias = location;
      }
      if (category !== 'tat-ca-danh-muc') {
        apiParams.category_alias = category;
      }

      console.log({ params: apiParams });
      try {
        const [postsRes, catsRes, citiesRes] = await Promise.all([
          api.get('/posts', { params: apiParams }),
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
  }, [searchParams, location, category]);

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
        <SearchBar
          categories={categories.map(cat => ({ value: cat.alias, label: cat.name, level: cat.level, parent_id: cat.parent_id, _id: cat._id }))}
          locations={cities.map(city => ({ value: city.alias, label: city.name }))}
          defaultQuery={searchParams.get('q') || searchParams.get('search') || ''}
          defaultCategory={category}
          defaultLocation={location}
          queryPlaceholder="Nội dung tìm kiếm"
          locationDefaultValue="toan-quoc"
          categoryDefaultValue="tat-ca-danh-muc"
        />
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

            {!isLoading && posts.length > 0 && (
              <div className="pagination-container" style={{ marginTop: '20px', textAlign: 'center' }}>
                <ul className="pagination">
                  <li className={currentPage <= 1 ? 'disabled' : ''}>
                    <Link
                      href={currentPage <= 1 ? '#' : createPageUrl(currentPage - 1)}
                      style={{ pointerEvents: currentPage <= 1 ? 'none' : 'auto' }}
                    >
                      &laquo; Previous
                    </Link>
                  </li>
                  <li className="active">
                    <span>{currentPage}</span>
                  </li>
                  <li className={posts.length < 20 ? 'disabled' : ''}>
                    <Link
                      href={posts.length < 20 ? '#' : createPageUrl(currentPage + 1)}
                      style={{ pointerEvents: posts.length < 20 ? 'none' : 'auto' }}
                    >
                      Next &raquo;
                    </Link>
                  </li>
                </ul>
              </div>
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

        <div className="clearfix"></div>
      </div>
    </div>
  );
}

export default function SearchPage({ params }: { params: Promise<{ location: string, category: string }> | { location: string, category: string } }) {
  return (
    <Suspense fallback={
      <div className="container" style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Đang tải trang tìm kiếm...</p>
      </div>
    }>
      <SearchPageContent params={params} />
    </Suspense>
  );
}
