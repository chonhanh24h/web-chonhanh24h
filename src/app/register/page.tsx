'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, CheckCircle2 } from 'lucide-react';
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
        setTimeout(() => router.push('/dang-nhap'), 2000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '40px', border: '1px solid #d6e9c6', borderRadius: '10px', backgroundColor: '#dff0d8', color: '#3c763d' }}>
          <CheckCircle2 size={64} style={{ margin: '0 auto 20px', color: '#3c763d' }} />
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>Đăng ký thành công!</h2>
          <p>Chào mừng bạn gia nhập Chợ Nhanh 24h. Đang chuyển hướng đến trang đăng nhập...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        main {
          height: 700px;
        }
        input[type=email],
        input[type=password],
        input[type=text] {
          width: 290px;
        }
        #birthday > label {
          width: 100%;
          float: left;
        }
        select {
          width: 90px !important;
          margin-right: 10px;
          float:left;
          padding: 8px 12px;
          border: 1px solid #ccc;
          border-radius: 4px;
        }
        .checkbox {
          margin: 20px 0px !important;
        }
        .btn-register {
          background-color: #0097a6;
          font-size: 20px;
          font-weight: 600;
          color: #fff;
          border: none;
          border-radius: 5px;
          padding: 10px 20px;
        }
        .form-head h2 {
          font-size: 24px;
          font-weight: 600;
        }
        #advantages {
          background-color: #f7f5f1;
          height: 700px;
        }
        #advantages > h3 {
          font-size: 18px;
          margin: 30px 0px;
        }
        .item-advantages {
          padding: 30px 0px;
          border-bottom: 1px dashed #ccc;
        }
        .item-advantages .message {
          padding-left: 0px;
        }
        .item-advantages .message h3 {
          margin-top: 0px;
          font-weight: bold;
          font-size: 20px;
        }
        .msg-index {
          color: #f9423a;
        }
        @media screen and (max-width: 480px) {
          main {
            height: 900px !important;
          }
          input[type=email],
          input[type=password],
          input[type=text] {
            width: 100% !important;
          }
          select {
            width: 80px !important;
          }
        }
      `}} />
      <div>
        <main id="login-form">
          <div id="content">
            <div id="form-register" className="col-md-8 col-sm-8 col-xs-12">
              <div className="form-head">
                <h2>Đăng ký</h2>
                <p>Tạo tài khoản <span>miễn phí</span> để quản lý tin đăng của bạn.</p>
              </div>

              {error && (
                <div className="alert alert-danger" style={{ padding: '10px', marginBottom: '15px', color: '#a94442', backgroundColor: '#f2dede', border: '1px solid #ebccd1', borderRadius: '4px' }}>
                  {error}
                </div>
              )}

              <div className="form-body">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="form-group">
                    <label htmlFor="fullName">Họ và tên</label>
                    <input
                      type="text"
                      className="form-control"
                      id="fullName"
                      placeholder="Họ và tên"
                      {...register('fullName')}
                    />
                    {errors.fullName && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.fullName.message}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      placeholder="Email"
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
                      placeholder="Mật khẩu"
                      {...register('password')}
                    />
                    {errors.password && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.password.message}</p>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirmPassword">Nhập lại mật khẩu</label>
                    <input
                      type="password"
                      className="form-control"
                      id="confirmPassword"
                      placeholder="Nhập lại mật khẩu"
                      {...register('confirmPassword')}
                    />
                    {errors.confirmPassword && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.confirmPassword.message}</p>}
                  </div>

                  <div className="checkbox">
                    <label>
                      <input type="checkbox" required /> Tôi chấp nhận các điều khoản sử dụng và chính sách bảo mật của Chợ Nhanh 24h.
                    </label>
                  </div>
                  <button type="submit" className="btn-register" disabled={isLoading}>
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" style={{ display: 'inline' }} /> : 'Đăng ký'}
                  </button>
                  <p style={{ marginTop: '15px' }}>Đã có tài khoản? <Link href="/dang-nhap" style={{ color: '#0097a6', fontWeight: 'bold' }}>Đăng nhập ngay</Link></p>
                </form>
              </div>
            </div>

            <div id="advantages" className="col-md-4 col-sm-4 hidden-xs">
              <h3>Tất cả lợi ích của khu vực dành riêng:</h3>
              <div className="item-advantages row">
                <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 icon">
                  <img src="/images/signup_veloce.png" alt="" />
                </div>
                <div className="col-lg-8 col-md-8 col-sm-8 col-xs-8 message">
                  <h3><span className="msg-index">1.</span> Nhanh chóng</h3>
                  <p>Quản lý tin đăng của bạn nhanh chóng và hiệu quả. Đăng tin mà không cần email xác nhận.</p>
                </div>
              </div>

              <div className="item-advantages row">
                <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 icon">
                  <img src="/images/signup_comoda.png" alt="" />
                </div>
                <div className="col-lg-8 col-md-8 col-sm-8 col-xs-8 message">
                  <h3><span className="msg-index">2.</span> Thoải mái</h3>
                  <p>Kích hoạt các dịch vụ hiển thị một cách thoải mái bất cứ lúc nào!</p>
                </div>
              </div>

              <div className="item-advantages row">
                <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 icon">
                  <img src="/images/signup_utile.png" alt="" />
                </div>
                <div className="col-lg-8 col-md-8 col-sm-8 col-xs-8 message">
                  <h3><span className="msg-index">3.</span> Hữu ích</h3>
                  <p>Theo dõi thống kê tin đăng của bạn: lượt xem và phản hồi.</p>
                </div>
              </div>
            </div>

            <div className="clearfix"></div>
          </div>
        </main>
      </div>
    </>
  );
}
