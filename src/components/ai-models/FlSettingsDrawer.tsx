import { useState } from 'react';
import type { FlPrivacySettings } from '../../data/aiModelsData';

interface FlSettingsDrawerProps {
  settings: FlPrivacySettings;
  onClose: () => void;
  onSave: (patch: Partial<FlPrivacySettings>) => void;
}

/**
 * Slide-over configuration drawer for Federated Learning hyperparameters and Differential Privacy.
 */
export function FlSettingsDrawer({
  settings,
  onClose,
  onSave,
}: FlSettingsDrawerProps) {
  const [aggregationStrategy, setAggregationStrategy] = useState(
    settings.aggregationStrategy,
  );
  const [epsilonBudget, setEpsilonBudget] = useState(settings.epsilonBudget);
  const [minNodesRequired, setMinNodesRequired] = useState(settings.minNodesRequired);
  const [localEpochs, setLocalEpochs] = useState(settings.localEpochs);
  const [learningRate, setLearningRate] = useState(settings.learningRate);
  const [batchSize, setBatchSize] = useState(settings.batchSize);
  const [secureAggregationEnabled, setSecureAggregationEnabled] = useState(
    settings.secureAggregationEnabled,
  );
  const [autoEvaluateCandidate, setAutoEvaluateCandidate] = useState(
    settings.autoEvaluateCandidate,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      aggregationStrategy,
      epsilonBudget,
      minNodesRequired,
      localEpochs,
      learningRate,
      batchSize,
      secureAggregationEnabled,
      autoEvaluateCandidate,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fl-settings-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
    >
      <div className="fixed inset-0" aria-hidden="true" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-border-subtle bg-white p-[24px] shadow-[0_12px_36px_rgba(5,46,31,0.14)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-[16px]">
          <div>
            <p className="text-[11px] font-bold tracking-[1px] text-ink-secondary">
              CẤU HÌNH LIÊN KẾT &amp; BẢO MẬT
            </p>
            <h2
              id="fl-settings-drawer-title"
              className="mt-[4px] text-[20px] font-bold text-portal-ink"
            >
              Tham số Federated Learning
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng cấu hình"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-ink-secondary hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <div className="mt-[18px] flex-1 space-y-5">
          {/* Locked farm-first privacy rule */}
          <div className="rounded-[10px] border border-[#a7e5c9] bg-[#ecfdf5] p-[14px]">
            <div className="flex items-center gap-[8px]">
              <img
                src="/assets/ai-models/icon-lock.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
              />
              <span className="text-[13px] font-bold text-brand-deep">
                Chính sách bất biến: Ảnh gốc giữ tại nông trại
              </span>
            </div>
            <p className="mt-[4px] text-[12px] leading-[1.5] text-primary-solid">
              Cấu hình bắt buộc của HTX: không truyền tải ảnh lá cà phê thô ra khỏi thiết bị
              nông hộ trong mọi đợt huấn luyện.
            </p>
          </div>

          <div>
            <label
              htmlFor="fl-agg-strategy"
              className="block text-[13px] font-medium text-portal-ink"
            >
              Thuật toán tổng hợp trọng số
            </label>
            <select
              id="fl-agg-strategy"
              value={aggregationStrategy}
              onChange={(e) =>
                setAggregationStrategy(
                  e.target.value as FlPrivacySettings['aggregationStrategy'],
                )
              }
              className="mt-[6px] h-[42px] w-full rounded-[8px] border border-border-control bg-white px-[12px] text-[14px] text-portal-ink focus:border-primary focus:outline-none"
            >
              <option value="SecureAgg-FedAvg">SecureAgg-FedAvg (Khuyên dùng)</option>
              <option value="FedAvg">FedAvg (Trung bình theo số mẫu)</option>
              <option value="FedProx">FedProx (Chống lệch phân phối vườn)</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="fl-epsilon-range" className="font-medium text-portal-ink">
                Ngân sách riêng tư vi phân (Epsilon ε)
              </label>
              <span className="rounded-[6px] bg-[#ecfdf5] px-[8px] py-[2px] font-bold tabular-nums text-primary-solid">
                ε = {epsilonBudget.toFixed(1).replace('.', ',')}
              </span>
            </div>
            <input
              id="fl-epsilon-range"
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={epsilonBudget}
              onChange={(e) => setEpsilonBudget(Number(e.target.value))}
              className="mt-[8px] w-full accent-[#10b981]"
            />
            <div className="mt-[4px] flex justify-between text-[11px] text-ink-secondary">
              <span>0,5 (Bảo mật rất cao)</span>
              <span>1,2 (Cân bằng)</span>
              <span>3,0 (Ưu tiên hội tụ nhanh)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fl-min-nodes"
                className="block text-[13px] font-medium text-portal-ink"
              >
                Nút tối thiểu / đợt
              </label>
              <input
                id="fl-min-nodes"
                type="number"
                min={2}
                max={20}
                value={minNodesRequired}
                onChange={(e) => setMinNodesRequired(Number(e.target.value))}
                className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control px-[12px] text-[14px] tabular-nums text-portal-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="fl-local-epochs"
                className="block text-[13px] font-medium text-portal-ink"
              >
                Số lượt học (Epochs)
              </label>
              <input
                id="fl-local-epochs"
                type="number"
                min={3}
                max={30}
                value={localEpochs}
                onChange={(e) => setLocalEpochs(Number(e.target.value))}
                className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control px-[12px] text-[14px] tabular-nums text-portal-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="fl-learning-rate"
                className="block text-[13px] font-medium text-portal-ink"
              >
                Tốc độ học (LR)
              </label>
              <input
                id="fl-learning-rate"
                type="number"
                step={0.0005}
                min={0.0001}
                max={0.05}
                value={learningRate}
                onChange={(e) => setLearningRate(Number(e.target.value))}
                className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control px-[12px] text-[14px] tabular-nums text-portal-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="fl-batch-size"
                className="block text-[13px] font-medium text-portal-ink"
              >
                Kích thước lô (Batch)
              </label>
              <select
                id="fl-batch-size"
                value={batchSize}
                onChange={(e) => setBatchSize(Number(e.target.value))}
                className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control bg-white px-[12px] text-[14px] tabular-nums text-portal-ink focus:border-primary focus:outline-none"
              >
                <option value={16}>16 ảnh</option>
                <option value={32}>32 ảnh</option>
                <option value={64}>64 ảnh</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 rounded-[10px] border border-border-subtle bg-canvas p-[14px]">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="block text-[13px] font-medium text-portal-ink">
                  Mã hóa đầu cuối SecureAgg
                </span>
                <span className="block text-[12px] text-ink-secondary">
                  Che giấu đóng góp riêng lẻ của từng hộ nông dân
                </span>
              </div>
              <input
                type="checkbox"
                checked={secureAggregationEnabled}
                onChange={(e) => setSecureAggregationEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#10b981]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-border-subtle pt-3">
              <div>
                <span className="block text-[13px] font-medium text-portal-ink">
                  Tự động kiểm định bản ứng viên
                </span>
                <span className="block text-[12px] text-ink-secondary">
                  Chạy đánh giá F1-score trước khi đề xuất triển khai
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoEvaluateCandidate}
                onChange={(e) => setAutoEvaluateCandidate(e.target.checked)}
                className="h-4 w-4 accent-[#10b981]"
              />
            </label>
          </div>
        </div>

        <div className="mt-[20px] flex items-center justify-end gap-[10px] border-t border-border-subtle pt-[16px]">
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] cursor-pointer rounded-[8px] border border-border-control bg-white px-[16px] text-[14px] font-medium text-[#365847] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="h-[40px] cursor-pointer rounded-[8px] bg-primary-solid px-[18px] text-[14px] font-bold text-white transition-colors hover:bg-brand-deep active:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Lưu cấu hình FL
          </button>
        </div>
      </form>
    </div>
  );
}
