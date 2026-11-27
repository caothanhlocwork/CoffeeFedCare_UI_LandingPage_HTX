import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../components/layout/PortalLayout';
import { ROUTES } from '../config/routes';
import { useToast } from '../hooks/useToast';
import { getSeverityLabel, type AlertSeverity } from '../data/alertsData';
import {
  DASHBOARD_MONTH_OPTIONS,
  formatCountComma,
  loadDashboardSummary,
  type DashboardMonthKey,
} from '../data/dashboardData';

const SEVERITY_STYLE_MAP: Record<
  AlertSeverity,
  { barColor: string; badgeBg: string; badgeText: string }
> = {
  high: {
    barColor: 'bg-[#ef4444]',
    badgeBg: 'bg-[#fef2f2]',
    badgeText: 'text-[#b91c1c]',
  },
  medium: {
    barColor: 'bg-[#f59e0b]',
    badgeBg: 'bg-[#fffbeb]',
    badgeText: 'text-[#b45309]',
  },
  low: {
    barColor: 'bg-primary',
    badgeBg: 'bg-[#ecfdf5]',
    badgeText: 'text-primary-solid',
  },
};

/**
 * HTX Portal Screen 1 — Tổng quan HTX (Figma node 463:4451, 1440×1024).
 * Reads live aggregated data across members, zones, health checks, requests, and alerts.
 */
