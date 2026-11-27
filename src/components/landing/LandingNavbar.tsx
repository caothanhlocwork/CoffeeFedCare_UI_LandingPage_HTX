import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV_BENEFITS_DROPDOWN, NAV_PRIMARY_LINKS } from '../../data/landingData';

/**
 * Sticky landing navigation bar with accessible dropdown, active press states,
 * and a 44px-safe responsive mobile menu.
 */
export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-surface transition-[border-color,box-shadow] duration-200 ${
        scrolled
          ? 'border-border-subtle shadow-[var(--shadow-nav-scrolled)]'
          : 'border-border-subtle'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-16">
        <a
          href="#top"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-3 rounded-[8px] pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
        >
          <img
            src="/assets/logo-coffeefed.png"
            alt="Logo CoffeeFed Care"
            width={38}
            height={38}
            className="h-[38px] w-[38px] shrink-0 rounded-[10px] border border-border-subtle object-cover"
          />
          <span className="text-[18px] font-bold tracking-[-0.015em] text-brand-forest-dark">
            CoffeeFed Care
          </span>
        </a>

        <nav aria-label="Điều hướng trang chủ" className="hidden items-center gap-7 lg:flex">
          {NAV_PRIMARY_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="landing-nav-link inline-flex min-h-[44px] items-center text-[15px] font-medium text-ink-primary hover:text-primary-solid"
            >
              {item.label}
            </a>
          ))}

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="landing-nav-link inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-[15px] font-medium text-ink-primary hover:text-primary-solid"
            >
              <span>Lợi ích</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={`transition-transform duration-200 ease-[var(--ease-out-expo)] ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              >
                <path
                  d="M4 6L8 10L12 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                aria-label="Khám phá lợi ích CoffeeFed Care"
                className="absolute left-0 top-full mt-2 w-[320px] origin-top rounded-[14px] border border-border-subtle bg-surface p-2 shadow-[var(--shadow-card-hover)]"
              >
                {NAV_BENEFITS_DROPDOWN.map((entry) => (
                  <a
                    key={entry.href}
                    href={entry.href}
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    className="block rounded-[10px] px-3.5 py-2.5 transition-colors duration-150 hover:bg-surface-tinted"
                  >
                    <span className="block text-[14px] font-semibold text-ink-primary">
                      {entry.label}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-[1.45] text-ink-body">
                      {entry.description}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="landing-btn inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-border-control bg-surface px-4 text-[14px] font-semibold text-ink-primary hover:border-border-interactive hover:bg-surface-tinted"
          >
            Đăng nhập
          </Link>
          <Link
            to="/register"
            className="landing-btn inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-primary-solid px-4 text-[14px] font-semibold text-white hover:bg-brand-deep"
          >
            Đăng ký
          </Link>
        </div>

        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="landing-mobile-menu"
          aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="landing-btn inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-border-control bg-surface text-ink-primary hover:bg-surface-tinted lg:hidden"
        >
          {mobileMenuOpen ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3 5.5H17M3 10H17M3 14.5H17"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          id="landing-mobile-menu"
          className="border-t border-border-subtle bg-surface px-5 pb-5 pt-3 shadow-[var(--shadow-card-hover)] lg:hidden"
        >
          <nav aria-label="Menu di động" className="flex flex-col gap-1">
            {[
              { label: 'Số liệu', href: '#so-lieu' },
              { label: 'Tính năng', href: '#tinh-nang' },
              { label: 'Quy trình', href: '#quy-trinh' },
              { label: 'Lợi ích', href: '#loi-ich' },
              { label: 'Đánh giá', href: '#danh-gia' },
              { label: 'So sánh', href: '#so-sanh' },
              { label: 'Hỏi đáp', href: '#hoi-dap' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-[8px] px-3 text-[15px] font-medium text-ink-primary hover:bg-surface-tinted"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-border-subtle pt-4">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="landing-btn flex min-h-[44px] w-full items-center justify-center rounded-[8px] border border-border-control bg-surface px-4 text-[15px] font-semibold text-ink-primary"
            >
              Đăng nhập
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="landing-btn flex min-h-[44px] w-full items-center justify-center rounded-[8px] bg-primary-solid px-4 text-[15px] font-semibold text-white"
            >
              Đăng ký tài khoản HTX
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
