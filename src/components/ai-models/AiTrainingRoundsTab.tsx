import { Link } from 'react-router-dom';
import { PaginationBar } from '../ui/PaginationBar';
import { RoundStatusBadge } from './RoundStatusBadge';
import { ROUTES } from '../../config/routes';
import {
  formatIntVi,
  formatPctVi,
  type TrainingRoundRecord,
} from '../../data/aiModelsData';

interface AiTrainingRoundsTabProps {
  filteredRounds: TrainingRoundRecord[];
  pagedRounds: TrainingRoundRecord[];
  safePage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

/**
 * Federated Learning training rounds table tab for AiModelsPage.
 */
export function AiTrainingRoundsTab({
  filteredRounds,
  pagedRounds,
  safePage,
  totalPages,
  pageSize,
  onPageChange,
}: AiTrainingRoundsTabProps) {
  return (
    <div className="mt-[16px] overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-border-subtle text-[12px] font-semibold text-ink-secondary">
            <th className="py-[10px] pr-3">Mã đợt</th>
            <th className="py-[10px] pr-3">Đợt huấn luyện</th>
            <th className="py-[10px] pr-3">Nút tham gia</th>
            <th className="py-[10px] pr-3">Mẫu ảnh tại vườn</th>
            <th className="py-[10px] pr-3">Độ chính xác</th>
            <th className="py-[10px] pr-3">Trạng thái</th>
            <th className="py-[10px] text-right">Hành động</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf2ef]">
          {pagedRounds.map((round) => (
            <tr key={round.id} className="hover:bg-canvas">
              <td className="py-[12px] pr-3 font-mono text-[12px] font-semibold text-brand-deep">
                <Link to={ROUTES.aiModels.round(round.id)} className="hover:underline">
                  {round.id}
                </Link>
              </td>
              <td className="py-[12px] pr-3">
                <Link
                  to={ROUTES.aiModels.round(round.id)}
                  className="font-semibold text-portal-ink hover:text-brand-deep hover:underline"
                >
                  {round.title}
                </Link>
                <p className="mt-[2px] max-w-[340px] truncate text-[12px] text-ink-secondary">
                  {round.objective}
                </p>
              </td>
              <td className="py-[12px] pr-3 tabular-nums text-portal-ink">
                {round.participatingNodesCount} / {round.targetNodesCount} hộ
              </td>
              <td className="py-[12px] pr-3 tabular-nums text-portal-ink">
                {formatIntVi(round.totalCoopImages)} ảnh
              </td>
              <td className="py-[12px] pr-3 font-semibold tabular-nums text-primary-solid">
                {formatPctVi(round.aggregatedAccuracy)}
              </td>
              <td className="py-[12px] pr-3">
                <RoundStatusBadge status={round.status} />
              </td>
              <td className="py-[12px] text-right">
                <Link
                  to={ROUTES.aiModels.round(round.id)}
                  className="inline-flex h-[32px] items-center rounded-[6px] border border-border-control bg-white px-[12px] text-[12px] font-medium text-[#365847] hover:bg-canvas"
                >
                  Xem chi tiết →
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filteredRounds.length === 0 && (
        <p className="py-8 text-center text-[13px] text-ink-secondary">
          Không tìm thấy đợt huấn luyện phù hợp bộ lọc.
        </p>
      )}
      {filteredRounds.length > pageSize && (
        <div className="mt-4 border-t border-[#edf2ef] pt-3">
          <PaginationBar
            compact
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredRounds.length}
            pageSize={pageSize}
            itemLabel="đợt huấn luyện"
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
