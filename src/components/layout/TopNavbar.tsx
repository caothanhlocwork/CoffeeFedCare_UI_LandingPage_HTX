import type { ReactNode } from 'react';
import { BrandLogo } from '../ui/BrandLogo';

export interface TopNavTab {
  id: string;
  label: string;
  active?: boolean;
  widthClass?: string;
  onClick?: () => void;
}

interface TopNavbarProps {
  tabs?: TopNavTab[];
  rightSlot?: ReactNode;
}

/**
 * Shared 80px top navigation bar used by onboarding/registration screens.
 */
export function TopNavbar({ tabs = [], rightSlot }: TopNavbarProps) {
  return (
    <header className="relative h-[80px] w-full overflow-hidden border-b border-border-subtle bg-white">
      <div className="relative mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-0">
        <div className="flex items-center lg:pl-[42px]">
          <BrandLogo size={97} />
        </div>
        {tabs.length > 0 && (
          <nav
            aria-label="Điều hướng chính"
            className="hidden h-full items-center gap-[44px] md:flex lg:absolute lg:inset-y-0 lg:left-[454px]"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                className={`relative flex h-full cursor-pointer items-center justify-center text-[14px] leading-[1.5] transition-colors duration-150 ${
                  tab.widthClass ?? ''
                } ${
                  tab.active
                    ? 'font-semibold text-brand-deep'
                    : 'font-medium text-ink-muted hover:text-[#142e26]'
                }`}
              >
                {tab.label}
                {tab.active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-primary" />
                )}
              </button>
            ))}
          </nav>
        )}
        <div className="flex items-center lg:pr-[48px]">{rightSlot}</div>
      </div>
    </header>
  );
}
