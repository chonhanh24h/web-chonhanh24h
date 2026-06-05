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
      const { access_token, user } = response.data;
      
      if (access_token && user) {
        login(access_token, user);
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
    <>
      <style dangerouslySetInnerHTML={{__html: `
        main {
          height: 700px;
          background: url('/images/register_bg.gif') no-repeat;
        }
        #form-login {
          width: 300px;
          border: 1px solid #ccc;
          border-radius: 10px;
          padding: 20px;
          margin: 15px;
          background-color: #fdfdfd;
        }
        .form-head {
          margin-bottom: 30px;
        }
        .form-head h2 {
          margin: 5px 0px;
          font-size: 24px;
          font-weight: 600;
        }
        .form-head p {
          margin: 0px;
          font-size: 12px;
          color: #a5a5a5;
        }
        .form-body input:focus {
          box-shadow: none;
          border: 2px solid #0097a6;
        }
        .form-body .forgot-password {
          padding: 5px 0px;
        }
        .form-body .forgot-password a {
          color: #0097a6;
        }
        input[type=checkbox] {
          margin-top: 2px;
        }
        .btn-login,
        .btn-login:hover,
        .btn-login:active {
          width: 100%;
          background-color: #0097a6;
          font-size: 22px;
          font-weight: 600;
          color: #fff;
          padding: 10px 0px;
          border: none;
        }
        .form-foot strong {
          line-height: 30px;
        }
        .btn-register {
          height: 30px;
          padding: 5px 20px;
          font-size: 12px;
          color: #0097a6;
          background: none;
          font-weight: 600;
          border: 1px solid #ccc;
        }
        .btn-register:hover {
          color: #0097a6;
          border: 1px solid #0097a6;
        }
        @media screen and (max-width: 360px) {
          main {
            background: #fff;
          }
          #form-login {
            width: 90%;
            padding: 20px 15px;
            margin: 5%;
          }
        }
      `}} />
      <main>
        <div>
          <div id="form-login" className="pull-right">
            <div className="form-head text-center">
              <h2>Đăng nhập</h2>
              <p>Khám phá tất cả các lợi ích dành cho bạn</p>
            </div>
            
            {error && (
              <div className="alert alert-danger" style={{ padding: '10px', marginBottom: '15px', color: '#a94442', backgroundColor: '#f2dede', border: '1px solid #ebccd1', borderRadius: '4px' }}>
                {error}
              </div>
            )}

            <div className="form-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    id="email" 
                    {...register('email')}
                  />
                  {errors.email && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.email.message}</p>}
                </div>
                <div className="form-group">
                  <label htmlFor="password">Mật khẩu</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    id="password" 
                    {...register('password')}
                  />
                  <p className="forgot-password"><Link href="/forgot-password">Quên mật khẩu?</Link></p>
                  {errors.password && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.password.message}</p>}
                </div>
                <div className="checkbox">
                  <label>
                    <input type="checkbox" /> Ghi nhớ đăng nhập
                  </label>
                </div>
                <div className="form-group">
                  <button type="submit" className="btn btn-login" disabled={isLoading}>
                    {isLoading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Đăng nhập'}
                  </button>
                </div>
              </form>
            </div>
            <div className="form-foot">
              <strong>Mới tham gia?</strong>
              <Link href="/register">
                <button type="button" className="btn btn-register pull-right">Đăng ký</button>
              </Link>
              <div className="clearfix"></div>
            </div>
          </div>
          <div className="clearfix"></div>
        </div>
      </main>
    </>
  );
}
