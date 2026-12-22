'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import styles from './contact.module.css';

const contactSchema = z.object({
  name: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự').max(100, 'Họ tên tối đa 100 ký tự'),
  email: z.string().email('Email không hợp lệ').max(100, 'Email tối đa 100 ký tự'),
  title: z.string().min(10, 'Tiêu đề phải có ít nhất 10 ký tự').max(200, 'Tiêu đề tối đa 200 ký tự'),
  content: z.string().min(50, 'Nội dung phải có ít nhất 50 ký tự').max(1000, 'Nội dung tối đa 1000 ký tự'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    }
  });

  const onSubmit = async (data: ContactFormValues) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const response = await api.post('/messages', data);
      if (response.data?.status) {
        setSuccessMsg(response.data.msg || 'Thông tin liên hệ được gửi thành công!');
        reset({
          name: user?.name || '',
          email: user?.email || '',
          title: '',
          content: '',
        });
      } else {
        setErrorMsg(response.data?.msg || 'Gửi thông tin liên hệ thất bại. Vui lòng thử lại.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-12 gap-6 items-start ${styles.pageMain}`}>
      <div className="sm:col-span-8">
        <div className={styles.formHead}>
          <h2>Liên hệ</h2>
          <p>Sử dụng mẫu này để liên hệ với <b>Chợ Nhanh 24h</b></p>
          <p>Nếu bạn muốn đăng một quảng cáo <Link href="/post"><b>bấm vào đây</b></Link>.</p>
        </div>

        <div className={styles.formBody}>
          {successMsg && (
            <div className={styles.alertSuccess}>
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className={styles.alertDanger}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-4">
              <label htmlFor="name" className="block mb-1.5 text-sm font-semibold text-gray-700">Họ tên</label>
              <input
                type="text"
                className="block bg-white"
                id="name"
                placeholder="Họ tên của bạn"
                {...register('name')}
              />
              {errors.name && <p className={styles.fieldError}>{errors.name.message}</p>}
            </div>

            <div className="mb-4">
              <label htmlFor="email" className="block mb-1.5 text-sm font-semibold text-gray-700">Email</label>
              <input
                type="email"
                className="block bg-white"
                id="email"
                placeholder="Email"
                {...register('email')}
              />
              {errors.email && <p className={styles.fieldError}>{errors.email.message}</p>}
            </div>

            <div className="mb-4">
              <label htmlFor="title" className="block mb-1.5 text-sm font-semibold text-gray-700">Tiêu đề</label>
              <input
                type="text"
                className={`block bg-white ${styles.fullWidth}`}
                id="title"
                placeholder="Tiêu đề"
                {...register('title')}
              />
              {errors.title && <p className={styles.fieldError}>{errors.title.message}</p>}
            </div>

            <div className="mb-4">
              <label htmlFor="content" className="block mb-1.5 text-sm font-semibold text-gray-700">Nội dung</label>
              <textarea
                rows={6}
                className={`block bg-white ${styles.fullWidth}`}
                id="content"
                placeholder="Nhập nội dung ở đây..."
                {...register('content')}
              />
              {errors.content && <p className={styles.fieldError}>{errors.content.message}</p>}
            </div>

            <button type="submit" className={styles.btnSubmit} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin inline-block mr-2" /> : 'Gửi'}
            </button>
          </form>
        </div>
      </div>

      <div className={`hidden sm:block sm:col-span-4 ${styles.advantages}`}>
        <h3>Những lợi ích khi là thành viên của <b>Chợ Nhanh 24h</b>:</h3>
        <div className={styles.itemAdvantages}>
          <div className={styles.icon}>
            <img src="/images/signup_veloce.png" alt="Nhanh chóng" />
          </div>
          <div className={styles.message}>
            <h3><span className={styles.msgIndex}>1.</span> Nhanh</h3>
            <p>Tin đăng nhanh và được kiểm duyệt chặt chẽ.</p>
          </div>
        </div>

        <div className={styles.itemAdvantages}>
          <div className={styles.icon}>
            <img src="/images/signup_utile.png" alt="Hiệu quả" />
          </div>
          <div className={styles.message}>
            <h3><span className={styles.msgIndex}>2.</span> Hiệu quả</h3>
            <p>Quản lý quảng cáo của bạn một cách dễ dàng & hiệu quả.</p>
          </div>
        </div>

        <div className={styles.itemAdvantages}>
          <div className={styles.icon}>
            <img src="/images/signup_comoda.png" alt="Thoải mái" />
          </div>
          <div className={styles.message}>
            <h3><span className={styles.msgIndex}>3.</span> Sự thoải mái</h3>
            <p>Tạo sự thoải mái cho khách hàng khi trải nghiệm dịch vụ.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
