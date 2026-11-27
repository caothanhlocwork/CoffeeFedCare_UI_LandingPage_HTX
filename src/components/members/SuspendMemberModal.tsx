import { useEffect, useState, type FormEvent } from 'react';
import type { MemberRecord } from '../../data/membersData';

interface SuspendMemberModalProps {
  member: MemberRecord | null;
  onClose: () => void;
  onConfirm: (memberId: string, reason: string) => void;
}

const STATUS_LABEL: Record<MemberRecord['status'], string> = {
  active: 'Hoạt động',
  suspended: 'Tạm ngưng',
};

/**
 * Screen 5 — Hộp thoại xác nhận tạm ngưng thành viên (Figma node 463:4427, 560×520).
 */
export function SuspendMemberModal({
  member,
  onClose,
  onConfirm,
}: SuspendMemberModalProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    setReason('');
  }, [member?.id]);

  useEffect(() => {
    if (!member) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [member, onClose]);

  if (!member) return null;

  const trimmedReason = reason.trim();
  const canSubmit = trimmedReason.length > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onConfirm(member.id, trimmedReason);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="suspend-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Đóng hộp thoại"
        onClick={onClose}
        className="fixed inset-0 bg-[rgba(15,23,42,0.45)]"
      />

      {/* Dialog Card (560×520) */}
      <div className="relative z-10 w-full max-w-[560px] overflow-hidden rounded-[14px] border border-border-subtle bg-white shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
        <form onSubmit={handleSubmit} noValidate>
          <div className="relative px-[23px] pt-[23px] pb-[20px]">
            {/* Close X button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
              className="absolute right-[23px] top-[19px] flex h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src="/assets/members/icon-modal-close.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </button>

            {/* Amber Pause Icon Badge */}
            <div className="flex h-[44px] w-[44px] items-center justify-center rounded-[12px] bg-[#fffbeb]">
              <img
                src="/assets/members/icon-modal-pause.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </div>

            <h2
              id="suspend-modal-title"
              className="mt-[16px] text-[24px] font-semibold leading-[33px] text-portal-ink"
            >
              Tạm ngưng thành viên?
            </h2>

            <p className="mt-[8px] text-[13px] font-normal leading-[20px] text-[#475569]">
              <span className="block">Bạn đang thay đổi trạng thái của {member.name}</span>
              <span className="block">
                ({member.code}) từ {STATUS_LABEL[member.status]} sang Tạm ngưng.
              </span>
            </p>

            {/* Scope Notice Box */}
            <div className="mt-[20px] rounded-[8px] bg-canvas px-[14px] py-[13px]">
              <p className="text-[12px] font-normal leading-[18px] text-ink-muted">
                <span className="block">
                  Thao tác chỉ cập nhật trạng thái thành viên tại HTX.
                </span>
                <span className="block">
                  Không thay đổi quyền chia sẻ dữ liệu của nông dân.
                </span>
              </p>
            </div>

            {/* Required Reason Field */}
            <div className="mt-[23px]">
              <label
                htmlFor="suspend-reason-input"
                className="block text-[13px] font-semibold leading-[20px] text-portal-ink"
              >
                Lý do tạm ngưng <span className="text-[#b91c1c]">*</span>
              </label>
              <textarea
                id="suspend-reason-input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Nhập lý do theo quy định của HTX…"
                className="mt-[9px] block h-[96px] w-full resize-none rounded-[8px] border border-border-control bg-white px-[13px] py-[12px] text-[13px] font-normal leading-[20px] text-portal-ink placeholder:text-ink-muted focus:border-brand-deep focus:outline-none"
              />
              <p className="mt-[10px] text-[11px] font-normal leading-[17px] text-ink-muted">
                Bắt buộc nhập lý do trước khi xác nhận.
              </p>
            </div>
          </div>

          {/* Footer Divider & Actions */}
          <div className="flex items-center justify-end gap-[12px] border-t border-border-subtle px-[23px] py-[16px]">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-[36px] w-[100px] cursor-pointer items-center justify-center rounded-[7px] border border-border-control bg-white text-[13px] font-medium leading-[20px] text-[#475569] transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className={`inline-flex h-[36px] w-[200px] items-center justify-center rounded-[7px] text-[13px] font-semibold leading-[20px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                canSubmit
                  ? 'cursor-pointer bg-[#d97706] text-white hover:bg-[#b45309]'
                  : 'cursor-not-allowed bg-[#e2e8f0] text-ink-muted'
              }`}
            >
              Xác nhận tạm ngưng
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
