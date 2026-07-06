'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';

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
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        main {
          min-height: 800px;
        }
        #advantages {
          background-color: #f7f5f1;
          padding: 30px 20px;
          height: 800px;
        }
        #advantages > h3 {
          font-size: 18px;
          margin-bottom: 20px;
          font-weight: bold;
        }
        .item-advantages {
          padding: 20px 0px;
          border-bottom: 1px dashed #ccc;
          display: flex;
          align-items: center;
        }
        .item-advantages:last-child {
          border-bottom: none;
        }
        .item-advantages .icon {
          flex: 0 0 25%;
          max-width: 25%;
          text-align: center;
        }
        .item-advantages .icon img {
          max-width: 100%;
          height: auto;
        }
        .item-advantages .message {
          flex: 0 0 75%;
          max-width: 75%;
          padding-left: 15px;
        }
        .item-advantages .message h3 {
          margin-top: 0px;
          font-weight: bold;
          font-size: 18px;
          margin-bottom: 5px;
        }
        .msg-index { color: #f9423a; }
        
        .form-head h2 {
          font-size: 24px;
          font-weight: 600;
        }
        .btn-submit {
          background-color: #0097a6;
          font-size: 18px;
          font-weight: 600;
          color: #fff;
          border: none;
          border-radius: 5px;
          padding: 10px 30px;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .btn-submit:hover:not(:disabled) {
          background-color: #007d8a;
        }
        .btn-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        input[type=text], input[type=email] {
          width: 290px;
        }
        input[type=text]#title {
          width: 100%;
        }
      `}} />
      <div>
        <div id="form-register" className="col-md-8 col-sm-8 col-xs-12">
          <div className="form-head">
            <h2>Liên hệ</h2>
            <p>Sử dụng mẫu này để liên hệ với <b>Chợ Nhanh 24h</b></p>
            <p>Nếu bạn muốn đăng một quảng cáo <Link href="/post"><b>bấm vào đây</b></Link>.</p>
          </div>

          <div className="form-body" style={{ marginTop: '20px' }}>
            {successMsg && (
              <div className="alert alert-success" style={{ padding: '15px', marginBottom: '20px', borderRadius: '4px', backgroundColor: '#dff0d8', borderColor: '#d6e9c6', color: '#3c763d' }}>
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="alert alert-danger" style={{ padding: '15px', marginBottom: '20px', borderRadius: '4px', backgroundColor: '#f2dede', borderColor: '#ebccd1', color: '#a94442' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group">
                <label htmlFor="name">Họ tên</label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  placeholder="Họ tên của bạn"
                  {...register('name')}
                />
                {errors.name && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.name.message}</p>}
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
                <label htmlFor="title">Tiêu đề</label>
                <input
                  type="text"
                  className="form-control"
                  id="title"
                  placeholder="Tiêu đề"
                  {...register('title')}
                />
                {errors.title && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.title.message}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="content">Nội dung</label>
                <textarea
                  rows={6}
                  className="form-control"
                  id="content"
                  placeholder="Nhập nội dung ở đây..."
                  {...register('content')}
                />
                {errors.content && <p className="text-danger" style={{ fontSize: '12px', marginTop: '5px' }}>{errors.content.message}</p>}
              </div>

              <button type="submit" className="btn-submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin inline-block mr-2" /> : 'Gửi'}
              </button>
            </form>
          </div>
        </div>

        <div id="advantages" className="col-md-4 col-sm-4 hidden-xs" >
          <h3>Những lợi ích khi là thành viên của <b>Chợ Nhanh 24h</b>:</h3>
          <div className="item-advantages">
            <div className="icon">
              <img src="/images/signup_veloce.png" alt="Nhanh chóng" />
            </div>
            <div className="message">
              <h3><span className="msg-index">1.</span> Nhanh</h3>
              <p>Tin đăng nhanh và được kiểm duyệt chặt chẽ.</p>
            </div>
          </div>

          <div className="item-advantages">
            <div className="icon">
              <img src="/images/signup_utile.png" alt="Hiệu quả" />
            </div>
            <div className="message">
              <h3><span className="msg-index">2.</span> Hiệu quả</h3>
              <p>Quản lý quảng cáo của bạn một cách dễ dàng & hiệu quả.</p>
            </div>
          </div>

          <div className="item-advantages">
            <div className="icon">
              <img src="/images/signup_comoda.png" alt="Thoải mái" />
            </div>
            <div className="message">
              <h3><span className="msg-index">3.</span> Sự thoải mái</h3>
              <p>Tạo sự thoải mái cho khách hàng khi trải nghiệm dịch vụ.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
