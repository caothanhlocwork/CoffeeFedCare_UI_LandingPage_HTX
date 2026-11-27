import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  COMPARISON_SECTION,
  CTA_SECTION,
  FAQ_SECTION,
  TESTIMONIALS_SECTION,
} from '../../data/landingData';

function StarRatingRow() {
  return (
    <div className="flex items-center gap-1 text-accent-roast" aria-label="Đánh giá 5 trên 5 sao">
      {Array.from({ length: 5 }).map((_, index) => (
        <svg key={index} width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 1.5L9.9 5.35L14.15 5.97L11.08 8.96L11.8 13.2L8 11.2L4.2 13.2L4.92 8.96L1.85 5.97L6.1 5.35L8 1.5Z" />
        </svg>
      ))}
    </div>
  );
}

function StatusMark({ kind, label }: { kind: 'check' | 'cross'; label: string }) {
  if (kind === 'check') {
    return (
      <span className="inline-flex items-center gap-2 font-semibold text-primary-solid">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="9" fill="#d1fae5" />
          <path
            d="M6.2 10.2L8.8 12.8L13.9 7.6"
            stroke="#047857"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-[14px]">{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 font-medium text-ink-body">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="#edf2ef" />
        <path
          d="M7 7L13 13M13 7L7 13"
          stroke="#52635a"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[14px]">{label}</span>
    </span>
  );
}

/**
 * Sections #danh-gia (Testimonials), CTA Band, #hoi-dap (FAQ), and #so-sanh (Comparison).
 */
export function LandingSocialProofAndFaq() {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_SECTION.items[0].id);

  return (
    <>
      <section id="danh-gia" className="scroll-mt-[84px] bg-surface py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-16">
          <div className="max-w-[680px]">
            <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink-primary sm:text-[38px] lg:text-[42px]">
              {TESTIMONIALS_SECTION.heading}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-ink-body sm:text-[17px]">
              {TESTIMONIALS_SECTION.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {TESTIMONIALS_SECTION.items.map((item) => (
              <article
                key={item.id}
                className="landing-card flex flex-col justify-between rounded-[16px] border border-border-subtle bg-surface p-7 shadow-[var(--shadow-card-subtle)]"
              >
                <div>
                  <StarRatingRow />
                  <blockquote className="mt-5 text-[16px] leading-[1.65] text-ink-primary">
                    {item.quote}
                  </blockquote>
                </div>

                <div className="mt-6 flex items-center gap-3.5 border-t border-border-subtle pt-5">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-forest-dark text-[14px] font-bold text-white"
                  >
                    {item.initials}
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold text-ink-primary">{item.name}</p>
                    <p className="text-[13px] text-ink-body">{item.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-label="Đăng ký dùng thử CoffeeFed Care"
        className="relative overflow-hidden bg-surface-dark py-16 sm:py-20"
      >
        <img
          src="/assets/coffee-farm-bg.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#043e2e]/95 to-[#052e22]/90"
        />

        <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-16">
          <div className="max-w-[680px]">
            <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-white sm:text-[38px] lg:text-[42px]">
              {CTA_SECTION.heading}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-mint-hero sm:text-[17px]">
              {CTA_SECTION.subtitle}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              to={CTA_SECTION.primaryCta.to}
              className="landing-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-white px-6 text-[15px] font-semibold text-brand-forest-dark hover:bg-mint-soft sm:w-auto"
            >
              {CTA_SECTION.primaryCta.label}
            </Link>
            <Link
              to={CTA_SECTION.secondaryCta.to}
              className="landing-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] border border-white/55 bg-white/10 px-6 text-[15px] font-semibold text-white hover:bg-white/20 sm:w-auto"
            >
              {CTA_SECTION.secondaryCta.label}
            </Link>
          </div>
        </div>
      </section>

      <section id="hoi-dap" className="scroll-mt-[84px] bg-surface py-16 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-16">
          <div className="lg:col-span-5">
            <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink-primary sm:text-[38px] lg:text-[42px]">
              {FAQ_SECTION.heading}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-ink-body sm:text-[17px]">
              {FAQ_SECTION.subtitle}
            </p>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {FAQ_SECTION.items.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-[14px] border border-border-subtle bg-surface transition-colors duration-150"
                >
                  <h3>
                    <button
                      type="button"
                      id={`faq-btn-${faq.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[16px] font-semibold text-ink-primary hover:bg-surface-tinted sm:px-6"
                    >
                      <span>{faq.question}</span>
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                        className={`shrink-0 text-primary-solid transition-transform duration-200 ease-[var(--ease-out-expo)] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      >
                        <path
                          d="M5 7.5L10 12.5L15 7.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${faq.id}`}
                      role="region"
                      aria-labelledby={`faq-btn-${faq.id}`}
                      className="border-t border-border-subtle px-5 py-4 text-[15px] leading-[1.65] text-ink-body sm:px-6"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="so-sanh"
        className="scroll-mt-[84px] border-t border-border-subtle bg-surface-tinted py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-16">
          <div className="mx-auto max-w-[640px] text-center">
            <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink-primary sm:text-[38px] lg:text-[42px]">
              {COMPARISON_SECTION.heading}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-ink-body sm:text-[17px]">
              {COMPARISON_SECTION.subtitle}
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-[920px] overflow-hidden rounded-[18px] border border-border-subtle bg-surface shadow-[var(--shadow-card-subtle)]">
            <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)] border-b border-border-subtle text-[13px] font-bold sm:text-[15px]">
              <div className="px-4 py-4 text-ink-primary sm:px-6">Tiêu chí</div>
              <div className="bg-surface-mint px-3 py-4 text-center text-brand-forest-dark sm:px-6">
                {COMPARISON_SECTION.coffeeFedLabel}
              </div>
              <div className="px-3 py-4 text-center text-ink-body sm:px-6">
                {COMPARISON_SECTION.traditionalLabel}
              </div>
            </div>

            {COMPARISON_SECTION.rows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)] items-center border-b border-border-subtle last:border-b-0"
              >
                <div className="px-4 py-4 text-[14px] font-medium text-ink-primary sm:px-6 sm:text-[15px]">
                  {row.feature}
                </div>
                <div className="flex h-full items-center justify-center bg-surface-mint px-3 py-4 text-center sm:px-6">
                  {row.coffeeFed.type === 'text' ? (
                    <span className="text-[14px] font-bold text-brand-forest-dark sm:text-[15px]">
                      {row.coffeeFed.value}
                    </span>
                  ) : (
                    <StatusMark kind={row.coffeeFed.type} label={row.coffeeFed.label} />
                  )}
                </div>
                <div className="flex h-full items-center justify-center px-3 py-4 text-center sm:px-6">
                  {row.traditional.type === 'text' ? (
                    <span className="text-[14px] font-semibold text-ink-body tabular-nums sm:text-[15px]">
                      {row.traditional.value}
                    </span>
                  ) : (
                    <StatusMark kind={row.traditional.type} label={row.traditional.label} />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to={COMPARISON_SECTION.loginCta.to}
              className="landing-btn inline-flex min-h-[46px] w-full items-center justify-center rounded-[10px] border border-border-control bg-surface px-6 text-[15px] font-semibold text-ink-primary hover:border-border-interactive hover:bg-surface-mint/50 sm:w-auto"
            >
              {COMPARISON_SECTION.loginCta.label}
            </Link>
            <Link
              to={COMPARISON_SECTION.registerCta.to}
              className="landing-btn inline-flex min-h-[46px] w-full items-center justify-center rounded-[10px] bg-primary-solid px-6 text-[15px] font-semibold text-white hover:bg-brand-deep sm:w-auto"
            >
              {COMPARISON_SECTION.registerCta.label}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
