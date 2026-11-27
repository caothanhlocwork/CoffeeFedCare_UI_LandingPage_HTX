import { PaginationBar } from '../ui/PaginationBar';
import { formatIntVi, formatPctVi, type FarmNodeRecord } from '../../data/aiModelsData';

interface AiFarmNodesTabProps {
  filteredNodes: FarmNodeRecord[];
  pagedNodes: FarmNodeRecord[];
  safePage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onToggleNode: (memberId: string, memberName: string) => void;
}

/**
 * Federated Learning participating farm nodes table tab for AiModelsPage.
 */
export function AiFarmNodesTab({
  filteredNodes,
  pagedNodes,
  safePage,
  totalPages,
  pageSize,
  onPageChange,
  onToggleNode,
}: AiFarmNodesTabProps) {
  return (
    <div className="mt-[16px] overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-border-subtle text-[12px] font-semibold text-ink-secondary">
            <th className="py-[10px] pr-3">Mã TV</th>
            <th className="py-[10px] pr-3">Nông hộ &amp; Thiết bị biên</th>
            <th className="py-[10px] pr-3">Ảnh tại vườn</th>
            <th className="py-[10px] pr-3">Độ chính xác cục bộ</th>
            <th className="py-[10px] pr-3">Đồng bộ gần nhất</th>
            <th className="py-[10px] text-right">Tham gia FL</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf2ef]">
          {pagedNodes.map((node) => (
            <tr key={node.memberId} className="hover:bg-canvas">
              <td className="py-[12px] pr-3 font-mono text-[12px] font-semibold text-brand-deep">
                <span>{node.memberId}</span>
              </td>
              <td className="py-[12px] pr-3">
                <span className="font-semibold text-portal-ink">{node.memberName}</span>
                <p className="mt-[2px] text-[12px] text-ink-secondary">
                  {node.deviceLabel} · {node.plotsCount} khu canh tác
                </p>
              </td>
              <td className="py-[12px] pr-3 tabular-nums text-portal-ink">
                {formatIntVi(node.datasetImages)} ảnh
              </td>
              <td className="py-[12px] pr-3 font-semibold tabular-nums text-primary-solid">
                {formatPctVi(node.localAccuracy)}
              </td>
              <td className="py-[12px] pr-3 text-[12px] text-ink-secondary">{node.lastSyncAt}</td>
              <td className="py-[12px] text-right">
                <button
                  type="button"
                  role="switch"
                  aria-checked={node.eligible}
                  aria-label={`Bật hoặc tắt tham gia FL cho ${node.memberName}`}
                  onClick={() => onToggleNode(node.memberId, node.memberName)}
                  className={`inline-flex h-[30px] cursor-pointer items-center gap-[8px] rounded-[999px] px-[10px] text-[12px] font-medium transition-colors ${
                    node.eligible
                      ? 'bg-[#ecfdf5] text-primary-solid hover:bg-mint-soft'
                      : 'bg-canvas text-ink-secondary hover:bg-border-subtle'
                  }`}
                >
                  <span
                    className={`inline-block h-[14px] w-[26px] rounded-full p-[2px] transition-colors ${
                      node.eligible ? 'bg-primary' : 'bg-[#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`block h-[10px] w-[10px] rounded-full bg-white transition-transform ${
                        node.eligible ? 'translate-x-[12px]' : 'translate-x-0'
                      }`}
                    />
                  </span>
                  <span>{node.eligible ? 'Đủ điều kiện' : 'Tạm loại'}</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filteredNodes.length > pageSize && (
        <div className="mt-4 border-t border-[#edf2ef] pt-3">
          <PaginationBar
            compact
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredNodes.length}
            pageSize={pageSize}
            itemLabel="nút nông trại"
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
