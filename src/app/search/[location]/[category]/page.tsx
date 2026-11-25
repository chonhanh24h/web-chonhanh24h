'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/services/api';
import SearchBar from '@/components/SearchBar';
import SortDropdown from '@/components/SortDropdown';
import PostCard, { type PostItemData } from '@/components/PostCard';
import PostSkeleton from '@/components/PostSkeleton';
import styles from '@/app/search/search.module.css';

interface CategoryItem {
  _id: string;
  name: string;
  alias: string;
  level: number;
  parent_id?: string;
}

interface CityItem {
  name: string;
  alias: string;
}

function CategorySearchPageContent({
  params,
}: {
  params: Promise<{ location: string; category: string }> | { location: string; category: string };
}) {
  const resolvedParams = params instanceof Promise ? React.use(params) : params;
  const { location, category } = resolvedParams;
  const router = useRouter();
  const searchParams = useSearchParams();

  // Redirect to /mua-ban/[location] when category is "tat-ca-danh-muc"
  useEffect(() => {
    if (category === 'tat-ca-danh-muc') {
      const searchStr = searchParams.toString();
      router.replace(`/mua-ban/${location}${searchStr ? `?${searchStr}` : ''}`);
    }
  }, [category, location, router, searchParams]);

  const [posts, setPosts] = useState<PostItemData[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const queryKeyword = searchParams.get('q') || searchParams.get('search') || '';

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  // Fetch initial posts whenever search params, location, or category change
  useEffect(() => {
    if (category === 'tat-ca-danh-muc') return;

    let isCancelled = false;

    const fetchData = async () => {
      setIsLoading(true);
      const paramsObj = Object.fromEntries(searchParams.entries());
      const cleanedParams = Object.fromEntries(
        Object.entries(paramsObj).filter(([_, v]) => v !== '')
      );

      const apiParams: Record<string, string> = { ...cleanedParams };
      if (location !== 'toan-quoc') {
        apiParams.area_alias = location;
      }
      if (category !== 'tat-ca-danh-muc') {
        apiParams.category_alias = category;
      }
      delete apiParams.cursor;

      try {
        const [postsRes, catsRes, citiesRes] = await Promise.all([
          api.get('/posts', { params: apiParams }),
          api.get('/categories'),
          api.get('/cities'),
        ]);

        if (isCancelled) return;

        const resData = postsRes.data;
        const items = Array.isArray(resData) ? resData : (resData?.data || []);

        setPosts(items);
        setNextCursor(resData?.nextCursor || null);
        setHasMore(Boolean(resData?.hasMore));
        setTotal(typeof resData?.total === 'number' ? resData.total : items.length);

        setCategories(catsRes.data || []);
        setCities(citiesRes.data || []);
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to fetch category search data', err);
          setPosts([]);
          setHasMore(false);
          setNextCursor(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isCancelled = true;
    };
  }, [searchParams, location, category]);

  // Load more posts via cursor pagination
  const handleLoadMore = async () => {
    if (!nextCursor || isLoadingMore) return;

    setIsLoadingMore(true);
    const paramsObj = Object.fromEntries(searchParams.entries());
    const cleanedParams = Object.fromEntries(
      Object.entries(paramsObj).filter(([_, v]) => v !== '')
    );

    const apiParams: Record<string, string> = {
      ...cleanedParams,
      cursor: nextCursor,
    };
    if (location !== 'toan-quoc') {
      apiParams.area_alias = location;
    }
    if (category !== 'tat-ca-danh-muc') {
      apiParams.category_alias = category;
    }

    try {
      const res = await api.get('/posts', { params: apiParams });
      const resData = res.data;
      const newItems: PostItemData[] = Array.isArray(resData) ? resData : (resData?.data || []);

      setPosts((prev) => [...prev, ...newItems]);
      setNextCursor(resData?.nextCursor || null);
      setHasMore(Boolean(resData?.hasMore));
      if (typeof resData?.total === 'number') {
        setTotal(resData.total);
      }
    } catch (err) {
      console.error('Failed to load more category posts', err);
      showToast('Không thể tải thêm tin đăng. Vui lòng thử lại.');
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleFavorite = async (id: string, isFavorited: boolean) => {
    try {
      const res = await api.put('/account/my-favorite/save', { id });
      showToast(res.data?.msg || (isFavorited ? 'Đã lưu vào danh sách yêu thích' : 'Đã bỏ lưu tin'));
    } catch (error: any) {
      if (error.response?.status === 401) {
        showToast('Vui lòng đăng nhập để lưu tin yêu thích');
      } else {
        showToast(error.response?.data?.msg || error.response?.data?.message || 'Có lỗi xảy ra');
      }
      throw error;
    }
  };

  const removeSearchFilter = (paramKey: string) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete(paramKey);
    nextParams.delete('cursor');
    const queryString = nextParams.toString();
    router.push(`/mua-ban/${location}/${category}${queryString ? `?${queryString}` : ''}`);
  };

  const clearAllFilters = () => {
    router.push('/mua-ban/toan-quoc');
  };

  if (category === 'tat-ca-danh-muc') {
    return (
      <div className="min-h-[60vh] flex justify-center items-center">
        <p className="text-gray-500 text-sm">Đang chuyển hướng...</p>
      </div>
    );
  }

  const currentCatObj = categories.find((c) => c.alias === category);
  const currentLocationName = cities.find((c) => c.alias === location)?.name || (location === 'toan-quoc' ? 'Toàn quốc' : location);

  return (
    <div className={styles.searchPage}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className={styles.toastNotification} role="alert">
          <i className="fa fa-info-circle text-brand-teal" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumbs */}
      <div className={styles.breadcrumbs}>
        <ol className={styles.breadcrumbList}>
          <li>
            <Link href="/">Trang chủ</Link>
          </li>
          <li className={styles.breadcrumbSeparator}>/</li>
          <li>
            <Link href="/mua-ban/toan-quoc">Mua bán</Link>
          </li>
          {location !== 'toan-quoc' && (
            <>
              <li className={styles.breadcrumbSeparator}>/</li>
              <li>
                <Link href={`/mua-ban/${location}`}>{currentLocationName}</Link>
              </li>
            </>
          )}
          {currentCatObj && (
            <>
              <li className={styles.breadcrumbSeparator}>/</li>
              <li className={styles.breadcrumbCurrent}>{currentCatObj.name}</li>
            </>
          )}
        </ol>
      </div>

      {/* Search Header */}
      <div className={styles.searchHeaderWrapper}>
        <SearchBar
          categories={categories.map((cat) => ({
            value: cat.alias,
            label: cat.name,
            level: cat.level,
            parent_id: cat.parent_id,
            _id: cat._id,
          }))}
          locations={cities.map((city) => ({ value: city.alias, label: city.name }))}
          defaultQuery={queryKeyword}
          defaultCategory={category}
          defaultLocation={location}
          queryPlaceholder="Nội dung tìm kiếm"
          locationDefaultValue="toan-quoc"
          categoryDefaultValue="tat-ca-danh-muc"
        />
      </div>

      {/* Active Filter Chips */}
      {(queryKeyword || location !== 'toan-quoc' || currentCatObj) && (
        <div className={styles.activeFiltersBar}>
          {currentCatObj && (
            <span className={styles.filterChip}>
              Danh mục: {currentCatObj.name}
              <button
                type="button"
                className={styles.filterChipRemove}
                onClick={() => router.push(`/mua-ban/${location}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`)}
                title="Bỏ lọc danh mục"
              >
                <i className="fa fa-times" />
              </button>
            </span>
          )}
          {queryKeyword && (
            <span className={styles.filterChip}>
              Từ khóa: &quot;{queryKeyword}&quot;
              <button
                type="button"
                className={styles.filterChipRemove}
                onClick={() => removeSearchFilter('q')}
                title="Bỏ lọc từ khóa"
              >
                <i className="fa fa-times" />
              </button>
            </span>
          )}
          {location !== 'toan-quoc' && (
            <span className={styles.filterChip}>
              Khu vực: {currentLocationName}
              <button
                type="button"
                className={styles.filterChipRemove}
                onClick={() => router.push(`/mua-ban/toan-quoc/${category}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`)}
                title="Đổi về toàn quốc"
              >
                <i className="fa fa-times" />
              </button>
            </span>
          )}
          <button
            type="button"
            className={styles.clearAllFiltersBtn}
            onClick={clearAllFilters}
          >
            Xóa tất cả bộ lọc
          </button>
        </div>
      )}

      {/* Post List Card */}
      <div className={styles.postListCard}>
        <div className={styles.listHeader}>
          <div className={styles.listTitleWrapper}>
            <h1 className={styles.listTitle}>
              {isLoading
                ? 'Đang tìm kiếm tin đăng...'
                : currentCatObj
                ? `Mua bán ${currentCatObj.name}`
                : 'Kết quả tìm kiếm'}
            </h1>
            {!isLoading && total > 0 && (
              <span className={styles.countBadge}>
                {total} tin đăng
              </span>
            )}
          </div>
          <SortDropdown />
        </div>

        <div>
          {isLoading ? (
            <PostSkeleton count={6} />
          ) : posts.length === 0 ? (
            <div className={styles.emptyState}>
              <i className={`fa fa-search ${styles.emptyIcon}`} />
              <h3 className={styles.emptyTitle}>Không tìm thấy kết quả nào</h3>
              <p className={styles.emptyDesc}>
                Hãy thử điều chỉnh từ khóa tìm kiếm hoặc chọn danh mục, khu vực khác.
              </p>
              <button
                type="button"
                className={styles.emptyResetBtn}
                onClick={clearAllFilters}
              >
                <i className="fa fa-refresh mr-1" />
                Khám phá tất cả tin đăng
              </button>
            </div>
          ) : (
            <>
              <div className={styles.postsContainer}>
                {posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onFavorite={handleFavorite}
                  />
                ))}
              </div>

              {/* Cursor Pagination: Load More */}
              {hasMore && (
                <div className={styles.loadMoreWrapper}>
                  <button
                    type="button"
                    className={styles.loadMoreBtn}
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                  >
                    {isLoadingMore ? (
                      <>
                        <i className="fa fa-spinner fa-spin mr-2" />
                        Đang tải thêm tin đăng...
                      </>
                    ) : (
                      <>
                        <i className="fa fa-chevron-down mr-2" />
                        Xem thêm tin đăng {total > posts.length ? `(${total - posts.length} tin còn lại)` : ''}
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* All Posts Loaded Notice */}
              {!hasMore && posts.length > 0 && (
                <div className={styles.allLoadedNotice}>
                  <i className="fa fa-check-circle-o mr-1" />
                  Đã hiển thị tất cả {posts.length} tin đăng
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CategorySearchPage({
  params,
}: {
  params: Promise<{ location: string; category: string }> | { location: string; category: string };
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex justify-center items-center">
          <p className="text-gray-500 text-sm">Đang tải trang tìm kiếm...</p>
        </div>
      }
    >
      <CategorySearchPageContent params={params} />
    </Suspense>
  );
}
