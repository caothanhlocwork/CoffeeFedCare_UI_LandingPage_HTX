import {
  getSeverityLabel,
  getStatusLabel,
  type AlertSeverity,
  type AlertStatus,
} from '../../data/alertsData';

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const styles =
    severity === 'high'
      ? 'bg-[#fee2e2] text-[#b91c1c]'
      : severity === 'medium'
        ? 'bg-[#fef3c7] text-[#92400e]'
        : 'bg-[#dbeafe] text-[#1d4ed8]';

  return (
    <span
      className={`inline-flex h-[24px] items-center rounded-[6px] px-[10px] text-[13px] font-medium leading-[18px] whitespace-nowrap ${styles}`}
    >
      {getSeverityLabel(severity)}
    </span>
  );
}

export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  const styles =
    status === 'active'
      ? 'bg-[#ecfdf5] text-primary-solid'
      : 'bg-[#f1f5f9] text-[#475569]';

  return (
    <span
      className={`inline-flex h-[24px] min-w-[82px] items-center rounded-[6px] px-[10px] text-[13px] font-medium leading-[18px] whitespace-nowrap ${styles}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}
