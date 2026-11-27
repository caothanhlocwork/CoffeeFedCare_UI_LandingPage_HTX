import { useState } from 'react';
import type { FlPrivacySettings } from '../../data/aiModelsData';

interface StartTrainingRoundModalProps {
  nextRoundNumber: number;
  eligibleNodesCount: number;
  settings: FlPrivacySettings;
  onClose: () => void;
  onCreate: (input: {
    title: string;
    objective: string;
    deadline: string;
    targetNodesCount: number;
    localEpochsTotal: number;
  }) => void;
}

/**
 * Modal for launching a new cooperative Federated Learning round.
 */
export function StartTrainingRoundModal({
  nextRoundNumber,
  eligibleNodesCount,
  settings,
  onClose,
  onCreate,
}: StartTrainingRoundModalProps) {
  const [title, setTitle] = useState(`Đợt huấn luyện AI chung #${nextRoundNumber}`);
  const [objective, setObjective] = useState(
    'Nâng cao độ nhạy phát hiện bệnh gỉ sắt và đốm mắt cua giai đoạn sớm trên Robusta',
  );
  const [deadline, setDeadline] = useState('24/11/2026 · 18:00');
  const [targetNodesCount, setTargetNodesCount] = useState(
    Math.max(1, eligibleNodesCount),
  );
  const [localEpochsTotal, setLocalEpochsTotal] = useState(settings.localEpochs);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      title,
      objective,
      deadline,
      targetNodesCount,
      localEpochsTotal,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-fl-round-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[540px] rounded-[14px] border border-border-subtle bg-white p-[24px] shadow-[0_12px_36px_rgba(5,46,31,0.12)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex h-[24px] items-center rounded-[6px] bg-[#ecfdf5] px-[8px] text-[11px] font-bold tracking-[0.5px] text-primary-solid">
              FEDERATED LEARNING
            </span>
            <h2
              id="start-fl-round-title"
              className="mt-[8px] text-[18px] font-bold leading-[1.4] text-portal-ink"
            >
              Khởi tạo đợt huấn luyện AI mới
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

        <p className="mt-[6px] text-[13px] leading-[1.5] text-ink-secondary">
          Phân phối mô hình nền hiện tại đến {eligibleNodesCount} nút nông trại đủ điều kiện.
          Mọi quá trình học diễn ra trực tiếp tại thiết bị ở vườn.
        </p>

        <div className="mt-[18px] space-y-4">
          <div>
            <label htmlFor="fl-round-title" className="block text-[13px] font-medium text-portal-ink">
              Tên đợt huấn luyện
            </label>
            <input
              id="fl-round-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-[6px] h-[42px] w-full rounded-[8px] border border-border-control px-[12px] text-[14px] text-portal-ink focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="fl-round-objective"
              className="block text-[13px] font-medium text-portal-ink"
            >
              Mục tiêu chuyên môn
            </label>
            <textarea
              id="fl-round-objective"
              rows={2}
              required
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="mt-[6px] w-full rounded-[8px] border border-border-control px-[12px] py-[8px] text-[13px] text-portal-ink focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="fl-round-deadline"
                className="block text-[13px] font-medium text-portal-ink"
              >
                Hạn gửi trọng số
              </label>
              <input
                id="fl-round-deadline"
                type="text"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control px-[10px] text-[13px] text-portal-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="fl-round-nodes"
                className="block text-[13px] font-medium text-portal-ink"
              >
                Số nút tối thiểu
              </label>
              <input
                id="fl-round-nodes"
                type="number"
                min={1}
                max={Math.max(1, eligibleNodesCount)}
                value={targetNodesCount}
                onChange={(e) => setTargetNodesCount(Number(e.target.value))}
                className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control px-[10px] text-[13px] tabular-nums text-portal-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="fl-round-epochs"
                className="block text-[13px] font-medium text-portal-ink"
              >
                Lượt học cục bộ
              </label>
              <input
                id="fl-round-epochs"
                type="number"
                min={3}
                max={30}
                value={localEpochsTotal}
                onChange={(e) => setLocalEpochsTotal(Number(e.target.value))}
                className="mt-[6px] h-[40px] w-full rounded-[8px] border border-border-control px-[10px] text-[13px] tabular-nums text-portal-ink focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-[16px] flex items-center gap-[8px] rounded-[8px] bg-[#ecfdf5] px-[12px] py-[8px] text-[12px] font-medium text-primary-solid">
          <img
            src="/assets/ai-models/icon-lock.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none shrink-0"
          />
          <span>
            Áp dụng chiến lược {settings.aggregationStrategy} · Ngân sách bảo mật ε ={' '}
            {String(settings.epsilonBudget).replace('.', ',')}
          </span>
        </div>

        <div className="mt-[20px] flex items-center justify-end gap-[10px]">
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
            Kích hoạt đợt mới
          </button>
        </div>
      </form>
    </div>
  );
}
