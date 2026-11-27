import type { ExpertReviewStatus } from '../../data/healthChecksData';

const STATUS_CONFIG: Record<
  ExpertReviewStatus,
  {
    label: string;
    bg: string;
    text: string;
    dot: string;
  }
> = {
  recommended: {
    label: 'Đã có khuyến nghị',
    bg: 'bg-[#eff6ff]',
    text: 'text-[#2563eb]',
    dot: '/assets/health/dot-blue.svg',
  },
  not_needed: {
    label: 'Không cần',
    bg: 'bg-[#ecfdf5]',
    text: 'text-primary-solid',
    dot: '/assets/health/dot-green.svg',
  },
  pending: {
    label: 'Đang chờ chuyên gia',
    bg: 'bg-[#fffbeb]',
    text: 'text-[#b45309]',
    dot: '/assets/health/dot-amber.svg',
  },
};

export function ExpertStatusBadge({
  status,
  showDot = true,
  size = 'sm',
}: {
  status: ExpertReviewStatus;
  showDot?: boolean;
  size?: 'sm' | 'md';
}) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-[7px] rounded-[13px] font-medium whitespace-nowrap ${cfg.bg} ${cfg.text} ${
        size === 'md'
          ? 'h-[25px] px-[12px] text-[11px] leading-[16.5px]'
          : 'h-[25px] px-[10px] text-[12px] leading-[14.5px]'
      }`}
    >
      {showDot && (
        <span className="flex h-[5px] w-[5px] shrink-0 items-center justify-center" aria-hidden="true">
          <img src={cfg.dot} alt="" aria-hidden="true" className="block max-w-none" />
        </span>
      )}
      <span>{cfg.label}</span>
    </span>
  );
}

export function ConfidenceBadge({
  confidence,
  size = 'sm',
}: {
  confidence: number;
  size?: 'sm' | 'md';
}) {
  const isHigh = confidence >= 75;
  const colorClasses = isHigh
    ? 'bg-[#ecfdf5] text-primary-solid'
    : 'bg-[#fffbeb] text-[#b45309]';

  if (size === 'md') {
    return (
      <span
        className={`inline-flex h-[37px] items-center justify-center rounded-[6px] px-[15px] text-[12px] font-semibold leading-[18px] whitespace-nowrap ${colorClasses}`}
      >
        {confidence}% tin cậy
      </span>
    );
  }

  return (
    <span
      className={`inline-flex h-[22px] items-center justify-center rounded-[5px] px-[6px] text-[12px] font-medium leading-[14.5px] whitespace-nowrap ${colorClasses}`}
    >
      {confidence}% tin cậy
    </span>
  );
}
