import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ZoneBreadcrumbs } from '../../components/zones/ZoneBreadcrumbs';
import { ZoneComparisonCard } from '../../components/zones/ZoneComparisonCard';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  ACTIVITY_META,
  formatAreaVi,
  formatNumberVi,
  getZoneById,
  loadZonesStore,
  STATS_PERIOD_OPTIONS,
  type DiaryActivityType,
  type StatsPeriodKey,
} from '../../data/zonesData';

const PAGE_SIZE = 5;

/**
 * Zones Screen 2 — Nhật ký & Thống kê canh tác theo lô (Figma node 463:2722).
 * Includes custom requirement: Back button to ZonesMapPage styled identically to ZoneDiaryDetailPage.
 */
export function ZoneDiaryStatsPage() {
  const { zoneId } = useParams<{ zoneId: string }>();
  const store = useMemo(() => loadZonesStore(), []);
  const zone = useMemo(() => getZoneById(zoneId), [zoneId]);

  const [periodKey, setPeriodKey] = useState<StatsPeriodKey>('oct-2026');
  const [tableMemberFilter, setTableMemberFilter] = useState<string>('all');
  const [tableActivityFilter, setTableActivityFilter] = useState<'all' | DiaryActivityType>('all');
  const [tablePeriodFilter, setTablePeriodFilter] = useState<'all' | StatsPeriodKey>('oct-2026');
  const [currentPage, setCurrentPage] = useState(1);
  const { toastMessage, showToast } = useToast(3000);

  useEffect(() => {
    document.title = zone
      ? `${zone.shortLabel} · Nhật ký & Thống kê — CoffeeFed Care`
      : 'Không tìm thấy lô đất — CoffeeFed Care';
  }, [zone]);

  // Reset pagination when zone or filters change
  useEffect(() => {
    setCurrentPage(1);
    if (zone) {
      setTableMemberFilter(zone.ownerName);
    }
  }, [zone]);

  const memberOptions = useMemo(() => {
    if (!zone) return [];
    return Array.from(new Set(zone.diaries.map((d) => d.memberName)));
  }, [zone]);

  const filteredDiaries = useMemo(() => {
    if (!zone) return [];
    return zone.diaries.filter((entry) => {
      if (tableMemberFilter !== 'all' && entry.memberName !== tableMemberFilter) return false;
      if (tableActivityFilter !== 'all' && entry.activityType !== tableActivityFilter) return false;
      if (
        tablePeriodFilter !== 'all' &&
        tablePeriodFilter !== 'season-2026' &&
        entry.periodKey !== tablePeriodFilter
      ) {
        return false;
      }
      return true;
    });
  }, [zone, tableMemberFilter, tableActivityFilter, tablePeriodFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDiaries.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedDiaries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredDiaries.slice(start, start + PAGE_SIZE);
  }, [filteredDiaries, safePage]);

  const harvestLogsCount = useMemo(
    () => filteredDiaries.filter((d) => d.activityType === 'harvest').length,
    [filteredDiaries]
  );

  if (!zone) {
    return (
      <PortalLayout activeNav="zones" canvas="slate">
        <main className="mx-auto w-full max-w-[1180px] px-4 py-[28px] lg:px-[28px]">
          <ZoneBreadcrumbs
            items={[
              { label: 'Không gian quản lý', to: ROUTES.dashboard },
              { label: 'Bản đồ khu trồng', to: ROUTES.zones.list },
              { label: 'Không tìm thấy lô đất' },
            ]}
          />
          <Link
            to={ROUTES.zones.list}
            className="inline-flex h-[28px] items-center gap-[9px] rounded-[4px] text-[12px] font-medium leading-[1.45] text-ink-muted transition-colors duration-150 hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/zones/icon-back.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Quay lại bản đồ khu trồng</span>
          </Link>

          <div className="mt-6 rounded-[12px] border border-border-subtle bg-white p-10 text-center">
            <h1 className="text-[20px] font-semibold text-portal-ink">
              Không tìm thấy vùng canh tác ({zoneId ?? 'N/A'})
            </h1>
            <p className="mt-2 text-[13px] text-ink-muted">
              Mã lô đất không tồn tại hoặc đã được cập nhật trong hệ thống HTX.
            </p>
            <Link
              to={ROUTES.zones.list}
              className="mt-5 inline-flex h-[38px] items-center rounded-[7px] bg-primary-solid px-5 text-[12px] font-medium text-white hover:bg-brand-deep active:bg-brand-deep"
            >
              Về bản đồ khu trồng
            </Link>
          </div>
        </main>
      </PortalLayout>
    );
  }

  const stats = zone.statsByPeriod[periodKey];

  const handleResetFilters = () => {
    setTableMemberFilter('all');
    setTableActivityFilter('all');
    setTablePeriodFilter('all');
    setCurrentPage(1);
  };

  const handleExportReport = () => {
    const headers = ['Mã bản ghi', 'Thời gian', 'Thành viên', 'Khu trồng', 'Hoạt động', 'Cách ghi', 'Tóm tắt'];
    const rows = filteredDiaries.map((d) => [
      d.code,
      d.dateTimeLabel,
      d.memberName,
      zone.fullName,
      d.activityLabel,
      d.recordMethod === 'voice' ? 'Giọng nói' : 'Nhập tay',
      d.summaryText,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao-cao-${zone.id.toLowerCase()}-${periodKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất báo cáo CSV cho ${zone.shortLabel}`);
  };

  const startItem = filteredDiaries.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, filteredDiaries.length);

  return (
    <PortalLayout activeNav="zones" canvas="slate">
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[20px] pb-[28px] lg:px-[28px]">
        <ZoneBreadcrumbs
          items={[
            { label: 'Không gian quản lý', to: ROUTES.dashboard },
            { label: 'Bản đồ khu trồng', to: ROUTES.zones.list },
            { label: `${zone.shortLabel} · Nhật ký & Thống kê` },
          ]}
        />

        {/* Custom User Requirement: Back button styled identically to ZoneDiaryDetailPage */}
        <div className="mb-[10px]">
          <Link
            to={ROUTES.zones.list}
            className="inline-flex h-[28px] items-center gap-[9px] rounded-[4px] text-[12px] font-medium leading-[1.45] text-ink-muted transition-colors duration-150 hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/zones/icon-back.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Quay lại bản đồ khu trồng</span>
          </Link>
        </div>

        {/* Header Row */}
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[24px] font-bold leading-[1.35] text-portal-ink">
              {zone.shortLabel} - Nhật ký &amp; Thống kê
            </h1>
            <p className="mt-[5px] text-[13px] font-normal leading-[1.45] text-ink-muted">
              {zone.areaLabel} · {zone.ownerName} · {formatAreaVi(zone.areaHa)} ha · Dữ liệu minh họa
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[12px]">
            {/* Period Selector */}
            <div className="relative">
              <img
                src="/assets/zones/icon-calendar.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-[11px] top-[10px] block max-w-none"
              />
              <select
                aria-label="Khoảng thời gian thống kê"
                value={periodKey}
                onChange={(e) => {
                  const next = e.target.value as StatsPeriodKey;
                  setPeriodKey(next);
                  setTablePeriodFilter(next);
                  setCurrentPage(1);
                }}
                className="h-[38px] w-[244px] cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pl-[36px] pr-[30px] text-[12px] font-medium text-portal-ink transition-colors hover:border-border-control focus:border-brand-deep focus:outline-none"
              >
                {STATS_PERIOD_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <img
                src="/assets/zones/icon-chevron-dark.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[12px] top-[11px] block max-w-none"
              />
            </div>

            {/* Export Button */}
            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex h-[38px] w-[164px] cursor-pointer items-center justify-center gap-[8px] rounded-[7px] bg-primary-solid px-[12px] text-[12px] font-medium text-white transition-colors duration-150 hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep active:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src="/assets/zones/icon-download-white.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
              />
              <span>Xuất báo cáo</span>
            </button>
          </div>
        </header>

        {/* 4 KPI Cards Row */}
        <section
          aria-label="Chỉ số thống kê canh tác"
          className="mt-[20px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 xl:grid-cols-4"
        >
          {/* KPI 1 */}
          <div className="flex h-[116px] flex-col justify-between rounded-[10px] border border-border-subtle bg-white p-[15px]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-ink-muted">Tổng lượt ghi nhật ký</span>
              <img
                src="/assets/zones/icon-logs.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </div>
            <div className="flex items-baseline gap-[6px]">
              <span className="text-[28px] font-bold leading-[1.2] tabular-nums text-portal-ink">
                {stats.totalLogs}
              </span>
              <span className="text-[12px] font-normal text-ink-muted">lượt</span>
            </div>
            <p className="text-[12px] font-normal text-ink-muted">
              Bón {stats.breakdown.fertilize} · Tưới {stats.breakdown.water} · Tỉa{' '}
              {stats.breakdown.prune} · Phun {stats.breakdown.spray}
            </p>
          </div>

          {/* KPI 2 (Highlighted Emerald) */}
          <div className="flex h-[116px] flex-col justify-between rounded-[10px] border border-[#a7f3d0] bg-[#ecfdf5] p-[15px]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-primary-solid">Sản lượng thu hoạch</span>
              <img
                src="/assets/zones/icon-harvest.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </div>
            <div className="flex items-baseline gap-[6px]">
              <span className="text-[28px] font-bold leading-[1.2] tabular-nums text-brand-deep">
                {formatNumberVi(stats.harvestTons, 2)}
              </span>
              <span className="text-[12px] font-normal text-ink-muted">tấn</span>
            </div>
            <p className="text-[12px] font-normal text-primary-solid">
              Tổng hợp riêng, không tính vào lượt chăm sóc
            </p>
          </div>

          {/* KPI 3 */}
          <div className="flex h-[116px] flex-col justify-between rounded-[10px] border border-border-subtle bg-white p-[15px]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-ink-muted">
                Khoảng cách chăm sóc TB
              </span>
              <img
                src="/assets/zones/icon-clock.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </div>
            <div className="flex items-baseline gap-[6px]">
              <span className="text-[28px] font-bold leading-[1.2] tabular-nums text-portal-ink">
                {stats.avgCareIntervalDays}
              </span>
              <span className="text-[12px] font-normal text-ink-muted">ngày</span>
            </div>
            <p className="text-[11px] font-normal text-ink-muted">
              Giữa hai đợt chăm sóc liên tiếp
            </p>
          </div>

          {/* KPI 4 */}
          <div className="flex h-[116px] flex-col justify-between rounded-[10px] border border-border-subtle bg-white p-[15px]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-ink-muted">Nhật ký bằng giọng nói</span>
              <img
                src="/assets/zones/icon-mic-gray.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </div>
            <div className="flex items-baseline gap-[6px]">
              <span className="text-[28px] font-bold leading-[1.2] tabular-nums text-portal-ink">
                {stats.voicePercent}%
              </span>
            </div>
            <p className="text-[11px] font-normal text-ink-muted">
              {stats.voiceCount} / {stats.totalLogs} lượt ghi nhật ký
            </p>
          </div>
        </section>

        {/* Comparison Chart Card */}
        <div className="mt-[20px]">
          <ZoneComparisonCard zone={zone} allPlots={store.plots} />
        </div>

        {/* Diary Table Card */}
        <section
          aria-label="Nhật ký hoạt động canh tác"
          className="mt-[20px] overflow-hidden rounded-[10px] border border-border-subtle bg-white"
        >
          {/* Card Header */}
          <div className="flex flex-col gap-3 px-[19px] pt-[14px] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-[12px]">
              <h2 className="text-[16px] font-semibold leading-[1.45] text-portal-ink">
                Nhật ký hoạt động canh tác
              </h2>
              <span className="inline-flex h-[24px] items-center rounded-[5px] bg-[#ecfdf5] px-[10px] text-[11px] font-medium text-primary-solid">
                {stats.totalLogs} lượt chăm sóc
              </span>
            </div>

            <div className="flex items-center gap-[7px] text-[11px] font-normal text-ink-muted">
              <img
                src="/assets/zones/icon-lock.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
              />
              <span>Chỉ hiển thị dữ liệu được chia sẻ</span>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="mt-[13px] flex flex-wrap items-center gap-[12px] px-[19px] pb-[15px]">
            {/* Member filter */}
            <div className="relative">
              <select
                aria-label="Lọc theo thành viên"
                value={tableMemberFilter}
                onChange={(e) => {
                  setTableMemberFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-[38px] w-[208px] cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pl-[12px] pr-[30px] text-[12px] font-medium text-portal-ink focus:border-brand-deep focus:outline-none"
              >
                <option value="all">Tất cả thành viên</option>
                {memberOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <img
                src="/assets/zones/icon-chevron-filter.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[12px] top-[12px] block max-w-none"
              />
            </div>

            {/* Activity filter */}
            <div className="relative">
              <select
                aria-label="Lọc theo hoạt động"
                value={tableActivityFilter}
                onChange={(e) => {
                  setTableActivityFilter(e.target.value as 'all' | DiaryActivityType);
                  setCurrentPage(1);
                }}
                className="h-[38px] w-[209px] cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pl-[12px] pr-[30px] text-[12px] font-medium text-portal-ink focus:border-brand-deep focus:outline-none"
              >
                <option value="all">Tất cả hoạt động</option>
                {(Object.keys(ACTIVITY_META) as DiaryActivityType[]).map((key) => (
                  <option key={key} value={key}>
                    {ACTIVITY_META[key].label}
                  </option>
                ))}
              </select>
              <img
                src="/assets/zones/icon-chevron-filter.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[12px] top-[12px] block max-w-none"
              />
            </div>

            {/* Date range filter */}
            <div className="relative">
              <img
                src="/assets/zones/icon-calendar.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-[11px] top-[10px] block max-w-none"
              />
              <select
                aria-label="Lọc theo thời gian"
                value={tablePeriodFilter}
                onChange={(e) => {
                  setTablePeriodFilter(e.target.value as 'all' | StatsPeriodKey);
                  setCurrentPage(1);
                }}
                className="h-[38px] w-[242px] cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pl-[36px] pr-[30px] text-[12px] font-medium text-portal-ink focus:border-brand-deep focus:outline-none"
              >
                <option value="all">Tất cả thời gian</option>
                {STATS_PERIOD_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <img
                src="/assets/zones/icon-chevron-filter.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[12px] top-[12px] block max-w-none"
              />
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-1 cursor-pointer text-[12px] font-medium text-primary-solid hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              Xóa bộ lọc
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left">
              <thead>
                <tr className="h-[36px] bg-canvas text-[11px] font-medium text-ink-muted">
                  <th className="pl-[19px] font-medium">Thời gian</th>
                  <th className="font-medium">Thành viên</th>
                  <th className="font-medium">Khu trồng / Lô</th>
                  <th className="font-medium">Hoạt động</th>
                  <th className="font-medium">Cách ghi</th>
                  <th className="font-medium">Tóm tắt nội dung</th>
                  <th className="pr-[19px] text-right font-medium">
                    <span className="sr-only">Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedDiaries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[12px] text-ink-muted">
                      Không có bản ghi nhật ký phù hợp với bộ lọc hiện tại.
                    </td>
                  </tr>
                ) : (
                  paginatedDiaries.map((entry, idx) => {
                    const actMeta = ACTIVITY_META[entry.activityType];
                    const isHighlighted = idx === 0 && safePage === 1;
                    return (
                      <tr
                        key={entry.id}
                        className={`h-[37px] border-b border-[#f1f5f9] transition-colors ${
                          isHighlighted ? 'bg-[#f0fdfa]' : 'bg-white hover:bg-canvas'
                        }`}
                      >
                        <td className="pl-[19px] text-[12px] tabular-nums text-ink-muted">
                          {entry.dateTimeLabel}
                        </td>
                        <td className="text-[11px] font-medium text-portal-ink">
                          {entry.memberName}
                        </td>
                        <td className="text-[11px] text-ink-muted">{zone.fullName}</td>
                        <td>
                          <span
                            className={`inline-flex h-[24px] min-w-[92px] items-center rounded-[5px] px-[9px] text-[11px] font-medium ${actMeta.bg} ${actMeta.text}`}
                          >
                            {actMeta.label}
                          </span>
                        </td>
                        <td>
                          <span className="inline-flex items-center gap-[7px] text-[11px] text-ink-muted">
                            <img
                              src={
                                entry.recordMethod === 'voice'
                                  ? '/assets/zones/icon-mic-green.svg'
                                  : '/assets/zones/icon-pen.svg'
                              }
                              alt=""
                              aria-hidden="true"
                              className="block max-w-none shrink-0"
                            />
                            <span>{entry.recordMethod === 'voice' ? 'Giọng nói' : 'Nhập tay'}</span>
                          </span>
                        </td>
                        <td className="text-[11px] text-portal-ink">
                          {entry.isShared ? (
                            entry.summaryText
                          ) : (
                            <span className="inline-flex h-[24px] items-center rounded-[5px] bg-[#f1f5f9] px-[9px] text-[11px] font-medium text-[#475569]">
                              Chưa chia sẻ
                            </span>
                          )}
                        </td>
                        <td className="pr-[19px] text-right">
                          <Link
                            to={ROUTES.zones.diaryDetail(zone.id, entry.id)}
                            className="inline-flex items-center gap-[6px] text-[11px] font-medium text-primary-solid hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                          >
                            <span>Chi tiết</span>
                            <img
                              src="/assets/zones/icon-arrow-right-green.svg"
                              alt=""
                              aria-hidden="true"
                              className="block max-w-none"
                            />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col gap-3 px-[19px] py-[12px] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-normal text-ink-muted">
              Hiển thị {startItem}–{endItem} trong {filteredDiaries.length} bản ghi của{' '}
              {zone.shortLabel} • gồm {harvestLogsCount} lượt thu hoạch
            </p>

            <div className="flex items-center gap-[8px] text-[11px]">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer px-2 py-1 text-ink-muted hover:text-portal-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trước
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                const active = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex h-[24px] min-w-[28px] cursor-pointer items-center justify-center rounded-[5px] px-2 text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-primary-solid text-white'
                        : 'text-[#475569] hover:bg-[#f1f5f9] hover:text-portal-ink'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="cursor-pointer px-2 py-1 font-medium text-primary-solid hover:underline disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        </section>

        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 rounded-[8px] bg-brand-deep px-4 py-2.5 text-[12px] font-medium text-white shadow-lg"
          >
            {toastMessage}
          </div>
        )}
      </main>
    </PortalLayout>
  );
}
