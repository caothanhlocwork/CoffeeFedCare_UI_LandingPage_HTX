import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  DiseaseAlertsList,
  type AlertSeverityFilter,
  type AlertStatusTab,
} from '../../components/alerts/DiseaseAlertsList';
import { OutbreakMapCard } from '../../components/alerts/OutbreakMapCard';
import { ROUTES } from '../../config/routes';
import { useFitPageSize } from '../../hooks/useFitPageSize';
import { usePagination } from '../../hooks/usePagination';
import { useToast } from '../../hooks/useToast';
import {
  getLastSyncedLabel,
  loadAlerts,
  recordAlertsSync,
  type DiseaseAlertRecord,
} from '../../data/alertsData';

const ROW_HEIGHT = 41;
const THEAD_HEIGHT = 36;

/**
 * HTX Portal — Cảnh báo dịch bệnh vùng (Figma node 463:2155, 1440×1024).
 */
export function DiseaseAlertsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const zoneParam = searchParams.get('zone')?.trim() ?? '';

  const [alerts, setAlerts] = useState<DiseaseAlertRecord[]>(() => loadAlerts());
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => getLastSyncedLabel());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState<AlertStatusTab>('all');
  const [diseaseFilter, setDiseaseFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<AlertSeverityFilter>('all');
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [rowsRef, pageSize] = useFitPageSize(ROW_HEIGHT, {
    min: 2,
    max: 12,
    reserved: THEAD_HEIGHT,
  });
  const { toastMessage: syncNotice, showToast, clearToast } = useToast(3200);

  useEffect(() => {
    document.title = 'Cảnh báo dịch bệnh vùng — CoffeeFed Care';
  }, []);

  // Re-read from localStorage on focus in case detail page updated status
  useEffect(() => {
    const handleFocus = () => setAlerts(loadAlerts());
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const zoneScopedAlerts = useMemo(() => {
    if (!zoneParam) return alerts;
    const target = zoneParam.toLowerCase();
    return alerts.filter(
      (a) =>
        a.zoneId.toLowerCase() === target ||
        a.regionName.toLowerCase().includes(target) ||
        a.zoneLabel.toLowerCase().includes(target),
    );
  }, [alerts, zoneParam]);

  const diseaseOptions = useMemo(() => {
    const set = new Set(zoneScopedAlerts.map((a) => a.diseaseName));
    return Array.from(set);
  }, [zoneScopedAlerts]);

  const highActiveAlerts = useMemo(
    () =>
      zoneScopedAlerts.filter(
        (a) => a.status === 'active' && a.severity === 'high',
      ),
    [zoneScopedAlerts],
  );

  const highRiskHouseholds = useMemo(
    () => highActiveAlerts.reduce((sum, a) => sum + a.affectedHouseholds, 0),
    [highActiveAlerts],
  );

  const counts = useMemo(() => {
    const all = zoneScopedAlerts.length;
    const active = zoneScopedAlerts.filter((a) => a.status === 'active').length;
    const expired = zoneScopedAlerts.filter((a) => a.status === 'expired').length;
    return { all, active, expired };
  }, [zoneScopedAlerts]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return zoneScopedAlerts.filter((alert) => {
      if (statusTab !== 'all' && alert.status !== statusTab) return false;
      if (diseaseFilter !== 'all' && alert.diseaseName !== diseaseFilter) return false;
      if (severityFilter !== 'all' && alert.severity !== severityFilter) return false;
      if (q) {
        const hit =
          alert.code.toLowerCase().includes(q) ||
          alert.diseaseName.toLowerCase().includes(q) ||
          alert.title.toLowerCase().includes(q) ||
          alert.regionName.toLowerCase().includes(q) ||
          alert.zoneId.toLowerCase().includes(q) ||
          alert.source.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [zoneScopedAlerts, statusTab, diseaseFilter, severityFilter, searchQuery]);

  const {
    safePage,
    totalPages,
    pagedItems: paginatedAlerts,
    setPage,
    resetPage,
  } = usePagination(filteredAlerts, pageSize);

  const startIndex = filteredAlerts.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, filteredAlerts.length);

  const handleSyncData = () => {
    const label = recordAlertsSync();
    setLastSyncedAt(label);
    setAlerts(loadAlerts());
    showToast(`Đã đồng bộ dữ liệu cảnh báo mới nhất (${label}).`);
  };

  const handleClearZoneParam = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('zone');
    setSearchParams(next, { replace: true });
    resetPage();
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    resetPage();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusTab('all');
    setDiseaseFilter('all');
    setSeverityFilter('all');
    resetPage();
    if (zoneParam) handleClearZoneParam();
  };

  return (
    <PortalLayout
      activeNav="alerts"
      canvas="slate"
      searchValue={searchQuery}
      onSearchChange={handleSearchChange}
    >
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 pt-[14px] pb-[16px] lg:px-[24px]">
        <header className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[24px] font-bold leading-[1.3] text-portal-ink">
              Cảnh báo dịch bệnh vùng
            </h1>
            <p className="mt-[2px] text-[14px] font-normal leading-[20px] text-ink-muted">
              Theo dõi nguy cơ dịch bệnh và bảo vệ vùng canh tác của hợp tác xã.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSyncData}
            className="inline-flex h-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-white px-[14px] text-[14px] font-medium leading-[20px] text-[#334155] transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-solid disabled:cursor-not-allowed disabled:opacity-50"
          >
            Đồng bộ dữ liệu
          </button>
        </header>

        {syncNotice && (
          <div
            role="status"
            className="mt-3 flex items-center justify-between rounded-[8px] border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-2 text-[13px] font-medium text-brand-deep"
          >
            <span>{syncNotice}</span>
            <button
              type="button"
              onClick={clearToast}
              className="cursor-pointer text-[12px] text-primary-solid hover:underline"
            >
              Đóng
            </button>
          </div>
        )}

        {zoneParam && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-2.5 text-[13px] text-brand-deep">
            <span>
              Đang lọc cảnh báo theo vùng trồng:{' '}
              <strong className="font-semibold">{zoneParam}</strong> ({zoneScopedAlerts.length}{' '}
              cảnh báo)
            </span>
            <button
              type="button"
              onClick={handleClearZoneParam}
              className="cursor-pointer rounded-[6px] border border-[#6ee7b7] bg-white px-2.5 py-1 text-[12px] font-medium text-primary-solid hover:bg-[#f0fdf4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              Xem tất cả vùng
            </button>
          </div>
        )}

        {highActiveAlerts.length > 0 && (
          <section
            aria-label="Cảnh báo dịch bệnh mức độ cao"
            className="mt-[12px] flex shrink-0 flex-col justify-between gap-3 rounded-[10px] border border-[#fecaca] bg-[#fee2e2] px-[17px] py-[10px] sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-[14px] sm:items-center">
              <span
                className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[18px] bg-[#ef4444] text-[24px] font-bold leading-none text-white"
                aria-hidden="true"
              >
                !
              </span>
              <div>
                <p className="text-[16px] font-semibold leading-[25px] text-[#991b1b]">
                  {highActiveAlerts.length} cảnh báo dịch bệnh mức độ cao đang hiệu lực trong vùng HTX
                </p>
                <p className="text-[13px] font-normal leading-[19px] text-[#991b1b]">
                  {highRiskHouseholds} hộ trong vùng nguy cơ cao • Ưu tiên kiểm tra và triển khai biện pháp phòng trừ.
                </p>
              </div>
            </div>

            <Link
              to={ROUTES.alerts.detail(highActiveAlerts[0].id)}
              className="inline-flex h-[36px] shrink-0 items-center justify-center rounded-[8px] border border-border-subtle bg-white px-[14px] text-[14px] font-medium leading-[20px] text-[#991b1b] transition-colors hover:bg-[#fef2f2] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#991b1b]"
            >
              {'Xem cảnh báo\u00A0\u00A0→'}
            </Link>
          </section>
        )}

        <div className="mt-[12px] shrink-0">
          <OutbreakMapCard
            mode="regional"
            alerts={zoneScopedAlerts}
            selectedAlertId={selectedAlertId}
            onSelectAlert={(id) => setSelectedAlertId(id)}
          />
        </div>

        <DiseaseAlertsList
          rowsRef={rowsRef}
          lastSyncedAt={lastSyncedAt}
          counts={counts}
          statusTab={statusTab}
          onStatusTabChange={(tab) => {
            setStatusTab(tab);
            resetPage();
          }}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          diseaseFilter={diseaseFilter}
          onDiseaseFilterChange={(d) => {
            setDiseaseFilter(d);
            resetPage();
          }}
          diseaseOptions={diseaseOptions}
          severityFilter={severityFilter}
          onSeverityFilterChange={(s) => {
            setSeverityFilter(s);
            resetPage();
          }}
          paginatedAlerts={paginatedAlerts}
          totalFiltered={filteredAlerts.length}
          selectedAlertId={selectedAlertId}
          safePage={safePage}
          totalPages={totalPages}
          startIndex={startIndex}
          endIndex={endIndex}
          onPageChange={setPage}
          onResetFilters={handleResetFilters}
        />
      </main>
    </PortalLayout>
  );
}
