'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ImagePlus, MapPin, Tag, Landmark, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';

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
      router.push('/login?redirect=/post');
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

  return (
    <div className="container py-12 max-w-4xl">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Đăng tin mới</h1>
          <p className="text-muted-foreground">Điền thông tin chi tiết để tin đăng của bạn thu hút hơn</p>
        </div>
        <button onClick={() => router.back()} className="btn btn-outline">
           Quay lại
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
        <section className="bg-card p-8 rounded-3xl border border-border shadow-md space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
            <ImagePlus className="w-6 h-6 text-primary" /> Hình ảnh sản phẩm
          </h3>
          <div className="flex flex-wrap gap-4">
            {images.map((img, idx) => (
              <div key={idx} className="relative w-32 h-32 rounded-2xl overflow-hidden border border-border">
                <img src={img} className="w-full h-full object-cover" alt="" />
                <button 
                  type="button" 
                  onClick={() => setImages(images.filter((_, i) => i !== idx))}
                  className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full hover:bg-black"
                >
                  &times;
                </button>
              </div>
            ))}
            <button 
              type="button" 
              onClick={handleAddImage}
              className="w-32 h-32 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all"
            >
              <ImagePlus className="w-8 h-8 mb-2" />
              <span className="text-xs">Thêm ảnh</span>
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Hình ảnh đầu tiên sẽ là ảnh bìa. Gợi ý ít nhất 3 ảnh.</p>
        </section>

        <section className="bg-card p-8 rounded-3xl border border-border shadow-md space-y-8">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
            <Tag className="w-6 h-6 text-primary" /> Thông tin cơ bản
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="col-span-full">
              <label className="block text-sm font-medium mb-2">Tiêu đề tin đăng *</label>
              <input 
                {...register('title')}
                className={`w-full p-4 rounded-xl bg-secondary border ${errors.title ? 'border-destructive' : 'border-transparent'} focus:ring-2 focus:ring-primary outline-none transition-all`}
                placeholder="VD: iPhone 15 Pro Max full box bảo hành dài..."
              />
              {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Danh mục *</label>
              <select 
                {...register('categoryID')}
                className="w-full p-4 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary h-[56px]"
              >
                <option value="">Chọn danh mục</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Giá bán (VNĐ) *</label>
              <input 
                {...register('price')}
                className="w-full p-4 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary"
                placeholder="0"
              />
            </div>
          </div>
        </section>

        <section className="bg-card p-8 rounded-3xl border border-border shadow-md space-y-8">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
            <MapPin className="w-6 h-6 text-primary" /> Địa điểm & Nội dung
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-medium mb-2">Khu vực *</label>
              <select 
                {...register('cityID')}
                className="w-full p-4 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary h-[56px]"
              >
                <option value="">Chọn tỉnh/thành phố</option>
                {cities.map(city => (
                  <option key={city._id} value={city._id}>{city.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Địa chỉ cụ thể *</label>
              <input 
                {...register('address')}
                className="w-full p-4 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary"
                placeholder="Số nhà, tên đường, phường/xã..."
              />
            </div>

            <div className="col-span-full">
              <label className="block text-sm font-medium mb-2">Nội dung mô tả *</label>
              <textarea 
                {...register('content')}
                rows={6}
                className="w-full p-4 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary resize-none"
                placeholder="Mô tả kỹ tình trạng sản phẩm, chính sách bảo hành, lý do bán..."
              />
              {errors.content && <p className="text-xs text-destructive mt-1">{errors.content.message}</p>}
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-6 pt-6">
          <button type="button" onClick={() => router.back()} className="text-muted-foreground font-medium hover:text-foreground">
            Hủy bỏ
          </button>
          <button 
            type="submit" 
            disabled={isLoading}
            className="btn btn-primary px-12 py-4 rounded-2xl text-lg flex items-center gap-2 shadow-2xl shadow-primary/30"
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
              <>
                Đăng tin ngay <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
