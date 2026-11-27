import type { ModelVersionStatus, TrainingRoundStatus } from '../../data/aiModelsData';

const ROUND_STATUS_META: Record<
  TrainingRoundStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  ready_to_submit: {
    label: 'Sẵn sàng gửi kết quả',
    badgeClass: 'bg-[#ecfdf5] text-primary-solid',
    dotClass: 'bg-primary',
  },
  training: {
    label: 'Đang huấn luyện tại vườn',
    badgeClass: 'bg-[#e0f2fe] text-[#0369a1]',
    dotClass: 'bg-[#0284c7]',
  },
  submitted: {
    label: 'Đã gửi mã hóa',
    badgeClass: 'bg-[#ecfdf5] text-brand-deep',
    dotClass: 'bg-[#059669]',
  },
  completed: {
    label: 'Hoàn tất tổng hợp',
    badgeClass: 'bg-canvas text-[#365847]',
    dotClass: 'bg-[#6b7e74]',
  },
  paused: {
    label: 'Đang tạm dừng',
    badgeClass: 'bg-[#fff8e6] text-[#92400e]',
    dotClass: 'bg-[#d97706]',
  },
};

const MODEL_STATUS_META: Record<
  ModelVersionStatus,
  { label: string; badgeClass: string }
> = {
  deployed: {
    label: '● Đang hoạt động',
    badgeClass: 'bg-[#ecfdf5] text-primary-solid',
  },
  candidate: {
    label: '⚠ Có mô hình mới',
    badgeClass: 'bg-[#fef3c7] text-[#92400e]',
  },
  archived: {
    label: 'Lưu trữ dự phòng',
    badgeClass: 'bg-canvas text-ink-secondary',
  },
};

export function RoundStatusBadge({ status }: { status: TrainingRoundStatus }) {
  const meta = ROUND_STATUS_META[status];
  return (
    <span
      className={`inline-flex h-[26px] items-center gap-[6px] rounded-[6px] px-[10px] text-[12px] font-medium leading-[1.5] ${meta.badgeClass}`}
    >
      <span className={`h-[6px] w-[6px] rounded-full ${meta.dotClass}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function ModelStatusBadge({ status }: { status: ModelVersionStatus }) {
  const meta = MODEL_STATUS_META[status];
  return (
    <span
      className={`inline-flex h-[26px] items-center rounded-[6px] px-[10px] text-[12px] font-medium leading-[1.5] ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
