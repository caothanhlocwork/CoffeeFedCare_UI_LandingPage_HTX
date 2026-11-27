import { Link } from 'react-router-dom';
import { StatusBadge } from '../ui/StatusBadge';
import { ROUTES } from '../../config/routes';
import { formatAreaVi, type MemberRecord, type MemberStatus } from '../../data/membersData';

export type MemberSortKey =
  | 'name'
  | 'phone'
  | 'joinDate'
  | 'plotsCount'
  | 'areaHa'
  | 'lastActivity'
  | 'status';

interface MembersTableProps {
  totalFiltered: number;
  allSelected: boolean;
  selectedIds: string[];
  paginatedMembers: MemberRecord[];
  pageSize: number;
  safePage: number;
  totalPages: number;
  startIndex: number;
  onToggleAll: () => void;
  onToggleRow: (id: string) => void;
  onSort: (key: MemberSortKey) => void;
  onActivateDirect: (member: MemberRecord) => void;
  onRequestSuspend: (member: MemberRecord) => void;
  onResetFilters: () => void;
  onPageSizeChange: (size: number) => void;
  onPageChange: (page: number) => void;
}

/**
 * Members data table with sortable columns, direct status switches, and footer pagination.
 */
export function MembersTable({
  totalFiltered,
  allSelected,
  selectedIds,
  paginatedMembers,
  pageSize,
  safePage,
  totalPages,
  startIndex,
  onToggleAll,
  onToggleRow,
  onSort,
  onActivateDirect,
  onRequestSuspend,
  onResetFilters,
  onPageSizeChange,
  onPageChange,
}: MembersTableProps) {
  const renderStatusPill = (status: MemberStatus) =>
    status === 'suspended' ? (
      <StatusBadge tone="neutral" dot size="sm" className="h-[26px] w-[96px] text-[11px]">
        Tạm ngưng
      </StatusBadge>
    ) : (
      <StatusBadge tone="success" dot size="sm" className="h-[26px] w-[102px] text-[11px]">
        Hoạt động
      </StatusBadge>
    );

  return (
    <section
      aria-label="Bảng danh sách thành viên"
      className="mt-[20px] overflow-hidden rounded-[10px] border border-border-subtle bg-white"
    >
      {/* Table Top Bar (48px) */}
      <div className="flex h-[48px] items-center justify-between border-b border-border-subtle px-[18px]">
        <div className="flex items-center gap-[14px]">
          <h2 className="text-[14px] font-semibold leading-[21px] text-portal-ink">
            Tất cả thành viên
          </h2>
          <span className="inline-flex h-[22px] items-center rounded-[11px] bg-[#f1f5f9] px-[10px] text-[11px] font-medium leading-[17px] tabular-nums text-[#475569]">
            {totalFiltered}
          </span>
        </div>

        <div className="flex items-center gap-[8px]">
          <span className="h-[6px] w-[6px] rounded-full bg-primary" />
          <span className="text-[11px] font-normal leading-[17px] text-ink-muted">
            Vừa cập nhật
          </span>
        </div>
      </div>

      {/* Horizontal scroll wrapper for narrow viewports */}
      <div className="overflow-x-auto">
        <div className="min-w-[1114px]">
          {/* Column Headers (48px) */}
          <div className="grid h-[48px] grid-cols-[40px_210px_120px_102px_82px_96px_134px_132px_1fr] items-center border-b border-border-subtle bg-canvas text-[12px] font-semibold leading-[15px] text-ink-muted">
            <div className="flex items-center justify-center">
              <input
                type="checkbox"
                aria-label="Chọn tất cả thành viên"
                checked={allSelected}
                onChange={onToggleAll}
                className="h-[16px] w-[16px] cursor-pointer rounded-[4px] border border-border-control accent-[#10b981]"
              />
            </div>

            <button
              type="button"
              onClick={() => onSort('name')}
              className="flex cursor-pointer items-center justify-between px-[8px] text-left hover:text-portal-ink"
            >
              <span>Thành viên</span>
              <img src="/assets/members/icon-sort.svg" alt="" aria-hidden="true" className="block max-w-none" />
            </button>

            <button
              type="button"
              onClick={() => onSort('phone')}
              className="flex cursor-pointer items-center justify-between px-[8px] text-left hover:text-portal-ink"
            >
              <span>Số điện thoại</span>
              <img src="/assets/members/icon-sort.svg" alt="" aria-hidden="true" className="block max-w-none" />
            </button>

            <button
              type="button"
              onClick={() => onSort('joinDate')}
              className="flex cursor-pointer items-center justify-between px-[8px] text-left hover:text-portal-ink"
            >
              <span>Ngày tham gia</span>
              <img src="/assets/members/icon-sort.svg" alt="" aria-hidden="true" className="block max-w-none" />
            </button>

            <button
              type="button"
              onClick={() => onSort('plotsCount')}
              className="flex cursor-pointer items-center justify-between px-[8px] text-left leading-[13px] hover:text-portal-ink"
            >
              <span>
                Số lô
                <br />
                canh tác
              </span>
              <img src="/assets/members/icon-sort.svg" alt="" aria-hidden="true" className="block max-w-none" />
            </button>

            <button
              type="button"
              onClick={() => onSort('areaHa')}
              className="flex cursor-pointer items-center justify-between px-[8px] text-left leading-[13px] hover:text-portal-ink"
            >
              <span>
                Tổng diện
                <br />
                tích (ha)
              </span>
              <img src="/assets/members/icon-sort.svg" alt="" aria-hidden="true" className="block max-w-none" />
            </button>

            <button
              type="button"
              onClick={() => onSort('lastActivity')}
              className="flex cursor-pointer items-center justify-between px-[8px] text-left leading-[13px] hover:text-portal-ink"
            >
              <span>
                Hoạt động
                <br />
                gần nhất
              </span>
              <img src="/assets/members/icon-sort.svg" alt="" aria-hidden="true" className="block max-w-none" />
            </button>

            <button
              type="button"
              onClick={() => onSort('status')}
              className="flex cursor-pointer items-center justify-between px-[8px] text-left hover:text-portal-ink"
            >
              <span>Trạng thái</span>
              <img src="/assets/members/icon-sort.svg" alt="" aria-hidden="true" className="block max-w-none" />
            </button>

            <div className="px-[8px]">Thao tác</div>
          </div>

          {/* Rows (58px each) */}
          {totalFiltered === 0 ? (
            <div className="flex h-[240px] flex-col items-center justify-center text-center">
              <p className="text-[14px] font-medium text-portal-ink">
                Không tìm thấy thành viên phù hợp với bộ lọc
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-2 cursor-pointer text-[12px] font-medium text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            paginatedMembers.map((member) => {
              const isSuspended = member.status === 'suspended';

              return (
                <div
                  key={member.id}
                  className="grid h-[58px] grid-cols-[40px_210px_120px_102px_82px_96px_134px_132px_1fr] items-center border-b border-[#f1f5f9] bg-white transition-colors duration-150 hover:bg-canvas"
                >
                  <div className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      aria-label={`Chọn ${member.name}`}
                      checked={selectedIds.includes(member.id)}
                      onChange={() => onToggleRow(member.id)}
                      className="h-[16px] w-[16px] cursor-pointer rounded-[4px] border border-border-control accent-[#10b981]"
                    />
                  </div>

                  <div className="flex items-center gap-[10px] px-[8px]">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      width={32}
                      height={32}
                      className="h-[32px] w-[32px] shrink-0 rounded-[16px] object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        to={ROUTES.members.profile(member.id)}
                        className="block truncate text-[12px] font-medium leading-[18px] text-portal-ink hover:text-brand-deep hover:underline"
                      >
                        {member.name}
                      </Link>
                      <p className="text-[12px] font-normal leading-[15px] tabular-nums text-ink-muted">
                        {member.code}
                      </p>
                    </div>
                  </div>

                  <div className="px-[8px] text-[12px] font-normal leading-[18px] tabular-nums text-[#475569]">
                    {member.phone}
                  </div>

                  <div className="px-[8px] text-[11px] font-normal leading-[17px] tabular-nums text-[#475569]">
                    {member.joinDate}
                  </div>

                  <div className="px-[8px] text-center text-[12px] font-medium leading-[18px] tabular-nums text-portal-ink">
                    {member.plotsCount}
                  </div>

                  <div className="px-[8px] text-center text-[12px] font-medium leading-[18px] tabular-nums text-portal-ink">
                    {formatAreaVi(member.areaHa)}
                  </div>

                  <div className="px-[8px] text-[11px] font-normal leading-[17px] text-ink-muted">
                    {member.lastActivity}
                  </div>

                  <div className="px-[8px]">{renderStatusPill(member.status)}</div>

                  <div className="flex items-center gap-[12px] px-[8px]">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!isSuspended}
                      aria-label={
                        isSuspended
                          ? `Kích hoạt lại ${member.name}`
                          : `Tạm ngưng ${member.name}`
                      }
                      title={
                        isSuspended
                          ? 'Đang tạm ngưng · Bật để kích hoạt lại'
                          : 'Đang hoạt động · Tắt để tạm ngưng'
                      }
                      onClick={() => {
                        if (isSuspended) {
                          onActivateDirect(member);
                        } else {
                          onRequestSuspend(member);
                        }
                      }}
                      className={`relative inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 ${
                        !isSuspended
                          ? 'bg-primary hover:bg-[#059669]'
                          : 'bg-[#cbd5e1] hover:bg-[#94a3b8]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_2px_rgba(15,23,42,0.2)] transition-transform duration-200 ${
                          !isSuspended ? 'translate-x-[20px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </button>

                    <Link
                      to={ROUTES.members.profile(member.id)}
                      className="inline-flex h-[32px] items-center justify-center gap-[6px] rounded-[6px] border border-border-subtle bg-white px-[10px] text-[11px] font-medium leading-[17px] whitespace-nowrap text-brand-deep transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                    >
                      <span>Xem chi tiết</span>
                      <img
                        src="/assets/members/icon-chevron-right.svg"
                        alt=""
                        aria-hidden="true"
                        className="block max-w-none"
                      />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Pagination Footer (64px) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-[18px] py-3 sm:h-[64px] sm:py-0">
        <div className="flex flex-wrap items-center gap-[24px]">
          <p className="text-[11px] font-normal leading-[17px] text-ink-muted">
            Hiển thị {totalFiltered === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + pageSize, totalFiltered)} trong {totalFiltered} thành viên
          </p>

          <div className="flex items-center gap-[10px]">
            <span className="text-[11px] font-normal leading-[17px] text-ink-muted">
              Số dòng mỗi trang
            </span>
            <div className="relative">
              <select
                aria-label="Số dòng mỗi trang"
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="h-[32px] w-[58px] cursor-pointer appearance-none rounded-[6px] border border-border-subtle bg-white pl-[12px] pr-[24px] text-[12px] font-medium leading-[18px] text-portal-ink focus:border-brand-deep focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={8}>8</option>
                <option value={16}>16</option>
              </select>
              <img
                src="/assets/members/icon-down-14.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[8px] top-1/2 -translate-y-1/2 block max-w-none"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-[6px]">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            className="inline-flex h-[32px] w-[70px] cursor-pointer items-center justify-center rounded-[6px] border border-border-subtle bg-white text-[11px] font-medium text-ink-muted hover:bg-canvas disabled:cursor-not-allowed disabled:text-ink-muted disabled:hover:bg-white"
          >
            Trước
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[6px] border text-[11px] tabular-nums transition-colors duration-150 ${
                safePage === p
                  ? 'border-primary bg-primary-solid font-semibold text-white active:bg-brand-deep'
                  : 'border-border-subtle bg-white font-medium text-ink-muted hover:bg-canvas'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            className="inline-flex h-[32px] w-[60px] cursor-pointer items-center justify-center rounded-[6px] border border-border-subtle bg-white text-[11px] font-medium text-ink-muted hover:bg-canvas disabled:cursor-not-allowed disabled:text-ink-muted disabled:hover:bg-white"
          >
            Sau
          </button>
        </div>
      </div>
    </section>
  );
}
