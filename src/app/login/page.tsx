'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import styles from './login.module.css';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', data);
      const { user } = response.data;

      if (user) {
        login(user);
        router.push('/');
      } else if (response.data.error) {
        setError(response.data.error);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.pageWrapper}>
      <div>
        <div className={styles.formCard}>
          <div className={styles.formHead}>
            <h2>Đăng nhập</h2>
            <p>Khám phá tất cả các lợi ích dành cho bạn</p>
          </div>

          {error && (
            <div className={styles.alertDanger}>
              {error}
            </div>
          )}

          <div className={styles.formBody}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-4">
                <label htmlFor="email" className="block mb-1.5 text-sm font-semibold text-gray-700">Email</label>
                <input
                  type="email"
                  className="bg-white"
                  id="email"
                  {...register('email')}
                />
                {errors.email && <p className={styles.fieldError}>{errors.email.message}</p>}
              </div>
              <div className="mb-4">
                <label htmlFor="password" className="block mb-1.5 text-sm font-semibold text-gray-700">Mật khẩu</label>
                <input
                  type="password"
                  className="bg-white"
                  id="password"
                  {...register('password')}
                />
                <p className={styles.forgotPassword}><Link href="/forgot-password">Quên mật khẩu?</Link></p>
                {errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}
              </div>
              <div className="mb-4">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                  <input type="checkbox" className="h-4 w-4 rounded border-gray-300 accent-brand-teal" /> Ghi nhớ đăng nhập
                </label>
              </div>
              <div className="mb-4">
                <button type="submit" className={styles.btnLogin} disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Đăng nhập'}
                </button>
              </div>
            </form>
          </div>
          <div className={styles.formFoot}>
            <strong>Mới tham gia?</strong>
            <Link href="/dang-ky">
              <button type="button" className={styles.btnRegister}>Đăng ký</button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
