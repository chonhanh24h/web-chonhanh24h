'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';
import SearchBar from '@/components/SearchBar';

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);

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

  useEffect(() => {
    const fetchCategoriesAndCities = async () => {
      try {
        const [catsRes, citiesRes] = await Promise.all([
          api.get('/categories'),
          api.get('/cities'),
        ]);
        setCategories(catsRes.data);
        setCities(citiesRes.data);
      } catch (err) {
        console.error('Failed to fetch categories or cities', err);
      }
    };
    fetchCategoriesAndCities();
  }, []);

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

  const handleSaveFavorite = async (postId: string) => {
    try {
      const res = await api.put('/account/my-favorite/save', { id: postId });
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
    <div>
      <link href="/css/details.css" rel="stylesheet" />
      <style>{`
        #selected_photo {
          position: relative;
          width: 100%;
          height: 450px;
          background-color: #f5f5f5;
          border: 1px solid #BEBEBE;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        #selected_photo img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }
        .btn-redirect {
          position: absolute;
          top: 50% !important;
          transform: translateY(-50%);
          z-index: 2;
        }
        @media (max-width: 768px) {
          #selected_photo {
            height: 300px;
          }
        }
        @media (max-width: 480px) {
          #selected_photo {
            height: 240px;
          }
        }
      `}</style>
      <div id="search2">
        <div id="breadcrumbs">
          <ol className="breadcrumb">
            <li><Link href="/">Trang chủ</Link></li>
            <li><Link href={`/search?category=${post.categoryID}`}>{post.category || 'Danh mục'}</Link></li>
            <li className="active">Tin đăng</li>
          </ol>
        </div>
        <SearchBar
          categories={categories.map(cat => ({ value: cat.alias, label: cat.name, level: cat.level, parent_id: cat.parent_id, _id: cat._id }))}
          locations={cities.map(city => ({ value: city.alias, label: city.name }))}
          defaultQuery=""
          defaultCategory=""
          defaultLocation=""
          queryPlaceholder="Tên sản phẩm..."
          locationDefaultValue="toan-quoc"
          categoryDefaultValue="tat-ca-danh-muc"
        />
      </div>

      <div id="ads-main-top" className="col-md-12 col-sm-12 col-xs-12"></div>

      <div id="content" className="col-md-12 col-sm-12 col-xs-12">
        <div id="post-article">
          <header>
            <h1>{post.title}</h1>
            <p className="price">{post.price?.toLocaleString('vi-VN')} VND</p>
          </header>
          <section>
            <div id="posted_photo">
              <div id="selected_photo">
                <img
                  src={post.image?.[activeImage] || 'https://via.placeholder.com/600x450?text=No+Image'}
                  alt={post.title}
                  onError={(e: any) => {
                    if (!e.target.dataset.fallback) {
                      e.target.dataset.fallback = '1';
                      e.target.src = 'https://via.placeholder.com/600x450?text=No+Image';
                    }
                  }}
                />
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
                        <div
                          key={idx}
                          className="item"
                          onClick={() => setActiveImage(idx)}
                          style={{
                            cursor: 'pointer',
                            border: activeImage === idx ? '2px solid #0097a6' : '1px solid #ccc',
                            width: '80px',
                            height: '60px',
                            flexShrink: 0,
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#f5f5f5',
                          }}
                        >
                          <img
                            src={img}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            onError={(e: any) => {
                              if (!e.target.dataset.fallback) {
                                e.target.dataset.fallback = '1';
                                e.target.src = 'https://via.placeholder.com/80x60?text=No+Image';
                              }
                            }}
                          />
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
                <span className="favorite_action pull-right" onClick={() => handleSaveFavorite(post._id)} style={{ cursor: 'pointer' }}>
                  <i className="fa fa-heart-o"></i>
                </span>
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
              <div className="user_name col-md-9 col-sm-9 col-xs-9">
                <h3>{post.name || 'Người dùng'}</h3>
                <p>Tham gia từ: 2023</p>
              </div>
              <div className="user_contact col-md-3 col-sm-3 col-xs-3">
                <button onClick={() => setShowContactInfo(!showContactInfo)}>
                  <i className={`fa ${showContactInfo ? 'fa-chevron-up' : 'fa-envelope-o'}`}></i> {showContactInfo ? 'Ẩn' : 'Liên hệ'}
                </button>
              </div>
              <div
                className="user_contact_info col-md-12 col-sm-12 col-xs-12"
                style={{
                  maxHeight: showContactInfo ? '500px' : '0',
                  overflow: 'hidden',
                  transition: 'max-height 0.4s ease, opacity 0.3s ease, padding 0.3s ease',
                  opacity: showContactInfo ? 1 : 0,
                  padding: showContactInfo ? undefined : '0',
                }}
              >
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
                      <span>{post.address ? `${post.address}, ` : ''} {post.city ? `${post.city}, ` : ''} {post.area ? `Khu vực ${post.area}  ` : ''}</span>
                    </div>
                    <div className="clearfix"></div>
                  </div>
                </div>
              </div>
              <div className="clearfix"></div>
            </div>
          </section>
        </div>
        <div className="clearfix"></div>
      </div>
    </div>
  );
}
