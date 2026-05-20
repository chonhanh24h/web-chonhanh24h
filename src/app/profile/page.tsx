'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Calendar, Edit3, Shield, Package, Heart, History, Loader2 } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function ProfilePage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login?redirect=/profile');
      return;
    }

    const fetchProfile = async () => {
      if (!user) return;
      try {
        const res = await api.get('/auth/profile');
        setProfile(res.data);
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [user, isAuthLoading, router]);

  if (isAuthLoading || isLoading) {
    return (
      <div className="container min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground">Đang tải thông tin tài khoản...</p>
      </div>
    );
  }

  const menuItems = [
    { icon: Package, label: 'Tin đang đăng', href: '/my-ads', count: '5' },
    { icon: Heart, label: 'Tin đã lưu', href: '/favorites', count: '12' },
    { icon: History, label: 'Lịch sử nạp tiền', href: '/payment-history', count: null },
    { icon: Shield, label: 'Bảo mật tài khoản', href: '/settings/security', count: null },
  ];

  return (
    <div className="container py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-card p-8 rounded-3xl border border-border shadow-md">
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-4xl mb-4 border-4 border-background shadow-xl">
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <h3 className="font-bold text-xl mb-1">{user?.email?.split('@')[0]}</h3>
              <p className="text-sm text-muted-foreground">Thành viên từ 2024</p>
            </div>
            
            <nav className="space-y-2">
              {menuItems.map((item, idx) => (
                <button 
                  key={idx} 
                  onClick={() => router.push(item.href)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-accent transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.count && (
                    <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full">{item.count}</span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-3 space-y-10">
          <section className="bg-card p-8 rounded-3xl border border-border shadow-md">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Thông tin cá nhân</h2>
              <button className="btn btn-outline flex items-center gap-2">
                <Edit3 className="w-4 h-4" /> Chỉnh sửa
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <User className="w-4 h-4" /> Họ và tên
                </p>
                <p className="font-bold text-lg">{profile?.name || 'Chưa cập nhật'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4" /> Email
                </p>
                <p className="font-bold text-lg">{profile?.email}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Ngày sinh
                </p>
                <p className="font-bold text-lg">Chưa cập nhật</p>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-primary to-accent p-6 rounded-3xl text-white shadow-lg">
              <p className="opacity-80 mb-2">Số dư tài khoản</p>
              <h4 className="text-3xl font-bold">500,000 đ</h4>
              <button className="mt-4 bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-bold transition-all w-full">
                Nạp tiền ngay
              </button>
            </div>
            <div className="bg-card p-6 rounded-3xl border border-border shadow-md">
              <p className="text-muted-foreground mb-2">Tin đang đăng</p>
              <h4 className="text-3xl font-bold">05</h4>
              <p className="text-xs text-green-500 mt-2 font-medium">+2 tin mới tuần này</p>
            </div>
            <div className="bg-card p-6 rounded-3xl border border-border shadow-md">
              <p className="text-muted-foreground mb-2">Lượt xem tin</p>
              <h4 className="text-3xl font-bold">1,240</h4>
              <p className="text-xs text-primary mt-2 font-medium">Tăng 15% so với tháng trước</p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
