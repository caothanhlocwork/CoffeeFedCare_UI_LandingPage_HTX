export type MemberStatusFilter = 'all' | 'active' | 'suspended';

interface MembersFilterBarProps {
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  statusFilter: MemberStatusFilter;
  onStatusFilterChange: (val: MemberStatusFilter) => void;
  joinPeriod: 'all' | '2023' | '2024';
  onJoinPeriodChange: (val: 'all' | '2023' | '2024') => void;
  areaFilter: 'all' | 'lt10' | 'gte10';
  onAreaFilterChange: (val: 'all' | 'lt10' | 'gte10') => void;
  onResetFilters: () => void;
}

/**
 * Filter bar card for MembersListPage (Figma 1116×96).
 */
export function MembersFilterBar({
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  joinPeriod,
  onJoinPeriodChange,
  areaFilter,
  onAreaFilterChange,
  onResetFilters,
}: MembersFilterBarProps) {
  return (
    <section
      aria-label="Bộ lọc thành viên"
      className="mt-[14px] rounded-[10px] border border-border-subtle bg-white px-[15px] pt-[15px] pb-[13px]"
    >
      <div className="flex flex-wrap items-center gap-[12px] xl:flex-nowrap">
        {/* Search by name or phone */}
        <div className="relative flex h-[38px] w-full items-center rounded-[6px] border border-border-subtle bg-white px-[10px] focus-within:border-brand-deep sm:w-[260px]">
          <img
            src="/assets/members/icon-search-sm.svg"
            alt=""
            aria-hidden="true"
            className="mr-[9px] block max-w-none shrink-0"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Tìm theo tên hoặc số điện thoại"
            aria-label="Tìm theo tên hoặc số điện thoại"
            className="h-full w-full bg-transparent text-[11px] font-normal leading-[18px] text-portal-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>

        {/* Segmented status tabs */}
        <div
          role="group"
          aria-label="Lọc theo trạng thái"
          className="flex h-[38px] w-full items-center rounded-[7px] border border-border-subtle bg-canvas p-[2px] sm:w-[306px]"
        >
          {(
            [
              { key: 'all', label: 'Tất cả', width: 'w-[70px]' },
              { key: 'active', label: 'Hoạt động', width: 'w-[116px]' },
              { key: 'suspended', label: 'Tạm ngưng', width: 'w-[114px]' },
            ] as const
          ).map((tab) => {
            const isSelected = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onStatusFilterChange(tab.key)}
                className={`flex h-[32px] ${tab.width} cursor-pointer items-center justify-center rounded-[5px] text-[12px] leading-[18px] transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[#ecfdf5] font-semibold text-brand-deep'
                    : 'font-medium text-ink-muted hover:text-portal-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Join date range filter */}
        <div className="relative w-full sm:w-[224px]">
          <img
            src="/assets/members/icon-calendar.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-[10px] top-1/2 -translate-y-1/2 block max-w-none"
          />
          <select
            aria-label="Khoảng ngày tham gia"
            value={joinPeriod}
            onChange={(e) => onJoinPeriodChange(e.target.value as 'all' | '2023' | '2024')}
            className="h-[38px] w-full cursor-pointer appearance-none rounded-[6px] border border-border-subtle bg-white pl-[35px] pr-[30px] text-[12px] font-medium leading-[18px] text-portal-ink focus:border-brand-deep focus:outline-none"
          >
            <option value="all">Khoảng ngày tham gia</option>
            <option value="2023">Tham gia năm 2023</option>
            <option value="2024">Tham gia năm 2024</option>
          </select>
          <img
            src="/assets/members/icon-down-16.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 block max-w-none"
          />
        </div>

        {/* Area filter */}
        <div className="relative w-full sm:w-[250px]">
          <select
            aria-label="Diện tích canh tác (ha)"
            value={areaFilter}
            onChange={(e) => onAreaFilterChange(e.target.value as 'all' | 'lt10' | 'gte10')}
            className="h-[38px] w-full cursor-pointer appearance-none rounded-[6px] border border-border-subtle bg-white pl-[11px] pr-[32px] text-[12px] font-medium leading-[18px] text-portal-ink focus:border-brand-deep focus:outline-none"
          >
            <option value="all">Diện tích canh tác (ha)</option>
            <option value="lt10">Dưới 10 ha</option>
            <option value="gte10">Từ 10 ha trở lên</option>
          </select>
          <img
            src="/assets/members/icon-down-16.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 block max-w-none"
          />
        </div>
      </div>

      {/* Bottom Filter Row */}
      <div className="mt-[10px] flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] font-normal leading-[18px] text-ink-muted">
          Lọc nhanh thành viên để theo dõi và quản lý.
        </p>

        <button
          type="button"
          onClick={onResetFilters}
          className="cursor-pointer text-[12px] font-medium leading-[18px] text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          Đặt lại bộ lọc
        </button>
      </div>
    </section>
  );
}
