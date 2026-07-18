'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';

export default function ProfilePage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Profile form
  const [yourname, setYourname] = useState('');
  const [phone, setPhone] = useState('');
  const [profileFieldErrors, setProfileFieldErrors] = useState<{ yourname?: string; phone?: string }>({});
  const [profileAlert, setProfileAlert] = useState<{ type: 'error' | 'success'; msg: string } | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<{ oldpassword?: string; newpassword?: string; repassword?: string }>({});
  const [passwordAlert, setPasswordAlert] = useState<{ type: 'error' | 'success'; msg: string } | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Validation message refs
  const yournameErrorRef = useRef<HTMLLabelElement>(null);
  const phoneErrorRef = useRef<HTMLLabelElement>(null);
  const oldPasswordErrorRef = useRef<HTMLLabelElement>(null);
  const newPasswordErrorRef = useRef<HTMLLabelElement>(null);
  const rePasswordErrorRef = useRef<HTMLLabelElement>(null);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/dang-nhap?redirect=/tai-khoan/thong-tin-ca-nhan');
      return;
    }

    const fetchProfile = async () => {
      if (!user) return;
      try {
        const res = await api.get('/account/profile');
        setProfile(res.data);
        setYourname(res.data?.name || '');
        setPhone(res.data?.phone || '');
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [user, isAuthLoading, router]);

  const showProfileFieldError = (field: string, msg: string) => {
    setProfileFieldErrors(prev => ({ ...prev, [field]: msg }));
  };

  const hideProfileFieldError = (field: string) => {
    setProfileFieldErrors(prev => {
      const next = { ...prev };
      delete next[field as keyof typeof next];
      return next;
    });
  };

  const showPasswordFieldError = (field: string, msg: string) => {
    setPasswordFieldErrors(prev => ({ ...prev, [field]: msg }));
  };

  const hidePasswordFieldError = (field: string) => {
    setPasswordFieldErrors(prev => {
      const next = { ...prev };
      delete next[field as keyof typeof next];
      return next;
    });
  };

  const validateProfile = (): boolean => {
    const errors: { yourname?: string; phone?: string } = {};
    if (!yourname.trim()) {
      errors.yourname = 'Thông tin này là bắt buộc';
    } else if (yourname.trim().length < 3 || yourname.trim().length > 30) {
      errors.yourname = 'Tên bao gồm từ 3-30 ký tự';
    }
    if (!phone.trim()) {
      errors.phone = 'Thông tin này là bắt buộc';
    } else if (phone.trim().length < 9 || phone.trim().length > 11) {
      errors.phone = 'Số điện thoại không hợp lệ';
    }
    setProfileFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePassword = (): boolean => {
    const errors: { oldpassword?: string; newpassword?: string; repassword?: string } = {};
    if (!oldPassword.trim()) {
      errors.oldpassword = 'Thông tin này là bắt buộc';
    } else if (oldPassword.length < 6 || oldPassword.length > 20) {
      errors.oldpassword = 'Mật khẩu bao gồm từ 6-20 ký tự';
    }
    if (!newPassword.trim()) {
      errors.newpassword = 'Thông tin này là bắt buộc';
    } else if (newPassword.length < 6 || newPassword.length > 20) {
      errors.newpassword = 'Mật khẩu bao gồm từ 6-20 ký tự';
    }
    if (!rePassword.trim()) {
      errors.repassword = 'Thông tin này là bắt buộc';
    } else if (rePassword !== newPassword) {
      errors.repassword = 'Mật khẩu không khớp';
    }
    setPasswordFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileAlert(null);
    if (!validateProfile()) return;

    setIsSavingProfile(true);
    try {
      const res = await api.put('/account/profile/update', {
        yourname: yourname.trim(),
        phone: phone.trim(),
      });
      if (res.data?.status) {
        setProfileAlert({ type: 'success', msg: res.data.msg || 'Cập nhật thành công!' });
        setProfile((prev: any) => ({ ...prev, name: yourname.trim(), phone: phone.trim() }));
      } else {
        if (res.data?.type === 1) {
          if (res.data.yourname) showProfileFieldError('yourname', res.data.yourname);
          if (res.data.phone) showProfileFieldError('phone', res.data.phone);
        } else if (res.data?.type === 2) {
          setProfileAlert({ type: 'error', msg: res.data.msg || 'Lỗi tạo người dùng' });
        } else {
          setProfileAlert({ type: 'error', msg: res.data?.msg || 'Có lỗi xảy ra' });
        }
      }
    } catch (err: any) {
      setProfileAlert({ type: 'error', msg: err?.response?.data?.message || 'Có lỗi xảy ra khi cập nhật thông tin' });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordAlert(null);
    if (!validatePassword()) return;

    setIsSavingPassword(true);
    try {
      const res = await api.put('/account/profile/update', {
        oldpassword: oldPassword,
        newpassword: newPassword,
        repassword: rePassword,
      });
      if (res.data?.status) {
        setPasswordAlert({ type: 'success', msg: res.data.msg || 'Đổi mật khẩu thành công!' });
        setOldPassword('');
        setNewPassword('');
        setRePassword('');
      } else {
        if (res.data?.type === 1) {
          if (res.data.oldpassword) showPasswordFieldError('oldpassword', res.data.oldpassword);
          if (res.data.newpassword) showPasswordFieldError('newpassword', res.data.newpassword);
          if (res.data.repassword) showPasswordFieldError('repassword', res.data.repassword);
        } else if (res.data?.type === 2) {
          setPasswordAlert({ type: 'error', msg: res.data.msg || 'Lỗi tạo người dùng' });
        } else {
          setPasswordAlert({ type: 'error', msg: res.data?.msg || 'Có lỗi xảy ra' });
        }
      }
    } catch (err: any) {
      setPasswordAlert({ type: 'error', msg: err?.response?.data?.message || 'Có lỗi xảy ra khi đổi mật khẩu' });
    } finally {
      setIsSavingPassword(false);
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#0097A6] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">Đang tải thông tin tài khoản...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* HEADER: title-t1 */}
      <header style={{ backgroundColor: '#F7F5F1' }}>
        <h1 style={{ margin: 0, padding: '20px', fontSize: 16, fontWeight: 'normal' }}>
          Thông tin tài khoản
        </h1>
      </header>

      {/* CONTENT: content-t1 */}
      <section style={{ padding: '20px 15px' }}>
        <div className="row" style={{ display: 'flex', flexWrap: 'wrap', margin: '0 -15px' }}>
          {/* LEFT COLUMN */}
          <div style={{
            flex: '0 0 66.666667%',
            maxWidth: '66.666667%',
            padding: '0 15px',
            boxSizing: 'border-box',
          }} className="content-left">
            {/* DESCRIPTION BLOCK */}
            <div style={{
              padding: '15px 0 30px 0',
              borderBottom: '2px dashed #ccc',
              marginBottom: 0,
            }} className="block description">
              <p>
                Ở đây bạn có thể nhập dữ liệu cá nhân, thanh toán và chỉnh sửa sự đồng ý của bạn đối với việc xử lý dữ liệu của bạn. Dữ liệu sẽ không hiển thị cho người dùng khác.
              </p>
              <p>
                Nếu bạn có đăng ký với Ngay lập tức, đăng ký sẽ được kích hoạt trên địa chỉ email mà khu vực dành riêng này được liên kết.
              </p>
              <p>
                Sau khi đăng ký được kích hoạt, bạn sẽ không thể chỉnh sửa email.
              </p>
              <p>
                <strong>Dữ liệu chính trong khu vực dành riêng tại thời điểm mua sẽ là những hoá đơn. Bất kỳ cập nhật nào đối với thông tin thanh toán của bạn sẽ có hiệu lực từ lần mua tiếp theo.</strong>
              </p>
            </div>

            {/* PERSONAL INFO FORM */}
            <div style={{
              padding: '15px 0 30px 0',
              borderBottom: '2px dashed #ccc',
            }} className="block form_block">
              <h3 style={{ margin: '15px 0' }}><strong>Thông tin cá nhân</strong></h3>

              {profileAlert && (
                <div style={{
                  padding: '10px 15px',
                  marginBottom: 15,
                  borderRadius: 5,
                  fontSize: 14,
                  backgroundColor: profileAlert.type === 'success' ? '#d4edda' : '#f8d7da',
                  color: profileAlert.type === 'success' ? '#155724' : '#721c24',
                  border: `1px solid ${profileAlert.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
                }}>
                  {profileAlert.msg}
                </div>
              )}

              <form id="formProfile" onSubmit={handleProfileSubmit}>
                <div style={{ marginBottom: 15 }}>
                  <label htmlFor="yourname" style={{ display: 'block', marginBottom: 5, fontWeight: 600 }}>Tên của bạn</label>
                  <input
                    type="text"
                    id="yourname"
                    name="yourname"
                    value={yourname}
                    onChange={(e) => { setYourname(e.target.value); hideProfileFieldError('yourname'); }}
                    style={{
                      width: 300,
                      padding: '6px 12px',
                      fontSize: 14,
                      lineHeight: 1.42857143,
                      color: '#555',
                      backgroundColor: '#fff',
                      border: '1px solid #ccc',
                      borderRadius: 4,
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,.075)',
                      transition: 'border-color ease-in-out .15s, box-shadow ease-in-out .15s',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    title="Nhập tên của bạn:  - Sử dụng để đăng tin"
                  />
                  <label
                    ref={yournameErrorRef}
                    id="yourname-error2"
                    style={{
                      display: profileFieldErrors.yourname ? 'block' : 'none',
                      color: '#a94442',
                      fontSize: 12,
                      marginTop: 5,
                    }}
                  >
                    {profileFieldErrors.yourname}
                  </label>
                </div>

                <div style={{ marginBottom: 15 }}>
                  <label htmlFor="phone" style={{ display: 'block', marginBottom: 5, fontWeight: 600 }}>Số điện thoại</label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); hideProfileFieldError('phone'); }}
                    style={{
                      width: 300,
                      padding: '6px 12px',
                      fontSize: 14,
                      lineHeight: 1.42857143,
                      color: '#555',
                      backgroundColor: '#fff',
                      border: '1px solid #ccc',
                      borderRadius: 4,
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,.075)',
                      transition: 'border-color ease-in-out .15s, box-shadow ease-in-out .15s',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    title="Nhập số điện thoại của bạn:  - Sử dụng để đăng tin"
                  />
                  <label
                    ref={phoneErrorRef}
                    id="phone-error2"
                    style={{
                      display: profileFieldErrors.phone ? 'block' : 'none',
                      color: '#a94442',
                      fontSize: 12,
                      marginTop: 5,
                    }}
                  >
                    {profileFieldErrors.phone}
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  style={{
                    fontWeight: 600,
                    outline: 'none',
                    color: '#fff',
                    textAlign: 'center',
                    borderRadius: 5,
                    border: '1px solid #0097A6',
                    backgroundColor: isSavingProfile ? '#80c8d0' : '#0097A6',
                    height: 40,
                    width: 180,
                    fontSize: 16,
                    cursor: isSavingProfile ? 'not-allowed' : 'pointer',
                    display: 'table-cell',
                    verticalAlign: 'middle',
                    padding: '0 5px',
                  }}
                >
                  {isSavingProfile ? 'Đang lưu...' : 'Lưu'}
                </button>
              </form>
            </div>

            {/* CHANGE PASSWORD FORM */}
            <div style={{
              padding: '15px 0 30px 0',
              borderBottom: 0,
            }} className="block form_block">
              <h3 style={{ margin: '15px 0' }}><strong>Thay đổi mật khẩu</strong></h3>

              {passwordAlert && (
                <div style={{
                  padding: '10px 15px',
                  marginBottom: 15,
                  borderRadius: 5,
                  fontSize: 14,
                  backgroundColor: passwordAlert.type === 'success' ? '#d4edda' : '#f8d7da',
                  color: passwordAlert.type === 'success' ? '#155724' : '#721c24',
                  border: `1px solid ${passwordAlert.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
                }}>
                  {passwordAlert.msg}
                </div>
              )}

              <form id="formPassword" onSubmit={handlePasswordSubmit}>
                <div style={{ marginBottom: 15 }}>
                  <label htmlFor="oldpassword" style={{ display: 'block', marginBottom: 5, fontWeight: 600 }}>Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    id="oldpassword"
                    name="oldpassword"
                    value={oldPassword}
                    onChange={(e) => { setOldPassword(e.target.value); hidePasswordFieldError('oldpassword'); }}
                    placeholder="Mật khẩu"
                    style={{
                      width: 300,
                      padding: '6px 12px',
                      fontSize: 14,
                      lineHeight: 1.42857143,
                      color: '#555',
                      backgroundColor: '#fff',
                      border: '1px solid #ccc',
                      borderRadius: 4,
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,.075)',
                      transition: 'border-color ease-in-out .15s, box-shadow ease-in-out .15s',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    title="Mật khẩu của bạn:  - Mật khẩu gồm 6-20 ký tự - Không nên đặt mật khẩu dễ đoán( abcdef hay 123456... )"
                  />
                  <label
                    ref={oldPasswordErrorRef}
                    id="oldpassword-error2"
                    style={{
                      display: passwordFieldErrors.oldpassword ? 'block' : 'none',
                      color: '#a94442',
                      fontSize: 12,
                      marginTop: 5,
                    }}
                  >
                    {passwordFieldErrors.oldpassword}
                  </label>
                </div>

                <div style={{ marginBottom: 15 }}>
                  <label htmlFor="newpassword" style={{ display: 'block', marginBottom: 5, fontWeight: 600 }}>Mật khẩu mới</label>
                  <input
                    type="password"
                    id="newpassword"
                    name="newpassword"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); hidePasswordFieldError('newpassword'); }}
                    placeholder="Mật khẩu"
                    style={{
                      width: 300,
                      padding: '6px 12px',
                      fontSize: 14,
                      lineHeight: 1.42857143,
                      color: '#555',
                      backgroundColor: '#fff',
                      border: '1px solid #ccc',
                      borderRadius: 4,
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,.075)',
                      transition: 'border-color ease-in-out .15s, box-shadow ease-in-out .15s',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    title="Mật khẩu của bạn:  - Mật khẩu gồm 6-20 ký tự - Không nên đặt mật khẩu dễ đoán( abcdef hay 123456... )"
                  />
                  <label
                    ref={newPasswordErrorRef}
                    id="newpassword-error2"
                    style={{
                      display: passwordFieldErrors.newpassword ? 'block' : 'none',
                      color: '#a94442',
                      fontSize: 12,
                      marginTop: 5,
                    }}
                  >
                    {passwordFieldErrors.newpassword}
                  </label>
                </div>

                <div style={{ marginBottom: 15 }}>
                  <label htmlFor="re-password" style={{ display: 'block', marginBottom: 5, fontWeight: 600 }}>Mật khẩu mới (nhập lại)</label>
                  <input
                    type="password"
                    id="re-password"
                    name="repassword"
                    value={rePassword}
                    onChange={(e) => { setRePassword(e.target.value); hidePasswordFieldError('repassword'); }}
                    placeholder="Mật khẩu"
                    style={{
                      width: 300,
                      padding: '6px 12px',
                      fontSize: 14,
                      lineHeight: 1.42857143,
                      color: '#555',
                      backgroundColor: '#fff',
                      border: '1px solid #ccc',
                      borderRadius: 4,
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,.075)',
                      transition: 'border-color ease-in-out .15s, box-shadow ease-in-out .15s',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    title="Nhắc lại mật khẩu:  - Nhập lại mật khẩu của bạn"
                  />
                  <label
                    ref={rePasswordErrorRef}
                    id="repassword-error2"
                    style={{
                      display: passwordFieldErrors.repassword ? 'block' : 'none',
                      color: '#a94442',
                      fontSize: 12,
                      marginTop: 5,
                    }}
                  >
                    {passwordFieldErrors.repassword}
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSavingPassword}
                  style={{
                    fontWeight: 600,
                    outline: 'none',
                    color: '#fff',
                    textAlign: 'center',
                    borderRadius: 5,
                    border: '1px solid #0097A6',
                    backgroundColor: isSavingPassword ? '#80c8d0' : '#0097A6',
                    height: 40,
                    width: 180,
                    fontSize: 16,
                    cursor: isSavingPassword ? 'not-allowed' : 'pointer',
                    display: 'table-cell',
                    verticalAlign: 'middle',
                    padding: '0 5px',
                  }}
                >
                  {isSavingPassword ? 'Đang lưu...' : 'Lưu'}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div style={{
            flex: '0 0 33.333333%',
            maxWidth: '33.333333%',
            padding: '0 15px',
            boxSizing: 'border-box',
          }} className="content-right">
          </div>
        </div>
      </section>

      {/* Responsive styles */}
      <style jsx>{`
        @media screen and (max-width: 480px) {
          .content-left,
          .content-right {
            flex: 0 0 100% !important;
            max-width: 100% !important;
          }
          .form_block input {
            width: 100% !important;
          }
          .block.description p {
            font-size: 14px;
          }
        }
      `}</style>
    </>
  );
}