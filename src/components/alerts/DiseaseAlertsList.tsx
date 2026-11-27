import type { RefObject } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertStatusBadge, SeverityBadge } from './AlertBadges';
import { ROUTES } from '../../config/routes';
import type { AlertSeverity, AlertStatus, DiseaseAlertRecord } from '../../data/alertsData';

export type AlertStatusTab = 'all' | AlertStatus;
export type AlertSeverityFilter = 'all' | AlertSeverity;

interface DiseaseAlertsListProps {
  rowsRef: RefObject<HTMLDivElement | null>;
  lastSyncedAt: string;
  counts: { all: number; active: number; expired: number };
  statusTab: AlertStatusTab;
  onStatusTabChange: (tab: AlertStatusTab) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  diseaseFilter: string;
  onDiseaseFilterChange: (disease: string) => void;
  diseaseOptions: string[];
  severityFilter: AlertSeverityFilter;
  onSeverityFilterChange: (severity: AlertSeverityFilter) => void;
  paginatedAlerts: DiseaseAlertRecord[];
  totalFiltered: number;
  selectedAlertId: string | null;
  safePage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}

/**
 * Viewport-fitted alerts table card + filter tabs + pagination (Figma 463:2259).
 * Preserves exact `min-h-[118px] flex-[1_1_0px]` sizing on `rowsRef`.
 */
