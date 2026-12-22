'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { getPostImageUrl } from '@/utils/image';
import styles from './my-ads.module.css';

interface PostItem {
  _id: string;
  title: string;
  price: number;
  image: string[];
  has_thumb?: boolean;
  category_alias?: string;
  status: number;
  createdAt: string;
  city?: string;
  area?: string;
  address?: string;
}

interface AnalyticData {
  post?: number;
  wait?: number;
  done?: number;
  cancel?: number;
}

interface MyAdsResponse {
  data: PostItem[];
  pageNext?: number;
  totalPage?: number;
  userID?: string;
}

function alias(str: string): string {
  str = str.trim().toLowerCase();
  str = str.replace(/á|à|ả|ạ|ã|ă|ắ|ằ|ẳ|ẵ|ặ|â|ấ|ầ|ẩ|ẫ|ậ/gi, 'a');
  str = str.replace(/é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ/gi, 'e');
  str = str.replace(/i|í|ì|ỉ|ĩ|ị/gi, 'i');
  str = str.replace(/ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ/gi, 'o');
  str = str.replace(/ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự/gi, 'u');
  str = str.replace(/ý|ỳ|ỷ|ỹ|ỵ/gi, 'y');
  str = str.replace(/đ/gi, 'd');
  str = str.replace(/\`|\~|\!|\@|\#|\||\$|\%|\^|\&|\*|\(|\)|\+|\=|\,|\.|\/|\?|\>|\<|\'|\"|\:|\;|_/gi, '');
  str = str.replace(/ /gi, "-");
  return str;
}

function formatPrice(price: number): string {
  if (!price && price !== 0) return '';
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + ' VND';
}

function formatTime(dateStr: string): string {
  if (!dateStr) return '';
  const timePost = new Date(dateStr);
  const hours = ('0' + timePost.getHours()).slice(-2);
  const minutes = ('0' + timePost.getMinutes()).slice(-2);
  const day = ('0' + timePost.getDate()).slice(-2);
  const month = ('0' + (timePost.getMonth() + 1)).slice(-2);
  const year = timePost.getFullYear();
  return hours + ':' + minutes + '  ' + day + '-' + month + '-' + year;
}

export default function MyAdsPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  // Analytics counts
  const [analytic, setAnalytic] = useState<AnalyticData>({});

  // Tab state: 1=waiting, 2=adding, 3=done, 4=cancel, 5=expired
  const [activeTab, setActiveTab] = useState<number>(2);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [pageNext, setPageNext] = useState<number | undefined>(undefined);
  const [userID, setUserID] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');

  // Fetch analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await api.get('/posts/me/analytics');
      console.log('res', res);
      const data = res.data;
      if (data) {
        setAnalytic(data);
      }
    } catch (err) {
      console.error('Failed to fetch analytics', err);
      // Analytics endpoint may not exist yet, silently fail
      console.log('Analytics not available, using defaults');
    }
  }, []);

  // Fetch posts by tab & page
  const fetchPosts = useCallback(async (page: number, type: number, append: boolean = false) => {
    if (page === 1) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }
    setError('');

    try {
      const res = await api.get('/posts/me', {
        params: { page, type }
      });
      const results: MyAdsResponse = res.data;

      if (results && results.data && results.data.length > 0) {
        if (append) {
          setPosts(prev => [...prev, ...results.data]);
        } else {
          setPosts(results.data);
        }
        setPageNext(results.pageNext);
        if (results.userID) setUserID(results.userID);
      } else {
        if (!append) setPosts([]);
        setPageNext(undefined);
      }
    } catch (err) {
      console.error('Failed to fetch posts', err);
      setError('Không thể tải danh sách tin. Vui lòng thử lại sau.');
      if (!append) setPosts([]);
      setPageNext(undefined);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/dang-nhap?redirect=/tai-khoan/tin-dang-cua-toi');
      return;
    }

    if (user) {
      fetchAnalytics();
      fetchPosts(1, 2); // default tab = adding (2)
    }
  }, [user, isAuthLoading, router, fetchAnalytics, fetchPosts]);

  // Handle tab change
  const handleTabChange = (type: number) => {
    if (type === activeTab) return;
    setActiveTab(type);
    setPosts([]);
    setPageNext(undefined);
    fetchPosts(1, type);
  };

  // Load more
  const handleLoadMore = () => {
    if (pageNext && !isLoadingMore) {
      fetchPosts(pageNext, activeTab, true);
    }
  };

  // Update post status
  const updateStatus = async (id: string, type: number) => {
    try {
      const res = await api.put(`/posts/${id}/status`, { type });
      const data = res.data;
      if (data.status) {
        // Optimistically update counts
        const newAnalytic = { ...analytic };
        switch (type) {
          case 1: // restore to waiting
            newAnalytic.wait = (analytic.wait || 0) + 1;
            break;
          case 3: // done
            newAnalytic.done = (analytic.done || 0) + 1;
            break;
          case 4: // cancel
            newAnalytic.cancel = (analytic.cancel || 0) + 1;
            break;
        }
        // Decrement current tab count
        const activeCountKey = activeTab === 1 ? 'wait' : activeTab === 2 ? 'post' : activeTab === 3 ? 'done' : activeTab === 4 ? 'cancel' : undefined;
        if (activeCountKey && newAnalytic[activeCountKey as keyof AnalyticData] !== undefined) {
          newAnalytic[activeCountKey as keyof AnalyticData] = Math.max(0, (newAnalytic[activeCountKey as keyof AnalyticData] || 0) - 1);
        }
        setAnalytic(newAnalytic);

        // Remove item from list
        setPosts(prev => prev.filter(p => p._id !== id));
      } else {
        alert(data.msg || 'Thao tác thất bại');
      }
    } catch (err) {
      alert('Thao tác thất bại. Vui lòng thử lại.');
    }
  };

  // Dropdown component with React-controlled open/close
  function ActionDropdown({ post }: { post: PostItem }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const status = post.status;
    const editUrl = `/chinh-sua-tin-dang/${post._id}`;

    useEffect(() => {
      if (!open) return;
      function handleClickOutside(e: MouseEvent) {
        if (ref.current && !ref.current.contains(e.target as Node)) {
          setOpen(false);
        }
      }
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open]);

    const menuItemClass =
      'block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 whitespace-nowrap no-underline';

    return (
      <div className="relative inline-block" ref={ref}>
        <button
          className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-teal/30 cursor-pointer"
          type="button"
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen(prev => !prev)}
        >
          Áp dụng
          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {open && (
          <ul className="absolute right-0 top-full mt-1 z-50 min-w-[140px] rounded-md border border-gray-200 bg-white py-1 shadow-lg list-none m-0">
            {status === 1 && ( // waiting
              <>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); updateStatus(post._id, 4); setOpen(false); }}>Hủy</a></li>
                <li><a href={editUrl} className={menuItemClass} target="_blank">Chỉnh sửa</a></li>
              </>
            )}
            {status === 2 && ( // adding
              <>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); updateStatus(post._id, 3); setOpen(false); }}>Hoàn thành</a></li>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); updateStatus(post._id, 4); setOpen(false); }}>Hủy</a></li>
                <li><a href={editUrl} className={menuItemClass} target="_blank">Chỉnh sửa</a></li>
              </>
            )}
            {status === 3 && ( // done
              <>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); updateStatus(post._id, 6); setOpen(false); }}>Xóa</a></li>
                <li><a href={editUrl} className={menuItemClass} target="_blank">Chỉnh sửa</a></li>
              </>
            )}
            {status === 4 && ( // cancel
              <>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); updateStatus(post._id, 1); setOpen(false); }}>Khôi phục</a></li>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); updateStatus(post._id, 6); setOpen(false); }}>Xóa</a></li>
                <li><a href={editUrl} className={menuItemClass} target="_blank">Chỉnh sửa</a></li>
              </>
            )}
            {status === 5 && ( // expired
              <>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); /* renew logic */ }}>Gia hạn</a></li>
                <li><a href="#" className={menuItemClass} onClick={(e) => { e.preventDefault(); updateStatus(post._id, 6); setOpen(false); }}>Xóa</a></li>
                <li><a href={editUrl} className={menuItemClass} target="_blank">Chỉnh sửa</a></li>
              </>
            )}
          </ul>
        )}
      </div>
    );
  }

  // Redirect if not authenticated
  if (isAuthLoading) {
    return (
      <div className="text-center py-20">
        <i className="fa fa-spinner fa-spin fa-3x text-teal"></i>
        <p className="mt-4 text-muted-foreground">Đang tải...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      {/* HEADER TITLE */}
      <header className={styles.titleAds}>
        <h1>Quảng cáo của tôi</h1>
      </header>

      {/* TAB MENU */}
      <nav className={styles.menuAds}>
        <ul>
          <li
            className={activeTab === 2 ? styles.active : ''}
            onClick={() => handleTabChange(2)}
          >
            Đang đăng (<label className="count">{analytic.post || 0}</label>)
          </li>
          <li
            className={activeTab === 1 ? styles.active : ''}
            onClick={() => handleTabChange(1)}
          >
            Chờ duyệt (<label className="count">{analytic.wait || 0}</label>)
          </li>
          <li
            className={activeTab === 3 ? styles.active : ''}
            onClick={() => handleTabChange(3)}
          >
            Đã đóng (<label className="count">{analytic.done || 0}</label>)
          </li>
          <li
            className={activeTab === 4 ? styles.active : ''}
            onClick={() => handleTabChange(4)}
          >
            Bị hủy (<label className="count">{analytic.cancel || 0}</label>)
          </li>
        </ul>
      </nav>

      {/* LIST ADS */}
      <section className={styles.listAds}>
        <div className="w-full">
          <div>
            {isLoading ? (
              <div className="text-center py-20">
                <i className="fa fa-spinner fa-spin fa-3x text-teal"></i>
                <p className="mt-4 text-muted-foreground">Đang tải...</p>
              </div>
            ) : error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">{error}</div>
            ) : posts.length > 0 ? (
              <>
                <div className="articles">
                  {posts.map((post) => {
                    const countImg = post.image ? post.image.length : 0;
                    const thumbUrl = getPostImageUrl(post.image?.[0], '/images/post/no-image.gif');
                    const postLink = `/tin-dang/${post.category_alias || 'khac'}/${alias(post.title)}/${alias(post._id)}`;

                    return (
                      <article className={`w-full ${styles.postItem}`} key={post._id}>
                        <div className={styles.postImg}>
                          <img
                            src={thumbUrl}
                            onError={(e: any) => {
                              if (!e.target.dataset.fallback) {
                                e.target.dataset.fallback = '1';
                                if (post.image?.[0]) {
                                  e.target.src = getPostImageUrl(post.image[0]);
                                } else {
                                  e.target.src = '/images/post/no-image.gif';
                                }
                              }
                            }}
                            alt={post.title}
                          />
                          <div className={styles.postNumPic}>
                            <span>{countImg}</span>
                          </div>
                        </div>
                        <div className={styles.postContent}>
                          <h3>
                            <a target="_blank" href={postLink}>
                              {post.title}
                            </a>
                          </h3>
                          <p className={styles.itemPrice}>
                            {formatPrice(post.price)}
                          </p>
                          <p>
                            <i className="fa fa-clock-o"></i> {formatTime(post.createdAt)}
                            <span className="hidden-480">
                              {' '}| <i className="fa fa-map-marker"></i>{' '}
                              {post.address && post.address + ', '}
                              {post.city && post.city + ', '}
                              {post.area}
                            </span>
                          </p>
                          <div className={styles.actionAds}>
                            <ActionDropdown post={post} />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
                {pageNext && (
                  <div className={styles.pagination}>
                    <button
                      type="button"
                      className={styles.paginationBtn}
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                    >
                      {isLoadingMore ? (
                        <><i className="fa fa-spinner fa-spin"></i> Đang tải...</>
                      ) : (
                        'Xem thêm'
                      )}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-md border border-sky-200 bg-sky-50 px-4 py-4 text-center text-sm text-sky-800">
                <strong>Danh sách rỗng</strong>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}