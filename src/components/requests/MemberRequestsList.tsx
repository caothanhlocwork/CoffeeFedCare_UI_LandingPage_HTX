import type { RefObject } from 'react';
import { RequestStatusBadge } from './RequestStatusBadge';
import type { MemberRequestRecord, MemberRequestStatus } from '../../data/memberRequestsData';

export type RequestStatusTab = 'all' | MemberRequestStatus;
export type RequestSortOption = 'newest' | 'oldest' | 'areaDesc' | 'nameAsc';

const TAB_ITEMS: Array<{ key: RequestStatusTab; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chờ duyệt' },
  { key: 'approved', label: 'Đã duyệt' },
  { key: 'rejected', label: 'Từ chối' },
];

interface MemberRequestsListProps {
  rowsRef: RefObject<HTMLDivElement | null>;
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  statusTab: RequestStatusTab;
  onTabChange: (tab: RequestStatusTab) => void;
  countsByTab: Record<RequestStatusTab, number>;
  sortBy: RequestSortOption;
  onSortChange: (sort: RequestSortOption) => void;
  paginatedRequests: MemberRequestRecord[];
  totalFiltered: number;
  selectedRequestId: string | null;
  onSelectRequest: (id: string) => void;
  onResetToAll: () => void;
  safePage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
}

/**
 * Left-column filterable requests list & viewport-fitted table (Figma 463:1236).
 */
