'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Search, PlusCircle, Edit, Trash2, ExternalLink, Loader2, AlertCircle } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function MyAdsPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login?redirect=/my-ads');
      return;
    }

    const fetchMyPosts = async () => {
      if (!user) return;
      try {
        const res = await api.get(`/posts/user/${user.userId}`);
        setPosts(res.data);
      } catch (err) {
        console.error('Failed to fetch user posts', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyPosts();
  }, [user, isAuthLoading, router]);

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa tin đăng này?')) return;
    try {
      await api.delete(`/posts/${id}`);
      setPosts(posts.filter(p => p._id !== id));
    } catch (err) {
       alert('Xóa tin thất bại. Vui lòng thử lại.');
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="container min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground">Đang tải danh sách tin của bạn...</p>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Package className="w-8 h-8 text-primary" /> Quản lý tin đăng
          </h1>
          <p className="text-muted-foreground">Bạn đang có {posts.length} tin đăng trên hệ thống</p>
        </div>
        <Link href="/post" className="btn btn-primary px-8 py-3 rounded-2xl flex items-center gap-2">
          <PlusCircle className="w-5 h-5" /> Đăng tin mới
        </Link>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {posts.map((post) => (
            <div key={post._id} className="bg-card p-4 sm:p-6 rounded-3xl border border-border shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-48 h-36 rounded-2xl overflow-hidden bg-accent flex-shrink-0">
                <img src={post.image?.[0] || 'https://via.placeholder.com/400x300'} className="w-full h-full object-cover" alt="" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-start justify-between">
                  <Link href={`/posts/${post._id}`} className="font-bold text-xl hover:text-primary transition-colors line-clamp-1">
                    {post.title}
                  </Link>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    post.status === 2 ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
                  }`}>
                    {post.status === 2 ? 'Đang hiển thị' : 'Chờ duyệt'}
                  </span>
                </div>
                <p className="text-primary font-bold text-lg">{post.price?.toLocaleString()} VNĐ</p>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span>Ngày đăng: {new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
                  <span>•</span>
                  <span>Lượt xem: 120</span>
                </div>
                <div className="flex items-center gap-4 pt-4">
                  <button className="btn btn-outline py-2 px-4 text-sm flex items-center gap-2">
                    <Edit className="w-4 h-4" /> Sửa tin
                  </button>
                  <button onClick={() => handleDelete(post._id)} className="btn btn-outline py-2 px-4 text-sm flex items-center gap-2 hover:border-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" /> Xóa
                  </button>
                  <Link href={`/posts/${post._id}`} className="ml-auto text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                    Xem chi tiết <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-accent/20 border-2 border-dashed border-border rounded-[2.5rem] py-20 text-center">
           <div className="bg-card w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
             <AlertCircle className="w-10 h-10 text-muted-foreground" />
           </div>
           <h3 className="text-2xl font-bold mb-4">Bạn chưa đăng tin nào</h3>
           <p className="text-muted-foreground max-w-sm mx-auto mb-8">
             Hãy bắt đầu bán những món đồ bạn không dùng tới ngay hôm nay. Nhanh chóng, dễ dàng và hiệu quả!
           </p>
           <Link href="/post" className="btn btn-primary px-10 py-3 rounded-xl text-lg">
             Đăng tin đầu tiên của bạn
           </Link>
        </div>
      )}
    </div>
  );
}
