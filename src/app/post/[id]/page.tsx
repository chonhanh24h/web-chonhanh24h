'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  UploadCloud,
  ImagePlus,
  Trash2,
  Star,
  Eye,
  X,
  AlertCircle,
  Sparkles,
  MapPin,
  User,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Building2,
  ChevronRight,
  Loader2,
  AlertTriangle,
  Save,
} from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { getPostImageUrl } from '@/utils/image';
import styles from '../post.module.css';

const postSchema = z.object({
  title: z.string().min(10, 'Tiêu đề phải có ít nhất 10 ký tự'),
  categoryID: z.string().min(1, 'Vui lòng chọn danh mục'),
  areaID: z.string().min(1, 'Vui lòng chọn khu vực'),
  post_type: z.string().min(1, 'Vui lòng chọn loại tin'),
  price: z.string().min(1, 'Vui lòng nhập giá'),
  content: z.string().min(20, 'Nội dung phải có ít nhất 20 ký tự'),
  address: z.string().optional(),
  user_type: z.string().min(1, 'Vui lòng chọn loại người dùng'),
  user_name: z.string().optional(),
  user_email: z.string().optional(),
  user_phone: z.string().optional(),
});

// Extends postSchema with a mandatory terms-acceptance checkbox
const postSchemaWithTerms = postSchema.extend({
  terms: z.boolean().refine((v) => v === true, {
    message: 'Bạn phải đồng ý quy định đăng tin',
  }),
});

type PostFormWithTerms = z.infer<typeof postSchemaWithTerms>;

