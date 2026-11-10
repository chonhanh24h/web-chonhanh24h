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

  // Sort categories hierarchically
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
      router.push(`/dang-nhap?redirect=/chinh-sua-tin-dang/${params.id}`);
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
  }, [user, authLoading, router, params.id, reset]);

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

  const uploadImagesToS3 = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return [];
    const s3Urls: string[] = [];
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const { data } = await api.post('/posts/upload-url', {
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
      <div className="text-center py-20 text-gray-500 text-base">
        Đang tải thông tin tin đăng...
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
                Đang hoạt động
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

      <main>
        {/* Bố cục 2 cột chuẩn: Cột 1 Form (8/12) & Cột 2 Ghi chú duyệt tin (4/12) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

          {/* ════════ CỘT 1 (8/12): FORM SỬA BÀI POST ════════ */}
          <section className="md:col-span-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">

              {/* KHỐI 1: THÔNG TIN CƠ BẢN */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-200/90 flex items-center gap-3">
                  <span className="w-6 h-6 rounded-md bg-[#0097A6] text-white flex items-center justify-center text-xs font-bold shrink-0">1</span>
                  <h3 className="text-xs sm:text-sm font-bold text-gray-800 uppercase tracking-wider">Thông tin cơ bản</h3>
                </div>

                <div className="p-6 sm:p-7 space-y-6">
                  {/* Loại tin đăng (Pills selector) */}
                  <div>
                    <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2.5">
                      Loại tin đăng <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                            className={`flex items-center justify-center py-3 px-4 rounded-xl border text-sm sm:text-base font-semibold cursor-pointer transition-all select-none text-center ${
                              isSelected
                                ? 'bg-[#0097A6] border-[#0097A6] text-white shadow-sm ring-2 ring-[#0097A6]/20'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
                            }`}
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
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm sm:text-base font-semibold text-gray-800">
                        Tiêu đề tin đăng <span className="text-red-500">*</span>
                      </label>
                      <span className="text-xs sm:text-sm text-gray-500">
                        {currentTitle.length}/100 ký tự (tối thiểu 10)
                      </span>
                    </div>
                    <input
                      type="text"
                      className={`w-full px-4 py-3 text-base bg-white border rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 placeholder:text-gray-400 ${
                        errors.title ? 'border-red-400 bg-red-50/20' : 'border-gray-300'
                      }`}
                      placeholder="Tiêu đề tin đăng..."
                      {...register('title')}
                    />
                    {errors.title && (
                      <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5 font-medium">
                        <AlertCircle size={15} />
                        {errors.title.message}
                      </p>
                    )}
                  </div>

                  {/* Danh mục & Khu vực */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2">
                        Danh mục sản phẩm <span className="text-red-500">*</span>
                      </label>
                      <select
                        className={`w-full px-4 py-3 text-base bg-white border rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 cursor-pointer ${
                          errors.categoryID ? 'border-red-400 bg-red-50/20' : 'border-gray-300'
                        }`}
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
                      {errors.categoryID && (
                        <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5 font-medium">
                          <AlertCircle size={15} />
                          {errors.categoryID.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2">
                        Khu vực (Tỉnh / TP) <span className="text-red-500">*</span>
                      </label>
                      <select
                        className={`w-full px-4 py-3 text-base bg-white border rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 cursor-pointer ${
                          errors.areaID ? 'border-red-400 bg-red-50/20' : 'border-gray-300'
                        }`}
                        {...register('areaID')}
                      >
                        <option value="">-- Chọn Tỉnh / Thành phố --</option>
                        {cities.map((city) => (
                          <option key={city._id} value={city._id}>
                            {city.name}
                          </option>
                        ))}
                      </select>
                      {errors.areaID && (
                        <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5 font-medium">
                          <AlertCircle size={15} />
                          {errors.areaID.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 2: HÌNH ẢNH SẢN PHẨM */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-200/90 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-[#0097A6] text-white flex items-center justify-center text-xs font-bold shrink-0">2</span>
                    <h3 className="text-xs sm:text-sm font-bold text-gray-800 uppercase tracking-wider">Hình ảnh sản phẩm</h3>
                  </div>
                  <span className="text-xs sm:text-sm text-gray-500 font-medium">
                    {currentTotalImages}/{MAX_IMAGES} ảnh
                  </span>
                </div>

                <div className="p-6 sm:p-7 space-y-5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                  />

                  {/* Grid hình ảnh hiện có & hình ảnh mới thêm */}
                  {currentTotalImages > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3.5">
                      {/* Ảnh đã có từ trước */}
                      {existingImages.map((src, idx) => (
                        <div
                          key={`exist-${idx}`}
                          className="relative aspect-square rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-100 group shadow-xs"
                        >
                          <img src={src} alt={`existing-${idx}`} className="w-full h-full object-cover" />
                          {idx === 0 && (
                            <div className="absolute top-2 left-2 bg-[#0097A6] text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow">
                              Ảnh đại diện
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <button
                              type="button"
                              className="w-8 h-8 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer transition shadow"
                              onClick={() => removeExistingImage(idx)}
                              title="Xoá ảnh này"
                            >
                              <Trash2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="w-8 h-8 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer transition shadow"
                              onClick={() => setPreviewModalUrl(src)}
                              title="Xem ảnh lớn"
                            >
                              <Eye size={15} />
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Ảnh mới chọn tải lên */}
                      {imagePreviews.map((src, idx) => (
                        <div
                          key={`new-${idx}`}
                          className="relative aspect-square rounded-xl overflow-hidden border-2 border-teal-400 bg-gray-100 group shadow-xs"
                        >
                          <img src={src} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                          <div className="absolute top-2 left-2 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow">
                            Ảnh mới
                          </div>
                          {uploadProgress[idx] > 0 && uploadProgress[idx] < 100 && (
                            <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gray-200">
                              <div className="h-full bg-[#0097A6]" style={{ width: `${uploadProgress[idx]}%` }} />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <button
                              type="button"
                              className="w-8 h-8 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer transition shadow"
                              onClick={() => removeNewImage(idx)}
                              title="Xoá ảnh này"
                            >
                              <Trash2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="w-8 h-8 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer transition shadow"
                              onClick={() => setPreviewModalUrl(src)}
                              title="Xem ảnh lớn"
                            >
                              <Eye size={15} />
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Nút thêm ảnh nếu chưa đạt giới hạn */}
                      {currentTotalImages < MAX_IMAGES && (
                        <div
                          className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-[#0097A6] bg-gray-50/80 hover:bg-teal-50/30 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-gray-500 hover:text-[#0097A6]"
                          onClick={() => fileInputRef.current?.click()}
                          title="Nhấp để thêm ảnh"
                        >
                          <ImagePlus size={26} />
                          <span className="text-sm font-semibold">Thêm ảnh</span>
                          <span className="text-xs text-gray-400">({MAX_IMAGES - currentTotalImages} ảnh)</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Dropzone lớn khi chưa có ảnh nào */}
                  {currentTotalImages === 0 && (
                    <div
                      className={`py-10 px-6 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition ${
                        isDragging ? 'border-[#0097A6] bg-teal-50/40' : 'border-gray-300 bg-gray-50 hover:bg-teal-50/20 hover:border-[#0097A6]'
                      }`}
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
                      <div className="w-14 h-14 rounded-full bg-teal-50 text-[#0097A6] flex items-center justify-center mb-3">
                        <UploadCloud size={28} />
                      </div>
                      <p className="text-base font-semibold text-gray-800">
                        Kéo thả hình ảnh vào đây hoặc <span className="text-[#0097A6] underline">chọn từ máy tính</span>
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Chấp nhận JPG, PNG, WEBP, GIF · Tối đa {MAX_FILE_SIZE_MB}MB mỗi ảnh
                      </p>
                    </div>
                  )}

                  {uploadError && (
                    <div className="flex items-center gap-2 p-3.5 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                      <AlertCircle size={16} />
                      <span>{uploadError}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* KHỐI 3: GIÁ BÁN & MÔ TẢ CHI TIẾT */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-200/90 flex items-center gap-3">
                  <span className="w-6 h-6 rounded-md bg-[#0097A6] text-white flex items-center justify-center text-xs font-bold shrink-0">3</span>
                  <h3 className="text-xs sm:text-sm font-bold text-gray-800 uppercase tracking-wider">Giá bán & Chi tiết</h3>
                </div>

                <div className="p-6 sm:p-7 space-y-6">
                  {/* Grid: Giá bán & Địa chỉ */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2">
                        Giá bán (VNĐ) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          className={`w-full pl-4 pr-16 py-3 text-base bg-white border rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 placeholder:text-gray-400 font-semibold ${
                            errors.price ? 'border-red-400 bg-red-50/20' : 'border-gray-300'
                          }`}
                          placeholder="Ví dụ: 2500000"
                          {...register('price')}
                        />
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400 font-bold text-sm">
                          VNĐ
                        </div>
                      </div>
                      {formattedPricePreview && (
                        <div className="mt-2 flex items-center gap-2 text-sm text-[#0097A6]">
                          <span className="font-medium">Thành tiền:</span>
                          <span className="font-bold bg-teal-50 px-3 py-1 rounded-md border border-teal-200 text-sm">
                            {formattedPricePreview}
                          </span>
                        </div>
                      )}
                      {errors.price && (
                        <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5 font-medium">
                          <AlertCircle size={15} />
                          {errors.price.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2">
                        Địa chỉ chi tiết
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          className={`w-full pl-11 pr-4 py-3 text-base bg-white border rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 placeholder:text-gray-400 ${
                            errors.address ? 'border-red-400 bg-red-50/20' : 'border-gray-300'
                          }`}
                          placeholder="Số nhà, đường, phường/xã..."
                          {...register('address')}
                        />
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <MapPin size={18} />
                        </div>
                      </div>
                      {errors.address && (
                        <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5 font-medium">
                          <AlertCircle size={15} />
                          {errors.address.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Nội dung mô tả */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm sm:text-base font-semibold text-gray-800">
                        Nội dung mô tả sản phẩm <span className="text-red-500">*</span>
                      </label>
                      <span className="text-xs sm:text-sm text-gray-500">
                        {currentContent.length} ký tự (tối thiểu 20)
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      className={`w-full p-4 text-base bg-white border rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 placeholder:text-gray-400 resize-y leading-relaxed ${
                        errors.content ? 'border-red-400 bg-red-50/20' : 'border-gray-300'
                      }`}
                      placeholder="Mô tả cụ thể về tình trạng máy, xuất xứ, phụ kiện đi kèm, chế độ bảo hành (nếu có)..."
                      {...register('content')}
                    />
                    {errors.content && (
                      <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5 font-medium">
                        <AlertCircle size={15} />
                        {errors.content.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* KHỐI 4: THÔNG TIN NGƯỜI BÁN */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-200/90 flex items-center gap-3">
                  <span className="w-6 h-6 rounded-md bg-[#0097A6] text-white flex items-center justify-center text-xs font-bold shrink-0">4</span>
                  <h3 className="text-xs sm:text-sm font-bold text-gray-800 uppercase tracking-wider">Thông tin liên hệ</h3>
                </div>

                <div className="p-6 sm:p-7 space-y-6">
                  {/* Bạn là? */}
                  <div>
                    <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2.5">
                      Bạn là?
                    </label>
                    <div className="grid grid-cols-2 gap-4 max-w-sm">
                      <label
                        className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all select-none ${
                          currentUserType === '1'
                            ? 'bg-teal-50/80 border-[#0097A6] text-[#0097A6] ring-2 ring-[#0097A6]/20 font-semibold'
                            : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          value="1"
                          className="sr-only"
                          {...register('user_type')}
                        />
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${currentUserType === '1' ? 'bg-[#0097A6] text-white' : 'bg-gray-100 text-gray-500'}`}>
                          <User size={18} />
                        </div>
                        <div className="text-sm sm:text-base">Cá nhân</div>
                      </label>

                      <label
                        className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all select-none ${
                          currentUserType === '2'
                            ? 'bg-teal-50/80 border-[#0097A6] text-[#0097A6] ring-2 ring-[#0097A6]/20 font-semibold'
                            : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          value="2"
                          className="sr-only"
                          {...register('user_type')}
                        />
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${currentUserType === '2' ? 'bg-[#0097A6] text-white' : 'bg-gray-100 text-gray-500'}`}>
                          <Building2 size={18} />
                        </div>
                        <div className="text-sm sm:text-base">Doanh nghiệp</div>
                      </label>
                    </div>
                  </div>

                  {/* 3 cột Họ tên, Số điện thoại, Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2">
                        Họ và tên
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          className="w-full pl-11 pr-4 py-3 text-base bg-white border border-gray-300 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 placeholder:text-gray-400"
                          placeholder="Họ và tên"
                          {...register('user_name')}
                        />
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <User size={18} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2">
                        Số điện thoại
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          className="w-full pl-11 pr-4 py-3 text-base bg-white border border-gray-300 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 placeholder:text-gray-400"
                          placeholder="Số điện thoại liên hệ"
                          {...register('user_phone')}
                        />
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <Phone size={18} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm sm:text-base font-semibold text-gray-800 mb-2">
                        Email
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          className="w-full pl-11 pr-4 py-3 text-base bg-white border border-gray-300 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0097A6]/20 focus:border-[#0097A6] transition text-gray-900 placeholder:text-gray-400"
                          placeholder="Email"
                          {...register('user_email')}
                        />
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <Mail size={18} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 5: XÁC NHẬN & NÚT LƯU THAY ĐỔI */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-6 sm:p-7 space-y-5">
                <div className="p-4 sm:p-5 bg-teal-50/60 border border-teal-200/70 rounded-xl">
                  <label className="flex items-start gap-3 cursor-pointer text-sm sm:text-base text-gray-800 select-none">
                    <input
                      type="checkbox"
                      id="terms-checkbox"
                      className="w-5 h-5 mt-0.5 rounded text-[#0097A6] border-gray-300 focus:ring-[#0097A6] accent-[#0097A6] cursor-pointer shrink-0"
                      {...register('terms')}
                    />
                    <span>
                      Tôi xác nhận thông tin cập nhật là chính xác và đồng ý với các{' '}
                      <Link
                        href="/quy-dinh"
                        target="_blank"
                        className="text-[#0097A6] hover:underline font-semibold"
                      >
                        quy định đăng tin
                      </Link>{' '}
                      của Chợ Nhanh 24h.
                    </span>
                  </label>
                  {errors.terms && (
                    <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5 font-medium pl-8">
                      <AlertCircle size={15} />
                      {errors.terms.message as string}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <div className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">
                    Các thay đổi sẽ được cập nhật trực tiếp vào tin đăng của bạn.
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-w-[240px] px-10 py-4 bg-[#0097A6] hover:bg-[#00838f] text-white font-bold text-base uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2.5"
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
