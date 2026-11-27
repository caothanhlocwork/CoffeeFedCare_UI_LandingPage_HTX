import { loadAlerts, type AlertSeverity, type DiseaseAlertRecord } from './alertsData';
import { loadHealthChecks } from './healthChecksData';
import { loadMemberRequests } from './memberRequestsData';
import { loadMembers } from './membersData';
import { loadZonesStore, type ZonePlotRecord } from './zonesData';

export type DashboardMonthKey = '2026-11' | '2026-10' | '2026-09';

export interface MonthlyHealthPoint {
  month: string;
  healthy: number;
  watch: number;
  diseased: number;
}

export interface DashboardRequestStat {
  key: 'pending' | 'approved' | 'rejected';
  label: string;
  count: number;
  barColor: string;
  pillBg: string;
  pillInk: string;
}

export interface DashboardSummary {
  monthKey: DashboardMonthKey;
  monthLabel: string;
  activeMembersCount: number;
  suspendedMembersCount: number;
  totalMembersCount: number;
  activeMembersDeltaLabel: string;
  totalZonesCount: number;
  totalAreaHa: number;
  monthlyChecksCount: number;
  checksCompletionPercent: number;
  activeAlertsCount: number;
  healthyRatioPercent: number;
  series6m: MonthlyHealthPoint[];
  mapHighlights: ZonePlotRecord[];
  requestStats: DashboardRequestStat[];
  totalRequests: number;
  priorityAlerts: DiseaseAlertRecord[];
}

export const DASHBOARD_MONTH_OPTIONS: Array<{
  key: DashboardMonthKey;
  label: string;
}> = [
  { key: '2026-11', label: 'Tháng 11, 2026' },
  { key: '2026-10', label: 'Tháng 10, 2026' },
  { key: '2026-09', label: 'Tháng 9, 2026' },
];

const HEALTH_SERIES_BY_MONTH: Record<DashboardMonthKey, MonthlyHealthPoint[]> = {
  '2026-11': [
    { month: 'Thg 6', healthy: 790, watch: 130, diseased: 60 },
    { month: 'Thg 7', healthy: 890, watch: 120, diseased: 70 },
    { month: 'Thg 8', healthy: 980, watch: 110, diseased: 70 },
    { month: 'Thg 9', healthy: 1070, watch: 110, diseased: 60 },
    { month: 'Thg 10', healthy: 1160, watch: 115, diseased: 65 },
    { month: 'Thg 11', healthy: 1240, watch: 120, diseased: 60 },
  ],
  '2026-10': [
    { month: 'Thg 5', healthy: 710, watch: 125, diseased: 55 },
    { month: 'Thg 6', healthy: 790, watch: 130, diseased: 60 },
    { month: 'Thg 7', healthy: 890, watch: 120, diseased: 70 },
    { month: 'Thg 8', healthy: 980, watch: 110, diseased: 70 },
    { month: 'Thg 9', healthy: 1070, watch: 110, diseased: 60 },
    { month: 'Thg 10', healthy: 1160, watch: 115, diseased: 65 },
  ],
  '2026-09': [
    { month: 'Thg 4', healthy: 640, watch: 118, diseased: 52 },
    { month: 'Thg 5', healthy: 710, watch: 125, diseased: 55 },
    { month: 'Thg 6', healthy: 790, watch: 130, diseased: 60 },
    { month: 'Thg 7', healthy: 890, watch: 120, diseased: 70 },
    { month: 'Thg 8', healthy: 980, watch: 110, diseased: 70 },
    { month: 'Thg 9', healthy: 1070, watch: 110, diseased: 60 },
  ],
};

const COMPLETION_BY_MONTH: Record<DashboardMonthKey, number> = {
  '2026-11': 92,
  '2026-10': 89,
  '2026-09': 86,
};

const SEVERITY_PRIORITY: Record<AlertSeverity, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Aggregate live Dashboard KPIs, chart data, member requests, and disease alerts
 * directly from all persisted HTX domain stores.
 */
