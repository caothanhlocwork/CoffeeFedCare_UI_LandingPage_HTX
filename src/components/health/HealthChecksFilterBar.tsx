import type { DiseaseCategory } from '../../data/healthChecksData';

export type ConfidenceFilter = 'all' | 'high' | 'medium' | 'low';
export type DateRangeFilter = 'all' | '2026-11' | '2026-10' | 'last7';

interface MemberOption {
  id: string;
  name: string;
}

interface HealthChecksFilterBarProps {
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  diseaseFilter: DiseaseCategory | 'all';
  onDiseaseFilterChange: (val: DiseaseCategory | 'all') => void;
  confidenceFilter: ConfidenceFilter;
  onConfidenceFilterChange: (val: ConfidenceFilter) => void;
  dateRangeFilter: DateRangeFilter;
  onDateRangeFilterChange: (val: DateRangeFilter) => void;
  memberFilter: string;
  onMemberFilterChange: (val: string) => void;
  memberOptions: MemberOption[];
  expertOnly: boolean;
  onToggleExpertOnly: () => void;
  zoneQueryFilter: string;
  onClearZoneParam: () => void;
  onResetFilters: () => void;
}

/**
 * Filter bar controls for HealthChecksListPage (keeps exact compact vertical spacing).
 */
export function HealthChecksFilterBar({
  searchQuery,
  onSearchQueryChange,
  diseaseFilter,
  onDiseaseFilterChange,
  confidenceFilter,
  onConfidenceFilterChange,
  dateRangeFilter,
  onDateRangeFilterChange,
  memberFilter,
  onMemberFilterChange,
  memberOptions,
  expertOnly,
  onToggleExpertOnly,
  zoneQueryFilter,
  onClearZoneParam,
  onResetFilters,
}: HealthChecksFilterBarProps) {
  return (
    <section aria-label="Bộ lọc lịch sử kiểm tra" className="mt-[8px] shrink-0 mid:mt-[12px]">
      <div className="flex flex-wrap items-center gap-[12px] xl:flex-nowrap">
        {/* Search Box */}
        <div className="flex h-[40px] w-full items-center gap-[9px] rounded-[7px] border border-border-subtle bg-white px-[11px] focus-within:border-brand-deep xl:w-[278px]">
          <img
            src="/assets/health/icon-search.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none shrink-0"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Tìm mã kiểm tra, tên thành viên..."
            aria-label="Tìm mã kiểm tra, tên thành viên"
            className="h-full w-full bg-transparent text-[13px] font-normal leading-[1.45] text-portal-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>

        {/* Disease Type */}
        <div className="relative w-full sm:w-[164px]">
          <select
            aria-label="Lọc theo loại bệnh"
            value={diseaseFilter}
            onChange={(e) =>
              onDiseaseFilterChange(e.target.value as DiseaseCategory | 'all')
            }
            className="h-[40px] w-full cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pr-[34px] pl-[12px] text-[13px] font-normal leading-[1.45] text-[#475569] focus:border-brand-deep focus:outline-none"
          >
            <option value="all">Loại bệnh</option>
            <option value="Gỉ sắt">Gỉ sắt</option>
            <option value="Đốm mắt cua">Đốm mắt cua</option>
            <option value="Thiếu dinh dưỡng">Thiếu dinh dưỡng</option>
            <option value="Nấm hồng">Nấm hồng</option>
            <option value="Khỏe mạnh">Khỏe mạnh</option>
          </select>
          <img
            src="/assets/health/icon-chevron-down.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[11px] right-[12px] block max-w-none"
          />
        </div>

        {/* AI Confidence */}
        <div className="relative w-full sm:w-[164px]">
          <select
            aria-label="Lọc theo độ tin cậy AI"
            value={confidenceFilter}
            onChange={(e) =>
              onConfidenceFilterChange(e.target.value as ConfidenceFilter)
            }
            className="h-[40px] w-full cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pr-[34px] pl-[12px] text-[13px] font-normal leading-[1.45] text-[#475569] focus:border-brand-deep focus:outline-none"
          >
            <option value="all">Độ tin cậy AI</option>
            <option value="high">Cao (≥ 85%)</option>
            <option value="medium">Trung bình (70–84%)</option>
            <option value="low">Cần xem xét (&lt; 70%)</option>
          </select>
          <img
            src="/assets/health/icon-chevron-down.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[11px] right-[12px] block max-w-none"
          />
        </div>

        {/* Date Range */}
        <div className="relative w-full sm:w-[246px]">
          <select
            aria-label="Lọc theo khoảng thời gian"
            value={dateRangeFilter}
            onChange={(e) =>
              onDateRangeFilterChange(e.target.value as DateRangeFilter)
            }
            className="h-[40px] w-full cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pr-[34px] pl-[12px] text-[13px] font-normal leading-[1.45] text-[#475569] focus:border-brand-deep focus:outline-none"
          >
            <option value="all">01/06 – 13/11/2026</option>
            <option value="last7">7 ngày gần nhất (07–13/11/2026)</option>
            <option value="2026-11">Tháng 11/2026</option>
            <option value="2026-10">Tháng 10/2026</option>
          </select>
          <img
            src="/assets/health/icon-chevron-down.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[11px] right-[12px] block max-w-none"
          />
        </div>

        {/* Member */}
        <div className="relative w-full sm:w-[216px]">
          <select
            aria-label="Lọc theo thành viên"
            value={memberFilter}
            onChange={(e) => onMemberFilterChange(e.target.value)}
            className="h-[40px] w-full cursor-pointer appearance-none rounded-[7px] border border-border-subtle bg-white pr-[34px] pl-[12px] text-[13px] font-normal leading-[1.45] text-[#475569] focus:border-brand-deep focus:outline-none"
          >
            <option value="all">Thành viên</option>
            {memberOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.id})
              </option>
            ))}
          </select>
          <img
            src="/assets/health/icon-chevron-down.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[11px] right-[12px] block max-w-none"
          />
        </div>
      </div>

      {/* Second Filter Row: Expert Request Toggle + Active Query Chips + Reset */}
      <div className="mt-[8px] flex flex-wrap items-center justify-between gap-3 mid:mt-[12px]">
        <div className="flex flex-wrap items-center gap-[13px]">
          <button
            type="button"
            role="switch"
            aria-checked={expertOnly}
            onClick={onToggleExpertOnly}
            className={`inline-flex h-[31px] cursor-pointer items-center gap-[9px] rounded-[16px] border px-[10px] text-[12px] font-medium leading-[1.45] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
              expertOnly
                ? 'border-primary bg-[#ecfdf5] text-brand-deep'
                : 'border-border-subtle bg-white text-[#475569] hover:bg-canvas'
            }`}
          >
            {expertOnly ? (
              <span
                aria-hidden="true"
                className="relative inline-flex h-[15px] w-[26px] items-center rounded-full bg-primary p-[2px]"
              >
                <span className="ml-auto h-[11px] w-[11px] rounded-full bg-white shadow-xs" />
              </span>
            ) : (
              <img
                src="/assets/health/toggle-off.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            )}
            <span>Yêu cầu chuyên gia</span>
          </button>

          <span className="text-[12px] font-normal leading-[1.45] text-ink-muted">
            {expertOnly
              ? 'Chỉ hiển thị lượt đang chờ chuyên gia xem xét'
              : 'Hiển thị tất cả kết quả kiểm tra'}
          </span>

          {zoneQueryFilter && (
            <span className="inline-flex h-[26px] items-center gap-1.5 rounded-[13px] border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 text-[11px] font-medium text-brand-deep">
              <span>Vùng trồng: {zoneQueryFilter}</span>
              <button
                type="button"
                onClick={onClearZoneParam}
                aria-label="Xóa lọc vùng trồng"
                className="cursor-pointer font-bold hover:text-[#043e2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                ×
              </button>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          className="cursor-pointer text-[12px] font-medium leading-[1.45] text-primary-solid hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          Xóa bộ lọc
        </button>
      </div>
    </section>
  );
}
