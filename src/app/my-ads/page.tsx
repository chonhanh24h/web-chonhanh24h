'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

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
      const res = await api.get('/posts/myads/analytic');
      const data = res.data;
      if (data) {
        setAnalytic(data);
      }
    } catch (err) {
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
      const res = await api.get('/posts/myads/details', {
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
      router.push('/login?redirect=/my-ads');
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
      const res = await api.put('/posts/myads/updateStatus', { id, type });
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

  // Push/Refresh post time
  const updateTime = async (id: string) => {
    try {
      const res = await api.put('/posts/myads/updateTime', { id });
      const data = res.data;
      if (!data.status) {
        return alert(data.msg || 'Đẩy tin thất bại');
      }
      alert(data.msg || 'Đẩy tin thành công');
      fetchPosts(1, activeTab);
    } catch (err) {
      alert('Đẩy tin thất bại. Vui lòng thử lại.');
    }
  };

  // Render the action dropdown based on post status
  const renderActions = (post: PostItem) => {
    const status = post.status;
    const editUrl = `/post?edit=${post._id}`;

    return (
      <div className="dropdown">
        <button className="btn btn-default dropdown-toggle" type="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="true">
          Áp dụng <span className="caret"></span>
        </button>
        <ul className="dropdown-menu" aria-labelledby="dropdownMenu1">
          {status === 1 && ( // waiting
            <>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateStatus(post._id, 4); }}>Hủy</a></li>
              <li><a href={editUrl} target="_blank">Chỉnh sửa</a></li>
            </>
          )}
          {status === 2 && ( // adding
            <>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateTime(post._id); }}>Đẩy tin</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateStatus(post._id, 3); }}>Hoàn thành</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateStatus(post._id, 4); }}>Hủy</a></li>
              <li><a href={editUrl} target="_blank">Chỉnh sửa</a></li>
            </>
          )}
          {status === 3 && ( // done
            <>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateStatus(post._id, 6); }}>Xóa</a></li>
              <li><a href={editUrl} target="_blank">Chỉnh sửa</a></li>
            </>
          )}
          {status === 4 && ( // cancel
            <>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateStatus(post._id, 1); }}>Khôi phục</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateStatus(post._id, 6); }}>Xóa</a></li>
              <li><a href={editUrl} target="_blank">Chỉnh sửa</a></li>
            </>
          )}
          {status === 5 && ( // expired
            <>
              <li><a href="#" onClick={(e) => { e.preventDefault(); /* renew logic */ }}>Gia hạn</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); updateStatus(post._id, 6); }}>Xóa</a></li>
              <li><a href={editUrl} target="_blank">Chỉnh sửa</a></li>
            </>
          )}
        </ul>
      </div>
    );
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
        <h1>Quảng cáo của tôi</h1>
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
          <li
            id="ads-adding"
            className={activeTab === 2 ? 'active' : ''}
            onClick={() => handleTabChange(2)}
          >
            Đang đăng (<label className="count">{analytic.post || 0}</label>)
          </li>
          <li
            id="ads-waiting"
            className={activeTab === 1 ? 'active' : ''}
            onClick={() => handleTabChange(1)}
          >
            Chờ duyệt (<label className="count">{analytic.wait || 0}</label>)
          </li>
          <li
            id="ads-expired"
            className={activeTab === 5 ? 'active' : ''}
            onClick={() => handleTabChange(5)}
          >
            Hết hạn (<label className="count">0</label>)
          </li>
          <li
            id="ads-done"
            className={activeTab === 3 ? 'active' : ''}
            onClick={() => handleTabChange(3)}
          >
            Đã đóng (<label className="count">{analytic.done || 0}</label>)
          </li>
          <li
            id="ads-cancel"
            className={activeTab === 4 ? 'active' : ''}
            onClick={() => handleTabChange(4)}
          >
            Bị hủy (<label className="count">{analytic.cancel || 0}</label>)
          </li>
        </ul>
      </nav>

      {/* LIST ADS */}
      <section id="list-ads">
        <div className="row">
          <div className="col-lg-8 col-md-8 col-sm-8 col-xs-12 no-padding content-left">
            {isLoading ? (
              <div className="text-center py-20">
                <i className="fa fa-spinner fa-spin fa-3x text-teal"></i>
                <p className="mt-4 text-muted-foreground">Đang tải...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger text-center">{error}</div>
            ) : posts.length > 0 ? (
              <>
                <div className="articles">
                  {posts.map((post) => {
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
                            {renderActions(post)}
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
                        'Xem thêm'
                      )}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="alert alert-success text-center">
                <strong>Danh sách rỗng</strong>
              </div>
            )}
          </div>
          <div className="col-lg-4 col-md-4 col-sm-4 col-xs-12 content-right">
            <div className="non-ads">
              <h4>Khám phá các gói hỗ trợ</h4>
              <div className="box-ads">
                <div className="boxItem-ads">
                  <h4 className="title" onClick={(e) => {
                    const content = (e.currentTarget as HTMLElement).nextElementSibling;
                    if (content) {
                      content.classList.toggle('hide');
                      const chevron = (e.currentTarget as HTMLElement).querySelector('.chevron');
                      if (chevron) chevron.classList.toggle('fa-chevron-left');
                      if (chevron) chevron.classList.toggle('fa-chevron-down');
                    }
                  }}>
                    Gói miễn phí <i className="chevron fa fa-chevron-left pull-right" aria-hidden="true"></i>
                  </h4>
                  <div className="content hide">
                    <ul>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;Bài đăng nổi bật</li>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;5 tính năng quảng cáo</li>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;Dùng trong 5 ngày</li>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;An toàn 100%</li>
                    </ul>
                  </div>
                </div>
                <div className="boxItem-ads">
                  <h4 className="title" onClick={(e) => {
                    const content = (e.currentTarget as HTMLElement).nextElementSibling;
                    if (content) {
                      content.classList.toggle('hide');
                      const chevron = (e.currentTarget as HTMLElement).querySelector('.chevron');
                      if (chevron) chevron.classList.toggle('fa-chevron-left');
                      if (chevron) chevron.classList.toggle('fa-chevron-down');
                    }
                  }}>
                    Gói miễn phí <i className="chevron fa fa-chevron-left pull-right" aria-hidden="true"></i>
                  </h4>
                  <div className="content hide">
                    <ul>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;Bài đăng nổi bật</li>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;5 tính quảng cáo</li>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;Dùng trong 5 ngày</li>
                      <li><i className="fa fa-paper-plane" aria-hidden="true"></i> &nbsp;&nbsp;An toàn 100%</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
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
          padding-right: 10px;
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
          right: 10px;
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
          margin-top: 50px;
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

        #list-ads {
          padding: 20px 15px;
        }

        .content-right .non-ads > h4 {
          margin-bottom: 40px;
        }

        .box-ads .boxItem-ads > h4 {
          background-color: #F7F5F1;
          padding: 15px 10px;
          margin: 0px;
          font-weight: normal;
          font-size: 14px;
          cursor: pointer;
          border-bottom: 1px solid #fbfbfb;
        }

        .box-ads .boxItem-ads > h4:last-child {
          border-bottom: none;
        }

        .box-ads .boxItem-ads .content {
          background-color: #fbfbfb;
          padding: 20px 10px;
        }

        .box-ads .boxItem-ads .content ul li {
          padding: 10px 0px;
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
          }
        }
      `}</style>
    </>
  );
}