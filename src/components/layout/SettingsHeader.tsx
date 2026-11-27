import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface SettingsHeaderProps {
  subtitle: string;
  activeTab: 'coop' | 'account';
  rightSlot?: ReactNode;
}

/**
 * Shared header and 2-tab bar across HTX settings screens (463:4680, 463:4816, 463:4963).
 */
export function SettingsHeader({
  subtitle,
  activeTab,
  rightSlot,
}: SettingsHeaderProps) {
  return (
    <header className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold leading-[1.3] text-portal-ink">
            Thông tin HTX &amp; Cài đặt
          </h1>
          <p className="mt-[3px] text-[14px] font-normal leading-[1.5] text-ink-muted">
            {subtitle}
          </p>
        </div>
        {rightSlot && <div className="sm:pt-[4px]">{rightSlot}</div>}
      </div>

      <nav
        aria-label="Mục cài đặt"
        className="mt-[24px] flex items-center gap-[32px] border-b border-border-subtle"
      >
        <Link
          to="/settings"
          aria-current={activeTab === 'coop' ? 'page' : undefined}
          className={`relative w-[220px] pb-[14px] text-[14px] leading-[1.5] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
            activeTab === 'coop'
              ? 'font-semibold text-brand-deep'
              : 'font-medium text-ink-muted hover:text-portal-ink'
          }`}
        >
          Thông tin Hợp tác xã
          {activeTab === 'coop' && (
            <span className="absolute left-0 -bottom-px h-[3px] w-full bg-primary" />
          )}
        </Link>

        <Link
          to="/settings/account"
          aria-current={activeTab === 'account' ? 'page' : undefined}
          className={`relative pb-[14px] text-[14px] leading-[1.5] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
            activeTab === 'account'
              ? 'font-semibold text-brand-deep'
              : 'font-medium text-ink-muted hover:text-portal-ink'
          }`}
        >
          Tài khoản cá nhân &amp; Mật khẩu
          {activeTab === 'account' && (
            <span className="absolute left-0 -bottom-px h-[3px] w-full bg-primary" />
          )}
        </Link>
      </nav>
    </header>
  );
}
