'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { MapPin, Phone, MessageSquare, Share2, Heart, Calendar, User, ChevronRight, Loader2 } from 'lucide-react';
import api from '@/services/api';
import { motion } from 'framer-motion';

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
      <div className="container min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground">Đang tải chi tiết tin đăng...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-3xl font-bold mb-4">Oops! Không tìm thấy tin đăng</h2>
        <p className="text-muted-foreground mb-8">Tin đăng này có thể đã bị gỡ hoặc không tồn tại.</p>
        <button onClick={() => window.location.href = '/'} className="btn btn-primary">Quay về trang chủ</button>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8 overflow-x-auto whitespace-nowrap pb-2">
        <a href="/" className="hover:text-primary">Trang chủ</a>
        <ChevronRight className="w-4 h-4 flex-shrink-0" />
        <a href={`/search?category=${post.categoryID}`} className="hover:text-primary">{post.category || 'Danh mục'}</a>
        <ChevronRight className="w-4 h-4 flex-shrink-0" />
        <span className="text-foreground font-medium truncate">{post.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Images & Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card rounded-3xl overflow-hidden border border-border">
            <div className="relative aspect-video bg-black flex items-center justify-center">
              <img 
                src={post.image?.[activeImage] || 'https://via.placeholder.com/800x600?text=ChợNhanh24h'} 
                alt={post.title} 
                className="max-w-full max-h-full object-contain"
              />
              <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs">
                {activeImage + 1} / {post.image?.length || 1}
              </div>
            </div>
            {post.image?.length > 1 && (
              <div className="p-4 flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                {post.image.map((img: string, idx: number) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`flex-shrink-0 w-24 h-20 rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary' : 'border-transparent'}`}
                  >
                    <img src={img} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <h1 className="text-3xl font-bold leading-tight">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-6 text-muted-foreground">
              <span className="text-primary text-2xl font-bold">{post.price?.toLocaleString()} VNĐ</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {post.address}, {post.city}</span>
            </div>

            <div className="pt-8 border-t border-border">
              <h3 className="text-xl font-bold mb-4">Mô tả chi tiết</h3>
              <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed text-lg">
                {post.content}
              </p>
            </div>

            {/* Post attributes (dynamic) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-8 border-t border-border">
              {post.maker && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Hãng xe</p>
                  <p className="font-bold">{post.maker}</p>
                </div>
              )}
              {post.year && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Năm sản xuất</p>
                  <p className="font-bold">{post.year}</p>
                </div>
              )}
              {post.acreage && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Diện tích</p>
                  <p className="font-bold">{post.acreage} m²</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Seller Sidebar */}
        <aside className="space-y-6">
          <div className="bg-card p-6 rounded-3xl border border-border sticky top-32 shadow-lg">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                {post.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h4 className="font-bold text-lg">{post.name || 'Người dùng'}</h4>
                <p className="text-sm text-muted-foreground">Hoạt động 5 phút trước</p>
              </div>
            </div>

            <div className="grid gap-4">
              <button className="btn btn-primary w-full py-4 text-lg flex items-center justify-center gap-3">
                <Phone className="w-6 h-6" /> Gọi điện: {post.phone}
              </button>
              <button className="btn btn-outline w-full py-4 text-lg flex items-center justify-center gap-3">
                <MessageSquare className="w-6 h-6" /> Chat với người bán
              </button>
            </div>

            <div className="flex items-center justify-between mt-8 pt-8 border-t border-border">
              <button className="flex items-center gap-2 hover:text-primary transition-colors">
                <Heart className="w-6 h-6" /> Lưu tin
              </button>
              <button className="flex items-center gap-2 hover:text-primary transition-colors">
                <Share2 className="w-6 h-6" /> Chia sẻ
              </button>
            </div>
          </div>

          <div className="bg-accent/30 p-6 rounded-3xl border border-dashed border-primary/20">
            <h5 className="font-bold mb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-primary" /> Mẹo cho người mua
            </h5>
            <ul className="text-sm text-muted-foreground space-y-3 list-disc pl-5">
              <li>KHÔNG chuyển khoản trước cho người bán.</li>
              <li>Hẹn gặp ở nơi công cộng để xem hàng.</li>
              <li>Kiểm tra kỹ tình trạng sản phẩm trước khi thanh toán.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
