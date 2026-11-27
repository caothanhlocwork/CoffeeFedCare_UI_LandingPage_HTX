import { Link } from 'react-router-dom';
import { BrandLogo } from '../ui/BrandLogo';
import { loadAlerts } from '../../data/alertsData';

export type PortalNavKey =
  | 'dashboard'
  | 'members'
  | 'zones'
  | 'member-requests'
  | 'health-checks'
  | 'alerts'
  | 'knowledge'
  | 'ai-models'
  | 'settings';

interface NavItemConfig {
  key: PortalNavKey;
  label: string;
  to: string;
  icon: string;
  badge?: string;
}

const MAIN_NAV_ITEMS: NavItemConfig[] = [
  {
    key: 'dashboard',
    label: 'Tổng quan',
    to: '/dashboard',
    icon: '/assets/portal/nav-dashboard.svg',
  },
  {
    key: 'members',
    label: 'Thành viên',
    to: '/members',
    icon: '/assets/portal/nav-group.svg',
  },
  {
    key: 'zones',
    label: 'Vùng canh tác',
    to: '/zones',
    icon: '/assets/portal/nav-map.svg',
  },
  {
    key: 'member-requests',
    label: 'Yêu cầu tham gia',
    to: '/member-requests',
    icon: '/assets/portal/nav-requests.svg',
  },
  {
    key: 'health-checks',
    label: 'Kiểm tra sức khỏe',
    to: '/health-checks',
    icon: '/assets/portal/nav-check.svg',
  },
  {
    key: 'alerts',
    label: 'Cảnh báo dịch bệnh',
    to: '/alerts',
    icon: '/assets/portal/nav-info.svg',
    badge: '12',
  },
  {
    key: 'knowledge',
    label: 'Thư viện tri thức',
    to: '/knowledge',
    icon: '/assets/portal/nav-book.svg',
  },
  {
    key: 'ai-models',
    label: 'AI & Mô hình HTX',
    to: '/ai-models',
    icon: '/assets/portal/nav-ai.svg',
  },
];

interface PortalSidebarProps {
  activeNav: PortalNavKey;
  lockViewport?: boolean;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

/**
 * Shared 260px emerald navigation sidebar across HTX Portal screens.
 */
export function PortalSidebar({
  activeNav,
  lockViewport = false,
  mobileOpen = false,
  onCloseMobile,
}: PortalSidebarProps) {
  const activeAlertsCount = loadAlerts().filter((a) => a.status === 'active').length;
  void lockViewport;

  const sidebarBody = (
    <aside
      aria-label="Điều hướng quản lý HTX"
      className="flex h-full w-[260px] shrink-0 flex-col bg-brand-deep text-[#d2e9df] lg:h-full lg:min-h-0 lg:overflow-hidden"
    >
      {/* Top Brand Logo Area */}
      <div className="relative h-[76px] w-full shrink-0 overflow-hidden tall:h-[104px]">
        <Link
          to="/dashboard"
          onClick={onCloseMobile}
          className="absolute left-1/2 -top-[8px] block -translate-x-1/2 rounded-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white tall:-top-[6px]"
        >
          <img
            src="/assets/logo-coffeefed.png"
            alt="CoffeeFed Care"
            width={121}
            height={121}
            className="block h-[92px] w-[92px] rounded-[38px] object-cover select-none tall:h-[121px] tall:w-[121px]"
          />
        </Link>
      </div>

      <div className="mx-[24px] h-px shrink-0 bg-[#227359]" aria-hidden="true" />

      <p className="mt-[10px] shrink-0 px-[28px] text-[12px] font-medium leading-[1.5] text-[#b7dfd0] tall:mt-[22px]">
        KHÔNG GIAN QUẢN LÝ
      </p>

      <nav className="mt-[8px] flex flex-col gap-[3px] px-[12px] mid:mt-[12px] mid:gap-[6px] tall:mt-[14px] tall:gap-[8px]">
        {MAIN_NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.key;
          return (
            <Link
              key={item.key}
              to={item.to}
              onClick={onCloseMobile}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[38px] w-full items-center justify-between rounded-[8px] px-[16px] py-[8px] text-[14px] font-medium leading-[1.45] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white mid:min-h-[42px] mid:py-[10px] tall:min-h-[46px] tall:py-[11px] ${
                isActive
                  ? 'bg-[#137858] text-white'
                  : 'text-[#d2e9df] hover:bg-[#0f6c4f] hover:text-white active:bg-[#0e6047]'
              }`}
            >
              <span className="flex items-center gap-[12px]">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                  <img src={item.icon} alt="" aria-hidden="true" className="block max-w-none" />
                </span>
                <span>{item.label}</span>
              </span>
              {item.key === 'alerts' && activeAlertsCount > 0 && (
                <span className="inline-flex h-[22px] min-w-[27px] items-center justify-center rounded-[6px] bg-[#ddf8e9] px-[7px] text-[12px] font-semibold leading-[1.5] text-brand-deep">
                  {activeAlertsCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div
        className="mx-[24px] mt-[6px] h-px shrink-0 bg-[#227359] mid:mt-[10px] tall:mt-[12px]"
        aria-hidden="true"
      />

      <div className="mt-[6px] px-[12px] mid:mt-[10px] tall:mt-[14px]">
        <Link
          to="/settings"
          onClick={onCloseMobile}
          aria-current={activeNav === 'settings' ? 'page' : undefined}
          className={`flex min-h-[38px] w-full items-center gap-[12px] rounded-[8px] px-[16px] py-[8px] text-[14px] font-medium leading-[1.45] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white mid:min-h-[42px] mid:py-[10px] tall:min-h-[46px] tall:py-[11px] ${
            activeNav === 'settings'
              ? 'bg-[#137858] text-white'
              : 'text-[#d2e9df] hover:bg-[#0f6c4f] hover:text-white active:bg-[#0e6047]'
          }`}
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
            <img
              src="/assets/portal/nav-settings.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </span>
          <span>Cài đặt</span>
        </Link>
      </div>

      {/* Bottom Support Card */}
      <div className="mt-auto px-[20px] pt-[8px] tall:pt-6 short:hidden">
        <div className="w-[220px] rounded-[12px] bg-[#0d6b4f] px-[14px] py-[10px] tall:h-[120px] tall:p-[16px]">
          <p className="text-[14px] font-semibold leading-[1.45] text-white">
            Đồng hành cùng HTX
          </p>
          <p className="mt-[3px] text-[12px] font-normal leading-[1.4] text-[#c3e3d4]">
            Cần hỗ trợ trong quá trình
            <br />
            quản lý vùng trồng?
          </p>
          <Link
            to="/settings"
            onClick={onCloseMobile}
            className="mt-[6px] inline-block text-[14px] font-medium leading-[1.45] text-white hover:underline tall:mt-[8px]"
          >
            {'Liên hệ hỗ trợ\u00A0\u00A0→'}
          </Link>
        </div>
      </div>

      <p className="mt-[8px] shrink-0 px-[28px] pb-[10px] short:mt-auto text-[12px] font-normal leading-[1.45] text-[#c3e3d4] tall:mt-[24px] tall:pb-[20px]">
        CoffeeFed Care © 2026
      </p>
    </aside>
  );

  return (
    <>
      {/* Desktop rail */}
      <div className="hidden lg:block lg:h-full lg:shrink-0">
        {sidebarBody}
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full overflow-y-auto">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}

// Keep BrandLogo referenced for consistency across portal components if needed
void BrandLogo;
