interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Shared accessible pagination control with WCAG 2.1 AA contrast and full interactive states.
 */
export function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = 'mục',
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  compact = false,
  className = '',
}: PaginationBarProps) {
  const safePage = Math.max(1, Math.min(currentPage, Math.max(1, totalPages)));
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);

  const btnHeight = compact ? 'h-[30px]' : 'h-[34px]';
  const btnWidth = compact ? 'min-w-[30px]' : 'min-w-[34px]';
  const btnText = compact ? 'text-[12px]' : 'text-[13px]';

  return (
    <nav
      aria-label={`Phân trang ${itemLabel}`}
      className={`flex flex-wrap items-center justify-between gap-2 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-[12px] font-normal leading-[1.45] text-ink-secondary">
          Hiển thị <span className="font-semibold text-portal-ink">{start}–{end}</span> /{' '}
          <span className="font-semibold text-portal-ink">{totalItems}</span> {itemLabel}
        </p>
        {pageSizeOptions && onPageSizeChange && (
          <label className="inline-flex items-center gap-1.5 text-[12px] text-ink-secondary">
            <span>Mỗi trang:</span>
            <select
              aria-label={`Số ${itemLabel} mỗi trang`}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-[28px] cursor-pointer rounded-[6px] border border-border-control bg-white px-2 text-[12px] font-medium text-portal-ink transition-colors hover:border-[#b7cac0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className={`inline-flex ${btnHeight} cursor-pointer items-center justify-center rounded-[6px] border border-border-control bg-white px-2.5 ${btnText} font-medium text-ink-secondary transition-colors duration-150 hover:border-[#b7cac0] hover:bg-canvas hover:text-portal-ink active:bg-[#edf2ef] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-muted disabled:opacity-60`}
        >
          ← Trước
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
          const isCurrent = page === safePage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`inline-flex ${btnHeight} ${btnWidth} cursor-pointer items-center justify-center rounded-[6px] border px-2 ${btnText} font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                isCurrent
                  ? 'border-brand-deep bg-brand-deep text-white'
                  : 'border-border-control bg-white text-ink-secondary hover:border-[#b7cac0] hover:bg-canvas hover:text-portal-ink active:bg-[#edf2ef]'
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          className={`inline-flex ${btnHeight} cursor-pointer items-center justify-center rounded-[6px] border border-border-control bg-white px-2.5 ${btnText} font-medium text-ink-secondary transition-colors duration-150 hover:border-[#b7cac0] hover:bg-canvas hover:text-portal-ink active:bg-[#edf2ef] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-muted disabled:opacity-60`}
        >
          Sau →
        </button>
      </div>
    </nav>
  );
}
