import { FEATURES_SECTION, STATS_SECTION, type FeatureItem } from '../../data/landingData';

function FeatureIcon({ id }: { id: FeatureItem['id'] }) {
  switch (id) {
    case 'members':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M16 19C16 16.7909 13.7614 15 11 15C8.23858 15 6 16.7909 6 19M11 12C12.6569 12 14 10.6569 14 9C14 7.34315 12.6569 6 11 6C9.34315 6 8 7.34315 8 9C8 10.6569 9.34315 12 11 12ZM19 19C19 17.5 18 16.2 16.6 15.6M15.8 6.3C17 6.8 17.8 7.9 17.8 9.2C17.8 10.5 17 11.6 15.8 12.1"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'gis':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M9 5L3.8 7.2C3.3 7.4 3 7.9 3 8.4V18.2C3 18.9 3.7 19.4 4.4 19.1L9 17.2M9 5L15 7.5M9 5V17.2M15 7.5L20.2 5.3C20.9 5 21.6 5.5 21.6 6.2V16C21.6 16.5 21.3 17 20.8 17.2L15 19.6M15 7.5V19.6M15 19.6L9 17.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'health':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 12H6.5L9 6.5L13.5 17.5L16.5 12H21"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'alerts':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 9V13M12 16.5H12.01M10.3 4.8L3.4 16.9C2.8 17.9 3.5 19.2 4.7 19.2H19.3C20.5 19.2 21.2 17.9 20.6 16.9L13.7 4.8C13.1 3.7 11.5 3.7 10.3 4.8Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

/**
 * Sections #so-lieu (Stats) and #tinh-nang (4 Core Features) on clean alternating surfaces.
 */
export function LandingStatsAndFeatures() {
  return (
    <>
      <section id="so-lieu" className="scroll-mt-[84px] bg-surface py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-16">
          <div className="max-w-[740px]">
            <p className="text-[14px] font-semibold tracking-[0.02em] text-primary-solid">
              {STATS_SECTION.tagline}
            </p>
            <h2 className="mt-2.5 text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink-primary sm:text-[38px] lg:text-[42px]">
              {STATS_SECTION.heading}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-ink-body sm:text-[17px]">
              {STATS_SECTION.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STATS_SECTION.items.map((stat) => (
              <article
                key={stat.id}
                className="landing-card rounded-[16px] border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card-subtle)]"
              >
                <p className="text-[44px] font-bold leading-none tracking-[-0.03em] text-brand-forest-dark tabular-nums lg:text-[50px]">
                  {stat.value}
                </p>
                <h3 className="mt-4 text-[16px] font-semibold leading-[1.4] text-ink-primary">
                  {stat.label}
                </h3>
                <p className="mt-1.5 text-[14px] leading-[1.5] text-ink-body">
                  {stat.context}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="tinh-nang"
        className="scroll-mt-[84px] border-y border-border-subtle bg-surface-tinted py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-16">
          <div className="max-w-[720px]">
            <p className="text-[14px] font-semibold tracking-[0.02em] text-primary-solid">
              {FEATURES_SECTION.tagline}
            </p>
            <h2 className="mt-2.5 text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink-primary sm:text-[38px] lg:text-[42px]">
              {FEATURES_SECTION.heading}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-ink-body sm:text-[17px]">
              {FEATURES_SECTION.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {FEATURES_SECTION.items.map((feature) => (
              <article
                key={feature.id}
                className="landing-card flex flex-col justify-between rounded-[16px] border border-border-subtle bg-surface p-7 shadow-[var(--shadow-card-subtle)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-[12px] bg-surface-mint text-primary-solid">
                      <FeatureIcon id={feature.id} />
                    </span>
                    <span className="rounded-full bg-surface-tinted px-3 py-1 text-[13px] font-semibold text-brand-forest-dark tabular-nums">
                      {feature.metricTag}
                    </span>
                  </div>

                  <h3 className="mt-5 text-[22px] font-bold leading-[1.3] tracking-[-0.015em] text-ink-primary">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-body sm:text-[16px]">
                    {feature.description}
                  </p>
                </div>

                {feature.id === 'gis' && (
                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4 text-[13px] font-medium text-ink-body">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                      Cây khỏe
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-accent-roast" aria-hidden="true" />
                      Theo dõi
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-danger-border" aria-hidden="true" />
                      Cảnh báo bệnh
                    </span>
                  </div>
                )}

                {feature.id === 'health' && (
                  <div className="mt-5 border-t border-border-subtle pt-4">
                    <div
                      className="flex h-2 w-full overflow-hidden rounded-full bg-border-subtle"
                      aria-hidden="true"
                    >
                      <span className="w-[84%] bg-primary" />
                      <span className="w-[11%] bg-accent-roast" />
                      <span className="w-[5%] bg-danger-border" />
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
