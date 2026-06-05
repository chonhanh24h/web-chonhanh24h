'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import Link from 'next/link';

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
      const res = await api.get('/account/myfavorite', {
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
      router.push('/login?redirect=/favorites');
      return;
    }

    if (user) {
      fetchFavorites();
    }
  }, [user, isAuthLoading, router]);

  const removeFavorite = async (id: string) => {
    try {
      const res = await api.put('/account/myfavorite/unsave', { id });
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
      const res = await api.put('/account/myfavorite/unsaveall');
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
      <header id="title-ads">
        <h1>Quảng cáo yêu thích</h1>
      </header>

      {/* SUGGEST ADS BANNER */}
      <section id="suggest-ads">
        <div className="banner row">
          <div className="col-lg-6 col-md-6 col-sm-6 col-xs-12 text-center">
            <a href=""><img src="/images/myads_banner_1.gif" alt="" /></a>
          </div>
          <div className="col-lg-6 col-md-6 col-sm-6 col-xs-12 text-center">
            <a href=""><img src="/images/myads_banner_2.gif" alt="" /></a>
          </div>
        </div>
      </section>

      {/* TAB MENU */}
      <nav id="menu-ads">
        <ul>
          <li id="ads-favorite" className="active">
            <i className="fa fa-heart"></i> Yêu thích (<label className="count">{favorites.length}</label>)
          </li>
          <li
            id="ads-remove-all"
            className="clear-fav-all"
            onClick={removeAllFavorites}
          >
            <i className="fa fa-trash-o"></i> Xóa tất cả
          </li>
        </ul>
      </nav>

      {/* LIST FAVORITES */}
      <section id="list-ads">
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
                    const thumbUrl = post.image?.[0]
                      ? (post.has_thumb
                          ? '/upload/post/thumb/thumb_' + post.image[0]
                          : '/upload/post/fullsize/' + post.image[0])
                      : '/images/post/no-image.gif';
                    const postLink = `/tin-dang/${post.category_alias || 'khac'}/${alias(post.title)}/${alias(post._id)}`;

                    return (
                      <article className="post-item col-sm-12" id={'post-item-' + post._id} key={post._id}>
                        <div className="post-img">
                          <img
                            src={thumbUrl}
                            onError={(e: any) => {
                              if (!e.target.dataset.fallback) {
                                e.target.dataset.fallback = '1';
                                if (post.has_thumb && post.image?.[0]) {
                                  e.target.src = '/upload/post/fullsize/' + post.image[0];
                                } else {
                                  e.target.src = '/images/post/no-image.gif';
                                }
                              }
                            }}
                            alt={post.title}
                          />
                          <div className="post-num-pic">
                            <span>{countImg}</span>
                          </div>
                        </div>
                        <div className="post-content">
                          <h3>
                            <a target="_blank" href={postLink}>
                              {post.title}
                            </a>
                          </h3>
                          <p className="item-price">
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
                          <div className="action-ads">
                            <button
                              type="button"
                              className="btn-fav-remove"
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
                  <div className="pagination">
                    <button
                      type="button"
                      className="btn btn-flat"
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                    >
                      {isLoadingMore ? (
                        <><i className="fa fa-spinner fa-spin"></i> Đang tải...</>
                      ) : (
                        'Xem thêm <i className="fa fa-angle-double-down"></i>'
                      )}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="alert alert-info text-center" style={{ marginTop: 30 }}>
                <i className="fa fa-heart-o fa-3x" style={{ display: 'block', marginBottom: 15, color: '#ccc' }}></i>
                <strong>Danh sách yêu thích trống</strong>
                <p style={{ marginTop: 10, color: '#969696' }}>
                  Hãy thêm tin đăng yêu thích bằng cách nhấn vào trái tim <i className="fa fa-heart" style={{ color: '#F9423A' }}></i> trên tin đăng bạn quan tâm.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <style jsx>{`
        .post-item {
          border-bottom: 1px solid #D2D2D2;
          padding: 15px 0px 15px 15px;
        }

        .post-img {
          position: relative;
          width: 20%;
          float: left;
          border: 1px solid #ccc;
        }

        .post-img img {
          width: 106px;
          height: 80px;
          width: 100%;
          max-height: 100px;
          object-fit: cover;
        }

        .post-img .post-num-pic {
          position: absolute;
          top: 7px;
          left: 7px;
          width: 25px;
          height: 25px;
          vertical-align: middle;
          display: inline-block;
          text-align: center;
          background-image: url(/images/sprite-listing.png);
          background-repeat: no-repeat;
          background-position: -100px -2px;
          padding-top: 2px;
          color: #5A5A5A;
          font-size: 11px;
        }

        .post-content {
          width: 78%;
          float: right;
          position: relative;
          padding-right: 40px;
        }

        .post-content h3 {
          margin: 0px;
        }

        .post-content h3 > a {
          color: #5A5A5A;
          text-decoration: none;
          outline: none;
          font-size: 16px;
          font-weight: 600;
        }

        .post-content h3:hover > a {
          color: #969696;
        }

        .post-content p {
          margin-bottom: 0px;
          padding: 5px 0px;
          font-size: 14px;
          color: #969696;
        }

        .post-content .item-price {
          display: block;
          font-size: 16px;
          font-weight: 600;
          color: #F9423A;
        }

        .post-content .action-ads {
          position: absolute;
          top: 0px;
          right: 0px;
        }

        .post-content .action-ads .btn-fav-remove {
          background: none;
          border: none;
          color: #F9423A;
          font-size: 22px;
          padding: 5px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .post-content .action-ads .btn-fav-remove:hover {
          color: #bf312c;
          transform: scale(1.15);
        }

        #title-ads {
          background-color: #F7F5F1;
        }

        #title-ads h1 {
          margin: 0px;
          padding: 20px;
          font-size: 16px;
          font-weight: normal;
        }

        #suggest-ads {
          padding: 20px 20px 0px 20px;
          border-bottom: 1px dashed #D2D2D2;
        }

        #suggest-ads .banner img {
          width: 100%;
          margin-bottom: 20px;
        }

        #menu-ads {
          margin-top: 0px;
          border-bottom: 1px solid #D2D2D2;
        }

        #menu-ads ul {
          height: 100%;
        }

        #menu-ads ul li {
          display: inline-block;
          padding: 15px;
          text-transform: uppercase;
          font-size: 14px;
          cursor: pointer;
          font-weight: bold;
        }

        #menu-ads ul li.active {
          border-bottom: 2px solid #0097a6;
        }

        .clear-fav-all {
          color: #F9423A !important;
        }

        .clear-fav-all:hover {
          color: #bf312c !important;
        }

        #list-ads {
          padding: 20px 15px;
        }

        .pagination {
          width: 100%;
          padding: 15px;
        }

        .pagination button {
          width: 100%;
          padding: 15px 0px;
          text-align: center;
          background: none;
          border: 1px solid #D2D2D2;
          color: #D2D2D2;
        }

        .pagination button:hover:not(:disabled) {
          color: #0097a6;
          border: 1px solid #0097a6;
        }

        .pagination button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media screen and (max-width: 480px) {
          #list-ads {
            padding: 10px 0px;
          }
          .post-img {
            width: 25%;
            border: 1px solid #ccc;
          }
          .post-content {
            width: 73%;
            padding-right: 30px;
          }
          .post-content h3 > a {
            font-size: 14px;
          }
          .post-content .item-price {
            font-size: 14px;
          }
          .post-content .action-ads .btn-fav-remove {
            font-size: 18px;
          }
        }
      `}</style>
    </>
  );
}