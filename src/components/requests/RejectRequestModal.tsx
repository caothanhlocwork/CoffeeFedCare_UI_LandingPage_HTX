import { useEffect, useState } from 'react';
import type { MemberRequestRecord } from '../../data/memberRequestsData';

interface RejectRequestModalProps {
  request: MemberRequestRecord | null;
  onClose: () => void;
  onConfirm: (requestId: string, reason: string, note?: string) => void;
}

const PRESET_REASONS = [
  'Giấy chứng nhận QSDĐ bị mờ hoặc thiếu trang sơ đồ thửa đất',
  'Thông tin diện tích kê khai chưa khớp với giấy chứng nhận',
  'Vùng trồng nằm ngoài phạm vi quản lý của hợp tác xã',
  'Thiếu số điện thoại liên hệ hợp lệ để xác minh thực địa',
];

/**
 * Modal dialog requiring a clear rejection reason before declining a join request.
 */
export function RejectRequestModal({
  request,
  onClose,
  onConfirm,
}: RejectRequestModalProps) {
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (request) {
      setReason('');
      setNote(request.reviewerNote ?? '');
      setError('');
    }
  }, [request]);

  if (!request) return null;

  const handleSubmit = () => {
    if (!reason.trim()) {
      setError('Vui lòng nhập hoặc chọn lý do từ chối hồ sơ.');
      return;
    }
    onConfirm(request.id, reason, note);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-request-title"
    >
      <div className="w-full max-w-[520px] rounded-[12px] border border-border-subtle bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.14)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex h-[24px] items-center rounded-[12px] bg-[#fff1f2] px-2.5 text-[11px] font-semibold text-[#be123c]">
              Từ chối hồ sơ · {request.id}
            </span>
            <h2
              id="reject-request-title"
              className="mt-2 text-[18px] font-semibold leading-[1.4] text-portal-ink"
            >
              Từ chối yêu cầu tham gia
            </h2>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              Nông dân: <strong className="font-semibold text-portal-ink">{request.farmerName}</strong> ({request.phone})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#475569] hover:bg-[#f1f5f9] hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <div className="mt-4">
          <p className="text-[12px] font-medium text-[#475569]">
            Chọn nhanh lý do phổ biến
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESET_REASONS.map((preset) => {
              const active = reason === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setReason(preset);
                    setError('');
                  }}
                  className={`cursor-pointer rounded-[6px] border px-2.5 py-1.5 text-left text-[11px] leading-[1.35] transition-colors ${
                    active
                      ? 'border-[#dc2626] bg-[#fef2f2] font-medium text-[#b91c1c]'
                      : 'border-border-subtle bg-canvas text-[#475569] hover:border-border-control'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="reject-reason-input"
            className="block text-[12px] font-medium text-portal-ink"
          >
            Lý do từ chối <span className="text-[#b91c1c]">*</span>
          </label>
          <textarea
            id="reject-reason-input"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Nhập lý do cụ thể để thông báo cho nông dân bổ sung hoặc điều chỉnh..."
            className="mt-1.5 w-full rounded-[8px] border border-border-subtle bg-white px-3 py-2 text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-[#dc2626] focus:outline-none"
          />
          {error && (
            <p className="mt-1 text-[12px] font-medium text-[#b91c1c]">{error}</p>
          )}
        </div>

        <div className="mt-3">
          <label
            htmlFor="reject-note-input"
            className="block text-[12px] font-medium text-[#475569]"
          >
            Ghi chú nội bộ HTX (tùy chọn)
          </label>
          <input
            id="reject-note-input"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Đã gọi điện hướng dẫn gửi lại ảnh sổ đỏ..."
            className="mt-1.5 h-[38px] w-full rounded-[8px] border border-border-subtle bg-white px-3 text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-brand-deep focus:outline-none"
          />
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] cursor-pointer rounded-[7px] border border-border-subtle bg-white px-4 text-[13px] font-medium text-[#475569] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[7px] border border-[#dc2626] bg-[#ef4444] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#dc2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Xác nhận từ chối</span>
          </button>
        </div>
      </div>
    </div>
  );
}