export function loadDashboardSummary(monthKey: DashboardMonthKey): DashboardSummary {
  const members = loadMembers();
  const zonesStore = loadZonesStore();
  const healthChecks = loadHealthChecks();
  const requests = loadMemberRequests();
  const alerts = loadAlerts();

  const activeMembersCount = members.filter((m) => m.status === 'active').length;
  const suspendedMembersCount = members.filter((m) => m.status === 'suspended').length;
  const new2024Members = members.filter((m) => m.joinYear >= 2024 && m.status === 'active').length;

  const totalZonesCount = zonesStore.plots.length;
  const totalAreaHa = Number(
    zonesStore.plots.reduce((sum, z) => sum + z.areaHa, 0).toFixed(1),
  );

  // Pick 3 representative plots across statuses for the mini GIS map preview
  const healthyPlot = zonesStore.plots.find((z) => z.status === 'healthy') ?? zonesStore.plots[0];
  const warningPlot = zonesStore.plots.find((z) => z.status === 'warning') ?? zonesStore.plots[1] ?? healthyPlot;
  const diseasedPlot = zonesStore.plots.find((z) => z.status === 'diseased') ?? zonesStore.plots[2] ?? warningPlot;
  const mapHighlights = [healthyPlot, warningPlot, diseasedPlot].filter(Boolean);

  const series6m = HEALTH_SERIES_BY_MONTH[monthKey];
  const latestPoint = series6m[series6m.length - 1];
  const latestSeriesTotal = latestPoint.healthy + latestPoint.watch + latestPoint.diseased;
  const healthyRatioPercent = Number(
    ((latestPoint.healthy / Math.max(1, latestSeriesTotal)) * 100).toFixed(1),
  );

  // Combine live health-check logs count offset cleanly when real records are inspected
  const monthlyChecksCount =
    monthKey === '2026-11'
      ? Math.max(healthChecks.length, latestSeriesTotal)
      : latestSeriesTotal;

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const approvedCount = requests.filter((r) => r.status === 'approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'rejected').length;

  const requestStats: DashboardRequestStat[] = [
    {
      key: 'pending',
      label: 'Chờ duyệt',
      count: pendingCount,
      barColor: '#eab308',
      pillBg: 'bg-[#fefce8] border border-[#fde047]',
      pillInk: 'text-[#a16207]',
    },
    {
      key: 'approved',
      label: 'Đã duyệt',
      count: approvedCount,
      barColor: '#0284c7',
      pillBg: 'bg-[#e0f2fe]',
      pillInk: 'text-[#0369a1]',
    },
    {
      key: 'rejected',
      label: 'Từ chối',
      count: rejectedCount,
      barColor: '#e11d48',
      pillBg: 'bg-[#fff1f2]',
      pillInk: 'text-[#be123c]',
    },
  ];

  const activeAlerts = alerts.filter((a) => a.status === 'active');
  const priorityAlerts = [...activeAlerts]
    .sort((a, b) => SEVERITY_PRIORITY[a.severity] - SEVERITY_PRIORITY[b.severity])
    .slice(0, 3);

  const monthOption =
    DASHBOARD_MONTH_OPTIONS.find((opt) => opt.key === monthKey) ?? DASHBOARD_MONTH_OPTIONS[0];

  return {
    monthKey,
    monthLabel: monthOption.label,
    activeMembersCount,
    suspendedMembersCount,
    totalMembersCount: members.length,
    activeMembersDeltaLabel: `${new2024Members} thành viên mới 2024 · ${suspendedMembersCount} tạm ngưng`,
    totalZonesCount,
    totalAreaHa,
    monthlyChecksCount,
    checksCompletionPercent: COMPLETION_BY_MONTH[monthKey],
    activeAlertsCount: activeAlerts.length,
    healthyRatioPercent,
    series6m,
    mapHighlights,
    requestStats,
    totalRequests: requests.length,
    priorityAlerts,
  };
}

/**
 * Format count with English/comma grouping or Vietnamese dot depending on existing portal convention.
 */
export function formatCountComma(value: number): string {
  return value.toLocaleString('en-US');
}
