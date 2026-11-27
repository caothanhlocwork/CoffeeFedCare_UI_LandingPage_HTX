import { Link } from 'react-router-dom';
import { PaginationBar } from '../ui/PaginationBar';
import { ModelStatusBadge } from './RoundStatusBadge';
import { ROUTES } from '../../config/routes';
import { formatPctVi, type ModelVersionRecord } from '../../data/aiModelsData';

interface AiModelRegistryTabProps {
  filteredModels: ModelVersionRecord[];
  pagedModels: ModelVersionRecord[];
  safePage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onSelectAction: (mode: 'deploy' | 'rollback', modelId: string) => void;
}

/**
 * Model version registry table tab for AiModelsPage.
 */
export function AiModelRegistryTab({
  filteredModels,
  pagedModels,
  safePage,
  totalPages,
  pageSize,
  onPageChange,
  onSelectAction,
}: AiModelRegistryTabProps) {
  return (
    <div className="mt-[16px] overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-border-subtle text-[12px] font-semibold text-ink-secondary">
            <th className="py-[10px] pr-3">Phiên bản</th>
            <th className="py-[10px] pr-3">Tên mô hình</th>
            <th className="py-[10px] pr-3">Độ chính xác</th>
            <th className="py-[10px] pr-3">Macro F1</th>
            <th className="py-[10px] pr-3">Nguồn tổng hợp</th>
            <th className="py-[10px] pr-3">Trạng thái</th>
            <th className="py-[10px] text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf2ef]">
          {pagedModels.map((model) => (
            <tr key={model.id} className="hover:bg-canvas">
              <td className="py-[12px] pr-3 font-mono text-[12px] font-semibold text-brand-deep">
                <Link to={ROUTES.aiModels.version(model.id)} className="hover:underline">
                  {model.id}
                </Link>
              </td>
              <td className="py-[12px] pr-3">
                <Link
                  to={ROUTES.aiModels.version(model.id)}
                  className="font-semibold text-portal-ink hover:text-brand-deep hover:underline"
                >
                  {model.displayName}
                </Link>
                <p className="mt-[2px] text-[12px] text-ink-secondary">
                  Cập nhật: {model.updatedAt}
                </p>
              </td>
              <td className="py-[12px] pr-3 font-semibold tabular-nums text-primary-solid">
                {formatPctVi(model.accuracy)}
              </td>
              <td className="py-[12px] pr-3 tabular-nums text-portal-ink">
                {formatPctVi(model.macroF1)}
              </td>
              <td className="py-[12px] pr-3">
                <Link
                  to={ROUTES.aiModels.round(model.sourceRoundId)}
                  className="text-[12px] font-medium text-brand-deep hover:underline"
                >
                  {model.sourceRoundId} ({model.sourceRoundLabel})
                </Link>
              </td>
              <td className="py-[12px] pr-3">
                <ModelStatusBadge status={model.status} />
              </td>
              <td className="py-[12px] text-right">
                <div className="inline-flex items-center gap-2">
                  {model.status !== 'deployed' && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectAction(
                          model.status === 'candidate' ? 'deploy' : 'rollback',
                          model.id,
                        )
                      }
                      className="inline-flex h-[32px] cursor-pointer items-center rounded-[6px] bg-[#ecfdf5] px-[10px] text-[12px] font-semibold text-primary-solid hover:bg-mint-soft"
                    >
                      {model.status === 'candidate' ? 'Triển khai' : 'Khôi phục'}
                    </button>
                  )}
                  <Link
                    to={ROUTES.aiModels.version(model.id)}
                    className="inline-flex h-[32px] items-center rounded-[6px] border border-border-control bg-white px-[12px] text-[12px] font-medium text-[#365847] hover:bg-canvas"
                  >
                    Xem độ chính xác →
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filteredModels.length > pageSize && (
        <div className="mt-4 border-t border-[#edf2ef] pt-3">
          <PaginationBar
            compact
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredModels.length}
            pageSize={pageSize}
            itemLabel="phiên bản mô hình"
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
