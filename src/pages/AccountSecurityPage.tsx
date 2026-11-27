import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PortalLayout } from '../components/layout/PortalLayout';
import { SettingsHeader } from '../components/layout/SettingsHeader';
import {
  loadManagerProfile,
  saveManagerProfile,
  type ManagerProfile,
} from '../data/managerProfile';

/**
 * HTX Portal Screen 4 — Tài khoản cá nhân & Mật khẩu (Figma node 463:4963, 1440×1024).
 */
export function AccountSecurityPage() {
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ManagerProfile>(() => loadManagerProfile());
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  useEffect(() => {
    document.title = 'Tài khoản cá nhân & Mật khẩu — CoffeeFed Care';
  }, []);

  const handleAvatarChange = (file: File | null) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setAvatarError('Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG hoặc PNG.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Dung lượng ảnh vượt quá giới hạn tối đa 2 MB.');
      return;
    }
    setAvatarError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfile((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile.fullName.trim() || !profile.email.trim() || !profile.phone.trim()) {
      setProfileFeedback({
        type: 'error',
        text: 'Vui lòng điền đầy đủ Họ tên, Email và Số điện thoại (*).',
      });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
      setProfileFeedback({
        type: 'error',
        text: 'Địa chỉ Email người đại diện chưa đúng định dạng.',
      });
      return;
    }
    const cleaned = {
      ...profile,
      fullName: profile.fullName.trim(),
      email: profile.email.trim(),
      phone: profile.phone.trim(),
    };
    saveManagerProfile(cleaned);
    setProfile(cleaned);
    setProfileFeedback({
      type: 'success',
      text: 'Đã lưu thay đổi thông tin cá nhân.',
    });
  };

  const handleCancelProfile = () => {
    setProfile(loadManagerProfile());
    setAvatarError(null);
    setProfileFeedback(null);
  };

  const handlePasswordUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Vui lòng nhập mật khẩu hiện tại.',
      });
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(newPassword)) {
      setPasswordFeedback({
        type: 'error',
        text: 'Mật khẩu mới phải tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Xác nhận mật khẩu mới chưa khớp.',
      });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordFeedback({
      type: 'success',
      text: 'Đã cập nhật mật khẩu. Bạn sẽ cần đăng nhập lại sau khi đổi mật khẩu.',
    });
  };

  return (
    <PortalLayout activeNav="settings" canvas="slate">
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[30px] pb-[24px] lg:px-[32px]">
        <SettingsHeader
          subtitle="Cập nhật hồ sơ người đại diện và bảo vệ tài khoản của bạn."
          activeTab="account"
        />

        {/* 2-Column Content Grid */}
        <div className="mt-[24px] grid grid-cols-1 gap-[24px] xl:grid-cols-[minmax(0,636fr)_minmax(0,456fr)]">
          {/* Left Card: Thông tin cá nhân */}
          <section
            aria-labelledby="personal-info-heading"
            className="flex flex-col rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[24px]"
          >
            <h2
              id="personal-info-heading"
              className="text-[18px] font-semibold leading-[27px] text-portal-ink"
            >
              Thông tin cá nhân
            </h2>
            <p className="mt-[4px] text-[13px] font-normal leading-[20px] text-ink-muted">
              Thông tin liên hệ của người đại diện hợp tác xã.
            </p>

            <form id="personal-profile-form" onSubmit={handleSaveProfile} noValidate>
              {/* Avatar Upload Row */}
              <div className="mt-[22px] flex items-start gap-[24px]">
                <img
                  src={profile.avatarUrl || '/assets/portal/avatar-manager-88.png'}
                  alt={profile.fullName}
                  width={88}
                  height={88}
                  className="mt-[3px] h-[88px] w-[88px] shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold leading-[21px] text-portal-ink">
                    Ảnh đại diện
                  </p>
                  <div className="mt-[11px] flex flex-wrap items-center gap-[18px]">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      className="sr-only"
                      onChange={(e) => handleAvatarChange(e.target.files?.[0] ?? null)}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="inline-flex h-[44px] w-[174px] cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-white text-[14px] font-semibold leading-[1.5] text-portal-ink transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                    >
                      Thay ảnh đại diện
                    </button>
                    <span className="text-[12px] font-normal leading-[18px] text-ink-muted">
                      JPG, PNG · Tối đa 2 MB
                    </span>
                  </div>
                  {avatarError && (
                    <p role="alert" className="mt-1 text-[12px] text-[#b91c1c]">
                      {avatarError}
                    </p>
                  )}
                </div>
              </div>

              {/* Personal Fields */}
              <div className="mt-[40px] space-y-[24px]">
                <div>
                  <label
                    htmlFor="account-full-name"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Họ tên người đại diện *
                  </label>
                  <input
                    id="account-full-name"
                    type="text"
                    value={profile.fullName}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="account-email"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Email *
                  </label>
                  <input
                    id="account-email"
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="account-phone"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Số điện thoại *
                  </label>
                  <input
                    id="account-phone"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] tabular-nums text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>
              </div>

              {/* Helper Notice Box (463:5045) */}
              <div className="mt-[40px] rounded-[8px] bg-canvas px-[16px] pt-[14px] pb-[14px] sm:h-[94px]">
                <p className="text-[14px] font-medium leading-[21px] text-portal-ink">
                  Thông tin liên hệ luôn được cập nhật
                </p>
                <p className="mt-[5px] text-[13px] font-normal leading-[20px] text-ink-muted">
                  <span className="block">
                    Email và số điện thoại được dùng để nhận thông báo,
                  </span>
                  <span className="block">
                    khôi phục tài khoản và liên hệ công việc.
                  </span>
                </p>
              </div>
            </form>
          </section>

          {/* Right Column */}
          <div className="flex flex-col gap-[20px]">
            {/* Top Card: Đổi mật khẩu */}
            <section
              aria-labelledby="change-password-heading"
              className="rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[20px]"
            >
              <h2
                id="change-password-heading"
                className="text-[18px] font-semibold leading-[27px] text-portal-ink"
              >
                Đổi mật khẩu
              </h2>
              <p className="mt-[4px] text-[13px] font-normal leading-[20px] text-ink-muted">
                Dùng mật khẩu riêng để bảo vệ tài khoản.
              </p>

              <form onSubmit={handlePasswordUpdate} noValidate className="mt-[25px]">
                <div>
                  <label
                    htmlFor="pwd-current"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Mật khẩu hiện tại
                  </label>
                  <input
                    id="pwd-current"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu hiện tại"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <div className="mt-[20px]">
                  <label
                    htmlFor="pwd-new"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Mật khẩu mới
                  </label>
                  <input
                    id="pwd-new"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Nhập mật khẩu mới"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                  <p className="mt-[7px] text-[12px] font-normal leading-[18px] text-ink-muted">
                    Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số.
                  </p>
                </div>

                <div className="mt-[19px]">
                  <label
                    htmlFor="pwd-confirm"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    id="pwd-confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-[28px] inline-flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[8px] border border-border-control bg-primary text-[14px] font-semibold leading-[1.5] text-[#043e2e] transition-colors duration-150 hover:bg-[#0ea572] active:bg-[#0c9668] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cập nhật mật khẩu
                </button>

                <p
                  role={passwordFeedback ? 'status' : undefined}
                  className={`mt-[14px] text-[12px] leading-[18px] ${passwordFeedback?.type === 'error'
                    ? 'font-medium text-[#b91c1c]'
                    : passwordFeedback?.type === 'success'
                      ? 'font-medium text-brand-deep'
                      : 'font-normal text-ink-muted'
                    }`}
                >
                  {passwordFeedback?.text ?? 'Bạn sẽ cần đăng nhập lại sau khi đổi mật khẩu.'}
                </p>
              </form>
            </section>

            {/* Bottom Card: Vai trò & Quyền quản lý */}
            <section
              aria-labelledby="role-info-heading"
              className="rounded-[8px] bg-[#ecfdf5] px-[24px] pt-[18px] pb-[20px] text-brand-deep"
            >
              <h2
                id="role-info-heading"
                className="text-[16px] font-semibold leading-[24px]"
              >
                Tài khoản quản lý HTX
              </h2>
              <p className="mt-[10px] text-[13px] font-normal leading-[20px]">
                <span className="block">Người đại diện · HTX Cà phê Hòa Phú</span>
                <span className="block">Vai trò được Quản trị vận hành cấp quyền.</span>
              </p>
            </section>
          </div>
        </div>

        {/* Bottom Save/Cancel Action Bar (463:5067) */}
        <footer className="mt-[24px] flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-white px-[23px] py-4 sm:h-[80px] sm:flex-row sm:items-center sm:justify-between sm:py-0">
          <div>
            <p
              role={profileFeedback ? 'status' : undefined}
              className={`text-[13px] font-medium leading-[20px] ${profileFeedback?.type === 'error'
                ? 'text-[#b91c1c]'
                : profileFeedback?.type === 'success'
                  ? 'text-brand-deep'
                  : 'text-portal-ink'
                }`}
            >
              {profileFeedback?.text ?? 'Lưu thay đổi cho thông tin cá nhân.'}
            </p>
            <p className="mt-[3px] text-[12px] font-normal leading-[18px] text-ink-muted">
              Mật khẩu được cập nhật riêng tại mục Đổi mật khẩu.
            </p>
          </div>

          <div className="flex items-center gap-[16px]">
            <button
              type="button"
              onClick={handleCancelProfile}
              className="inline-flex h-[44px] w-[100px] cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-white text-[14px] font-semibold leading-[1.5] text-portal-ink transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="personal-profile-form"
              className="inline-flex h-[44px] w-[178px] cursor-pointer items-center justify-center rounded-[8px] border border-border-control bg-primary text-[14px] font-semibold leading-[1.5] text-[#043e2e] transition-colors duration-150 hover:bg-[#0ea572] active:bg-[#0c9668] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Lưu thay đổi
            </button>
          </div>
        </footer>
      </main>
    </PortalLayout>
  );
}