export function MemberRequestsList({
  rowsRef,
  searchQuery,
  onSearchQueryChange,
  statusTab,
  onTabChange,
  countsByTab,
  sortBy,
  onSortChange,
  paginatedRequests,
  totalFiltered,
  selectedRequestId,
  onSelectRequest,
  onResetToAll,
  safePage,
  totalPages,
  startIndex,
  endIndex,
  onPageChange,
}: MemberRequestsListProps) {
  const footerSuffix =
    statusTab === 'pending'
      ? 'yêu cầu đang chờ'
      : statusTab === 'approved'
        ? 'yêu cầu đã duyệt'
        : statusTab === 'rejected'
          ? 'yêu cầu từ chối'
          : 'yêu cầu';

  return (
    <div className="flex min-h-0 min-w-0 flex-col">
      {/* Search Input (40px) */}
      <div className="relative flex h-[40px] w-full shrink-0 items-center rounded-[8px] border border-border-subtle bg-white px-[12px] focus-within:border-brand-deep">
        <span
          className="mr-[10px] flex h-5 w-5 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <img
            src="/assets/requests/icon-search.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none"
          />
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="Tìm theo tên hoặc số điện thoại..."
          aria-label="Tìm theo tên hoặc số điện thoại"
          className="h-full w-full bg-transparent text-[13px] font-normal leading-[1.45] text-portal-ink placeholder:text-ink-muted focus:outline-none"
        />
      </div>

      {/* Filter Tabs + Sort Control */}
      <div className="mt-[10px] flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Lọc yêu cầu theo trạng thái"
          className="flex flex-wrap items-center gap-[8px]"
        >
          {TAB_ITEMS.map((tab) => {
            const isActive = statusTab === tab.key;
            const count = countsByTab[tab.key];
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.key)}
                className={`inline-flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[7px] px-[14px] text-[13px] leading-[1.45] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                  isActive
                    ? 'bg-[#e2e8f0] font-semibold text-portal-ink'
                    : 'font-medium text-ink-muted hover:bg-white hover:text-portal-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isActive ? 'text-[#475569]' : 'text-ink-muted'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="requests-sort-select" className="text-[12px] text-ink-muted">
            Sắp xếp:
          </label>
          <select
            id="requests-sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as RequestSortOption)}
            className="h-[34px] cursor-pointer rounded-[7px] border border-border-subtle bg-white px-2.5 text-[12px] font-medium text-portal-ink focus:border-brand-deep focus:outline-none"
          >
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="areaDesc">Diện tích lớn nhất</option>
            <option value="nameAsc">Tên A–Z</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <section
        aria-label="Danh sách yêu cầu tham gia"
        className="mt-[10px] flex min-h-0 flex-[1_1_0px] flex-col overflow-hidden rounded-[10px] border border-border-subtle bg-white"
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-x-auto">
          <div className="flex min-h-0 min-w-[620px] flex-1 flex-col">
            {/* Table Header (40px) */}
            <div className="grid h-[40px] shrink-0 grid-cols-[1.45fr_1.1fr_1fr_1.1fr] items-center border-b border-border-subtle bg-canvas px-[19px] text-[12px] font-semibold tracking-wide text-ink-muted">
              <div>NÔNG DÂN</div>
              <div>LIÊN HỆ / VÙNG</div>
              <div>NGÀY / TRẠNG THÁI</div>
              <div>HỒ SƠ ĐẤT ĐAI</div>
            </div>

            {/* Table Rows */}
            <div
              ref={rowsRef}
              className="flex min-h-[216px] flex-[1_1_0px] flex-col overflow-hidden"
            >
              {paginatedRequests.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                  <p className="text-[14px] font-semibold text-portal-ink">
                    Không có yêu cầu phù hợp
                  </p>
                  <p className="mt-1 text-[13px] text-ink-muted">
                    Thử thay đổi từ khóa tìm kiếm hoặc chọn bộ lọc trạng thái khác.
                  </p>
                  <button
                    type="button"
                    onClick={onResetToAll}
                    className="mt-3 cursor-pointer text-[12px] font-semibold text-brand-deep hover:underline"
                  >
                    Xem tất cả yêu cầu
                  </button>
                </div>
              ) : (
                <div>
                  {paginatedRequests.map((req) => {
                    const isSelected = selectedRequestId === req.id;
                    const doc = req.documents[0];
                    return (
                      <div
                        key={req.id}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        onClick={() => onSelectRequest(req.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectRequest(req.id);
                          }
                        }}
                        className={`relative grid h-[72px] shrink-0 cursor-pointer grid-cols-[1.45fr_1.1fr_1fr_1.1fr] items-center border-b border-[#f1f5f9] px-[19px] py-[6px] transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-deep ${
                          isSelected ? 'bg-[#f0fdf9]' : 'bg-white hover:bg-canvas'
                        }`}
                      >
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-[3px] bg-primary"
                          />
                        )}

                        <div className="flex min-w-0 items-center gap-[12px] pr-2">
                          <img
                            src={req.avatar}
                            alt={req.farmerName}
                            width={40}
                            height={40}
                            className="h-[40px] w-[40px] shrink-0 rounded-[20px] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold leading-[1.45] text-portal-ink">
                              {req.farmerName}
                            </p>
                            <p className="mt-[2px] truncate text-[11px] font-normal leading-[1.45] text-ink-muted">
                              {req.roleLabel} · {req.province}
                            </p>
                          </div>
                        </div>

                        <div className="min-w-0 pr-2">
                          <p className="truncate text-[12px] font-normal leading-[1.45] tabular-nums text-portal-ink">
                            {req.phone}
                          </p>
                          <p className="mt-[4px] truncate text-[12px] font-normal leading-[1.45] text-portal-ink">
                            {req.district}
                          </p>
                        </div>

                        <div className="min-w-0 pr-2">
                          <p className="text-[12px] font-normal leading-[1.45] tabular-nums text-ink-muted">
                            {req.submittedDate}
                          </p>
                          <div className="mt-[6px]">
                            <RequestStatusBadge status={req.status} />
                          </div>
                        </div>

                        <div className="flex min-w-0 items-center gap-[7px]">
                          <span
                            className="flex h-[19px] w-[19px] shrink-0 items-center justify-center"
                            aria-hidden="true"
                          >
                            <img
                              src="/assets/requests/icon-pdf.svg"
                              alt=""
                              aria-hidden="true"
                              className="block max-w-none"
                            />
                          </span>
                          <span className="truncate text-[11px] font-normal leading-[1.45] text-ink-muted">
                            {doc ? doc.fileName : 'Chưa đính kèm'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Pagination Footer */}
      <div className="mt-[10px] flex shrink-0 flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
          {totalFiltered === 0
            ? 'Không có yêu cầu nào'
            : `Hiển thị ${startIndex}–${endIndex} trong ${totalFiltered} ${footerSuffix}`}
        </p>

        <div className="flex items-center gap-[8px]">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
            const active = page === safePage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[6px] text-[12px] tabular-nums transition-colors ${
                  active
                    ? 'bg-[#e2e8f0] font-semibold text-portal-ink'
                    : 'font-normal text-ink-muted hover:bg-white hover:text-portal-ink'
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
            className="inline-flex h-[32px] w-[28px] cursor-pointer items-center justify-center rounded-[6px] text-ink-muted hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <img
              src="/assets/requests/icon-chevron-next.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
