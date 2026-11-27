import { Link } from 'react-router-dom';
import {
  BENEFITS_SECTION,
  PROCESS_SECTION,
  type BenefitItem,
} from '../../data/landingData';

function BenefitIcon({ id }: { id: BenefitItem['id'] }) {
  switch (id) {
    case 'time':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 7V12L15 14M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'health':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3L4 6.5V12.2C4 16.8 7.4 20.6 12 21.8C16.6 20.6 20 16.8 20 12.2V6.5L12 3ZM9.5 12.2L11.2 13.9L14.8 10.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'yield':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 17L10 11L14 15L20 9M20 9H15.5M20 9V13.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'data':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 19V11M12 19V5M19 19V14"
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
 * Sections #quy-trinh (3 Onboarding Steps) and #loi-ich (4 Cooperative Benefits).
 */
export function LandingProcessAndBenefits() {
  return (
    <>
      <section id="quy-trinh" className="scroll-mt-[84px] bg-surface py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-16">
          <div className="max-w-[680px]">
            <p className="text-[14px] font-semibold tracking-[0.02em] text-primary-solid">
              {PROCESS_SECTION.tagline}
            </p>
            <h2 className="mt-2.5 text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink-primary sm:text-[38px] lg:text-[42px]">
              {PROCESS_SECTION.heading}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-ink-body sm:text-[17px]">
              {PROCESS_SECTION.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PROCESS_SECTION.steps.map((step) => (
              <article
                key={step.id}
                className="landing-card group flex flex-col overflow-hidden rounded-[16px] border border-border-subtle bg-surface shadow-[var(--shadow-card-subtle)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-tinted">
                  <img
                    src={step.image}
                    alt={step.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-brand-forest-dark px-2.5 text-[13px] font-bold text-white tabular-nums">
                    {step.stepNumber}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-balance text-[19px] font-bold leading-[1.35] text-ink-primary">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-[1.6] text-ink-body">
                      {step.description}
                    </p>
                  </div>

                  {step.ctaLabel && step.ctaTo && (
                    <div className="mt-5 pt-2">
                      <Link
                        to={step.ctaTo}
                        className="landing-btn inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-surface-mint px-4 text-[14px] font-semibold text-primary-solid hover:bg-mint-soft"
                      >
                        <span>{step.ctaLabel}</span>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M6 4L10 8L6 12"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="loi-ich"
        className="scroll-mt-[84px] border-y border-border-subtle bg-surface-tinted py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-16">
          <div className="max-w-[720px]">
            <p className="text-[14px] font-semibold tracking-[0.02em] text-primary-solid">
              {BENEFITS_SECTION.tagline}
            </p>
            <h2 className="mt-2.5 text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink-primary sm:text-[38px] lg:text-[42px]">
              {BENEFITS_SECTION.heading}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-ink-body sm:text-[17px]">
              {BENEFITS_SECTION.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS_SECTION.items.map((benefit) => (
              <article
                key={benefit.id}
                className="landing-card rounded-[16px] border border-border-subtle bg-surface p-6 shadow-[var(--shadow-card-subtle)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-surface-mint text-primary-solid">
                    <BenefitIcon id={benefit.id} />
                  </span>
                  <span className="rounded-full bg-surface-tinted px-3 py-1 text-[12px] font-semibold text-brand-forest-dark">
                    {benefit.tag}
                  </span>
                </div>

                <h3 className="mt-5 text-balance text-[18px] font-bold leading-[1.35] text-ink-primary">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-ink-body">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
