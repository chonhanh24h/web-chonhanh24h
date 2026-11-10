'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import Link from 'next/link';
import styles from './favorites.module.css';

interface PostItem {
  _id: string;
  title: string;
  price: number;
  image: string[];
  has_thumb?: boolean;
  category_alias?: string;
  createdAt: string;
  city?: string;
  area?: string;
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
  if (!price && price !== 0) return 'Liên hệ';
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

export default function FavoritesPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<PostItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageNext, setPageNext] = useState<number | undefined>(undefined);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const fetchFavorites = async (page?: number, append: boolean = false) => {
    if (!user) return;
    if (page && !append) {
      setIsLoading(true);
    } else if (page) {
      setIsLoadingMore(true);
    }
    setError('');

    try {
      const res = await api.get('/account/my-favorite', {
        params: { page: page || 1 }
      });
      const results = res.data;
      if (results && results.data && results.data.length > 0) {
        if (append) {
          setFavorites(prev => [...prev, ...results.data]);
        } else {
          setFavorites(results.data);
        }
        setPageNext(results.pageNext);
      } else {
        if (!append) setFavorites([]);
        setPageNext(undefined);
      }
    } catch (err) {
      console.error('Failed to fetch favorites', err);
      setError('Không thể tải danh sách yêu thích. Vui lòng thử lại sau.');
      if (!append) setFavorites([]);
      setPageNext(undefined);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/dang-nhap?redirect=/tai-khoan/tin-yeu-thich');
      return;
    }

    if (user) {
      fetchFavorites();
    }
  }, [user, isAuthLoading, router]);

  const removeFavorite = async (id: string) => {
    try {
      const res = await api.put('/account/my-favorite/unsave', { id });
      if (res.data.status) {
        setFavorites(prev => prev.filter(p => p._id !== id));
      } else {
        alert(res.data.msg || 'Bỏ yêu thích thất bại');
      }
    } catch (err) {
      console.error(err);
      alert('Bỏ yêu thích thất bại. Vui lòng thử lại.');
    }
  };

  const removeAllFavorites = async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa tất cả tin yêu thích?')) return;
    try {
      const res = await api.put('/account/my-favorite/unsave-all');
      if (res.data.status) {
        setFavorites([]);
        setPageNext(undefined);
      } else {
        alert(res.data.msg || 'Xóa tất cả thất bại');
      }
    } catch (err) {
      console.error(err);
      alert('Xóa tất cả thất bại. Vui lòng thử lại.');
    }
  };

  const handleLoadMore = () => {
    if (pageNext && !isLoadingMore) {
      fetchFavorites(pageNext, true);
    }
  };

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
      <header id="title-ads" className={styles.titleAds}>
        <h1>Quảng cáo yêu thích</h1>
      </header>

      {/* TAB MENU */}
      <nav id="menu-ads" className={styles.menuAds}>
        <ul>
          <li id="ads-favorite" className="active">
            <i className="fa fa-heart"></i> Yêu thích (<label className="count">{favorites.length}</label>)
          </li>
          <li
            id="ads-remove-all"
            className={styles.clearFavAll}
            onClick={removeAllFavorites}
          >
            <i className="fa fa-trash-o"></i> Xóa tất cả
          </li>
        </ul>
      </nav>

      {/* LIST FAVORITES */}
      <section id="list-ads" className={styles.listAds}>
        <div className="row">
          <div className="col-lg-12 col-md-12 col-sm-12 col-xs-12 no-padding content-left">
            {isLoading ? (
              <div className="text-center py-20">
                <i className="fa fa-spinner fa-spin fa-3x text-teal"></i>
                <p className="mt-4 text-muted-foreground">Đang tải...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger text-center">{error}</div>
            ) : favorites.length > 0 ? (
              <>
                <div className="articles">
                  {favorites.map((post) => {
                    const countImg = post.image ? post.image.length : 0;
                    const thumbUrl = post.image?.[0] ? post.image[0] : '/images/post/no-image.gif';
                    const postLink = `/tin-dang/${post.category_alias || 'khac'}/${alias(post.title)}/${alias(post._id)}`;

                    return (
                      <article className={`col-sm-12 ${styles.postItem}`} id={'post-item-' + post._id} key={post._id}>
                        <div className={styles.postImg}>
                          <img
                            src={thumbUrl}
                            onError={(e: any) => {
                              if (!e.target.dataset.fallback) {
                                e.target.dataset.fallback = '1';
                                if (post.has_thumb && post.image?.[0]) {
                                  e.target.src = post.image[0];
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
                              {post.city && post.city + ', '}
                              {post.area}
                            </span>
                          </p>
                          <div className={styles.actionAds}>
                            <button
                              type="button"
                              className={styles.btnFavRemove}
                              title="Bỏ yêu thích"
                              onClick={() => removeFavorite(post._id)}
                            >
                              <i className="fa fa-heart"></i>
                            </button>
                          </div>
                        </div>
                        <div className="clearfix"></div>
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
              <div className={`alert alert-info text-center ${styles.emptyState}`}>
                <i className={`fa fa-heart-o fa-3x ${styles.emptyIcon}`}></i>
                <strong>Danh sách yêu thích trống</strong>
                <p className={styles.emptyDesc}>
                  Hãy thêm tin đăng yêu thích bằng cách nhấn vào trái tim <i className="fa fa-heart" style={{ color: 'var(--color-brand-red)' }}></i> trên tin đăng bạn quan tâm.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}