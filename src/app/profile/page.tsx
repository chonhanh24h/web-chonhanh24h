'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import styles from './profile.module.css';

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
        setProfileAlert({ type: 'success', msg: res.data.msg || 'Cập nhật thông tin thành công!' });
        setProfile((prev: any) => ({ ...prev, name: yourname.trim(), phone: phone.trim() }));
      } else {
        if (res.data?.type === 1) {
          if (res.data.yourname) showProfileFieldError('yourname', res.data.yourname);
          if (res.data.phone) showProfileFieldError('phone', res.data.phone);
        } else {
          setProfileAlert({ type: 'error', msg: res.data?.msg || 'Cập nhật thất bại' });
        }
      }
    } catch (err: any) {
      console.error(err);
      setProfileAlert({
        type: 'error',
        msg: err.response?.data?.msg || err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật thông tin.',
      });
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
        } else {
          setPasswordAlert({ type: 'error', msg: res.data?.msg || 'Đổi mật khẩu thất bại' });
        }
      }
    } catch (err: any) {
      console.error(err);
      setPasswordAlert({
        type: 'error',
        msg: err.response?.data?.msg || err.response?.data?.message || 'Có lỗi xảy ra khi đổi mật khẩu.',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <i className="fa fa-spinner fa-spin fa-3x text-teal"></i>
        <p className="text-gray-500 text-sm">Đang tải thông tin tài khoản...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      {/* HEADER: title-ads */}
      <header id="title-ads" className={styles.titleAds}>
        <h1>Thông tin tài khoản</h1>
      </header>

      {/* CONTENT: content-t1 */}
      <section className={styles.contentSection}>
        <div className="row">
          {/* LEFT COLUMN */}
          <div className="col-lg-8 col-md-8 col-sm-12 col-xs-12">
            {/* DESCRIPTION BLOCK */}
            <div className={styles.blockDescription}>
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
            <div className={styles.formBlock}>
              <h3>
                <i className={`fa fa-user ${styles.headingIcon}`}></i>
                <span>Thông tin cá nhân</span>
              </h3>

              {profileAlert && (
                <div className={profileAlert.type === 'success' ? styles.alertSuccess : styles.alertDanger}>
                  <i className={`fa ${profileAlert.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                  <span>{profileAlert.msg}</span>
                </div>
              )}

              <form id="formProfile" onSubmit={handleProfileSubmit}>
                <div className={styles.formGroup}>
                  <label htmlFor="email">Email</label>
                  <input
                    type="text"
                    id="email"
                    name="email"
                    disabled
                    value={profile?.email || user.email || ''}
                    className={`${styles.formInput} ${styles.formInputDisabled}`}
                  />
                  <span className={styles.helperText}>Email không thể thay đổi</span>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="yourname">
                    Tên của bạn <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="text"
                    id="yourname"
                    name="yourname"
                    value={yourname}
                    onChange={(e) => {
                      setYourname(e.target.value);
                      hideProfileFieldError('yourname');
                    }}
                    placeholder="Nhập họ và tên"
                    className={`${styles.formInput} ${profileFieldErrors.yourname ? styles.inputError : ''}`}
                  />
                  {profileFieldErrors.yourname && (
                    <span className={styles.fieldError}>{profileFieldErrors.yourname}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="phone">
                    Số điện thoại <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      hideProfileFieldError('phone');
                    }}
                    placeholder="Nhập số điện thoại"
                    className={`${styles.formInput} ${profileFieldErrors.phone ? styles.inputError : ''}`}
                  />
                  {profileFieldErrors.phone && (
                    <span className={styles.fieldError}>{profileFieldErrors.phone}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className={styles.btnSave}
                >
                  {isSavingProfile && <i className="fa fa-spinner fa-spin"></i>}
                  <span>{isSavingProfile ? 'Đang lưu...' : 'Lưu'}</span>
                </button>
              </form>
            </div>

            {/* PASSWORD FORM */}
            <div className={styles.formBlock}>
              <h3>
                <i className={`fa fa-lock ${styles.headingIcon}`}></i>
                <span>Thay đổi mật khẩu</span>
              </h3>

              {passwordAlert && (
                <div className={passwordAlert.type === 'success' ? styles.alertSuccess : styles.alertDanger}>
                  <i className={`fa ${passwordAlert.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                  <span>{passwordAlert.msg}</span>
                </div>
              )}

              <form id="formPassword" onSubmit={handlePasswordSubmit}>
                <div className={styles.formGroup}>
                  <label htmlFor="oldpassword">
                    Mật khẩu hiện tại <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="password"
                    id="oldpassword"
                    name="oldpassword"
                    value={oldPassword}
                    onChange={(e) => {
                      setOldPassword(e.target.value);
                      hidePasswordFieldError('oldpassword');
                    }}
                    placeholder="Nhập mật khẩu hiện tại"
                    className={`${styles.formInput} ${passwordFieldErrors.oldpassword ? styles.inputError : ''}`}
                  />
                  {passwordFieldErrors.oldpassword && (
                    <span className={styles.fieldError}>{passwordFieldErrors.oldpassword}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="newpassword">
                    Mật khẩu mới <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="password"
                    id="newpassword"
                    name="newpassword"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      hidePasswordFieldError('newpassword');
                    }}
                    placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                    className={`${styles.formInput} ${passwordFieldErrors.newpassword ? styles.inputError : ''}`}
                  />
                  {passwordFieldErrors.newpassword && (
                    <span className={styles.fieldError}>{passwordFieldErrors.newpassword}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="re-password">
                    Mật khẩu mới (nhập lại) <span className={styles.requiredStar}>*</span>
                  </label>
                  <input
                    type="password"
                    id="re-password"
                    name="repassword"
                    value={rePassword}
                    onChange={(e) => {
                      setRePassword(e.target.value);
                      hidePasswordFieldError('repassword');
                    }}
                    placeholder="Nhập lại mật khẩu mới"
                    className={`${styles.formInput} ${passwordFieldErrors.repassword ? styles.inputError : ''}`}
                  />
                  {passwordFieldErrors.repassword && (
                    <span className={styles.fieldError}>{passwordFieldErrors.repassword}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSavingPassword}
                  className={styles.btnSave}
                >
                  {isSavingPassword && <i className="fa fa-spinner fa-spin"></i>}
                  <span>{isSavingPassword ? 'Đang lưu...' : 'Lưu'}</span>
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="col-lg-4 col-md-4 col-sm-12 col-xs-12">
            <div className={styles.sideCard}>
              <div className={styles.sideCardHeader}>
                <div className={styles.userAvatar}>
                  {(profile?.name || user.name || user.email || 'U').charAt(0).toUpperCase()}
                </div>
                <div className={styles.userInfo}>
                  <h4>{profile?.name || user.name || 'Người dùng'}</h4>
                  <p>{profile?.email || user.email}</p>
                </div>
              </div>

              <ul className={styles.sideMenu}>
                <li className={styles.sideMenuItem}>
                  <Link href="/tai-khoan/tin-dang-cua-toi" className={styles.sideMenuLink}>
                    <span><i className="fa fa-list-alt"></i> Tin đăng của tôi</span>
                    <i className="fa fa-angle-right"></i>
                  </Link>
                </li>
                <li className={styles.sideMenuItem}>
                  <Link href="/tai-khoan/tin-yeu-thich" className={styles.sideMenuLink}>
                    <span><i className="fa fa-heart"></i> Tin yêu thích</span>
                    <i className="fa fa-angle-right"></i>
                  </Link>
                </li>
                <li className={styles.sideMenuItem}>
                  <Link href="/dang-tin" className={styles.sideMenuLink}>
                    <span><i className="fa fa-camera"></i> Đăng tin mới</span>
                    <i className="fa fa-angle-right"></i>
                  </Link>
                </li>
              </ul>
            </div>

            <div className={styles.securityTips}>
              <h4><i className="fa fa-shield"></i> Lưu ý bảo mật</h4>
              <ul>
                <li>
                  <i className="fa fa-check-circle"></i>
                  <span>Không chia sẻ mật khẩu tài khoản cho bất kỳ ai.</span>
                </li>
                <li>
                  <i className="fa fa-check-circle"></i>
                  <span>Nên đổi mật khẩu định kỳ để nâng cao an toàn tài khoản.</span>
                </li>
                <li>
                  <i className="fa fa-check-circle"></i>
                  <span>Cập nhật số điện thoại chính xác để liên hệ mua bán thuận tiện.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="clearfix"></div>
      </section>
    </>
  );
}
