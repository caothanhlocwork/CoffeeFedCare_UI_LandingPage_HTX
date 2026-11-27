import type { RefObject } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ConfidenceBadge, ExpertStatusBadge } from './HealthCheckStatusBadge';
import { ROUTES } from '../../config/routes';
import type { HealthCheckRecord } from '../../data/healthChecksData';

interface HealthChecksTableProps {
  rowsRef: RefObject<HTMLDivElement | null>;
  totalFiltered: number;
  pagedChecks: HealthCheckRecord[];
  safePage: number;
  totalPages: number;
  startCount: number;
  endCount: number;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}

/**
 * Viewport-fitted health checks history table + pagination footer (Figma 463:1967).
 * Preserves exact `min-h-0 flex-[1_1_0px]` sizing on `rowsRef` so pagination never clips.
 */
export function HealthChecksTable({
  rowsRef,
  totalFiltered,
  pagedChecks,
  safePage,
  totalPages,
  startCount,
  endCount,
  onPageChange,
  onResetFilters,
}: HealthChecksTableProps) {
  const navigate = useNavigate();

  return (
    <section
      aria-label="Bảng lịch sử kiểm tra"
      className="mt-[10px] flex min-h-[210px] flex-[1_1_0px] flex-col overflow-hidden rounded-[10px] border border-border-subtle bg-white mid:mt-[12px]"
    >
      {/* Table Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-[19px] py-[10px] mid:py-[14px]">
        <div className="flex items-center gap-[12px]">
          <h2 className="text-[16px] font-semibold leading-[23.2px] text-portal-ink">
            Lịch sử kiểm tra
          </h2>
          <span className="inline-flex h-[24px] items-center justify-center rounded-[12px] bg-[#ecfdf5] px-[11px] text-[12px] font-medium leading-[1.45] text-primary-solid">
            {totalFiltered} lượt
          </span>
        </div>

        <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
          Cập nhật gần nhất: 13/11/2026
        </p>
      </div>

      {/* Responsive Table Wrapper */}
      <div
        ref={rowsRef}
        className="min-h-0 flex-[1_1_0px] overflow-x-auto overflow-y-hidden"
      >
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="h-[40px] bg-canvas text-[12px] font-medium leading-[1.45] text-ink-muted">
              <th className="w-[172px] pl-[19px] pr-3 font-medium">Mã / Ảnh</th>
              <th className="w-[160px] px-3 font-medium">Thành viên</th>
              <th className="w-[138px] px-3 font-medium">Khu trồng</th>
              <th className="w-[130px] px-3 font-medium">Ngày kiểm tra</th>
              <th className="w-[178px] px-3 font-medium">Kết quả AI</th>
              <th className="w-[210px] px-3 font-medium">Trạng thái chuyên gia</th>
              <th className="w-[128px] pr-[19px] pl-3 text-right font-medium">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {pagedChecks.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <p className="text-[14px] font-medium text-[#334155]">
                    Không tìm thấy lượt kiểm tra phù hợp với bộ lọc hiện tại.
                  </p>
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="mt-3 inline-flex cursor-pointer items-center rounded-[6px] border border-mint-soft bg-[#ecfdf5] px-3.5 py-1.5 text-[12px] font-medium text-primary-solid hover:bg-mint-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Đặt lại bộ lọc
                  </button>
                </td>
              </tr>
            ) : (
              pagedChecks.map((item, idx) => {
                const isFirstRow = idx === 0 && safePage === 1;
                return (
                  <tr
                    key={item.id}
                    onClick={() => navigate(ROUTES.healthChecks.detail(item.id))}
                    className={`h-[62px] cursor-pointer border-b border-[#f1f5f9] transition-colors duration-150 ${
                      isFirstRow
                        ? 'bg-[#f3fbf7] hover:bg-[#e8f8f0]'
                        : 'bg-white hover:bg-canvas'
                    }`}
                  >
                    <td className="pl-[20px] pr-3">
                      <div className="flex items-center gap-[10px]">
                        <img
                          src={item.scanImage}
                          alt={`Ảnh lá ${item.code}`}
                          width={48}
                          height={48}
                          className="h-[48px] w-[48px] shrink-0 rounded-[6px] object-cover"
                        />
                        <span className="text-[12px] font-medium leading-[1.45] tabular-nums text-[#334155]">
                          {item.code}
                        </span>
                      </div>
                    </td>

                    <td className="px-3">
                      <Link
                        to={ROUTES.members.profile(item.memberId)}
                        onClick={(e) => e.stopPropagation()}
                        className="block text-[13px] font-medium leading-[1.45] text-portal-ink hover:text-brand-deep hover:underline"
                      >
                        {item.memberName}
                      </Link>
                      <p className="mt-[2px] text-[11px] font-normal leading-[15.95px] text-ink-muted">
                        {item.memberId}
                      </p>
                    </td>

                    <td className="px-3">
                      <Link
                        to={ROUTES.zones.detail(item.zoneId)}
                        onClick={(e) => e.stopPropagation()}
                        className="block text-[13px] font-normal leading-[1.45] text-[#475569] hover:text-brand-deep hover:underline"
                      >
                        {item.zoneLabel}
                      </Link>
                      <p className="mt-[2px] text-[11px] font-normal leading-[15.95px] text-ink-muted">
                        {item.shortLocation}
                      </p>
                    </td>

                    <td className="px-3">
                      <p className="text-[13px] font-normal leading-[1.45] tabular-nums text-[#475569]">
                        {item.checkDate}
                      </p>
                      <p className="mt-[2px] text-[11px] font-normal leading-[15.95px] tabular-nums text-ink-muted">
                        {item.checkTime}
                      </p>
                    </td>

                    <td className="px-3">
                      <p className="text-[13px] font-medium leading-[1.45] text-[#334155]">
                        {item.aiDiagnosis}
                      </p>
                      <div className="mt-[3px]">
                        <ConfidenceBadge confidence={item.confidence} size="sm" />
                      </div>
                    </td>

                    <td className="px-3">
                      <ExpertStatusBadge status={item.expertStatus} showDot size="sm" />
                    </td>

                    <td className="pr-[19px] pl-3 text-right">
                      <Link
                        to={ROUTES.healthChecks.detail(item.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-[29px] items-center justify-end gap-[6px] rounded-[5px] px-[6px] text-[12px] font-medium leading-[1.45] text-primary-solid hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                      >
                        <span>Xem chi tiết</span>
                        <img
                          src="/assets/health/icon-chevron-right.svg"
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
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-[19px] py-[10px]">
        <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
          {totalFiltered === 0
            ? 'Không có lượt kiểm tra nào'
            : `Hiển thị ${startCount}–${endCount} trong ${totalFiltered} lượt kiểm tra`}
        </p>

        <nav aria-label="Phân trang lịch sử kiểm tra" className="flex items-center gap-[8px]">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            aria-label="Trang trước"
            className="flex h-[30px] w-[33px] cursor-pointer items-center justify-center rounded-[5px] border border-border-subtle bg-white hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-45"
          >
            <img
              src="/assets/health/icon-prev.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
            const isActive = pageNum === safePage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[5px] text-[12px] font-medium leading-[1.45] transition-colors ${
                  isActive
                    ? 'bg-[#ecfdf5] text-primary-solid'
                    : 'bg-white text-ink-muted hover:bg-canvas'
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            aria-label="Trang tiếp"
            className="flex h-[30px] w-[33px] cursor-pointer items-center justify-center rounded-[5px] border border-border-subtle bg-white hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-45"
          >
            <img
              src="/assets/health/icon-next.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </button>
        </nav>
      </div>
    </section>
  );
}
