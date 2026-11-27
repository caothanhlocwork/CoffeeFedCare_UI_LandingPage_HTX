import type { MemberRequestStatus } from '../../data/memberRequestsData';

interface RequestStatusBadgeProps {
  status: MemberRequestStatus;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<
  MemberRequestStatus,
  { label: string; bg: string; text: string }
> = {
  pending: {
    label: 'Chờ duyệt',
    bg: 'bg-[#fef3c7]',
    text: 'text-[#92400e]',
  },
  approved: {
    label: 'Đã duyệt',
    bg: 'bg-[#e0f2fe]',
    text: 'text-[#0369a1]',
  },
  rejected: {
    label: 'Từ chối',
    bg: 'bg-[#fff1f2]',
    text: 'text-[#be123c]',
  },
};

/**
 * Status pill matching Figma 463:1236 / 463:1402 / 463:1607 for join requests.
 */
export function RequestStatusBadge({
  status,
  size = 'md',
}: RequestStatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  const heightClass = size === 'sm' ? 'h-[26px] rounded-[13px]' : 'h-[28px] rounded-[14px]';

  return (
    <span
      className={`inline-flex ${heightClass} items-center justify-center px-[16px] text-[11px] font-medium leading-[1.45] whitespace-nowrap ${cfg.bg} ${cfg.text}`}
    >
      {cfg.label}
    </span>
  );
}
