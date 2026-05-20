'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Tag, MapPin, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function FavoritesPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login?redirect=/favorites');
      return;
    }

    const fetchFavorites = async () => {
      if (!user) return;
      try {
        // Assume API has endpoint to get favorites
        const res = await api.get('/auth/profile');
        const favIds = res.data.favorite || [];
        if (favIds.length > 0) {
           const postsRes = await api.get('/posts', { params: { ids: favIds.join(',') } });
           setFavorites(postsRes.data);
        }
      } catch (err) {
        console.error('Failed to fetch favorites', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFavorites();
  }, [user, isAuthLoading, router]);

  const removeFavorite = async (id: string) => {
    try {
      // Assume API has endpoint to remove favorite
      setFavorites(favorites.filter(p => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="container min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground">Đang tải danh sách yêu thích...</p>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-2 flex items-center justify-center gap-3">
          <Heart className="w-10 h-10 text-destructive fill-destructive" /> Tin đã lưu
        </h1>
        <p className="text-muted-foreground text-lg">Bạn đang lưu {favorites.length} tin đăng quan tâm</p>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <AnimatePresence>
            {favorites.map((post, idx) => (
              <motion.div
                key={post._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all relative"
              >
                <button 
                  onClick={() => removeFavorite(post._id)}
                  className="absolute top-3 right-3 z-10 bg-white/80 backdrop-blur-md p-2 rounded-full text-destructive hover:bg-destructive hover:text-white transition-all shadow-md"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={post.image?.[0] || 'https://via.placeholder.com/400x300'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                </div>
                <div className="p-4">
                  <Link href={`/posts/${post._id}`} className="font-bold text-base mb-2 line-clamp-2 block hover:text-primary transition-colors">
                    {post.title}
                  </Link>
                  <p className="text-primary font-bold text-lg mb-4">{post.price?.toLocaleString()} VNĐ</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-4">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {post.city}</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-20 text-center">
          <div className="bg-accent w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-bold mb-4">Danh sách trống</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-8">
            Hãy nhấn vào biểu tượng trái tim ở các tin đăng bạn quan tâm để lưu lại xem sau nhé.
          </p>
          <Link href="/search" className="btn btn-primary px-10 py-3 rounded-xl text-lg">
            Khám phá tin đăng ngay
          </Link>
        </div>
      )}
    </div>
  );
}
