'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Heart, Phone, MapPin, Clock, ChevronLeft, ChevronRight, User } from 'lucide-react';
import api from '@/services/api';
import SearchBar from '@/components/SearchBar';
import { getPostImageUrl } from '@/utils/image';
import styles from './post-detail.module.css';

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [isSaved, setIsSaved] = useState(false);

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
      <div className={styles.loadingState}>
        <Loader2 className="w-10 h-10 animate-spin text-teal" />
        <p>Đang tải chi tiết tin đăng...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.notFoundState}>
        <h2 className={styles.notFoundTitle}>Oops! Không tìm thấy tin đăng</h2>
        <p className={styles.notFoundDesc}>Tin đăng này có thể đã bị gỡ hoặc không tồn tại.</p>
        <Link href="/" className={styles.homeBtn}>
          Quay về trang chủ
        </Link>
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
      setIsSaved(true);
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
    <div className={styles.detailPage}>
      {/* Breadcrumbs */}
      <div className={styles.breadcrumbs}>
        <ol className={styles.breadcrumbList}>
          <li>
            <Link href="/">Trang chủ</Link>
          </li>
          <li className={styles.breadcrumbSeparator}>/</li>
          {post.category_alias ? (
            <li>
              <Link href={`/mua-ban/toan-quoc/${post.category_alias}`}>
                {post.category || 'Danh mục'}
              </Link>
            </li>
          ) : (
            <li>{post.category || 'Danh mục'}</li>
          )}
          <li className={styles.breadcrumbSeparator}>/</li>
          <li className={styles.breadcrumbCurrent}>{post.title}</li>
        </ol>
      </div>

      {/* Search */}
      <div className={styles.searchHeaderWrapper}>
        <SearchBar
          categories={categories.map(cat => ({ value: cat.alias, label: cat.name, level: cat.level, parent_id: cat.parent_id, _id: cat._id }))}
          locations={cities.map(city => ({ value: city.alias, label: city.name }))}
          defaultQuery=""
          defaultCategory=""
          defaultLocation=""
          queryPlaceholder="Nội dung tìm kiếm"
          locationDefaultValue="toan-quoc"
          categoryDefaultValue="tat-ca-danh-muc"
        />
      </div>

      {/* Main Grid: Post details & Seller sidebar */}
      <div className={styles.detailGrid}>
        {/* Left column: Post Details Card */}
        <div className={styles.postCard}>
          {/* Title & Price Header */}
          <div className={styles.postHeader}>
            <div className={styles.titleRow}>
              <h1 className={styles.postTitle}>{post.title}</h1>
              <button
                type="button"
                onClick={() => handleSaveFavorite(post._id)}
                className={`${styles.favButton} ${isSaved ? styles.favButtonActive : ''}`}
                title="Lưu tin yêu thích"
              >
                <Heart size={20} fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className={styles.priceMetaRow}>
              <span className={styles.price}>
                {post.price?.toLocaleString('vi-VN')} đ
              </span>
              <span className={styles.date}>
                <Clock size={14} />
                {new Date(post.createdAt).toLocaleDateString('vi-VN')}
              </span>
            </div>
          </div>

          {/* Photo Gallery */}
          <div className={styles.galleryWrapper}>
            <div className={styles.mainPhotoWrap}>
              <img
                src={getPostImageUrl(post.image?.[activeImage], 'https://via.placeholder.com/800x600?text=No+Image')}
                alt={post.title}
                className={styles.mainPhoto}
                onError={(e: any) => {
                  if (!e.target.dataset.fallback) {
                    e.target.dataset.fallback = '1';
                    e.target.src = 'https://via.placeholder.com/800x600?text=No+Image';
                  }
                }}
              />

              {post.image?.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    className={`${styles.navArrow} ${styles.navPrev}`}
                    aria-label="Ảnh trước"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    className={`${styles.navArrow} ${styles.navNext}`}
                    aria-label="Ảnh tiếp theo"
                  >
                    <ChevronRight size={22} />
                  </button>
                  <div className={styles.photoCounter}>
                    {activeImage + 1} / {post.image.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {post.image?.length > 1 && (
              <div className={styles.thumbList}>
                {post.image.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`${styles.thumbItem} ${activeImage === idx ? styles.thumbItemActive : ''}`}
                  >
                    <img
                      src={getPostImageUrl(img, 'https://via.placeholder.com/100x100?text=No+Image')}
                      alt=""
                      onError={(e: any) => {
                        if (!e.target.dataset.fallback) {
                          e.target.dataset.fallback = '1';
                          e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                        }
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Key Specs / Attributes if available */}
          {(post.maker || post.year || post.acreage) && (
            <div className={styles.specsGrid}>
              {post.maker && (
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>Hãng</span>
                  <span className={styles.specValue}>{post.maker}</span>
                </div>
              )}
              {post.year && (
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>Năm sản xuất</span>
                  <span className={styles.specValue}>{post.year}</span>
                </div>
              )}
              {post.acreage && (
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>Diện tích</span>
                  <span className={styles.specValue}>{post.acreage} m²</span>
                </div>
              )}
            </div>
          )}

          {/* Description Section */}
          <div className={styles.descSection}>
            <h2 className={styles.descTitle}>Mô tả chi tiết</h2>
            <div className={styles.descContent}>
              {post.content}
            </div>
          </div>
        </div>

        {/* Right column: Seller info & Actions */}
        <aside className={styles.sellerCard}>
          <h3 className={styles.sellerTitle}>Thông tin người bán</h3>

          <div className={styles.sellerHeader}>
            <div className={styles.sellerAvatar}>
              <User size={24} />
            </div>
            <div className={styles.sellerInfo}>
              <h4 className={styles.sellerName}>{post.name || 'Người dùng'}</h4>
              <p className={styles.sellerSub}>Hoạt động trên Chợ Nhanh 24h</p>
            </div>
          </div>

          {/* Contact Action */}
          <div>
            <button
              type="button"
              onClick={() => setShowContactInfo(!showContactInfo)}
              className={styles.contactBtn}
            >
              <Phone size={18} />
              {showContactInfo ? 'Ẩn số điện thoại' : 'Bấm để hiện số điện thoại'}
            </button>

            {showContactInfo && (
              <div className={styles.phoneBox}>
                <span>Số điện thoại liên hệ:</span>
                <a
                  href={`tel:${post.phone || '0123456789'}`}
                  className={styles.phoneNumber}
                >
                  {post.phone || '0123 456 789'}
                </a>
              </div>
            )}

            {/* Location */}
            {(post.address || post.city || post.area) && (
              <div className={styles.sellerAddress}>
                <MapPin size={16} />
                <span>
                  {post.address && `${post.address}, `}
                  {post.city && `${post.city}, `}
                  {post.area && `Khu vực ${post.area}`}
                </span>
              </div>
            )}
          </div>

          {/* Safety tips */}
          <div className={styles.safetyTips}>
            <h5>Mẹo an toàn khi mua bán:</h5>
            <ul>
              <li>Nên gặp mặt trực tiếp ở nơi công cộng.</li>
              <li>Kiểm tra kỹ hàng hóa trước khi thanh toán.</li>
              <li>Không nên chuyển tiền đặt cọc trước.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
