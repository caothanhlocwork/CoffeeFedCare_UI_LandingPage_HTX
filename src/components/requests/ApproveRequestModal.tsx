import { useEffect, useState } from 'react';
import type { MemberRequestRecord } from '../../data/memberRequestsData';

interface ApproveRequestModalProps {
  request: MemberRequestRecord | null;
  onClose: () => void;
  onConfirm: (requestId: string, note: string) => void;
}

/**
 * Confirmation modal to approve a farmer's HTX join request with optional reviewer note.
 */
export function ApproveRequestModal({
  request,
  onClose,
  onConfirm,
}: ApproveRequestModalProps) {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (request) {
      setNote(
        request.reviewerNote ||
          'Hồ sơ đầy đủ, thông tin vùng trồng và giấy chứng nhận QSDĐ hợp lệ.',
      );
    }
  }, [request]);

  if (!request) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approve-request-title"
    >
      <div className="w-full max-w-[480px] rounded-[12px] border border-border-subtle bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.14)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex h-[24px] items-center rounded-[12px] bg-[#ecfdf5] px-2.5 text-[11px] font-semibold text-brand-deep">
              Xét duyệt hồ sơ · {request.id}
            </span>
            <h2
              id="approve-request-title"
              className="mt-2 text-[18px] font-semibold leading-[1.4] text-portal-ink"
            >
              Phê duyệt yêu cầu tham gia
            </h2>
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

        <div className="mt-4 rounded-[8px] border border-border-subtle bg-canvas p-3.5">
          <div className="flex items-center gap-3">
            <img
              src={request.avatar}
              alt={request.farmerName}
              className="h-10 w-10 rounded-full object-cover"
            />
            <div>
              <p className="text-[14px] font-semibold text-portal-ink">
                {request.farmerName}
              </p>
              <p className="text-[12px] text-ink-muted">
                {request.district}, {request.province} · {request.areaHa} Ha ({request.coffeeVarieties.join(', ')})
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="approve-reviewer-note"
            className="block text-[12px] font-medium text-portal-ink"
          >
            Ghi chú thẩm định (tùy chọn)
          </label>
          <textarea
            id="approve-reviewer-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nhập nhận xét sau khi đối chiếu hồ sơ đất đai..."
            className="mt-1.5 w-full rounded-[8px] border border-border-subtle bg-white px-3 py-2 text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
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
            onClick={() => onConfirm(request.id, note)}
            className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[7px] bg-primary-solid px-5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 active:bg-brand-deep"
          >
            <img
              src="/assets/requests/icon-approve-check.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Xác nhận phê duyệt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
