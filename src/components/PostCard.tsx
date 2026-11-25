'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { getPostImageUrl } from '@/utils/image';
import { slugify, formatTimeAgo, formatLocation } from '@/utils/format';
import styles from '@/app/search/search.module.css';

export interface PostItemData {
  _id: string;
  title: string;
  title_alias?: string;
  category_alias?: string;
  price?: number;
  image?: string[];
  has_thumb?: boolean;
  address?: string;
  city?: string;
  city_alias?: string;
  area?: string;
  area_alias?: string;
  createdAt: string;
  user_type?: number;
}

interface PostCardProps {
  post: PostItemData;
  onFavorite?: (id: string, isFavorited: boolean) => void;
  initialFavorited?: boolean;
}

export default function PostCard({ post, onFavorite, initialFavorited = false }: PostCardProps) {
  const [isFavorited, setIsFavorited] = useState(initialFavorited);
  const [isFavLoading, setIsFavLoading] = useState(false);

  const categorySlug = post.category_alias || 'tin-dang';
  const titleSlug = post.title_alias || slugify(post.title) || 'post';
  const postHref = `/tin-dang/${categorySlug}/${titleSlug}/${post._id}`;

  const imageCount = post.image?.length || 0;
  const locationText = formatLocation(post.address, post.city, post.area);
  const timeText = formatTimeAgo(post.createdAt);

  const handleHeartClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isFavLoading) return;
    setIsFavLoading(true);
    const newStatus = !isFavorited;
    setIsFavorited(newStatus);

    try {
      if (onFavorite) {
        await onFavorite(post._id, newStatus);
      }
    } catch {
      // Revert if error
      setIsFavorited(!newStatus);
    } finally {
      setIsFavLoading(false);
    }
  };

  return (
    <article className={styles.postItem}>
      {/* Thumbnail Link */}
      <Link href={postHref} className={styles.postThumb} title={post.title}>
        <img
          src={getPostImageUrl(post.image?.[0], '/images/post/no-image.gif')}
          alt={post.title}
          loading="lazy"
          onError={(e: any) => {
            if (!e.target.dataset.fallback) {
              e.target.dataset.fallback = '1';
              e.target.src = '/images/post/no-image.gif';
            }
          }}
        />
        {imageCount > 1 && (
          <div className={styles.postBadge} title={`${imageCount} hình ảnh`}>
            <i className="fa fa-camera" /> {imageCount}
          </div>
        )}
      </Link>

      {/* Post Content */}
      <div className={styles.postBody}>
        <h3 className={styles.postHeading}>
          <Link href={postHref} title={post.title}>
            {post.title}
          </Link>
        </h3>

        {/* Price */}
        <div className={styles.postPriceWrapper}>
          {post.price && post.price > 0 ? (
            <span className={styles.postPrice}>
              {post.price.toLocaleString('vi-VN')} đ
            </span>
          ) : (
            <span className={styles.postPriceNegotiable}>
              Giá liên hệ
            </span>
          )}
        </div>

        {/* Metadata: Date & Location */}
        <div className={styles.postMeta}>
          {timeText && (
            <span className={styles.postMetaItem}>
              <i className="fa fa-clock-o" />
              <span>{timeText}</span>
            </span>
          )}
          {locationText && (
            <span className={styles.postMetaItem} title={locationText}>
              <span className={styles.metaDot}>•</span>
              <i className="fa fa-map-marker" />
              <span className={styles.locationText}>{locationText}</span>
            </span>
          )}
        </div>
      </div>

      {/* Favorite Button */}
      <button
        type="button"
        className={`${styles.favButton} ${isFavorited ? styles.favButtonActive : ''}`}
        onClick={handleHeartClick}
        disabled={isFavLoading}
        title={isFavorited ? 'Bỏ lưu tin' : 'Lưu tin yêu thích'}
        aria-label="Lưu tin"
      >
        <i className={isFavorited ? 'fa fa-heart' : 'fa fa-heart-o'} />
      </button>
    </article>
  );
}