export function DashboardPage() {
  const [selectedMonth, setSelectedMonth] = useState<DashboardMonthKey>('2026-11');
  const [chartPeriod, setChartPeriod] = useState<'6m' | '3m'>('6m');
  const [searchQuery, setSearchQuery] = useState('');
  const { toastMessage: exportNotice, showToast } = useToast(3500);

  useEffect(() => {
    document.title = 'Tổng quan HTX — CoffeeFed Care';
  }, []);

  const summary = useMemo(
    () => loadDashboardSummary(selectedMonth),
    [selectedMonth],
  );

  const visibleSeries =
    chartPeriod === '3m' ? summary.series6m.slice(3) : summary.series6m;

  const visibleAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return summary.priorityAlerts;
    return summary.priorityAlerts.filter(
      (alert) =>
        alert.diseaseName.toLowerCase().includes(q) ||
        alert.regionName.toLowerCase().includes(q) ||
        alert.code.toLowerCase().includes(q),
    );
  }, [summary.priorityAlerts, searchQuery]);

  const handleExport = () => {
    showToast(`Đã tạo báo cáo tổng quan ${summary.monthLabel} (PDF/CSV).`);
  };

  return (
    <PortalLayout
      activeNav="dashboard"
      canvas="white"
      lockViewport
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 pt-[10px] pb-[10px] lg:px-[28px] xl:h-full xl:min-h-0 xl:overflow-hidden 2xl:max-w-[1440px] 2xl:px-[32px] tall:pt-[24px] tall:pb-[20px]">
        {/* Header Row */}
        <div className="flex shrink-0 flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="pl-[2px] text-[24px] font-bold leading-[1.2] text-portal-ink tall:text-[32px]">
              Tổng quan HTX
            </h1>
            <p className="mt-[2px] text-[13px] font-normal leading-[1.4] text-ink-muted tall:text-[14px]">
              Theo dõi hoạt động và sức khỏe vùng trồng của hợp tác xã.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[12px] tall:gap-[16px]">
            <div className="relative">
              <select
                aria-label="Chọn tháng báo cáo"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value as DashboardMonthKey)}
                className="h-[36px] w-[188px] cursor-pointer appearance-none rounded-[8px] border border-border-subtle bg-white pl-[12px] pr-[36px] text-[14px] font-normal leading-[1.5] text-portal-ink transition-colors duration-150 hover:border-border-control focus:border-brand-deep focus:outline-none tall:h-[44px] tall:w-[196px] tall:text-[16px]"
              >
                {DASHBOARD_MONTH_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-[10px] top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center tall:right-[12px] tall:h-6 tall:w-6"
              >
                <img
                  src="/assets/portal/icon-chevron-24.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              </span>
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-[36px] w-[160px] cursor-pointer items-center justify-center gap-[8px] whitespace-nowrap rounded-[8px] border border-border-subtle bg-white px-[12px] text-[14px] font-normal leading-[1.5] text-portal-ink transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep tall:h-[44px] tall:w-[170px] tall:gap-[10px] tall:text-[14px] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center tall:h-6 tall:w-6" aria-hidden="true">
                <img
                  src="/assets/portal/icon-download.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              </span>
              <span>Xuất báo cáo</span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <p
            role="status"
            className="fixed bottom-5 right-6 z-40 rounded-[8px] border border-border-control bg-[#ecfdf5] px-4 py-2 text-[13px] font-medium text-primary-solid shadow-md"
          >
            {exportNotice}
          </p>
        )}

        {/* 4 Live KPI Cards */}
        <section
          aria-label="Chỉ số tổng quan"
          className="mt-[10px] grid shrink-0 grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-4 tall:mt-[20px] tall:gap-[24px]"
        >
          {/* KPI 1 */}
          <Link
            to={ROUTES.members.list}
            className="relative flex h-[94px] flex-col justify-between overflow-hidden rounded-[12px] border border-border-subtle bg-white px-[16px] py-[9px] transition-colors duration-150 hover:border-[#cce0d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep tall:h-[134px] tall:px-[20px] tall:py-[16px]"
          >
            <div className="flex items-start justify-between">
              <span className="text-[13px] font-medium leading-[1.35] text-ink-muted tall:text-[14px]">
                Thành viên hoạt động
              </span>
              <span className="-mt-[1px] flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[8px] bg-[#ecfdf5] tall:h-[32px] tall:w-[32px]">
                <img
                  src="/assets/portal/icon-kpi-group.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              </span>
            </div>
            <p className="text-[24px] font-bold leading-[1.15] tabular-nums text-portal-ink tall:text-[32px]">
              {summary.activeMembersCount}
            </p>
            <span className="inline-flex h-[20px] w-fit items-center rounded-[5px] bg-[#ecfdf5] px-[8px] text-[11px] font-medium leading-[1.35] text-primary-solid tall:h-[24px] tall:text-[12px]">
              {summary.activeMembersDeltaLabel}
            </span>
          </Link>

          {/* KPI 2 */}
          <Link
            to={ROUTES.zones.list}
            className="relative flex h-[94px] flex-col justify-between overflow-hidden rounded-[12px] border border-border-subtle bg-white px-[16px] py-[9px] transition-colors duration-150 hover:border-[#cce0d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep tall:h-[134px] tall:px-[20px] tall:py-[16px]"
          >
            <div className="flex items-start justify-between">
              <span className="text-[13px] font-medium leading-[1.35] text-ink-muted tall:text-[14px]">
                Tổng diện tích canh tác
              </span>
              <span className="-mt-[1px] flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[8px] bg-[#ecfdf5] tall:h-[32px] tall:w-[32px]">
                <img
                  src="/assets/portal/icon-kpi-map.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              </span>
            </div>
            <p className="text-[24px] font-bold leading-[1.15] tabular-nums text-portal-ink tall:text-[32px]">
              {summary.totalAreaHa.toFixed(1)}
            </p>
            <p className="text-[12px] font-normal leading-[1.35] text-ink-muted">
              {`Ha\u00A0\u00A0·\u00A0\u00A0${summary.totalZonesCount} vùng trồng`}
            </p>
          </Link>

          {/* KPI 3 */}
          <Link
            to={ROUTES.healthChecks.list}
            className="relative flex h-[94px] flex-col justify-between overflow-hidden rounded-[12px] border border-border-subtle bg-white px-[16px] py-[9px] transition-colors duration-150 hover:border-[#cce0d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep tall:h-[134px] tall:px-[20px] tall:py-[16px]"
          >
            <div className="flex items-start justify-between">
              <span className="text-[13px] font-medium leading-[1.35] text-ink-muted tall:text-[14px]">
                Kiểm tra trong tháng
              </span>
              <span className="-mt-[1px] flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[8px] bg-[#ecfdf5] tall:h-[32px] tall:w-[32px]">
                <img
                  src="/assets/portal/icon-kpi-check.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              </span>
            </div>
            <p className="text-[24px] font-bold leading-[1.15] tabular-nums text-portal-ink tall:text-[32px]">
              {formatCountComma(summary.monthlyChecksCount)}
            </p>
            <div className="flex items-center gap-[9px]">
              <div className="h-[5px] w-[67px] overflow-hidden rounded-[3px] bg-mint-soft">
                <div
                  style={{ width: `${summary.checksCompletionPercent}%` }}
                  className="h-full rounded-[3px] bg-primary"
                />
              </div>
              <span className="text-[12px] font-normal leading-[1.35] text-ink-muted">
                {summary.checksCompletionPercent}% hoàn thành
              </span>
            </div>
          </Link>

          {/* KPI 4 */}
          <Link
            to={ROUTES.alerts.list}
            className="relative flex h-[94px] flex-col justify-between overflow-hidden rounded-[12px] border border-border-subtle bg-white px-[16px] py-[9px] transition-colors duration-150 hover:border-[#cce0d6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep tall:h-[134px] tall:px-[20px] tall:py-[16px]"
          >
            <div className="flex items-start justify-between">
              <span className="text-[13px] font-medium leading-[1.35] text-ink-muted tall:text-[14px]">
                Cảnh báo đang xử lý
              </span>
              <span className="-mt-[1px] flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[8px] bg-[#fef2f2] tall:h-[32px] tall:w-[32px]">
                <img
                  src="/assets/portal/icon-kpi-info.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              </span>
            </div>
            <p className="text-[24px] font-bold leading-[1.15] tabular-nums text-portal-ink tall:text-[32px]">
              {summary.activeAlertsCount}
            </p>
            <span className="inline-flex h-[20px] w-fit items-center rounded-[5px] bg-[#fef2f2] px-[8px] text-[11px] font-medium leading-[1.35] text-[#b91c1c] tall:h-[24px] tall:text-[12px]">
              {summary.activeAlertsCount > 0 ? 'Cần được chú ý' : 'Đã kiểm soát ổn định'}
            </span>
          </Link>
        </section>

        {/* Middle Row: Crop Health Chart (2fr) + GIS Planting Zone Map (1fr) */}
        <section
          aria-label="Phân tích sức khỏe và bản đồ vùng trồng"
          className="mt-[10px] grid grid-cols-1 gap-[14px] xl:min-h-0 xl:flex-[1.08] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] tall:mt-[16px] tall:gap-[24px]"
        >
          {/* Left: Crop Health Stacked Chart */}
          <div className="flex min-h-[220px] flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white xl:h-full xl:min-h-0">
            <div className="flex shrink-0 items-start justify-between px-[18px] pt-[10px] tall:px-[23px] tall:pt-[16px]">
              <div className="pt-[2px]">
                <h2 className="text-[14px] font-semibold leading-[1.4] text-portal-ink tall:text-[16px]">
                  Sức khỏe cây trồng
                </h2>
                <p className="mt-[2px] text-[12px] font-normal leading-[1.4] text-ink-muted">
                  Kết quả kiểm tra theo tháng · {summary.monthLabel}
                </p>
              </div>

              <div className="relative">
                <select
                  aria-label="Chọn khoảng thời gian biểu đồ"
                  value={chartPeriod}
                  onChange={(e) => setChartPeriod(e.target.value as '6m' | '3m')}
                  className="h-[34px] w-[140px] cursor-pointer appearance-none rounded-[8px] border border-border-subtle bg-white pl-[12px] pr-[34px] text-[14px] font-normal leading-[1.5] text-ink-muted transition-colors duration-150 focus:border-brand-deep focus:outline-none tall:h-[44px] tall:w-[148px] tall:text-[14px]"
                >
                  <option value="6m">6 tháng</option>
                  <option value="3m">3 tháng</option>
                </select>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[10px] top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center tall:right-[12px] tall:h-6 tall:w-6"
                >
                  <img
                    src="/assets/portal/icon-chevron-24.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="mt-[6px] flex shrink-0 flex-wrap items-center gap-[24px] px-[18px] text-[12px] font-normal leading-[1.4] text-ink-muted tall:mt-[12px] tall:gap-[32px] tall:px-[23px]">
              <span className="inline-flex items-center gap-[7px]">
                <span className="h-[8px] w-[8px] rounded-[2px] bg-primary" />
                <span>Khỏe mạnh</span>
              </span>
              <span className="inline-flex items-center gap-[7px]">
                <span className="h-[8px] w-[8px] rounded-[2px] bg-[#f59e0b]" />
                <span>Cần theo dõi</span>
              </span>
              <span className="inline-flex items-center gap-[7px]">
                <span className="h-[8px] w-[8px] rounded-[2px] bg-[#ef4444]" />
                <span>Nhiễm bệnh</span>
              </span>
            </div>

            {/* Stacked Bar Plot */}
            <div className="relative mx-[18px] mt-[4px] min-h-[120px] flex-1 xl:min-h-0 tall:mt-[8px]">
              <div className="pointer-events-none absolute inset-x-0 top-[16px] bottom-[20px]">
                {[1600, 1200, 800, 400, 0].map((tick, idx) => (
                  <div
                    key={tick}
                    style={{ top: `${(idx / 4) * 100}%` }}
                    className="absolute inset-x-0 flex -translate-y-1/2 items-center"
                  >
                    <span className="w-[40px] pr-2 text-left text-[12px] font-normal leading-[1.4] tabular-nums text-ink-secondary">
                      {tick}
                    </span>
                    <span className="h-px flex-1 bg-[#edf2ef]" />
                  </div>
                ))}
              </div>

              {/* Columns (scaled inside plot box) */}
              <div className="relative z-10 ml-[44px] mr-[8px] flex h-full items-end justify-around pt-[16px] pb-[20px]">
                {visibleSeries.map((item) => {
                  const total = item.healthy + item.watch + item.diseased;
                  const heightPercent = Math.min(100, (total / 1600) * 100);
                  return (
                    <div
                      key={item.month}
                      title={`${item.month}: ${total} lượt (Khỏe mạnh ${item.healthy}, Theo dõi ${item.watch}, Nhiễm bệnh ${item.diseased})`}
                      className="group relative flex h-full flex-col items-center justify-end"
                    >
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="relative flex w-[34px] flex-col justify-end tall:w-[36px]"
                      >
                        <span className="absolute bottom-full left-1/2 mb-[2px] -translate-x-1/2 text-[11px] font-medium leading-none tabular-nums text-ink-secondary tall:mb-[3px] tall:text-[12px]">
                          {total}
                        </span>
                        <div className="flex h-full w-full flex-col overflow-hidden rounded-t-[4px]">
                          <div
                            style={{ flexGrow: item.diseased }}
                            className="w-full bg-[#ef4444]"
                          />
                          <div
                            style={{ flexGrow: item.watch }}
                            className="w-full bg-[#f59e0b]"
                          />
                          <div
                            style={{ flexGrow: item.healthy }}
                            className="w-full bg-primary"
                          />
                        </div>
                      </div>
                      <span className="absolute -bottom-[18px] whitespace-nowrap text-[12px] font-normal leading-[1.35] text-ink-muted">
                        {item.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex h-[26px] shrink-0 items-center justify-between border-t border-[#edf2ef] px-[18px] text-[12px] leading-[1.4] tall:h-[28px] tall:px-[23px]">
              <span className="font-medium text-primary-solid">
                {summary.healthyRatioPercent}% cây trồng khỏe mạnh trong {summary.monthLabel.toLowerCase()}
              </span>
              <span className="font-normal text-ink-muted">Đơn vị: lượt kiểm tra</span>
            </div>
          </div>

          {/* Right: GIS Planting Zone Map (3 distinct zone palettes) */}
          <div className="flex min-h-[220px] flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white px-[15px] pt-[10px] pb-[10px] xl:h-full xl:min-h-0 tall:pt-[18px] tall:pb-[12px]">
            <div className="shrink-0 px-[4px]">
              <h2 className="text-[14px] font-semibold leading-[1.4] text-portal-ink tall:text-[16px]">
                Bản đồ vùng trồng
              </h2>
              <p className="mt-[2px] text-[12px] font-normal leading-[1.4] text-ink-muted">
                {`${summary.totalZonesCount} vùng\u00A0\u00A0·\u00A0\u00A0${summary.totalAreaHa.toFixed(1)} Ha`}
              </p>
            </div>

            <div className="relative mt-[6px] min-h-[96px] w-full flex-1 overflow-hidden rounded-[8px] bg-[#eaf1e5] tall:mt-[12px]">
              <img
                src="/assets/portal/gis-map-3palettes.svg"
                alt="Bản đồ vùng trồng Cư M'gar"
                className="block h-full w-full object-cover"
              />
              <span className="absolute left-[38%] top-[4%] text-[12px] font-semibold leading-[1.4] text-ink-secondary">
                CƯ M’GAR
              </span>
              {summary.mapHighlights[0] && (
                <Link
                  to={ROUTES.zones.withPlot(summary.mapHighlights[0].id)}
                  className="absolute left-[14%] top-[23%] text-[12px] font-medium leading-[1.4] text-[#064e3b] hover:underline"
                >
                  {summary.mapHighlights[0].shortLabel}
                </Link>
              )}
              {summary.mapHighlights[1] && (
                <Link
                  to={ROUTES.zones.withPlot(summary.mapHighlights[1].id)}
                  className="absolute left-[74%] top-[47%] text-[12px] font-medium leading-[1.4] text-[#78350f] hover:underline"
                >
                  {summary.mapHighlights[1].shortLabel}
                </Link>
              )}
              {summary.mapHighlights[2] && (
                <Link
                  to={ROUTES.zones.withPlot(summary.mapHighlights[2].id)}
                  className="absolute left-[47%] top-[70%] text-[12px] font-medium leading-[1.4] text-[#7f1d1d] hover:underline"
                >
                  {summary.mapHighlights[2].shortLabel}
                </Link>
              )}
              <span className="absolute right-[10px] top-[10px] flex h-[26px] w-[22px] items-center justify-center rounded-[4px] bg-white text-[12px] font-semibold leading-[1.4] text-portal-ink tall:h-[28px] tall:w-[24px]">
                N
              </span>
            </div>

            {/* 3-Palette Legend */}
            <div className="mt-[6px] flex shrink-0 items-center justify-between px-[4px] text-[12px] font-normal leading-[1.4] text-ink-muted tall:mt-[8px]">
              <div className="flex items-center gap-[12px]">
                <span className="inline-flex items-center gap-[5px]">
                  <span className="h-[7px] w-[7px] rounded-[2px] bg-primary" />
                  <span>Ổn định</span>
                </span>
                <span className="inline-flex items-center gap-[5px]">
                  <span className="h-[7px] w-[7px] rounded-[2px] bg-[#f59e0b]" />
                  <span>Theo dõi</span>
                </span>
                <span className="inline-flex items-center gap-[5px]">
                  <span className="h-[7px] w-[7px] rounded-[2px] bg-[#ef4444]" />
                  <span>Cảnh báo</span>
                </span>
              </div>
              <span className="text-[12px] text-ink-muted">Minh họa GIS</span>
            </div>

            <Link
              to={ROUTES.zones.list}
              className="mt-[6px] flex h-[30px] w-full shrink-0 items-center justify-center rounded-[8px] border border-border-control bg-white text-[14px] font-medium leading-[1.5] text-primary-solid transition-colors duration-150 hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep tall:mt-[8px] tall:h-[32px] tall:text-[14px]"
            >
              Xem bản đồ đầy đủ
            </Link>
          </div>
        </section>

        {/* Bottom Row: Member Requests (2fr) + Disease Alerts (1fr) */}
        <section
          aria-label="Yêu cầu thành viên và cảnh báo dịch bệnh"
          className="mt-[10px] grid grid-cols-1 gap-[14px] xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] tall:mt-[16px] tall:gap-[24px]"
        >
          {/* Left: Live Member Requests */}
          <div className="flex min-h-[210px] flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white px-[19px] pt-[12px] pb-[10px] xl:h-full xl:min-h-0 tall:pt-[18px] tall:pb-[14px]">
            <div className="flex shrink-0 items-start justify-between gap-3 px-[4px]">
              <div>
                <h2 className="text-[14px] font-semibold leading-[1.4] text-portal-ink tall:text-[16px]">
                  Yêu cầu thành viên gần đây
                </h2>
                <p className="mt-[2px] text-[12px] font-normal leading-[1.4] text-ink-muted">
                  Quản lý và phê duyệt các yêu cầu tham gia từ các thành viên.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-[12px] pt-[2px] tall:pt-[4px]">
                <span className="whitespace-nowrap text-[14px] font-semibold leading-[1.45] tabular-nums text-portal-ink tall:text-[16px]">
                  TỔNG CỘNG: {summary.totalRequests}
                </span>
                <span className="h-[14px] w-px bg-border-subtle" aria-hidden="true" />
                <Link
                  to={ROUTES.requests.list}
                  className="inline-flex shrink-0 items-center whitespace-nowrap text-[13px] font-medium leading-[1.45] text-primary-solid hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep tall:text-[14px]"
                >
                  {'Xem tất cả\u00A0→'}
                </Link>
              </div>
            </div>

            {/* Proportional Human-Workflow Stacked Bar (Yellow / Blue / Crimson) */}
            <div
              role="img"
              aria-label={`Tỷ lệ yêu cầu thành viên: Chờ duyệt ${summary.requestStats[0].count}, Đã duyệt ${summary.requestStats[1].count}, Từ chối ${summary.requestStats[2].count}`}
              className="mt-[8px] flex h-[22px] w-full shrink-0 gap-[2px] overflow-hidden rounded-[8px] bg-[#f1f5f9] tall:mt-[20px] tall:h-[32px] tall:rounded-[10px]"
            >
              {summary.totalRequests > 0 &&
                summary.requestStats.map((item) =>
                  item.count > 0 ? (
                    <div
                      key={item.key}
                      style={{
                        width: `${(item.count / summary.totalRequests) * 100}%`,
                        backgroundColor: item.barColor,
                      }}
                      title={`${item.label}: ${item.count}`}
                      className="h-full transition-opacity duration-150 hover:opacity-90"
                    />
                  ) : null,
                )}
            </div>

            {/* 3 Status Rows — always displayed in full without internal scroll */}
            <div
              data-testid="member-requests-rows"
              className="mt-[8px] flex min-h-0 flex-1 flex-col justify-between border-t border-[#edf2ef] tall:mt-[12px]"
            >
              {summary.requestStats.map((item) => (
                <div
                  key={item.key}
                  className="flex min-h-[30px] flex-1 items-center justify-between border-b border-[#edf2ef] last:border-b-0"
                >
                  <span className="text-[14px] font-medium leading-[1.4] text-portal-ink">
                    {item.label}
                  </span>
                  <span
                    className={`inline-flex h-[24px] w-[68px] items-center gap-[10px] rounded-[30px] px-[10px] tall:h-[30px] tall:w-[73px] tall:gap-[13px] tall:px-[13px] ${item.pillBg}`}
                  >
                    <span
                      style={{ backgroundColor: item.barColor }}
                      className="h-[14px] w-[14px] shrink-0 rounded-full tall:h-[18px] tall:w-[18px]"
                    />
                    <span
                      className={`text-[13px] font-semibold leading-[1.4] tabular-nums tall:text-[14px] ${item.pillInk}`}
                    >
                      {item.count}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Disease Alerts */}
          <div className="flex min-h-[210px] flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white pt-[12px] xl:h-full xl:min-h-0 tall:pt-[18px]">
            <div className="flex shrink-0 items-start justify-between px-[19px]">
              <div>
                <h2 className="text-[14px] font-semibold leading-[1.4] text-portal-ink tall:text-[16px]">
                  Cảnh báo dịch bệnh
                </h2>
                <p className="mt-[2px] text-[12px] font-normal leading-[1.4] text-ink-muted">
                  Ưu tiên xử lý để bảo vệ vùng trồng
                </p>
              </div>
              <span className="inline-flex h-[24px] w-[38px] items-center justify-center rounded-[6px] bg-[#fef2f2] text-[12px] font-semibold leading-[1.5] tabular-nums text-[#b91c1c] tall:h-[25px] tall:w-[40px]">
                {summary.activeAlertsCount}
              </span>
            </div>

            <div className="mt-[4px] flex min-h-0 flex-1 flex-col overflow-y-auto px-[19px] tall:mt-[8px]">
              {visibleAlerts.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-center text-[12px] text-ink-muted">
                  Không có cảnh báo phù hợp với từ khóa tìm kiếm.
                </div>
              ) : (
                visibleAlerts.map((alert, idx) => {
                  const style = SEVERITY_STYLE_MAP[alert.severity];
                  return (
                    <div
                      key={alert.id}
                      className={`flex items-start justify-between py-[2px] tall:py-[8px] ${
                        idx > 0 ? 'border-t border-[#edf2ef] pt-[3px] tall:pt-[10px]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-[10px]">
                        <span
                          aria-hidden="true"
                          className={`mt-[2px] h-[28px] w-[3px] shrink-0 rounded-[2px] tall:h-[48px] ${style.barColor}`}
                        />
                        <div>
                          <p className="text-[13px] font-semibold leading-[1.3] text-portal-ink tall:text-[14px]">
                            {alert.diseaseName}
                          </p>
                          <p className="text-[12px] font-normal leading-[1.3] text-ink-muted tall:mt-[4px]">
                            {alert.regionName} · {alert.affectedHouseholds} hộ ảnh hưởng
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end">
                        <span
                          className={`inline-flex h-[20px] items-center rounded-[5px] px-[8px] text-[12px] font-semibold leading-[1.3] tall:h-[28px] tall:text-[13px] ${style.badgeBg} ${style.badgeText}`}
                        >
                          {alert.severity === 'high' ? 'Khẩn cấp' : getSeverityLabel(alert.severity)}
                        </span>
                        <Link
                          to={ROUTES.alerts.detail(alert.id)}
                          className="mt-[1px] text-[12px] font-medium leading-[1.3] text-primary-solid hover:underline tall:mt-[2px]"
                        >
                          Xử lý →
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex h-[26px] shrink-0 items-center justify-center border-t border-[#edf2ef] tall:h-[34px]">
              <Link
                to={ROUTES.alerts.list}
                className="text-[13px] font-medium leading-[1.5] text-primary-solid hover:underline tall:text-[14px]"
              >
                {'Xem tất cả cảnh báo\u00A0\u00A0→'}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </PortalLayout>
  );
}
