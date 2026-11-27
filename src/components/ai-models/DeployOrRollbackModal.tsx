import { useState } from 'react';
import { formatPctVi, type ModelVersionRecord } from '../../data/aiModelsData';

interface DeployOrRollbackModalProps {
  mode: 'deploy' | 'rollback';
  currentDeployed: ModelVersionRecord;
  targetOptions: ModelVersionRecord[];
  initialTargetId?: string;
  onClose: () => void;
  onConfirm: (targetVersionId: string, reason?: string) => void;
}

/**
 * Confirmation modal for promoting a new model or rolling back to a stable previous version.
 */
export function DeployOrRollbackModal({
  mode,
  currentDeployed,
  targetOptions,
  initialTargetId,
  onClose,
  onConfirm,
}: DeployOrRollbackModalProps) {
  const [selectedId, setSelectedId] = useState(
    initialTargetId || targetOptions[0]?.id || '',
  );
  const [reason, setReason] = useState('');

  const selectedModel = targetOptions.find((m) => m.id === selectedId) ?? targetOptions[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deploy-rollback-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div className="w-full max-w-[520px] rounded-[14px] border border-border-subtle bg-white p-[24px] shadow-[0_12px_36px_rgba(5,46,31,0.12)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span
              className={`inline-flex h-[24px] items-center rounded-[6px] px-[8px] text-[11px] font-bold tracking-[0.5px] ${
                mode === 'deploy'
                  ? 'bg-[#ecfdf5] text-primary-solid'
                  : 'bg-[#fef3c7] text-[#92400e]'
              }`}
            >
              {mode === 'deploy' ? 'TRIỂN KHAI MÔ HÌNH MỚI' : 'KHÔI PHỤC PHIÊN BẢN TRƯỚC'}
            </span>
            <h2
              id="deploy-rollback-title"
              className="mt-[8px] text-[18px] font-bold leading-[1.4] text-portal-ink"
            >
              {mode === 'deploy'
                ? `Áp dụng ${selectedModel?.displayName ?? ''} cho toàn HTX?`
                : 'Khôi phục phiên bản mô hình ổn định'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-ink-secondary hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <p className="mt-[8px] text-[13px] leading-[1.5] text-ink-secondary">
          {mode === 'deploy'
            ? `Mô hình đang chạy (${currentDeployed.displayName} · ${formatPctVi(currentDeployed.accuracy)}) sẽ được thay thế đồng bộ tới toàn bộ ứng dụng quét bệnh của xã viên.`
            : `Phiên bản đang hoạt động (${currentDeployed.displayName}) sẽ được chuyển về trạng thái dự phòng và thay bằng bản bạn chọn bên dưới.`}
        </p>

        {targetOptions.length > 1 && (
          <div className="mt-[14px]">
            <label
              htmlFor="target-model-select"
              className="block text-[13px] font-medium text-portal-ink"
            >
              {mode === 'deploy' ? 'Chọn phiên bản triển khai' : 'Chọn phiên bản khôi phục'}
            </label>
            <select
              id="target-model-select"
              value={selectedModel?.id ?? ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="mt-[6px] h-[42px] w-full rounded-[8px] border border-border-control bg-white px-[12px] text-[14px] text-portal-ink focus:border-primary focus:outline-none"
            >
              {targetOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.displayName} ({item.id}) — Độ chính xác {formatPctVi(item.accuracy)} ·{' '}
                  {item.updatedAt}
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedModel && (
          <div className="mt-[14px] rounded-[10px] border border-[#a7e5c9] bg-[#f1fbf6] p-[14px] text-[13px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-brand-deep">
                {selectedModel.displayName} ({selectedModel.id})
              </span>
              <span className="rounded-[6px] bg-white px-[8px] py-[2px] text-[12px] font-semibold tabular-nums text-primary-solid">
                Độ chính xác {formatPctVi(selectedModel.accuracy)}
              </span>
            </div>
            <p className="mt-[4px] text-[12px] text-[#3d6b53]">{selectedModel.summary}</p>
            <p className="mt-[4px] text-[11px] text-ink-secondary">
              Macro F1: {formatPctVi(selectedModel.macroF1)} · Độ trễ:{' '}
              {selectedModel.inferenceLatencyMs}ms · Dung lượng: {selectedModel.modelSizeMb} MB
            </p>
          </div>
        )}

        {mode === 'rollback' && (
          <div className="mt-[14px]">
            <label
              htmlFor="rollback-reason-input"
              className="block text-[13px] font-medium text-portal-ink"
            >
              Lý do khôi phục (ghi vào nhật ký kiểm soát)
            </label>
            <input
              id="rollback-reason-input"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Tỷ lệ cảnh báo nhầm tại vùng sương mù cao..."
              className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control px-[12px] text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
            />
          </div>
        )}

        <div className="mt-[20px] flex items-center justify-end gap-[10px]">
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] cursor-pointer rounded-[8px] border border-border-control bg-white px-[16px] text-[14px] font-medium text-[#365847] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={!selectedModel}
            onClick={() => selectedModel && onConfirm(selectedModel.id, reason)}
            className={`h-[40px] cursor-pointer rounded-[8px] px-[18px] text-[14px] font-bold text-white transition-colors disabled:opacity-50 ${
              mode === 'deploy'
                ? 'bg-primary hover:bg-[#0ea572]'
                : 'bg-brand-deep hover:bg-brand-deep'
            }`}
          >
            {mode === 'deploy' ? 'Xác nhận triển khai' : 'Xác nhận khôi phục'}
          </button>
        </div>
      </div>
    </div>
  );
}
