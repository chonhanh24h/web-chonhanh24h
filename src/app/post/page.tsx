'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';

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

export default function CreatePostPage() {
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
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  // Image upload state
  const [imageFiles, setImageFiles] = useState<File[]>([]); // raw File objects
  const [imagePreviews, setImagePreviews] = useState<string[]>([]); // local object URLs for preview
  const [uploadProgress, setUploadProgress] = useState<number[]>([]); // 0-100 per file
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_IMAGES = 5;
  const MAX_FILE_SIZE_MB = 10;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  useEffect(() => {
    if (authLoading) return; // Wait for AuthContext to restore user from localStorage
    if (!user) {
      router.push('/dang-nhap?redirect=/post');
      return;
    }
    const fetchData = async () => {
      const [catsRes, citiesRes] = await Promise.all([
        api.get('/categories'),
        api.get('/cities'),
      ]);
      setCategories(catsRes.data);
      setCities(citiesRes.data);
    };
    fetchData();
  }, [user, authLoading, router]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<PostFormWithTerms>({
    resolver: zodResolver(postSchemaWithTerms),
    defaultValues: {
      post_type: '1',
      user_type: '1',
      user_name: user?.name ?? '',
      user_email: user?.email ?? '',
      user_phone: user?.phone ?? '',
      terms: undefined,
    },
  });

  // Re-fill user fields once auth finishes loading and user becomes available
  useEffect(() => {
    if (user) {
      reset((prev) => ({
        ...prev,
        user_name: user.name ?? '',
        user_email: user.email ?? '',
        user_phone: user.phone ?? '',
      }));
    }
  }, [user, reset]);

  // Step 1: Select & preview images locally
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const selected = Array.from(e.target.files ?? []);
    const remaining = MAX_IMAGES - imageFiles.length;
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
    // Reset input so same file can be re-selected if removed
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [imageFiles.length]);

  const removeImage = (idx: number) => {
    URL.revokeObjectURL(imagePreviews[idx]);
    setImageFiles((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
    setUploadProgress((prev) => prev.filter((_, i) => i !== idx));
  };

  // Step 2 & 3: Request presigned URL then upload directly to S3
  const uploadImagesToS3 = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return [];
    const s3Urls: string[] = [];
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      // Step 2: Request presigned URL from post-service
      // POST /posts/upload-url — backend returns { presignedUrl, imageUrl }
      const { data } = await api.post('/posts/upload-url', {
        fileName: file.name,
        fileType: file.type,
      });
      const { presignedUrl, imageUrl } = data as { presignedUrl: string; imageUrl: string };

      // Step 3: PUT file directly to AWS S3 using the presigned URL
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

  // Step 4: Submit — upload images first, then send post data with S3 URLs
  const onSubmit = async (data: PostFormWithTerms) => {
    setIsLoading(true);
    setUploadError(null);
    try {
      // Upload images to S3 and get back the permanent URLs
      const uploadedImageUrls = await uploadImagesToS3();

      const postData = {
        ...data,
        price: parseInt(data.price.replace(/\D/g, '')),
        image: uploadedImageUrls.length > 0
          ? uploadedImageUrls
          : ['/images/post/no-image.jpg']
      };

      const response = await api.post('/posts', postData);
      if (response.data) {
        router.push(`/posts/${response.data._id}`);
      }
    } catch (err) {
      console.error('Failed to create post', err);
      setUploadError('Có lỗi xảy ra khi đăng tin. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  // Show spinner while AuthContext is loading from localStorage
  if (authLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0', color: '#888', fontSize: '16px' }}>
        Đang tải...
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        main {
          background-color: #F7F5F1; 
        }
        aside h1 {
          font-size: 30px;
          margin: 30px 0 50px 0;
          font-weight: 600;
          line-height: 36px;
        }
        aside h2 {
          color: #F9423A;
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 20px;
        }
        aside ul {
          padding-left: 10px;
          margin-bottom: 20px;
          list-style-type: disc;
        }
        aside ul li {
          padding: 10px 0px;
          color: #7d7d7d;
        }
        #rules {
          background-color: #fff;
          color: #0097A6;
          border: 1px solid #BEBEBE;
          padding: 5px 10px;
          text-align: center;
          border-radius: 4px;
          text-decoration: none;
          font-weight: bold;
        }
        #rules:hover {
          border: 1px solid #0097A6;
        }
        main > aside, main > section {
          padding-right: 0px !important;
        }
        section nav {
          padding: 30px 0px;
        }
        section nav li {
          display: inline-block;
          color: #D2D2D2;
        }
        select, textarea {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ccc;
          border-radius: 4px;
          box-shadow: inset 0 1px 1px rgba(0,0,0,.075);
        }
        select option.cat-parent {
          font-weight: bold;
          font-size: 16px;
        }
        .step-order {
          padding: 0px;
          margin: 0;
          width: 40px;
          height: 40px;
          text-align: center;
          border-radius: 50%;
          border: 2px solid #D2D2D2;
        }
        .step-order span {
          font-size: 20px;
          line-height: 35px;
        }
        .step-desc {
          font-size: 16px;
          line-height: 39px;
          margin: 0 10px;
        }
        .step-line {
          width: 60px;
          height: 2px;
          background-color: #D2D2D2;
          margin: 19px 0px;
        }
        .step-content {
          background-color: #fff;
          padding: 50px 15px;
        }
        section nav li.active {
          color: #5A5A5A;
        }
        section nav li.active .step-order {
          border: 2px solid #BEBEBE;
          background-color: #fff;
        }
        .step-content1 h3 {
          font-size: 16px;
          margin: 10px 0px 40px;
        }
        .step-content1 h3 span {
          font-weight: bold;
        }
        .btn-next {
          font-size: 20px;
          height: 60px;
          width: 240px;
          border-radius: 5px;
          background-color: #0097A6;
          border: none;
          color: #fff;
          font-weight: bold;
        }
        /* ── Image upload area ── */
        .upload-area {
          border: 2px dashed #ccc;
          border-radius: 10px;
          padding: 28px 16px;
          text-align: center;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
          background: #fafafa;
        }
        .upload-area:hover, .upload-area.drag-over {
          border-color: #0097A6;
          background: #f0fbfc;
        }
        .upload-area i {
          font-size: 40px;
          color: #b0b0b0;
          display: block;
          margin-bottom: 8px;
          transition: color 0.2s;
        }
        .upload-area:hover i, .upload-area.drag-over i {
          color: #0097A6;
        }
        .upload-area p {
          margin: 0;
          color: #888;
          font-size: 14px;
          line-height: 1.5;
        }
        .upload-area p strong {
          color: #0097A6;
        }
        /* ── Preview grid ── */
        .img-preview-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 12px;
        }
        .img-preview-wrap {
          position: relative;
          width: 90px;
          height: 90px;
          border-radius: 6px;
          overflow: hidden;
          box-shadow: 0 1px 4px rgba(0,0,0,0.15);
        }
        .img-preview-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .img-remove-btn {
          position: absolute;
          top: 3px;
          right: 3px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(0,0,0,0.55);
          color: #fff;
          border: none;
          cursor: pointer;
          font-size: 11px;
          line-height: 20px;
          text-align: center;
          padding: 0;
          transition: background 0.15s;
        }
        .img-remove-btn:hover { background: #e53935; }
        .img-progress-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 4px;
          background: #0097A6;
          transition: width 0.3s;
        }
        .upload-error {
          color: #e53935;
          font-size: 12px;
          margin-top: 6px;
        }
        .upload-hint {
          font-size: 11px;
          color: #aaa;
          margin-top: 6px;
        }
      `}} />
      <main>
        <div>
          <aside className="col-md-3 col-sm-4 hidden-xs">
            <h1>Đăng tin</h1>
            <h2>mua hàng an toàn</h2>
            <ul>
              <li>KHÔNG trả tiền trước khi nhận hàng.</li>
              <li>Kiểm tra hàng cẩn thận, đặc biệt với hàng đắt tiền.</li>
              <li>Hẹn gặp ở nơi công cộng.</li>
              <li>Nếu bạn mua hàng hiệu, hãy gặp mặt tại cửa hàng để nhờ xác minh, tránh mua phải hàng giả.</li>
              <li>Tìm hiểu thêm về an toàn mua bán.</li>
            </ul>
            <a href="/quy-dinh" id="rules">Quy định tin đăng</a>
          </aside>

          <section className="col-md-9 col-sm-8 col-xs-12" style={{ paddingRight: '0px' }}>
            <article className="step-content step-content1">
              <form className="form-horizontal" onSubmit={handleSubmit(onSubmit)}>
                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Danh mục *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <select className="form-control" {...register('categoryID')}>
                      <option value="">Chọn danh mục</option>
                      {displayCategories.map(cat => (
                        <option
                          key={cat._id}
                          value={cat._id}
                          style={{ fontWeight: cat.level === 1 ? 'bold' : 'normal' }}
                        >
                          {cat.level === 2 ? `\u00A0\u00A0\u00A0\u00A0${cat.name}` : cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryID && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.categoryID.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-2 control-label">Loại tin</label>
                  <div className="col-md-6 col-sm-7 col-xs-10">
                    <label className="radio-inline">
                      <input type="radio" id="post_type1" value="1" defaultChecked {...register('post_type')} /> Bán
                    </label>
                    <label className="radio-inline">
                      <input type="radio" id="post_type2" value="2" {...register('post_type')} /> Mua
                    </label>
                    <label className="radio-inline">
                      <input type="radio" id="post_type3" value="3" {...register('post_type')} /> Cho thuê
                    </label>
                    <label className="radio-inline">
                      <input type="radio" id="post_type4" value="4" {...register('post_type')} /> Cần thuê
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Ảnh</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">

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

                    {/* Preview grid */}
                    {imagePreviews.length > 0 && (
                      <div className="img-preview-grid">
                        {imagePreviews.map((src, idx) => (
                          <div key={idx} className="img-preview-wrap">
                            <img src={src} alt={`preview-${idx}`} />
                            {/* Upload progress bar */}
                            <div
                              className="img-progress-bar"
                              style={{ width: `${uploadProgress[idx] ?? 0}%` }}
                            />
                            {/* Remove button */}
                            <button
                              type="button"
                              className="img-remove-btn"
                              onClick={() => removeImage(idx)}
                              title="Xoá ảnh"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Upload area — only show if under limit */}
                    {imagePreviews.length < MAX_IMAGES && (
                      <div
                        className="upload-area"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }}
                        onDragLeave={(e) => e.currentTarget.classList.remove('drag-over')}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.remove('drag-over');
                          if (fileInputRef.current) {
                            // Trigger synthetic change with dropped files
                            const dt = new DataTransfer();
                            Array.from(e.dataTransfer.files).forEach((f) => dt.items.add(f));
                            fileInputRef.current.files = dt.files;
                            fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }));
                          }
                        }}
                      >
                        <i className="fa fa-cloud-upload" />
                        <p>
                          <strong>Nhấp để chọn ảnh</strong> hoặc kéo thả vào đây
                        </p>
                        <p>{imagePreviews.length}/{MAX_IMAGES} ảnh đã chọn</p>
                      </div>
                    )}

                    {uploadError && <p className="upload-error">{uploadError}</p>}
                    <p className="upload-hint">Chấp nhận JPG, PNG, WEBP, GIF · Tối đa {MAX_FILE_SIZE_MB}MB/ảnh · Tối đa {MAX_IMAGES} ảnh</p>
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Khu vực *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <select className="form-control" {...register('areaID')}>
                      <option value="">Chọn khu vực</option>
                      {cities.map(city => (
                        <option key={city._id} value={city._id}>{city.name}</option>
                      ))}
                    </select>
                    {errors.areaID && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.areaID.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Tiêu đề *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <input type="text" className="form-control" {...register('title')} />
                    {errors.title && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.title.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Giá *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <input type="text" className="form-control" {...register('price')} placeholder="0" />
                    {errors.price && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.price.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Nội dung *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <textarea rows={6} className="form-control" {...register('content')} />
                    {errors.content && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.content.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Địa chỉ</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <input type="text" className="form-control" placeholder="Số nhà, đường, phường/xã..." {...register('address')} />
                    {errors.address && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.address.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-2 control-label">Bạn là?</label>
                  <div className="col-md-6 col-sm-7 col-xs-10">
                    <label className="radio-inline">
                      <input type="radio" id="user_type1" value="1" defaultChecked {...register('user_type')} /> Cá nhân
                    </label>
                    <label className="radio-inline">
                      <input type="radio" id="user_type2" value="2" {...register('user_type')} /> Công ty
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-2 control-label">Họ tên</label>
                  <div className="col-md-6 col-sm-7 col-xs-10">
                    {/* Pre-filled with logged-in user's name; empty if not logged in */}
                    <input
                      type="text"
                      className="form-control"
                      id="user_name"
                      placeholder="Họ và tên"
                      {...register('user_name')}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-2 control-label">Email</label>
                  <div className="col-md-6 col-sm-7 col-xs-10">
                    {/* Pre-filled with logged-in user's email; empty if not logged in */}
                    <input
                      type="text"
                      className="form-control"
                      id="user_email"
                      placeholder="Email"
                      {...register('user_email')}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-2 control-label">Điện thoại</label>
                  <div className="col-md-6 col-sm-7 col-xs-10">
                    {/* Pre-filled with logged-in user's phone; empty if not logged in */}
                    <input
                      type="text"
                      className="form-control"
                      id="user_phone"
                      placeholder="Số điện thoại"
                      {...register('user_phone')}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label"></label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <div className="checkbox">
                      <label>
                        <input
                          type="checkbox"
                          id="terms-checkbox"
                          {...register('terms')}
                        />
                        {' '}Tôi chấp nhận các{' '}
                        <a href="/quy-dinh" target="_blank" style={{ color: '#0097A6' }}>quy định đăng tin</a>.
                      </label>
                      {errors.terms && (
                        <p style={{ color: '#e53935', fontSize: '12px', marginTop: '4px' }}>
                          {errors.terms.message as string}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label"></label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <button type="submit" className="btn-next" disabled={isLoading}>
                      {isLoading ? 'Đang xử lý...' : 'Đăng tin'}
                    </button>
                  </div>
                </div>
              </form>
            </article>
            <div className="clearfix"></div>
          </section>
          <div className="clearfix"></div>
        </div>
      </main>
    </>
  );
}
