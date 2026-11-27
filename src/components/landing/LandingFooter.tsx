import { FOOTER_CONTENT } from '../../data/landingData';

const SOCIAL_ITEMS = [
  {
    name: 'Facebook',
    href: '#top',
    path: 'M14 3.5H11.5C9.57 3.5 8 5.07 8 7V9.5H5.5V13H8V20.5H11.5V13H14L14.5 9.5H11.5V7.2C11.5 6.65 11.95 6.2 12.5 6.2H14V3.5Z',
  },
  {
    name: 'Instagram',
    href: '#top',
    path: 'M7.5 3.5H16.5C18.71 3.5 20.5 5.29 20.5 7.5V16.5C20.5 18.71 18.71 20.5 16.5 20.5H7.5C5.29 20.5 3.5 18.71 3.5 16.5V7.5C3.5 5.29 5.29 3.5 7.5 3.5ZM12 8.75C10.21 8.75 8.75 10.21 8.75 12C8.75 13.79 10.21 15.25 12 15.25C13.79 15.25 15.25 13.79 15.25 12C15.25 10.21 13.79 8.75 12 8.75ZM16.75 6.75C16.2 6.75 15.75 7.2 15.75 7.75C15.75 8.3 16.2 8.75 16.75 8.75C17.3 8.75 17.75 8.3 17.75 7.75C17.75 7.2 17.3 6.75 16.75 6.75Z',
  },
  {
    name: 'X',
    href: '#top',
    path: 'M4.5 4.5L10.3 12.3L4.4 19.5H6.4L11.2 13.6L15.6 19.5H19.6L13.5 11.3L19.1 4.5H17.1L12.6 10L8.5 4.5H4.5Z',
  },
  {
    name: 'LinkedIn',
    href: '#top',
    path: 'M5.5 9V18.5M5.5 5.5V5.6M10 18.5V12.8C10 10.8 11.3 9.5 13.2 9.5C15.1 9.5 16.2 10.7 16.2 12.8V18.5M10 9.5V18.5',
  },
  {
    name: 'YouTube',
    href: '#top',
    path: 'M20.2 8.1C20 7.1 19.2 6.3 18.2 6.1C16.4 5.7 12 5.7 12 5.7C12 5.7 7.6 5.7 5.8 6.1C4.8 6.3 4 7.1 3.8 8.1C3.5 9.8 3.5 12 3.5 12C3.5 12 3.5 14.2 3.8 15.9C4 16.9 4.8 17.7 5.8 17.9C7.6 18.3 12 18.3 12 18.3C12 18.3 16.4 18.3 18.2 17.9C19.2 17.7 20 16.9 20.2 15.9C20.5 14.2 20.5 12 20.5 12C20.5 12 20.5 9.8 20.2 8.1ZM10.2 14.6V9.4L14.8 12L10.2 14.6Z',
  },
] as const;

/**
 * Deep Highland Emerald landing footer with quick navigation, social channels, and legal strip.
 */
export function LandingFooter() {
  return (
    <footer className="bg-brand-forest-dark text-white">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-16 lg:py-14">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-3 rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <img
              src="/assets/logo-coffeefed.png"
              alt="CoffeeFed Care"
              width={40}
              height={40}
              className="h-10 w-10 rounded-[10px] border border-white/20 object-cover"
            />
            <span className="text-[18px] font-bold tracking-[-0.015em] text-white">
              CoffeeFed Care
            </span>
          </a>

          <nav aria-label="Liên kết nhanh cuối trang" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {FOOTER_CONTENT.quickLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-mint-hero transition-colors duration-150 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            {SOCIAL_ITEMS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                aria-label={item.name}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] text-mint-hero transition-colors duration-150 hover:bg-white/10 hover:text-white"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d={item.path}
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col-reverse items-start justify-between gap-4 border-t border-white/15 pt-6 text-[14px] text-mint-hero sm:flex-row sm:items-center">
          <p>{FOOTER_CONTENT.copyright}</p>
          <div className="flex flex-wrap items-center gap-6">
            {FOOTER_CONTENT.legalLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="inline-flex min-h-[44px] items-center text-mint-hero underline-offset-4 transition-colors duration-150 hover:text-white hover:underline"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
