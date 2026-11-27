import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';

interface AiModelsSubHeaderProps {
  trailLabel?: string;
}

/**
 * Workspace sub-header bar matching Figma node 463:1715 ("Thanh tiêu đề").
 */
export function AiModelsSubHeader({ trailLabel }: AiModelsSubHeaderProps) {
  return (
    <div className="flex min-h-[64px] w-full flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-white px-4 py-3 lg:h-[80px] lg:px-[32px]">
      <nav aria-label="Đường dẫn trang" className="flex flex-wrap items-center gap-2 text-[14px] leading-[1.5]">
        <Link
          to={ROUTES.dashboard}
          className="text-ink-secondary transition-colors hover:text-brand-deep"
        >
          Không gian quản lý
        </Link>
        <span className="text-ink-muted" aria-hidden="true">
          /
        </span>
        {trailLabel ? (
          <>
            <Link
              to={ROUTES.aiModels.list}
              className="text-ink-secondary transition-colors hover:text-brand-deep"
            >
              AI &amp; Mô hình HTX
            </Link>
            <span className="text-ink-muted" aria-hidden="true">
              /
            </span>
            <span className="font-medium text-portal-ink">{trailLabel}</span>
          </>
        ) : (
          <span className="font-normal text-portal-ink">AI &amp; Mô hình HTX</span>
        )}
      </nav>

      <div className="flex items-center gap-[12px]">
        <span className="text-[13px] font-normal leading-[1.5] text-ink-secondary">
          Niên vụ 2026–2027
        </span>
        <span className="inline-flex h-[30px] items-center justify-center rounded-[6px] bg-[#ecfdf5] px-[14px] text-[12px] font-bold leading-[1.5] text-brand-deep">
          Quản lý HTX
        </span>
      </div>
    </div>
  );
}
