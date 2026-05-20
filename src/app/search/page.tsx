'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Tag, SlidersHorizontal, ArrowRight, Loader2 } from 'lucide-react';
import api from '@/services/api';
import { motion, AnimatePresence } from 'framer-motion';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, catsRes, citiesRes] = await Promise.all([
          api.get('/posts', { params: Object.fromEntries(searchParams.entries()) }),
          api.get('/categories'),
          api.get('/cities'),
        ]);
        setPosts(postsRes.data);
        setCategories(catsRes.data);
        setCities(citiesRes.data);
      } catch (err) {
        console.error('Failed to fetch search data', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [searchParams]);

  return (
    <div className="container py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar - Mobile Drawer / Desktop Sidebar */}
        <aside className={`lg:w-1/4 space-y-8 ${isFilterOpen ? 'fixed inset-0 z-50 bg-background p-6 overflow-y-auto' : 'hidden lg:block'}`}>
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <h2 className="text-2xl font-bold">Bộ lọc</h2>
            <button onClick={() => setIsFilterOpen(false)} className="text-primary font-bold">Xong</button>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Tag className="w-5 h-5 text-primary" /> Danh mục
            </h3>
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-2">
              {categories.map(cat => (
                <label key={cat._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-accent cursor-pointer transition-colors">
                  <input type="checkbox" className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                  <span className="text-sm">{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-border">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" /> Khu vực
            </h3>
            <select className="w-full p-3 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary">
              <option value="">Tất cả khu vực</option>
              {cities.map(city => (
                <option key={city._id} value={city._id}>{city.name}</option>
              ))}
            </select>
          </div>

          <div className="pt-8 border-t border-border">
            <h3 className="font-bold text-lg mb-4">Khoảng giá</h3>
            <div className="grid grid-cols-2 gap-4">
              <input type="number" placeholder="Từ" className="p-3 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary w-full" />
              <input type="number" placeholder="Đến" className="p-3 rounded-xl bg-secondary border-none outline-none focus:ring-2 focus:ring-primary w-full" />
            </div>
          </div>
          
          <button className="w-full btn btn-primary py-3 rounded-xl lg:mt-8">Áp dụng bộ lọc</button>
        </aside>

        {/* Results Content */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold">
              {isLoading ? 'Đang tìm kiếm...' : `${posts.length} kết quả tìm được`}
            </h1>
            <button 
              onClick={() => setIsFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 btn btn-outline"
            >
              <SlidersHorizontal className="w-5 h-5" /> Bộ lọc
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-muted-foreground">Đang tải danh sách tin đăng...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {posts.map((post, idx) => (
                  <motion.div
                    key={post._id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2, delay: idx * 0.05 }}
                    className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                       <img 
                        src={post.image?.[0] || 'https://via.placeholder.com/400x300?text=ChợNhanh24h'} 
                        alt={post.title} 
                        className="w-full h-full object-cover transition-transform group-hover:scale-110"
                      />
                      <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md text-white px-2 py-1 rounded text-xs">
                        {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-base mb-2 line-clamp-2 min-h-[3rem] group-hover:text-primary transition-colors">
                        {post.title}
                      </h4>
                      <p className="text-primary font-bold text-lg mb-3">
                        {post.price.toLocaleString('vi-VN')} VNĐ
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-3">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {post.city || 'Việt Nam'}
                        </span>
                        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {posts.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <div className="bg-accent w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Search className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Không tìm thấy kết quả nào</h3>
                  <p className="text-muted-foreground">Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm của bạn.</p>
                  <button onClick={() => window.location.href = '/search'} className="btn btn-primary mt-8">Xóa tất cả bộ lọc</button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="container min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground">Đang tải trang tìm kiếm...</p>
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