export function DiseaseAlertsList({
  rowsRef,
  lastSyncedAt,
  counts,
  statusTab,
  onStatusTabChange,
  searchQuery,
  onSearchChange,
  diseaseFilter,
  onDiseaseFilterChange,
  diseaseOptions,
  severityFilter,
  onSeverityFilterChange,
  paginatedAlerts,
  totalFiltered,
  selectedAlertId,
  safePage,
  totalPages,
  startIndex,
  endIndex,
  onPageChange,
  onResetFilters,
}: DiseaseAlertsListProps) {
  const navigate = useNavigate();

  return (
    <section
      aria-label="Danh sách cảnh báo"
      className="mt-[10px] flex min-h-[210px] flex-[1_1_0px] flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white mid:mt-[12px]"
    >
      {/* Card Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-[19px] pt-[11px]">
        <div className="flex items-baseline gap-3">
          <h2 className="text-[18px] font-semibold leading-[25px] text-portal-ink">
            Danh sách cảnh báo
          </h2>
          <span className="text-[12px] font-normal leading-[17px] text-ink-muted">
            {totalFiltered} cảnh báo
          </span>
        </div>
        <p className="text-[12px] font-normal leading-[17px] text-ink-muted">
          Cập nhật: {lastSyncedAt}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mt-[8px] flex shrink-0 flex-wrap items-center justify-between gap-3 px-[19px] pb-[10px]">
        {/* Status Tabs */}
        <div
          className="flex flex-wrap items-center gap-[10px]"
          role="tablist"
          aria-label="Lọc theo trạng thái cảnh báo"
        >
          {(
            [
              { key: 'all', label: `Tất cả (${counts.all})` },
              { key: 'active', label: `Đang hiệu lực (${counts.active})` },
              { key: 'expired', label: `Hết hạn (${counts.expired})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusTab === tab.key}
              onClick={() => onStatusTabChange(tab.key)}
              className={`h-[30px] cursor-pointer rounded-[6px] px-[10px] text-[13px] font-medium leading-[18px] transition-colors ${
                statusTab === tab.key
                  ? 'bg-[#ecfdf5] text-primary-solid'
                  : 'bg-canvas text-[#475569] hover:bg-[#f1f5f9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-[10px]">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm mã CB, bệnh, vùng..."
            aria-label="Tìm kiếm trong danh sách cảnh báo"
            className="h-[30px] w-[180px] rounded-[6px] border border-border-subtle bg-white px-[10px] text-[13px] text-[#334155] placeholder:text-ink-muted focus:border-primary-solid focus:outline-none"
          />

          <select
            aria-label="Lọc theo tên dịch bệnh"
            value={diseaseFilter}
            onChange={(e) => onDiseaseFilterChange(e.target.value)}
            className="h-[30px] cursor-pointer rounded-[6px] border border-border-subtle bg-white px-[9px] text-[13px] font-medium leading-[18px] text-[#475569] focus:border-primary-solid focus:outline-none"
          >
            <option value="all">Dịch bệnh: Tất cả</option>
            {diseaseOptions.map((d) => (
              <option key={d} value={d}>
                Dịch bệnh: {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo mức độ cảnh báo"
            value={severityFilter}
            onChange={(e) =>
              onSeverityFilterChange(e.target.value as AlertSeverityFilter)
            }
            className="h-[30px] cursor-pointer rounded-[6px] border border-border-subtle bg-white px-[9px] text-[13px] font-medium leading-[18px] text-[#475569] focus:border-primary-solid focus:outline-none"
          >
            <option value="all">Mức độ: Tất cả</option>
            <option value="high">Mức độ: Cao</option>
            <option value="medium">Mức độ: Trung bình</option>
            <option value="low">Mức độ: Thấp</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div
        ref={rowsRef}
        className="min-h-[118px] flex-[1_1_0px] overflow-x-auto overflow-y-hidden"
      >
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="h-[36px] bg-canvas text-[12px] font-medium leading-[17px] text-ink-muted">
              <th className="pl-[18px] pr-3 font-medium">Mã CB</th>
              <th className="px-3 font-medium">Tên dịch bệnh</th>
              <th className="px-3 font-medium">Mức độ</th>
              <th className="px-3 font-medium">Khu vực / số hộ</th>
              <th className="px-3 font-medium">Nguồn</th>
              <th className="px-3 font-medium">Ngày phát</th>
              <th className="px-3 font-medium">Trạng thái</th>
              <th className="pl-3 pr-[18px] font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {paginatedAlerts.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-10 text-center">
                  <p className="text-[14px] font-medium text-[#334155]">
                    Không có cảnh báo nào khớp với bộ lọc hiện tại.
                  </p>
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="mt-2 cursor-pointer text-[13px] font-medium text-primary-solid hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Đặt lại bộ lọc
                  </button>
                </td>
              </tr>
            ) : (
              paginatedAlerts.map((alert, idx) => {
                const isHighlighted =
                  selectedAlertId
                    ? selectedAlertId === alert.id
                    : idx === 0 && alert.severity === 'high' && alert.status === 'active';

                return (
                  <tr
                    key={alert.id}
                    onClick={() => navigate(ROUTES.alerts.detail(alert.id))}
                    className={`h-[41px] cursor-pointer border-b border-[#f1f5f9] transition-colors hover:bg-[#f0fdf8] ${
                      isHighlighted ? 'bg-[#f0fdf8]' : 'bg-white'
                    }`}
                  >
                    <td className="pl-[18px] pr-3 text-[13px] font-normal leading-[18px] text-ink-muted whitespace-nowrap">
                      {alert.code}
                    </td>
                    <td className="px-3 text-[13px] font-medium leading-[18px] text-[#334155] whitespace-nowrap">
                      {alert.diseaseName}
                    </td>
                    <td className="px-3 whitespace-nowrap">
                      <SeverityBadge severity={alert.severity} />
                    </td>
                    <td className="px-3 text-[13px] font-normal leading-[18px] text-[#334155] whitespace-nowrap">
                      {alert.regionName} · {alert.affectedHouseholds} hộ
                    </td>
                    <td className="px-3 text-[12px] font-normal leading-[17px] text-[#334155] whitespace-nowrap">
                      {alert.source}
                    </td>
                    <td className="px-3 text-[13px] font-normal leading-[18px] text-[#334155] whitespace-nowrap">
                      {alert.issuedDate}
                    </td>
                    <td className="px-3 whitespace-nowrap">
                      <AlertStatusBadge status={alert.status} />
                    </td>
                    <td
                      className="pl-3 pr-[18px] whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Link
                        to={ROUTES.alerts.detail(alert.id)}
                        className="text-[13px] font-medium leading-[18px] text-primary-solid hover:underline"
                      >
                        Xem chi tiết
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
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-[19px] py-[8px]">
        <p className="text-[12px] font-normal leading-[17px] text-ink-muted">
          Hiển thị {startIndex}–{endIndex} trong {totalFiltered} cảnh báo
        </p>

        <nav aria-label="Phân trang danh sách cảnh báo" className="flex items-center gap-[6px]">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            aria-label="Trang trước"
            className="flex h-[26px] w-[28px] cursor-pointer items-center justify-center rounded-[6px] bg-white text-[13px] font-medium text-[#475569] transition-colors hover:bg-[#f1f5f9] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ‹
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
            const isActive = page === safePage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-[26px] w-[28px] cursor-pointer items-center justify-center rounded-[6px] text-[13px] font-medium leading-[18px] transition-colors ${
                  isActive
                    ? 'bg-primary-solid text-white'
                    : 'bg-white text-[#475569] hover:bg-[#f1f5f9]'
                }`}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            aria-label="Trang sau"
            className="flex h-[26px] w-[28px] cursor-pointer items-center justify-center rounded-[6px] bg-white text-[13px] font-medium text-[#475569] transition-colors hover:bg-[#f1f5f9] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ›
          </button>
        </nav>
      </div>
    </section>
  );
}
