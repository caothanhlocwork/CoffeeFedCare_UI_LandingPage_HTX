import { useState } from 'react';
import type { FlPrivacySettings, TrainingRoundRecord } from '../../data/aiModelsData';

interface SubmitRoundUpdateModalProps {
  round: TrainingRoundRecord;
  settings: FlPrivacySettings;
  onClose: () => void;
  onConfirm: (note: string) => void;
}

/**
 * Confirmation modal for submitting encrypted Federated Learning weights (never raw farm photos).
 */
export function SubmitRoundUpdateModal({
  round,
  settings,
  onClose,
  onConfirm,
}: SubmitRoundUpdateModalProps) {
  const [note, setNote] = useState('');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-round-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div className="w-full max-w-[520px] rounded-[14px] border border-border-subtle bg-white p-[24px] shadow-[0_12px_36px_rgba(5,46,31,0.12)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex h-[24px] items-center rounded-[6px] bg-[#ecfdf5] px-[8px] text-[11px] font-bold tracking-[0.5px] text-primary-solid">
              BẢO MẬT SECUREAGG
            </span>
            <h2
              id="submit-round-title"
              className="mt-[8px] text-[18px] font-bold leading-[1.4] text-portal-ink"
            >
              Xác nhận gửi kết quả AI mã hóa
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
          Hệ thống chỉ trích xuất và mã hóa vector trọng số sau huấn luyện của{' '}
          <strong className="font-semibold text-portal-ink">{round.title}</strong> ({round.id}).
          Toàn bộ {round.localImagesCount} ảnh lá cà phê gốc vẫn nằm an toàn tại thiết bị nông trại.
        </p>

        <div className="mt-[16px] space-y-2.5 rounded-[10px] border border-border-subtle bg-canvas p-[14px] text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-secondary">Số lượt học hoàn tất</span>
            <span className="font-semibold tabular-nums text-portal-ink">
              {round.localEpochsDone} / {round.localEpochsTotal} lượt
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-secondary">Ngân sách riêng tư vi phân</span>
            <span className="font-semibold tabular-nums text-primary-solid">
              ε = {String(settings.epsilonBudget).replace('.', ',')} · δ = {settings.deltaParam}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-secondary">Mã kiểm tra gói trọng số</span>
            <span className="font-mono text-[12px] text-[#365847]">
              {round.gradientHash ?? 'sha256:9f84c2e1...7b31a8d4'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-secondary">Ảnh gốc gửi lên máy chủ</span>
            <span className="font-bold text-primary-solid">0 ảnh (Giữ 100% tại vườn)</span>
          </div>
        </div>

        <div className="mt-[16px]">
          <label
            htmlFor="round-submit-note"
            className="block text-[13px] font-medium text-portal-ink"
          >
            Ghi chú kỹ thuật gửi kèm (tuỳ chọn)
          </label>
          <textarea
            id="round-submit-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Đã rà soát nhãn bệnh gỉ sắt lô Cư Suê trước khi tổng hợp..."
            className="mt-[6px] w-full rounded-[8px] border border-border-control bg-white px-[12px] py-[8px] text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div className="mt-[20px] flex flex-wrap items-center justify-end gap-[10px]">
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] cursor-pointer rounded-[8px] border border-border-control bg-white px-[16px] text-[14px] font-medium text-[#365847] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => onConfirm(note)}
            className="inline-flex h-[40px] cursor-pointer items-center gap-[8px] rounded-[8px] bg-primary-solid px-[18px] text-[14px] font-bold text-white transition-colors hover:bg-brand-deep active:bg-brand-deep"
          >
            <span>Gửi trọng số mã hóa</span>
            <img
              src="/assets/ai-models/icon-arrow-right.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
