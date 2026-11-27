import { useState, type ReactNode } from 'react';
import { PortalSidebar, type PortalNavKey } from './PortalSidebar';
import { PortalTopbar } from './PortalTopbar';

interface PortalLayoutProps {
  activeNav: PortalNavKey;
  canvas?: 'white' | 'slate';
  lockViewport?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  children: ReactNode;
}

/**
 * Shared HTX Portal layout shell combining fixed 260px Sidebar and 64px Topbar.
 * On desktop (lg+), outer shell locks to viewport height so Left Sidebar stays pinned
 * while only the right content pane scrolls (or locks fully when lockViewport=true).
 */
export function PortalLayout({
  activeNav,
  canvas = 'white',
  lockViewport = false,
  searchValue,
  onSearchChange,
  children,
}: PortalLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className={`flex min-h-screen w-full lg:h-dvh lg:overflow-hidden ${
        canvas === 'white' ? 'bg-white' : 'bg-canvas'
      }`}
    >
      <PortalSidebar
        activeNav={activeNav}
        lockViewport={lockViewport}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-hidden">
        <PortalTopbar
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <div
          data-testid="portal-scroll-pane"
          className={`min-h-0 flex-1 ${
            lockViewport
              ? 'flex flex-col lg:overflow-y-auto xl:overflow-hidden'
              : 'flex flex-col lg:overflow-y-auto'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
