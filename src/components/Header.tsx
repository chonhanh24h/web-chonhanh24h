'use client';

import React from 'react';
import Link from 'next/link';
import { Search, User, LogOut, PlusSquare, Menu } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="glass sticky top-0 z-50 w-full py-3">
      <div className="container flex items-center justify-between gap-4">
        <Link href="/" className="text-xl md:text-2xl font-bold text-primary flex items-center gap-2 shrink-0">
          <div className="bg-primary text-white w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-xl shadow-lg shadow-primary/20">
            CH
          </div>
          <span className="hidden sm:inline tracking-tight">ChợNhanh24h</span>
        </Link>

        <div className="hidden md:flex flex-1 max-w-2xl mx-4">
          <div className="relative w-full group">
            <input 
              type="text" 
              placeholder="Tìm kiếm sản phẩm, tin đăng..." 
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-secondary/50 border border-transparent focus:bg-background focus:border-primary/30 focus:ring-4 focus:ring-primary/10 outline-none transition-all duration-300"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors" />
          </div>
        </div>

        <nav className="flex items-center gap-2 md:gap-4 shrink-0">
          <Link href="/post" className="btn btn-primary px-4 md:px-6 py-2 h-10 md:h-11 hidden sm:flex">
            <PlusSquare className="w-4 h-4 md:w-5 md:h-5" />
            <span>Đăng tin</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/profile" className="flex items-center gap-2 p-1 md:p-1.5 rounded-2xl hover:bg-accent transition-all">
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <User className="w-4 h-4 md:w-5 md:h-5" />
                </div>
                <span className="hidden lg:inline font-medium text-sm">{user.email.split('@')[0]}</span>
              </Link>
              <button onClick={logout} className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center rounded-xl hover:bg-destructive/10 hover:text-destructive transition-all" title="Đăng xuất">
                <LogOut className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>
          ) : (
            <Link href="/login" className="flex items-center gap-2 px-3 py-2 rounded-2xl hover:bg-accent transition-all font-medium text-sm md:text-base">
              <User className="w-4 h-4 md:w-5 md:h-5" />
              <span>Đăng nhập</span>
            </Link>
          )}

          <button className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-accent transition-all">
            <Menu className="w-6 h-6" />
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
