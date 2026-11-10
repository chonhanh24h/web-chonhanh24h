'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, CheckCircle2, Send } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import styles from './register.module.css';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  otp: z.string().length(4, 'Mã OTP phải có đúng 4 số').regex(/^\d{4}$/, 'Mã OTP chỉ được chứa số'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  confirmPassword: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu không khớp",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpValues, setOtpValues] = useState<string[]>(['', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([null, null, null, null]);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpError, setOtpError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthLoading && user) {
      router.push('/');
    }
  }, [user, isAuthLoading, router]);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  // Cooldown timer for OTP button
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  const handleSendOtp = useCallback(async () => {
    const email = watch('email');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setOtpError('Vui lòng nhập email hợp lệ trước khi gửi OTP.');
      return;
    }
    setIsSendingOtp(true);
    setOtpError(null);
    try {
      await api.post('/auth/register/request-otp', { email });
      setOtpSent(true);
      setOtpCooldown(60);
      otpRefs.current[0]?.focus();
    } catch (err: any) {
      console.log(err);
      setOtpError(err.response?.data?.message || 'Gửi mã OTP thất bại. Vui lòng thử lại.');
    } finally {
      setIsSendingOtp(false);
    }
  }, [watch]);

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;
    const newOtp = [...otpValues];
    newOtp[index] = value;
    setOtpValues(newOtp);
    setValue('otp', newOtp.join(''));
    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasteData.length > 0) {
      const newOtp = [...otpValues];
      for (let i = 0; i < 4; i++) {
        newOtp[i] = pasteData[i] || '';
      }
      setOtpValues(newOtp);
      setValue('otp', newOtp.join(''));
      const focusIndex = Math.min(pasteData.length, 3);
      otpRefs.current[focusIndex]?.focus();
    }
  };

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/register', {
        email: data.email,
        otp: data.otp,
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

  if (isAuthLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={40} className="animate-spin mx-auto" style={{ margin: '0 auto 10px', color: '#0097a6', display: 'inline-block' }} />
          <p>Đang tải...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return null;
  }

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
    <div>
      <main id="login-form" className={styles.pageMain}>
        <div id="content">
          <div id="form-register" className="col-md-8 col-sm-8 col-xs-12">
            <div className={styles.formHead}>
              <h2>Đăng ký</h2>
              <p>Tạo tài khoản <span>miễn phí</span> để quản lý tin đăng của bạn.</p>
            </div>

            {error && (
              <div className={styles.alertDanger}>
                {error}
              </div>
            )}

            <div className={styles.formBody}>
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
                  {errors.fullName && <p className={styles.fieldError}>{errors.fullName.message}</p>}
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <div className={styles.emailOtpRow}>
                    <input
                      type="email"
                      className={`form-control ${styles.emailInput}`}
                      id="email"
                      placeholder="Email"
                      {...register('email')}
                    />
                    
                    <button
                      type="button"
                      className={styles.btnSendOtp}
                      onClick={handleSendOtp}
                      disabled={isSendingOtp || otpCooldown > 0}
                    >
                      {isSendingOtp ? (
                        <Loader2 size={16} className="animate-spin" style={{ display: 'inline' }} />
                      ) : otpCooldown > 0 ? (
                        `${otpCooldown}s`
                      ) : (
                        <><Send size={14} style={{ marginRight: '4px', display: 'inline', verticalAlign: 'middle' }} /> Gửi OTP</>
                      )}
                    </button>
                  </div>
                  <div className="email-otp-note">
                    <label style={{ fontSize: '12px', color: '#000' }}>Liên hệ quản trị viên để đăng ký email test do website đang sử dụng AWS SES sandbox</label>
                  </div>
                  {errors.email && <p className={styles.fieldError}>{errors.email.message}</p>}
                  {otpError && <p className={styles.fieldError}>{otpError}</p>}
                  {otpSent && !otpError && <p style={{ fontSize: '12px', marginTop: '5px', color: '#3c763d' }}>✓ Mã OTP đã được gửi đến email của bạn.</p>}
                </div>
                <div className="form-group">
                  <label htmlFor="otp">Mã OTP</label>
                  <input type="hidden" {...register('otp')} />
                  <div className={styles.otpContainer}>
                    {otpValues.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => { otpRefs.current[index] = el; }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        className={styles.otpInput}
                        value={digit}
                        placeholder="•"
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={index === 0 ? handleOtpPaste : undefined}
                        autoComplete="off"
                      />
                    ))}
                  </div>
                  {errors.otp && <p className={styles.fieldError}>{errors.otp.message}</p>}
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
                  {errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}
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
                  {errors.confirmPassword && <p className={styles.fieldError}>{errors.confirmPassword.message}</p>}
                </div>

                <div className={`checkbox ${styles.checkboxRow}`}>
                  <label>
                    <input type="checkbox" required /> Tôi chấp nhận các điều khoản sử dụng và chính sách bảo mật của Chợ Nhanh 24h.
                  </label>
                </div>
                <button type="submit" className={styles.btnRegisterSubmit} disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" style={{ display: 'inline' }} /> : 'Đăng ký'}
                </button>
                <p style={{ marginTop: '15px' }}>Đã có tài khoản? <Link href="/dang-nhap" className={styles.linkTeal}>Đăng nhập ngay</Link></p>
              </form>
            </div>
          </div>

          <div id="advantages" className={`col-md-4 col-sm-4 hidden-xs ${styles.advantages}`}>
            <h3>Tất cả lợi ích của khu vực dành riêng:</h3>
            <div className={`item-advantages row ${styles.itemAdvantages}`}>
              <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 icon">
                <img src="/images/signup_veloce.png" alt="" />
              </div>
              <div className={`col-lg-8 col-md-8 col-sm-8 col-xs-8 ${styles.message}`}>
                <h3><span className={styles.msgIndex}>1.</span> Nhanh chóng</h3>
                <p>Quản lý tin đăng của bạn nhanh chóng và hiệu quả. Đăng tin mà không cần email xác nhận.</p>
              </div>
            </div>

            <div className={`item-advantages row ${styles.itemAdvantages}`}>
              <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 icon">
                <img src="/images/signup_comoda.png" alt="" />
              </div>
              <div className={`col-lg-8 col-md-8 col-sm-8 col-xs-8 ${styles.message}`}>
                <h3><span className={styles.msgIndex}>2.</span> Thoải mái</h3>
                <p>Kích hoạt các dịch vụ hiển thị một cách thoải mái bất cứ lúc nào!</p>
              </div>
            </div>

            <div className={`item-advantages row ${styles.itemAdvantages}`}>
              <div className="col-lg-4 col-md-4 col-sm-4 col-xs-4 icon">
                <img src="/images/signup_utile.png" alt="" />
              </div>
              <div className={`col-lg-8 col-md-8 col-sm-8 col-xs-8 ${styles.message}`}>
                <h3><span className={styles.msgIndex}>3.</span> Hữu ích</h3>
                <p>Theo dõi thống kê tin đăng của bạn: lượt xem và phản hồi.</p>
              </div>
            </div>
          </div>

          <div className="clearfix"></div>
        </div>
      </main>
    </div>
  );
}
