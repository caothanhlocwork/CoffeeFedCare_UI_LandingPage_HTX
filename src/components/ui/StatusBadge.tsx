import type { ReactNode } from 'react';

export type StatusTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'pending'
  | 'approved'
  | 'rejected';

interface StatusBadgeProps {
  tone: StatusTone;
  dot?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-positive-bg text-positive-ink border-positive-ink/20',
  warning: 'bg-warning-bg text-warning-ink border-[#fde68a]',
  danger: 'bg-danger-bg text-danger-ink border-[#fecaca]',
  info: 'bg-req-approved-bg text-req-approved-ink border-[#bae6fd]',
  neutral: 'bg-step-inactive text-ink-secondary border-border-subtle',
  pending: 'bg-req-pending-bg text-req-pending-ink border-req-pending-border',
  approved: 'bg-positive-bg text-positive-ink border-[#a7f3d0]',
  rejected: 'bg-req-rejected-bg text-req-rejected-ink border-[#fecdd3]',
};

const DOT_CLASSES: Record<StatusTone, string> = {
  success: 'bg-primary',
  warning: 'bg-[#d97706]',
  danger: 'bg-danger-border',
  info: 'bg-req-approved',
  neutral: 'bg-ink-muted',
  pending: 'bg-req-pending',
  approved: 'bg-primary',
  rejected: 'bg-req-rejected',
};

/**
 * Accessible pill badge standardized on HTX semantic status colors.
 */
export function StatusBadge({
  tone,
  dot = false,
  size = 'md',
  className = '',
  children,
}: StatusBadgeProps) {
  const sizeClass =
    size === 'sm'
      ? 'px-2 py-0.5 text-[11px] leading-[1.35]'
      : 'px-2.5 py-0.5 text-[12px] leading-[1.4]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${sizeClass} ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASSES[tone]}`} />}
      {children}
    </span>
  );
}
