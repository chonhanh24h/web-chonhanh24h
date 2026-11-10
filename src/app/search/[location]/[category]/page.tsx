'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/services/api';
import Link from 'next/link';
import SearchBar from '@/components/SearchBar';
import SortDropdown from '@/components/SortDropdown';
import styles from '@/app/search/search.module.css';

function SearchPageContent({ params }: { params: Promise<{ location: string, category: string }> | { location: string, category: string } }) {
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
      <div className="min-h-[60vh] flex justify-center items-center">
        <p className="text-gray-500 text-sm">Đang chuyển hướng...</p>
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

  const currentCatObj = categories.find((c) => c.alias === category);

  const handleSaveFavorite = async (id: string) => {
    try {
      const res = await api.put('/account/my-favorite/save', { id });
      alert(res.data?.msg || 'Đã lưu vào danh sách yêu thích');
    } catch (error: any) {
      if (error.response?.status === 401) {
        alert('Vui lòng đăng nhập để lưu tin');
      } else {
        alert(error.response?.data?.msg || error.response?.data?.message || 'Có lỗi xảy ra');
      }
    }
  };

  return (
    <div className={styles.searchPage}>
      <div id="breadcrumbs" className={styles.breadcrumbs}>
        <ol className={styles.breadcrumbList}>
          <li>
            <Link href="/">Trang chủ</Link>
          </li>
          <li className={styles.breadcrumbSeparator}>/</li>
          <li>
            <Link href={`/mua-ban/${location}`}>Tìm kiếm</Link>
          </li>
          {currentCatObj && (
            <>
              <li className={styles.breadcrumbSeparator}>/</li>
              <li className={styles.breadcrumbCurrent}>{currentCatObj.name}</li>
            </>
          )}
        </ol>
      </div>

      <div id="search" className={styles.searchHeaderWrapper}>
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

      <div id="content" className={styles.postListCard}>
        <div id="post-list">
          <div className={styles.listHeader}>
            <h1 className={styles.listTitle}>
              {isLoading ? 'Đang tìm kiếm...' : `${posts.length} kết quả tìm được`}
            </h1>
            <SortDropdown />
          </div>

          <div id="posts">
            {isLoading ? (
              <div className={styles.loadingState}>
                <i className="fa fa-spinner fa-spin text-2xl text-brand-teal mb-2 block"></i>
                Đang tải danh sách tin đăng...
              </div>
            ) : posts.length === 0 ? (
              <div className={styles.emptyState}>
                <i className={`fa fa-search ${styles.emptyIcon}`}></i>
                <h3 className={styles.emptyTitle}>Không tìm thấy kết quả nào</h3>
                <p className={styles.emptyDesc}>Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm của bạn.</p>
              </div>
            ) : (
              <div className={styles.postsContainer}>
                {posts.map((post) => (
                  <article key={post._id} className={styles.postItem}>
                    <div className={styles.postThumb}>
                      <img
                        src={post.image?.[0] || 'https://via.placeholder.com/400x300?text=No+Image'}
                        alt={post.title}
                        onError={(e: any) => {
                          if (!e.target.dataset.fallback) {
                            e.target.dataset.fallback = '1';
                            e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
                          }
                        }}
                      />
                      <div className={styles.postBadge}>
                        <span>{post.image?.length || 0}</span>
                      </div>
                    </div>

                    <div className={styles.postBody}>
                      <h3 className={styles.postHeading}>
                        <Link href={`/tin-dang/${post.category_alias}/${post.title_alias}/${post._id}`}>
                          {post.title}
                        </Link>
                      </h3>
                      <p className={styles.postPrice}>
                        {post.price?.toLocaleString('vi-VN')} đ
                      </p>
                      <p className={styles.postMeta}>
                        <span className={styles.postMetaItem}>
                          <i className="fa fa-clock-o"></i>
                          {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                        {(post.address || post.city || post.area) && (
                          <span className={styles.postMetaItem}>
                            <span>•</span>
                            <i className="fa fa-map-marker"></i>
                            {post.address && `${post.address}, `}
                            {post.city && `${post.city}, `}
                            {post.area}
                          </span>
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      className={styles.favButton}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSaveFavorite(post._id);
                      }}
                      title="Lưu tin yêu thích"
                    >
                      <i className="fa fa-heart-o"></i>
                    </button>
                  </article>
                ))}
              </div>
            )}

            {!isLoading && posts.length > 0 && (
              <div className={styles.pagination}>
                <Link
                  href={currentPage <= 1 ? '#' : createPageUrl(currentPage - 1)}
                  className={`${styles.pageBtn} ${currentPage <= 1 ? styles.disabled : ''}`}
                >
                  &laquo; Previous
                </Link>
                <span className={styles.pageCurrent}>
                  {currentPage}
                </span>
                <Link
                  href={posts.length < 20 ? '#' : createPageUrl(currentPage + 1)}
                  className={`${styles.pageBtn} ${posts.length < 20 ? styles.disabled : ''}`}
                >
                  Next &raquo;
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage({ params }: { params: Promise<{ location: string, category: string }> | { location: string, category: string } }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex justify-center items-center">
          <p className="text-gray-500 text-sm">Đang tải trang tìm kiếm...</p>
        </div>
      }
    >
      <SearchPageContent params={params} />
    </Suspense>
  );
}
