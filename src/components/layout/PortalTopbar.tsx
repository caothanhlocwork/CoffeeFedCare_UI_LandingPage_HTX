import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface PortalTopbarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onOpenMobileMenu?: () => void;
}

/**
 * Shared 52px top bar across HTX Portal pages.
 */
export function PortalTopbar({
  searchValue = '',
  onSearchChange,
  onOpenMobileMenu,
}: PortalTopbarProps) {
  void searchValue;
  void onSearchChange;

  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="relative z-20 flex h-[52px] w-full shrink-0 items-center justify-between border-b border-border-subtle bg-white px-4 lg:px-[24px]">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu điều hướng"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle text-portal-ink lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M3 5H17M3 10H17M3 15H17"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <div className="ml-4 flex shrink-0 items-center">
        <Link
          to="/settings"
          className="hidden text-[14px] font-medium leading-[1.5] text-ink-muted transition-colors duration-150 hover:text-brand-deep md:inline-block"
        >
          HTX Cà phê Hòa Phú
        </Link>

        {/* Notifications */}
        <div className="relative ml-3 md:ml-[16px]">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Thông báo (chưa đọc)"
            className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/portal/icon-notifications.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <img
              src="/assets/portal/icon-unread-dot.svg"
              alt=""
              aria-hidden="true"
              className="absolute right-[4px] top-[3px] block max-w-none"
            />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[300px] rounded-[12px] border border-border-subtle bg-white p-4 shadow-[0_12px_36px_rgba(5,46,31,0.08)]">
              <p className="text-[14px] font-semibold text-portal-ink">Thông báo mới</p>
              <ul className="mt-2 space-y-2 text-[13px] text-ink-muted">
                <li className="rounded-[8px] bg-[#fef2f2] px-3 py-2 text-portal-ink">
                  Cảnh báo khẩn cấp: Gỉ sắt lá cà phê tại Vùng 12.
                </li>
                <li className="rounded-[8px] bg-canvas px-3 py-2">
                  Có 12 yêu cầu tham gia HTX đang chờ duyệt.
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="mx-2 h-[22px] w-px bg-border-subtle md:mx-[14px]" aria-hidden="true" />

        {/* Profile chip */}
        <div className="relative flex items-center">
          <Link
            to="/settings/account"
            className="flex items-center gap-[10px] rounded-[8px] py-0.5 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/portal/avatar-manager.png"
              alt="Nguyễn Văn Hùng"
              width={32}
              height={32}
              className="h-[32px] w-[32px] shrink-0 rounded-full object-cover"
            />
            <span className="hidden text-left sm:block">
              <span className="block text-[14px] font-semibold leading-[1.4] text-portal-ink">
                Nguyễn Văn Hùng
              </span>
              <span className="block text-[12px] font-normal leading-[1.4] text-ink-muted">
                Quản lý hợp tác xã
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="Mở menu tài khoản"
            className="ml-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/portal/icon-chevron-20.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-[210px] rounded-[12px] border border-border-subtle bg-white py-2 shadow-[0_12px_36px_rgba(5,46,31,0.08)]">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="block w-full cursor-pointer px-4 py-2 text-left text-[14px] text-portal-ink hover:bg-canvas"
              >
                Thông tin HTX
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings/account');
                }}
                className="block w-full cursor-pointer px-4 py-2 text-left text-[14px] text-portal-ink hover:bg-canvas"
              >
                Tài khoản cá nhân
              </button>
              <hr className="my-1 border-0 border-t border-[#edf2ef]" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/login');
                }}
                className="block w-full cursor-pointer px-4 py-2 text-left text-[14px] font-medium text-[#b91c1c] hover:bg-[#fef2f2]"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
