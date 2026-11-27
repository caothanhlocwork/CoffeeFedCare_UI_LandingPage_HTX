import { useEffect } from 'react';
import { PortalLayout } from '../components/layout/PortalLayout';
import type { PortalNavKey } from '../components/layout/PortalSidebar';
import { BackLink } from '../components/layout/BackLink';

interface PortalStubPageProps {
  activeNav: PortalNavKey;
  title: string;
  description: string;
}

/**
 * Lightweight HTX Portal route placeholder while remaining screens await review.
 */
export function PortalStubPage({ activeNav, title, description }: PortalStubPageProps) {
  useEffect(() => {
    document.title = `${title} — CoffeeFed Care`;
  }, [title]);

  return (
    <PortalLayout activeNav={activeNav} canvas="slate">
      <main className="mx-auto flex w-full max-w-[1180px] flex-col items-start px-6 py-10 lg:px-[32px]">
        <div className="w-full rounded-[12px] border border-border-subtle bg-white p-8">
          <h1 className="text-[28px] font-bold leading-[1.4] text-portal-ink">{title}</h1>
          <p className="mt-2 text-[14px] leading-[1.5] text-ink-muted">{description}</p>
          <div className="mt-6">
            <BackLink to="/dashboard">{'←\u00A0\u00A0Quay lại Tổng quan HTX'}</BackLink>
          </div>
        </div>
      </main>
    </PortalLayout>
  );
}