export default function EditPostPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);

  // Sort categories hierarchically (level 1 parents, then level 2 children indented)
  const displayCategories = React.useMemo(() => {
    if (categories.length > 0 && categories[0].level !== undefined) {
      const level1 = categories.filter((c) => c.level === 1);
      const level2 = categories.filter((c) => c.level === 2);
      const sorted: any[] = [];
      level1.forEach((p) => {
        sorted.push(p);
        level2.filter((c) => c.parent_id === p._id).forEach((c) => sorted.push(c));
      });
      return sorted;
    }
    return categories;
  }, [categories]);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const router = useRouter();
  const params = useParams();
  const { user, isLoading: authLoading } = useAuth();

  // Image upload state
  const [existingImages, setExistingImages] = useState<string[]>([]); // already uploaded images
  const [imageFiles, setImageFiles] = useState<File[]>([]); // raw File objects
  const [imagePreviews, setImagePreviews] = useState<string[]>([]); // local object URLs for preview
  const [uploadProgress, setUploadProgress] = useState<number[]>([]); // 0-100 per file
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_IMAGES = 5;
  const MAX_FILE_SIZE_MB = 10;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  // ESC to close image lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewModalUrl(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push(`/dang-nhap?redirect=/post/${params.id}`);
      return;
    }

    const fetchData = async () => {
      try {
        const [catsRes, citiesRes, postRes] = await Promise.all([
          api.get('/categories'),
          api.get('/cities'),
          api.get(`/posts/${params.id}`),
        ]);

        setCategories(catsRes.data);
        setCities(citiesRes.data);

        const post = postRes.data;

        // Populate form data
        reset({
          title: post.title || '',
          categoryID: post.categoryID || '',
          areaID: post.areaID || '',
          post_type: post.post_type?.toString() || '1',
          price: post.price?.toString() || '',
          content: post.content || '',
          address: post.address || '',
          user_type: post.user_type?.toString() || '1',
          user_name: post.user_name || user?.name || '',
          user_email: post.user_email || user?.email || '',
          user_phone: post.user_phone || user?.phone || '',
          terms: true, // Auto-check for existing post
        });

        if (post.image && Array.isArray(post.image)) {
          setExistingImages(post.image);
        }
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setIsFetching(false);
      }
    };

    if (params.id) {
      fetchData();
    }
  }, [user, authLoading, router, params.id]);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<PostFormWithTerms>({
    resolver: zodResolver(postSchemaWithTerms),
  });

  const currentPostType = watch('post_type');
  const currentUserType = watch('user_type');
  const currentTitle = watch('title') || '';
  const currentContent = watch('content') || '';
  const currentPrice = watch('price') || '';

  const formattedPricePreview = React.useMemo(() => {
    if (!currentPrice) return null;
    const num = parseInt(currentPrice.replace(/\D/g, ''), 10);
    if (isNaN(num) || num <= 0) return null;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  }, [currentPrice]);

  // Handle file select
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const selected = Array.from(e.target.files ?? []);
    const currentTotalImages = existingImages.length + imageFiles.length;
    const remaining = MAX_IMAGES - currentTotalImages;

    if (remaining <= 0) {
      setUploadError(`Tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }
    const toAdd: File[] = [];
    for (const file of selected.slice(0, remaining)) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setUploadError('Chỉ chấp nhận JPG, JPEG, PNG, WEBP, GIF.');
        continue;
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setUploadError(`Mỗi ảnh tối đa ${MAX_FILE_SIZE_MB}MB.`);
        continue;
      }
      toAdd.push(file);
    }
    if (toAdd.length === 0) return;

    setImageFiles((prev) => [...prev, ...toAdd]);
    setImagePreviews((prev) => [...prev, ...toAdd.map((f) => URL.createObjectURL(f))]);
    setUploadProgress((prev) => [...prev, ...toAdd.map(() => 0)]);

    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [existingImages.length, imageFiles.length]);

  const removeNewImage = (idx: number) => {
    URL.revokeObjectURL(imagePreviews[idx]);
    setImageFiles((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
    setUploadProgress((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (idx: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearAllImages = () => {
    imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    setExistingImages([]);
    setImageFiles([]);
    setImagePreviews([]);
    setUploadProgress([]);
  };

  const setExistingAsCover = (idx: number) => {
    if (idx === 0) return;
    setExistingImages((prev) => {
      const target = prev[idx];
      const rest = prev.filter((_, i) => i !== idx);
      return [target, ...rest];
    });
  };

  const setNewAsCover = (idx: number) => {
    if (idx === 0 && existingImages.length === 0) return;
    setImagePreviews((prev) => {
      const target = prev[idx];
      const rest = prev.filter((_, i) => i !== idx);
      return [target, ...rest];
    });
    setImageFiles((prev) => {
      const target = prev[idx];
      const rest = prev.filter((_, i) => i !== idx);
      return [target, ...rest];
    });
  };

  const uploadImagesToS3 = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return [];
    const s3Urls: string[] = [];
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const { data } = await api.post('/posts/upload-urls', {
        fileName: file.name,
        fileType: file.type,
      });
      const { presignedUrl, imageUrl } = data as { presignedUrl: string; imageUrl: string };

      await fetch(presignedUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      setUploadProgress((prev) => prev.map((p, idx) => (idx === i ? 100 : p)));
      s3Urls.push(imageUrl);
    }
    return s3Urls;
  };

  const onSubmit = async (data: PostFormWithTerms) => {
    setIsLoading(true);
    setUploadError(null);
    try {
      const uploadedImageUrls = await uploadImagesToS3();
      const finalImageUrls = [...existingImages, ...uploadedImageUrls];

      const postData = {
        ...data,
        price: parseInt(data.price.replace(/\D/g, '')),
        image: finalImageUrls.length > 0
          ? finalImageUrls
          : ['/images/post/no-image.jpg'],
      };

      const response = await api.put(`/posts/${params.id}`, postData);
      if (response.data) {
        router.push(`/posts/${response.data._id || params.id}`);
      }
    } catch (err) {
      console.error('Failed to update post', err);
      setUploadError('Có lỗi xảy ra khi cập nhật tin. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isFetching) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#0097A6] mb-3" />
        <p className="text-base font-medium">Đang tải thông tin tin đăng...</p>
      </div>
    );
  }

  const currentTotalImages = existingImages.length + imagePreviews.length;

  return (
    <div className="py-6 sm:py-8">
      {/* Tiêu đề trang */}
      <div className="mb-8 pb-5 border-b border-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                Chỉnh sửa tin đăng
              </h1>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-50 text-[#0097A6] border border-teal-200 uppercase tracking-wide">
                Đang chỉnh sửa
              </span>
            </div>
            <p className="text-sm sm:text-base text-gray-600">
              Cập nhật lại thông tin, giá bán và hình ảnh sản phẩm của bạn
            </p>
          </div>
          <Link
            href={`/posts/${params.id}`}
            className="text-sm font-semibold text-[#0097A6] hover:underline flex items-center gap-1.5"
          >
            <span>Xem tin hiện tại</span>
            <ChevronRight size={15} />
          </Link>
        </div>
      </div>

      <main className={`${styles.mainContainer} py-4`} style={{ paddingTop: '16px', paddingBottom: '16px' }}>
        {/* Bố cục 2 cột chuẩn: Cột 1 Form (8/12) & Cột 2 Ghi chú duyệt tin (4/12) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

          {/* ════════ CỘT 1 (8/12): FORM SỬA BÀI POST ════════ */}
          <section className="md:col-span-8">
            <form onSubmit={handleSubmit(onSubmit)}>

              {/* KHỐI 1: THÔNG TIN CƠ BẢN */}
              <div className={styles.formSection}>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderLeft}>
                    <span className={styles.stepNumber}>1</span>
                    <h3 className={styles.sectionTitle}>Thông tin cơ bản</h3>
                  </div>
                  <span className={styles.sectionSubtitle}>Loại tin & Tiêu đề</span>
                </div>

                <div className={styles.sectionBody}>
                  {/* Loại tin đăng (Pills selector) */}
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>
                      <span>
                        Loại tin đăng <span className={styles.labelRequired}>*</span>
                      </span>
                    </label>
                    <div className={styles.postTypeGrid}>
                      {[
                        { value: '1', label: 'Cần bán' },
                        { value: '2', label: 'Cần mua' },
                        { value: '3', label: 'Cho thuê' },
                        { value: '4', label: 'Cần thuê' },
                      ].map((item) => {
                        const isSelected = currentPostType === item.value;
                        return (
                          <label
                            key={item.value}
                            className={`${styles.postTypeBtn} ${isSelected ? styles.active : ''}`}
                          >
                            <input
                              type="radio"
                              value={item.value}
                              className="sr-only"
                              {...register('post_type')}
                            />
                            <span>{item.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tiêu đề tin đăng */}
                  <div className={styles.formGroup}>
                    <div className={styles.formLabel}>
                      <span>
                        Tiêu đề tin đăng <span className={styles.labelRequired}>*</span>
                      </span>
                      <span className={styles.labelCounter}>
                        {currentTitle.length}/100 ký tự (tối thiểu 10)
                      </span>
                    </div>
                    <div className={styles.inputWrapper}>
                      <input
                        type="text"
                        className={`${styles.formInput} ${errors.title ? styles.inputError : ''}`}
                        placeholder="Ví dụ: Bán iPhone 13 Pro Max 128GB Xanh VN/A pin 88% fullbox..."
                        {...register('title')}
                      />
                    </div>
                    {errors.title && (
                      <p className={styles.fieldError}>
                        <AlertCircle size={15} />
                        {errors.title.message}
                      </p>
                    )}
                  </div>

                  {/* Danh mục & Khu vực (2 cột ngang hàng) */}
                  <div className={styles.formGrid2}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <span>
                          Danh mục sản phẩm <span className={styles.labelRequired}>*</span>
                        </span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <select
                          className={`${styles.formSelect} ${errors.categoryID ? styles.inputError : ''}`}
                          {...register('categoryID')}
                        >
                          <option value="">-- Chọn danh mục --</option>
                          {displayCategories.map((cat) => (
                            <option
                              key={cat._id}
                              value={cat._id}
                              style={{ fontWeight: cat.level === 1 ? 'bold' : 'normal' }}
                            >
                              {cat.level === 2 ? `\u00A0\u00A0\u00A0\u00A0${cat.name}` : cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.categoryID && (
                        <p className={styles.fieldError}>
                          <AlertCircle size={15} />
                          {errors.categoryID.message}
                        </p>
                      )}
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <span>
                          Khu vực (Tỉnh / TP) <span className={styles.labelRequired}>*</span>
                        </span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <select
                          className={`${styles.formSelect} ${errors.areaID ? styles.inputError : ''}`}
                          {...register('areaID')}
                        >
                          <option value="">-- Chọn Tỉnh / Thành phố --</option>
                          {cities.map((city) => (
                            <option key={city._id} value={city._id}>
                              {city.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.areaID && (
                        <p className={styles.fieldError}>
                          <AlertCircle size={15} />
                          {errors.areaID.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 2: HÌNH ẢNH SẢN PHẨM */}
              <div className={styles.formSection}>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderLeft}>
                    <span className={styles.stepNumber}>2</span>
                    <h3 className={styles.sectionTitle}>Hình ảnh sản phẩm</h3>
                  </div>
                  <span className={styles.sectionSubtitle}>
                    {currentTotalImages}/{MAX_IMAGES} ảnh
                  </span>
                </div>

                <div className={styles.sectionBody}>
                  <div className={styles.uploadSection}>
                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="image-upload-input"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleFileSelect}
                    />

                    {/* Khi đã có ảnh hiện có hoặc mới chọn */}
                    {currentTotalImages > 0 ? (
                      <div>
                        {/* Header quản lý ảnh */}
                        <div className={styles.previewHeader}>
                          <div className={styles.previewHeaderLeft}>
                            <span className="text-sm">Ảnh đã có & mới thêm:</span>
                            <span className={styles.previewCountBadge}>
                              {currentTotalImages}/{MAX_IMAGES}
                            </span>
                            <span className={styles.previewHintBadge}>
                              <Star size={14} fill="#b45309" color="#b45309" />
                              Ảnh đầu tiên là ảnh đại diện
                            </span>
                          </div>
                          <button
                            type="button"
                            className={styles.clearAllBtn}
                            onClick={clearAllImages}
                            title="Xóa tất cả ảnh"
                          >
                            <Trash2 size={14} />
                            Xoá tất cả
                          </button>
                        </div>

                        {/* Grid preview danh sách ảnh */}
                        <div className={styles.previewGrid}>
                          {/* 1. Danh sách ảnh đã có trên hệ thống */}
                          {existingImages.map((src, idx) => {
                            const isCover = idx === 0;
                            const fullSrc = getPostImageUrl(src);
                            return (
                              <div
                                key={`exist-${idx}`}
                                className={`${styles.previewCard} ${isCover ? styles.isCover : ''}`}
                              >
                                <img src={fullSrc} alt={`existing-${idx}`} className={styles.previewImage} />

                                {/* Huy hiệu ảnh bìa */}
                                {isCover && (
                                  <div className={styles.coverBadge}>
                                    <Star size={12} fill="#ffffff" color="#ffffff" />
                                    <span>Ảnh chính</span>
                                  </div>
                                )}

                                {/* Lớp phủ tương tác khi hover */}
                                <div className={styles.previewOverlay}>
                                  <div className={styles.overlayTop}>
                                    <button
                                      type="button"
                                      className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                      onClick={() => removeExistingImage(idx)}
                                      title="Xoá ảnh này"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                  <div className={styles.overlayBottom}>
                                    {!isCover ? (
                                      <button
                                        type="button"
                                        className={styles.starBtn}
                                        onClick={() => setExistingAsCover(idx)}
                                        title="Đặt làm ảnh đại diện chính"
                                      >
                                        <Star size={13} />
                                        <span>Làm ảnh chính</span>
                                      </button>
                                    ) : (
                                      <span />
                                    )}
                                    <button
                                      type="button"
                                      className={styles.actionBtn}
                                      onClick={() => setPreviewModalUrl(fullSrc)}
                                      title="Xem kích thước lớn"
                                    >
                                      <Eye size={14} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {/* 2. Danh sách ảnh mới chọn tải lên */}
                          {imagePreviews.map((src, idx) => {
                            const isCover = existingImages.length === 0 && idx === 0;
                            return (
                              <div
                                key={`new-${idx}`}
                                className={`${styles.previewCard} ${isCover ? styles.isCover : ''}`}
                              >
                                <img src={src} alt={`new-${idx}`} className={styles.previewImage} />

                                {/* Huy hiệu ảnh bìa hoặc mới */}
                                {isCover ? (
                                  <div className={styles.coverBadge}>
                                    <Star size={12} fill="#ffffff" color="#ffffff" />
                                    <span>Ảnh chính (Mới)</span>
                                  </div>
                                ) : (
                                  <div
                                    style={{
                                      position: 'absolute',
                                      top: '6px',
                                      left: '6px',
                                      zIndex: 2,
                                      background: '#f59e0b',
                                      color: '#ffffff',
                                      fontSize: '10px',
                                      fontWeight: 700,
                                      padding: '3px 7px',
                                      borderRadius: '4px',
                                      boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                                    }}
                                  >
                                    Mới
                                  </div>
                                )}

                                {/* Lớp phủ tương tác khi hover */}
                                <div className={styles.previewOverlay}>
                                  <div className={styles.overlayTop}>
                                    <button
                                      type="button"
                                      className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                      onClick={() => removeNewImage(idx)}
                                      title="Xoá ảnh này"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                  <div className={styles.overlayBottom}>
                                    {existingImages.length === 0 && !isCover ? (
                                      <button
                                        type="button"
                                        className={styles.starBtn}
                                        onClick={() => setNewAsCover(idx)}
                                        title="Đặt làm ảnh đại diện chính"
                                      >
                                        <Star size={13} />
                                        <span>Làm ảnh chính</span>
                                      </button>
                                    ) : (
                                      <span />
                                    )}
                                    <button
                                      type="button"
                                      className={styles.actionBtn}
                                      onClick={() => setPreviewModalUrl(src)}
                                      title="Xem kích thước lớn"
                                    >
                                      <Eye size={14} />
                                    </button>
                                  </div>
                                </div>

                                {/* Thanh tiến trình upload */}
                                {uploadProgress[idx] > 0 && uploadProgress[idx] < 100 && (
                                  <div className={styles.progressBarTrack}>
                                    <div
                                      className={styles.progressBarFill}
                                      style={{ width: `${uploadProgress[idx]}%` }}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* Ô Thêm ảnh slot trong grid nếu chưa đạt giới hạn */}
                          {currentTotalImages < MAX_IMAGES && (
                            <div
                              className={styles.addSlot}
                              onClick={() => fileInputRef.current?.click()}
                              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                              onDragLeave={() => setIsDragging(false)}
                              onDrop={(e) => {
                                e.preventDefault();
                                setIsDragging(false);
                                if (fileInputRef.current) {
                                  const dt = new DataTransfer();
                                  Array.from(e.dataTransfer.files).forEach((f) => dt.items.add(f));
                                  fileInputRef.current.files = dt.files;
                                  fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }));
                                }
                              }}
                              title="Nhấp hoặc kéo thả thêm ảnh"
                            >
                              <ImagePlus size={26} />
                              <span className={styles.addSlotText}>Thêm ảnh</span>
                              <span className={styles.addSlotCount}>
                                (Còn {MAX_IMAGES - currentTotalImages} ảnh)
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* Dropzone lớn khi chưa có ảnh nào */
                      <div
                        className={`${styles.dropzoneContainer} ${isDragging ? styles.dragOver : ''}`}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          if (fileInputRef.current) {
                            const dt = new DataTransfer();
                            Array.from(e.dataTransfer.files).forEach((f) => dt.items.add(f));
                            fileInputRef.current.files = dt.files;
                            fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }));
                          }
                        }}
                      >
                        <div className={styles.dropzoneIconCircle}>
                          <UploadCloud size={34} />
                        </div>
                        <p className={styles.dropzoneTitle}>
                          Kéo thả hình ảnh vào đây hoặc <span className={styles.dropzoneHighlight}>chọn từ thiết bị</span>
                        </p>
                        <p className={styles.dropzoneSubtitle}>
                          Chấp nhận JPG, PNG, WEBP, GIF · Tối đa {MAX_FILE_SIZE_MB}MB mỗi ảnh
                        </p>
                        <div className={styles.dropzoneBadge}>
                          <span>Tối đa {MAX_IMAGES} hình ảnh</span>
                        </div>
                      </div>
                    )}

                    {/* Hiển thị lỗi nếu có */}
                    {uploadError && (
                      <div className={styles.errorCard}>
                        <AlertCircle size={18} />
                        <span className="text-sm">{uploadError}</span>
                      </div>
                    )}

                    {/* Mẹo đăng ảnh đẹp */}
                    <div className={styles.tipCard}>
                      <Sparkles size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span className="text-sm">
                        <strong>Mẹo:</strong> Tin đăng có từ 2–3 hình chụp thực tế góc cạnh rõ nét sẽ nhận được nhiều liên hệ gấp đôi!
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 3: GIÁ BÁN & MÔ TẢ CHI TIẾT */}
              <div className={styles.formSection}>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderLeft}>
                    <span className={styles.stepNumber}>3</span>
                    <h3 className={styles.sectionTitle}>Giá bán & Chi tiết</h3>
                  </div>
                  <span className={styles.sectionSubtitle}>Giá & Mô tả</span>
                </div>

                <div className={styles.sectionBody}>
                  {/* Grid: Giá bán & Địa chỉ */}
                  <div className={styles.formGrid2}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <span>
                          Giá bán (VNĐ) <span className={styles.labelRequired}>*</span>
                        </span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <input
                          type="text"
                          className={`${styles.formInput} ${styles.hasUnitRight} ${
                            errors.price ? styles.inputError : ''
                          }`}
                          placeholder="Ví dụ: 2500000"
                          {...register('price')}
                        />
                        <div className={styles.unitBadge}>VNĐ</div>
                      </div>
                      {formattedPricePreview && (
                        <div className={styles.pricePreview}>
                          <span>Thành tiền:</span>
                          <span>{formattedPricePreview}</span>
                        </div>
                      )}
                      {errors.price && (
                        <p className={styles.fieldError}>
                          <AlertCircle size={15} />
                          {errors.price.message}
                        </p>
                      )}
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <span>Địa chỉ chi tiết</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <div className={styles.inputIcon}>
                          <MapPin size={19} />
                        </div>
                        <input
                          type="text"
                          className={`${styles.formInput} ${styles.hasIconLeft} ${
                            errors.address ? styles.inputError : ''
                          }`}
                          placeholder="Số nhà, đường, phường/xã..."
                          {...register('address')}
                        />
                      </div>
                      {errors.address && (
                        <p className={styles.fieldError}>
                          <AlertCircle size={15} />
                          {errors.address.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Nội dung mô tả */}
                  <div className={styles.formGroup}>
                    <div className={styles.formLabel}>
                      <span>
                        Nội dung mô tả sản phẩm <span className={styles.labelRequired}>*</span>
                      </span>
                      <span className={styles.labelCounter}>
                        {currentContent.length} ký tự (tối thiểu 20)
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      className={`${styles.formTextarea} ${
                        errors.content ? styles.inputError : ''
                      }`}
                      placeholder="Mô tả cụ thể về tình trạng máy, xuất xứ, phụ kiện đi kèm, chế độ bảo hành (nếu có), thời gian và địa điểm xem hàng thuận tiện..."
                      {...register('content')}
                    />
                    {errors.content && (
                      <p className={styles.fieldError}>
                        <AlertCircle size={15} />
                        {errors.content.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* KHỐI 4: THÔNG TIN NGƯỜI BÁN */}
              <div className={styles.formSection}>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderLeft}>
                    <span className={styles.stepNumber}>4</span>
                    <h3 className={styles.sectionTitle}>Thông tin liên hệ</h3>
                  </div>
                  <span className={styles.sectionSubtitle}>Người đăng tin</span>
                </div>

                <div className={styles.sectionBody}>
                  {/* Bạn là? */}
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>
                      <span>Bạn là?</span>
                    </label>
                    <div className={styles.userTypeGrid}>
                      <label
                        className={`${styles.userTypeCard} ${
                          currentUserType === '1' ? styles.active : ''
                        }`}
                      >
                        <input
                          type="radio"
                          value="1"
                          className="sr-only"
                          {...register('user_type')}
                        />
                        <div className={styles.userTypeIconBox}>
                          <User size={20} />
                        </div>
                        <span className={styles.userTypeText}>Cá nhân</span>
                      </label>

                      <label
                        className={`${styles.userTypeCard} ${
                          currentUserType === '2' ? styles.active : ''
                        }`}
                      >
                        <input
                          type="radio"
                          value="2"
                          className="sr-only"
                          {...register('user_type')}
                        />
                        <div className={styles.userTypeIconBox}>
                          <Building2 size={20} />
                        </div>
                        <span className={styles.userTypeText}>Doanh nghiệp</span>
                      </label>
                    </div>
                  </div>

                  {/* 3 cột Họ tên, Số điện thoại, Email */}
                  <div className={styles.formGrid3}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel} htmlFor="user_name">
                        <span>Họ và tên</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <div className={styles.inputIcon}>
                          <User size={19} />
                        </div>
                        <input
                          type="text"
                          className={`${styles.formInput} ${styles.hasIconLeft}`}
                          id="user_name"
                          placeholder="Họ và tên của bạn"
                          {...register('user_name')}
                        />
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel} htmlFor="user_phone">
                        <span>Số điện thoại</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <div className={styles.inputIcon}>
                          <Phone size={19} />
                        </div>
                        <input
                          type="text"
                          className={`${styles.formInput} ${styles.hasIconLeft}`}
                          id="user_phone"
                          placeholder="Số điện thoại liên hệ"
                          {...register('user_phone')}
                        />
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel} htmlFor="user_email">
                        <span>Email</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <div className={styles.inputIcon}>
                          <Mail size={19} />
                        </div>
                        <input
                          type="text"
                          className={`${styles.formInput} ${styles.hasIconLeft}`}
                          id="user_email"
                          placeholder="Địa chỉ email"
                          {...register('user_email')}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 5: XÁC NHẬN & NÚT LƯU THAY ĐỔI */}
              <div className={styles.submitSection}>
                <div className={styles.termsContainer}>
                  <label className={styles.termsLabel}>
                    <input
                      type="checkbox"
                      id="terms-checkbox"
                      className={styles.termsCheckbox}
                      {...register('terms')}
                    />
                    <span>
                      Tôi xác nhận thông tin cập nhật là chính xác và đồng ý với các{' '}
                      <Link
                        href="/quy-dinh"
                        target="_blank"
                        className={styles.termsLink}
                      >
                        quy định đăng tin
                      </Link>{' '}
                      của Chợ Nhanh 24h.
                    </span>
                  </label>
                  {errors.terms && (
                    <p className={styles.fieldError}>
                      <AlertCircle size={15} />
                      {errors.terms.message as string}
                    </p>
                  )}
                </div>

                <div className={styles.submitBar}>
                  <div className={styles.submitHint}>
                    Các thay đổi sẽ được cập nhật trực tiếp vào tin đăng của bạn.
                  </div>
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Lưu thay đổi</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* ════════ CỘT 2 (4/12): GHI CHÚ ĐĂNG BÀI SAO CHO HỢP LỆ ════════ */}
          <aside className={`md:col-span-4 md:sticky md:top-4 ${styles.sidebarAside}`}>

            {/* THẺ 1: TIÊU CHUẨN DUYỆT TIN HỢP LỆ */}
            <div className={styles.rulesCard}>
              <div className={styles.rulesCardHeader}>
                <div className={styles.rulesCardHeaderIcon}>
                  <CheckCircle2 size={24} color="#ffffff" />
                </div>
                <div>
                  <h3 className={styles.rulesCardHeaderTitle}>Quy định tin đăng hợp lệ</h3>
                  <p className={styles.rulesCardHeaderSubtitle}>Áp dụng cho mọi tin đăng trên Chợ Nhanh</p>
                </div>
              </div>

              <div className={styles.rulesCardBody}>
                <div className={styles.ruleItem}>
                  <div className={styles.ruleItemBadge}>1</div>
                  <div className={styles.ruleItemContent}>
                    <strong className={styles.ruleItemTitle}>Tiêu đề rõ ràng:</strong>
                    <p className={styles.ruleItemDesc}>
                      Tối thiểu 10 ký tự, nêu rõ tên mặt hàng, model/hãng và tình trạng. Không viết HOA toàn bộ hoặc chèn SĐT vào tiêu đề.
                    </p>
                  </div>
                </div>

                <div className={styles.ruleItem}>
                  <div className={styles.ruleItemBadge}>2</div>
                  <div className={styles.ruleItemContent}>
                    <strong className={styles.ruleItemTitle}>Hình ảnh thật & rõ nét:</strong>
                    <p className={styles.ruleItemDesc}>
                      Đăng ảnh tự chụp thực tế của sản phẩm. Không lấy ảnh minh họa mờ trên mạng, ảnh có chèn watermark hoặc logo quảng cáo khác.
                    </p>
                  </div>
                </div>

                <div className={styles.ruleItem}>
                  <div className={styles.ruleItemBadge}>3</div>
                  <div className={styles.ruleItemContent}>
                    <strong className={styles.ruleItemTitle}>Giá bán minh bạch:</strong>
                    <p className={styles.ruleItemDesc}>
                      Nhập giá VNĐ thực tế bạn muốn bán. Không để giá ảo (1đ, 999k, 0đ) để câu view nếu không phải hàng tặng miễn phí.
                    </p>
                  </div>
                </div>

                <div className={styles.ruleItem}>
                  <div className={styles.ruleItemBadge}>4</div>
                  <div className={styles.ruleItemContent}>
                    <strong className={styles.ruleItemTitle}>Mô tả đầy đủ & trung thực:</strong>
                    <p className={styles.ruleItemDesc}>
                      Tối thiểu 20 ký tự. Nêu rõ xuất xứ, thời gian sử dụng, phụ kiện đi kèm và các khuyết điểm/trầy xước nếu có.
                    </p>
                  </div>
                </div>

                <div className={styles.ruleItem}>
                  <div className={styles.ruleItemBadge}>5</div>
                  <div className={styles.ruleItemContent}>
                    <strong className={styles.ruleItemTitle}>Đúng danh mục & khu vực:</strong>
                    <p className={styles.ruleItemDesc}>
                      Chọn chính xác chuyên mục để người mua dễ tìm thấy và tăng khả năng bán thành công.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* THẺ 2: CÁC NỘI DUNG BỊ NGHIÊM CẤM */}
            <div className={styles.warningCard}>
              <div className={styles.warningCardTitle}>
                <AlertTriangle size={22} color="#dc2626" />
                <span>Nội dung nghiêm cấm đăng tải</span>
              </div>
              <ul className={styles.warningCardList}>
                <li>Hàng giả, hàng nhái nhãn hiệu, không rõ xuất xứ.</li>
                <li>Vũ khí, chất cháy nổ, chất kích thích, động vật quý hiếm.</li>
                <li>Đăng lặp lại nhiều tin cùng một sản phẩm (Spam).</li>
                <li>Nội dung sai sự thật, xúc phạm hoặc vi phạm pháp luật.</li>
              </ul>
            </div>

            {/* THẺ 3: MẸO BÁN HÀNG NHANH */}
            <div className={styles.tipsCard}>
              <div className={styles.tipsCardTitle}>
                <Sparkles size={22} color="#d97706" />
                <span>Mẹo để chốt đơn nhanh hơn</span>
              </div>
              <p className={styles.tipsCardDesc}>
                Tin đăng có từ <strong>3 ảnh chụp thực tế</strong> và mô tả trung thực, rõ ràng sẽ tăng <strong>gấp 3 lần</strong> mức độ tin tưởng và tỷ lệ người mua liên hệ chốt đơn!
              </p>
            </div>

            {/* THẺ 4: AN TOÀN KHI GIAO DỊCH */}
            <div className={styles.safetyCard}>
              <div className={styles.safetyCardTitle}>
                <ShieldCheck size={22} color="#0097a6" />
                <span>Cẩm nang mua bán an toàn</span>
              </div>
              <p className={styles.safetyCardDesc}>
                <strong>KHÔNG</strong> chuyển tiền cọc hoặc thanh toán trước cho người lạ. Luôn kiểm tra hàng cẩn thận tại nơi công cộng trước khi hoàn tất giao dịch.
              </p>
              <div className={styles.safetyCardFooter}>
                <Link
                  href="/quy-dinh"
                  className={styles.safetyCardLink}
                >
                  <span>Xem chi tiết quy chế hoạt động</span>
                  <ChevronRight size={17} />
                </Link>
              </div>
            </div>

          </aside>
        </div>
      </main>

      {/* Lightbox Modal xem trước ảnh kích thước lớn */}
      {previewModalUrl && (
        <div
          className={styles.lightboxBackdrop}
          onClick={() => setPreviewModalUrl(null)}
        >
          <div
            className={styles.lightboxContent}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.lightboxCloseBtn}
              onClick={() => setPreviewModalUrl(null)}
              title="Đóng (ESC)"
            >
              <X size={20} />
            </button>
            <img
              src={previewModalUrl}
              alt="Xem trước ảnh"
              className={styles.lightboxImage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
