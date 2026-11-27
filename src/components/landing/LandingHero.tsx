import { Link } from 'react-router-dom';
import { HERO_CONTENT } from '../../data/landingData';

/**
 * First-viewport Highland Emerald hero paired with a live-HTML GIS & crop health preview card.
 */
export function LandingHero() {
  const { previewCard } = HERO_CONTENT;

  return (
    <section
      aria-label="Giới thiệu CoffeeFed Care"
      className="relative flex min-h-[calc(100svh-72px)] items-center overflow-hidden bg-brand-forest-dark py-12 sm:py-16 lg:py-16"
    >
      <img
        src="/assets/coffee-farm-bg.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#043e2e]/95 via-[#065f46]/88 to-[#043e2e]/80"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-16">
        <div className="lg:col-span-7">
          <h1 className="hero-enter max-w-[18ch] text-[36px] font-bold leading-[1.12] tracking-[-0.025em] text-white sm:text-[46px] lg:text-[54px]">
            {HERO_CONTENT.heading}
          </h1>

          <p className="hero-enter-delay-1 mt-5 max-w-[58ch] text-[16px] leading-[1.6] text-mint-hero sm:text-[18px]">
            {HERO_CONTENT.subtitle}
          </p>

          <div className="hero-enter-delay-2 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              to={HERO_CONTENT.primaryCta.to}
              className="landing-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-white px-6 text-[16px] font-semibold text-brand-forest-dark shadow-sm hover:bg-mint-soft sm:w-auto"
            >
              {HERO_CONTENT.primaryCta.label}
            </Link>
            <Link
              to={HERO_CONTENT.secondaryCta.to}
              className="landing-btn inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] border border-white/55 bg-white/10 px-6 text-[16px] font-semibold text-white hover:bg-white/20 sm:w-auto"
            >
              {HERO_CONTENT.secondaryCta.label}
            </Link>
          </div>

          <ul className="hero-enter-delay-2 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/15 pt-6 text-[14px] font-medium text-mint-hero">
            {HERO_CONTENT.proofPoints.map((point) => (
              <li key={point} className="inline-flex items-center gap-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-primary"
                >
                  <circle cx="8" cy="8" r="7" fill="currentColor" fillOpacity="0.22" />
                  <path
                    d="M5 8.2L7 10.2L11.2 6"
                    stroke="#d1fae5"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-enter-delay-1 lg:col-span-5">
          <div className="overflow-hidden rounded-[18px] border border-white/20 bg-surface p-4 shadow-[0_24px_48px_rgba(4,62,46,0.34)] sm:p-5">
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <div>
                <p className="text-[14px] font-semibold text-ink-primary">
                  {previewCard.title}
                </p>
                <p className="mt-0.5 text-[12px] text-ink-body tabular-nums">
                  {previewCard.footerMetricLeft}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-mint px-2.5 py-1 text-[12px] font-semibold text-primary-solid">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                {previewCard.badge}
              </span>
            </div>

            <div className="relative mt-3.5 aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-border-subtle bg-brand-forest-dark">
              <img
                src={previewCard.mapImage}
                alt={previewCard.mapAlt}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-[10px] border border-white/25 bg-brand-forest-dark/90 px-3.5 py-2 text-white backdrop-blur-xs">
                <span className="text-[13px] font-medium text-mint-hero">
                  18 vùng trồng GIS
                </span>
                <span className="text-[13px] font-semibold text-white tabular-nums">
                  {previewCard.footerMetricRight}
                </span>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2.5">
              {previewCard.stats.map((stat) => {
                const toneClasses =
                  stat.tone === 'emerald'
                    ? 'bg-positive-bg text-positive-ink'
                    : stat.tone === 'amber'
                      ? 'bg-warning-bg text-warning-ink'
                      : 'bg-danger-bg text-danger-ink';
                return (
                  <div
                    key={stat.label}
                    className={`rounded-[10px] px-3 py-2.5 ${toneClasses}`}
                  >
                    <p className="text-[18px] font-bold leading-tight tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[12px] font-medium">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
