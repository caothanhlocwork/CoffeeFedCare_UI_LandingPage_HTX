import { useState } from 'react';
import type { KnowledgeArticle } from '../../data/knowledgeData';

interface ShareGuideModalProps {
  article: KnowledgeArticle | null;
  onClose: () => void;
  onConfirmShare: (articleId: string, targetGroup: string, note: string) => void;
}

const TARGET_GROUPS = [
  'Tất cả xã viên HTX Cà phê Hòa Phú (147 hộ)',
  'Các hộ có cảnh báo sâu bệnh ưu tiên',
  'Nhóm canh tác Lô A1 – A4 (Thôn 6, Cư Suê)',
  'Nhóm canh tác Lô B1 – B3 (Ea Kpam)',
];

/**
 * Modal for sharing a verified knowledge guide to HTX cooperative members.
 */
export function ShareGuideModal({
  article,
  onClose,
  onConfirmShare,
}: ShareGuideModalProps) {
  const [targetGroup, setTargetGroup] = useState(TARGET_GROUPS[0]);
  const [note, setNote] = useState(
    'Đề nghị bà con xã viên kiểm tra sớm các tán lá và ghi nhận hình ảnh lên ứng dụng nếu phát hiện dấu hiệu tương tự.',
  );
  const [copied, setCopied] = useState(false);

  if (!article) return null;

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/knowledge/${article.id}`
      : `/knowledge/${article.id}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmShare(article.id, targetGroup, note.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-guide-title"
    >
      <div className="w-full max-w-[520px] rounded-[12px] border border-border-subtle bg-white p-6 shadow-[0_20px_48px_rgba(15,23,42,0.18)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-primary-solid">
              CHIA SẺ TRI THỨC HTX
            </p>
            <h2 id="share-guide-title" className="mt-1 text-[20px] font-bold text-portal-ink">
              Chia sẻ hướng dẫn cho xã viên
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại chia sẻ"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#475569] hover:bg-[#f1f5f9] hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 rounded-[8px] border border-border-subtle bg-canvas p-3">
          <p className="text-[12px] font-medium text-primary-solid">{article.badgeLabel}</p>
          <p className="mt-0.5 text-[14px] font-semibold text-portal-ink">{article.title}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="share-target-group"
              className="block text-[13px] font-medium text-[#334155]"
            >
              Nhóm xã viên nhận thông báo
            </label>
            <select
              id="share-target-group"
              value={targetGroup}
              onChange={(e) => setTargetGroup(e.target.value)}
              className="mt-1.5 h-[42px] w-full rounded-[6px] border border-border-control bg-white px-3 text-[14px] text-portal-ink focus:border-brand-deep focus:outline-none"
            >
              {TARGET_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="share-note"
              className="block text-[13px] font-medium text-[#334155]"
            >
              Lời nhắn từ Ban quản lý HTX
            </label>
            <textarea
              id="share-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1.5 w-full rounded-[6px] border border-border-control bg-white p-3 text-[14px] leading-[1.5] text-portal-ink focus:border-brand-deep focus:outline-none"
            />
          </div>

          <div>
            <p className="text-[12px] font-medium text-ink-muted">Liên kết nhanh tài liệu</p>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Liên kết tài liệu"
                className="h-[38px] flex-1 rounded-[6px] border border-border-subtle bg-canvas px-3 text-[12px] text-[#475569]"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="h-[38px] cursor-pointer rounded-[6px] border border-border-control bg-white px-3 text-[12px] font-medium text-[#334155] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                {copied ? 'Đã sao chép' : 'Sao chép'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-[40px] cursor-pointer rounded-[6px] border border-border-subtle bg-white px-4 text-[14px] font-medium text-[#475569] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-[6px] bg-primary px-5 text-[14px] font-semibold text-[#022c22] hover:bg-[#0ea572] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src="/assets/knowledge/icon-share.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Gửi cho xã viên</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
