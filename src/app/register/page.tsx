'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, User, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import api from '@/services/api';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  confirmPassword: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu không khớp",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/register', {
        email: data.email,
        password: data.password,
        name: data.fullName,
      });
      
      if (response.data) {
        setSuccess(true);
        setTimeout(() => router.push('/login'), 2000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full text-center space-y-6 bg-card p-10 rounded-3xl border border-success shadow-xl animate-in fade-in zoom-in duration-300">
          <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto" />
          <h2 className="text-3xl font-bold">Đăng ký thành công!</h2>
          <p className="text-muted-foreground">Chào mừng bạn gia nhập Chợ Nhanh 24h. Đang chuyển hướng đến trang đăng nhập...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-card p-10 rounded-3xl border border-border shadow-xl">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center text-primary hover:underline mb-6">
            <ArrowLeft className="w-4 h-4 mr-1" /> Quay lại trang chủ
          </Link>
          <h2 className="text-3xl font-extrabold text-foreground">Tạo tài khoản mới</h2>
          <p className="mt-2 text-sm text-muted-foreground">Tham gia cộng đồng mua bán lớn nhất Việt Nam</p>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Họ và tên</label>
              <div className="relative">
                <input
                  {...register('fullName')}
                  type="text"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border ${errors.fullName ? 'border-destructive' : 'border-transparent'} focus:ring-2 focus:ring-primary outline-none transition-all`}
                  placeholder="Nguyễn Văn A"
                />
                <User className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
              </div>
              {errors.fullName && <p className="text-xs text-destructive mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <div className="relative">
                <input
                  {...register('email')}
                  type="email"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border ${errors.email ? 'border-destructive' : 'border-transparent'} focus:ring-2 focus:ring-primary outline-none transition-all`}
                  placeholder="name@example.com"
                />
                <Mail className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
              </div>
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Mật khẩu</label>
                <div className="relative">
                  <input
                    {...register('password')}
                    type="password"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border ${errors.password ? 'border-destructive' : 'border-transparent'} focus:ring-2 focus:ring-primary outline-none transition-all`}
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                </div>
                {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Nhập lại</label>
                <div className="relative">
                  <input
                    {...register('confirmPassword')}
                    type="password"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border ${errors.confirmPassword ? 'border-destructive' : 'border-transparent'} focus:ring-2 focus:ring-primary outline-none transition-all`}
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-3 top-3.5 text-muted-foreground w-5 h-5" />
                </div>
                {errors.confirmPassword && <p className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</p>}
              </div>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input type="checkbox" required className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            </div>
            <div className="ml-3 text-sm">
              <label className="text-muted-foreground">Tôi đồng ý với các <Link href="/terms" className="text-primary hover:underline">Điều khoản</Link> và <Link href="/privacy" className="text-primary hover:underline">Chính sách</Link></label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn btn-primary py-3 rounded-xl text-lg flex items-center justify-center"
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Đăng ký tài khoản'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-sm text-muted-foreground">
            Đã có tài khoản?{' '}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Đăng nhập ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
