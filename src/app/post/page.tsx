'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

const postSchema = z.object({
  title: z.string().min(10, 'Tiêu đề phải có ít nhất 10 ký tự'),
  categoryID: z.string().min(1, 'Vui lòng chọn danh mục'),
  cityID: z.string().min(1, 'Vui lòng chọn khu vực'),
  price: z.string().min(1, 'Vui lòng nhập giá'),
  content: z.string().min(20, 'Nội dung phải có ít nhất 20 ký tự'),
  address: z.string().min(5, 'Vui lòng nhập địa chỉ cụ thể'),
});

type PostFormValues = z.infer<typeof postSchema>;

export default function CreatePostPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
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
  }, [user, router]);

  const { register, handleSubmit, formState: { errors } } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
  });

  const onSubmit = async (data: PostFormValues) => {
    setIsLoading(true);
    try {
      const postData = {
        ...data,
        price: parseInt(data.price.replace(/\D/g, '')),
        image: images.length > 0 ? images : ['https://via.placeholder.com/400x300?text=ChợNhanh24h'],
        name: user?.email.split('@')[0], // Use fallback name
        email: user?.email,
      };
      const response = await api.post('/posts', postData);
      if (response.data) {
        router.push(`/posts/${response.data._id}`);
      }
    } catch (err) {
      console.error('Failed to create post', err);
      alert('Có lỗi xảy ra khi đăng tin. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddImage = () => {
    const url = prompt('Nhập URL hình ảnh (tạm thời sử dụng URL vì chưa có upload service):');
    if (url) setImages([...images, url]);
  };

  if (!user) return null;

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
        .picture {
          text-align: center;
          border: 2px dashed #ccc;
          border-radius: 8px;
          padding: 30px 15px;
        }
        .picture label {
          font-size: 50px;
          cursor: pointer;
          color: #ccc;
        }
        .picture:hover {
          border: 2px solid #3cb8ba;
        }
        .picture:hover label {
          color: #3cb8ba;
        }
        .img-preview {
          width: 100px;
          height: 100px;
          object-fit: cover;
          margin-right: 10px;
          margin-bottom: 10px;
          border-radius: 4px;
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

          <section className="col-md-9 col-sm-8 col-xs-12">
            <nav>
              <ul>
                <li className="active">
                  <div className="step">
                    <div className="step-order pull-left"><span>1</span></div>
                    <div className="step-desc pull-left">Mô tả</div>
                  </div>
                </li>
                <li>
                  <div className="step">
                    <div className="step-line pull-left"></div>
                    <div className="step-order pull-left"><span>2</span></div>
                    <div className="step-desc pull-left">Xác nhận</div>
                  </div>
                </li>
                <li>
                  <div className="step">
                    <div className="step-line pull-left"></div>
                    <div className="step-order pull-left"><span>3</span></div>
                    <div className="step-desc pull-left">Đăng tin</div>
                  </div>
                </li>
              </ul>
            </nav>

            <article className="step-content step-content1">
              <h3 className="text-center">Xin chào <span>{user.email}</span>, vui lòng điền thông tin tin đăng.</h3>
              <form className="form-horizontal" onSubmit={handleSubmit(onSubmit)}>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Danh mục *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <select className="form-control" {...register('categoryID')}>
                      <option value="">Chọn danh mục</option>
                      {categories.map(cat => (
                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                      ))}
                    </select>
                    {errors.categoryID && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.categoryID.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Ảnh</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <div style={{ marginBottom: '10px' }}>
                      {images.map((img, idx) => (
                        <img key={idx} src={img} className="img-preview" alt="preview" />
                      ))}
                    </div>
                    <div className="picture" onClick={handleAddImage} style={{ cursor: 'pointer' }}>
                      <label className="fa fa-camera"></label>
                      <p>Nhấp để thêm URL ảnh</p>
                    </div>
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
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Giá (VNĐ) *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <input type="text" className="form-control" {...register('price')} placeholder="0" />
                    {errors.price && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.price.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Khu vực *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <select className="form-control" {...register('cityID')}>
                      <option value="">Chọn khu vực</option>
                      {cities.map(city => (
                        <option key={city._id} value={city._id}>{city.name}</option>
                      ))}
                    </select>
                    {errors.cityID && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.cityID.message}</p>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label">Địa chỉ *</label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <input type="text" className="form-control" {...register('address')} placeholder="Địa chỉ cụ thể" />
                    {errors.address && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.address.message}</p>}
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
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label"></label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <div className="checkbox">
                      <label>
                        <input type="checkbox" required />
                        Tôi chấp nhận các quy định đăng tin.
                      </label>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="col-md-2 col-sm-3 col-xs-3 control-label"></label>
                  <div className="col-md-6 col-sm-7 col-xs-6">
                    <button type="submit" className="btn-next" disabled={isLoading}>
                      {isLoading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" style={{ display: 'inline' }} /> : 'Tiếp tục'}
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
