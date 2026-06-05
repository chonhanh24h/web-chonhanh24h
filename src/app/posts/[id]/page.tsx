'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        setPost(res.data);
      } catch (err) {
        console.error('Failed to fetch post details', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (isLoading) {
    return (
      <div className="container" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p>Đang tải chi tiết tin đăng...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container text-center" style={{ padding: '60px 0' }}>
        <h2>Oops! Không tìm thấy tin đăng</h2>
        <p style={{ marginBottom: '20px' }}>Tin đăng này có thể đã bị gỡ hoặc không tồn tại.</p>
        <button onClick={() => window.location.href = '/'} className="btn btn-primary">Quay về trang chủ</button>
      </div>
    );
  }

  const nextImage = () => {
    if (post.image && post.image.length > 0) {
      setActiveImage((prev) => (prev + 1) % post.image.length);
    }
  };

  const prevImage = () => {
    if (post.image && post.image.length > 0) {
      setActiveImage((prev) => (prev - 1 + post.image.length) % post.image.length);
    }
  };

  return (
    <div>
      <link href="/css/details.css" rel="stylesheet" />
      <div id="search2">
        <div id="breadcrumbs">
          <ol className="breadcrumb">
            <li><Link href="/">Trang chủ</Link></li>
            <li><Link href={`/search?category=${post.categoryID}`}>{post.category || 'Danh mục'}</Link></li>
            <li className="active">Tin đăng</li>
          </ol>
        </div>
        <form className="form-inline" action="/search" method="GET">
          <h3 className="col-md-2 col-sm-2 col-xs-12">Bạn cần tìm?</h3>
          <div className="form-group col-md-3 col-sm-3 col-xs-4">
            <input type="text" name="search" className="form-control" placeholder="Tên sản phẩm..." />
          </div>
          <div className="form-group col-md-3 col-sm-3 col-xs-3">
            <select name="categoryID" className="form-control">
              <option value="">Danh mục</option>
            </select>
          </div>
          <div className="form-group col-md-3 col-sm-3 col-xs-3">
            <select name="cityID" className="form-control">
              <option value="">Khu vực</option>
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
        <div id="post-article" className="col-md-8 col-sm-8 col-xs-12">
          <div id="sort-bar">
            <div className="col-md-6 col-sm-6 col-xs-6">
              <button className="btn btn-default"><i className="fa fa-chevron-left" aria-hidden="true"></i> <span className="hidden-xs2">tin trước</span></button>
            </div>
            <div className="col-md-6 col-sm-6 col-xs-6">
              <button className="btn btn-default"> <span className="hidden-xs2">tin sau</span> <i className="fa fa-chevron-right" aria-hidden="true"></i></button>
            </div>
          </div>

          <header>
            <h1>{post.title}</h1>
            <p className="price">{post.price?.toLocaleString('vi-VN')} VND</p>
          </header>
          <section>
            <div id="posted_photo">
              <div id="selected_photo">
                <img src={post.image?.[activeImage] || 'https://via.placeholder.com/800x600?text=ChợNhanh24h'} alt={post.title} />
                {post.image?.length > 1 && (
                  <>
                    <div className="btn-redirect btn-prev" onClick={prevImage}>
                      <i className="fa fa-chevron-left"></i>
                    </div>
                    <div className="btn-redirect btn-next" onClick={nextImage}>
                      <i className="fa fa-chevron-right"></i>
                    </div>
                  </>
                )}
              </div>

              {post.image?.length > 1 && (
                <div id="slider_photo">
                  <div className="btn-redirect2 text-center no-padding btn-prev col-md-1 col-sm-1 col-xs-2 owl-controls" onClick={prevImage}>
                    <i className="fa fa-chevron-left owl-prev"></i>
                  </div>
                  <div className="slider_content col-md-10 col-sm-10 col-xs-8">
                    <div className="owl-carousel owl-theme" style={{ display: 'flex', overflowX: 'auto', gap: '5px' }}>  
                      {post.image.map((img: string, idx: number) => (
                        <div key={idx} className="item" onClick={() => setActiveImage(idx)} style={{ cursor: 'pointer', border: activeImage === idx ? '2px solid #0097a6' : 'none' }}>
                          <img src={img} alt="" style={{ height: '60px', width: 'auto' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="btn-redirect2 text-center no-padding btn-next col-md-1 col-sm-1 col-xs-2 owl-controls" onClick={nextImage}>
                    <i className="fa fa-chevron-right owl-next"></i>
                  </div>
                  <div className="clearfix"></div>
                </div>
              )}
            </div>
            <div id="posted_action">
              <div className="list-action">
                <span className="fb_share_action"><i className="fa fa-facebook-official"></i></span>
                <span className="report_action"><i className="fa fa-warning"></i></span>
                <span className="favorite_action pull-right"><i className="fa fa-heart-o"></i></span>
                <div className="clearfix"></div>  
              </div>
            </div>
            <div id="posted_content">
              <header>
                <div className="price col-md-6 col-sm-6 col-xs-12 no-padding">
                  <span>{post.price?.toLocaleString('vi-VN')} VND</span>
                </div>
                <div className="time col-md-6 col-sm-6 col-xs-12 no-padding text-right">
                  <span><i className="fa fa-clock-o"></i> {new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
                </div>
                <div className="clearfix"></div>
              </header>
              <section>
                <p style={{ whiteSpace: 'pre-wrap' }}>{post.content}</p>
                <div style={{ marginTop: '20px' }}>
                  {post.maker && <p><strong>Hãng xe:</strong> {post.maker}</p>}
                  {post.year && <p><strong>Năm sản xuất:</strong> {post.year}</p>}
                  {post.acreage && <p><strong>Diện tích:</strong> {post.acreage} m²</p>}
                </div>
              </section>
            </div>
            <div id="posted_user">
              <div className="user_name col-md-6 col-sm-6 col-xs-6">
                <h3>{post.name || 'Người dùng'}</h3>
                <p>Tham gia từ: 2023</p>
              </div>
              <div className="user_contact col-md-3 col-sm-3 col-xs-3">
                <button><i className="fa fa-envelope-o"></i> Liên hệ</button>
              </div>
              <div className="user_posted_online col-md-3 col-sm-3 col-xs-3">
                <div>
                  <h3>1</h3>
                  <p>Đang đăng</p>  
                </div>
              </div>
              <div className="user_contact_info col-md-12 col-sm-12 col-xs-12">
                <div className="uc_info_list">
                  <div className="uc_info_item">
                    <div className="item-label col-md-4 col-sm-4 col-xs-6">
                      <i className="fa fa-phone"></i> <span>Điện thoại</span>
                    </div>
                    <div className="item-content col-md-8 col-sm-8 col-xs-6">
                      <span>{post.phone || '0123 456 789'}</span>
                    </div>
                    <div className="clearfix"></div>
                  </div>
                  <div className="uc_info_item">
                    <div className="item-label col-md-4 col-sm-4 col-xs-6">
                      <i className="fa fa-envelope-o"></i> <span>Địa chỉ</span>
                    </div>
                    <div className="item-content col-md-8 col-sm-8 col-xs-6">
                      <span>{post.address}, {post.city}</span>
                    </div>
                    <div className="clearfix"></div>
                  </div>
                </div>
              </div>
              <div className="clearfix"></div>
            </div>
          </section>
        </div>

        <div id="post-list-hot" className="col-md-4 col-sm-4 hidden-xs">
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
