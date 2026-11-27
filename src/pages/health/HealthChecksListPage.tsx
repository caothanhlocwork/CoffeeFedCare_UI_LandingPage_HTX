import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { DiseaseAnalyticsSection } from '../../components/health/DiseaseAnalyticsSection';
import {
  HealthChecksFilterBar,
  type ConfidenceFilter,
  type DateRangeFilter,
} from '../../components/health/HealthChecksFilterBar';
import { HealthChecksTable } from '../../components/health/HealthChecksTable';
import { ROUTES } from '../../config/routes';
import { useFitPageSize } from '../../hooks/useFitPageSize';
import { usePagination } from '../../hooks/usePagination';
import { useToast } from '../../hooks/useToast';
import {
  loadHealthChecks,
  type DiseaseCategory,
  type HealthCheckRecord,
} from '../../data/healthChecksData';

const ROW_HEIGHT = 62;
const THEAD_HEIGHT = 40;

/**
 * HTX Portal Health Checks Screen 1 — Lịch sử kiểm tra sức khỏe cây
 * (Figma node 463:1813, 1440×1024).
 */
export function HealthChecksListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [checks, setChecks] = useState<HealthCheckRecord[]>(() => loadHealthChecks());
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [diseaseFilter, setDiseaseFilter] = useState<DiseaseCategory | 'all'>('all');
  const [confidenceFilter, setConfidenceFilter] = useState<ConfidenceFilter>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>('all');
  const [memberFilter, setMemberFilter] = useState<string>(
    () => searchParams.get('member') ?? 'all',
  );
  const [zoneQueryFilter, setZoneQueryFilter] = useState<string>(
    () => searchParams.get('zone') ?? '',
  );
  const [expertOnly, setExpertOnly] = useState(false);

  const [rowsRef, pageSize] = useFitPageSize(ROW_HEIGHT, {
    min: 2,
    max: 10,
    reserved: THEAD_HEIGHT,
  });
  const { toastMessage, showToast } = useToast(3500);

  useEffect(() => {
    document.title = 'Lịch sử kiểm tra sức khỏe cây — CoffeeFed Care';
    setChecks(loadHealthChecks());
  }, []);

  const memberOptions = useMemo(() => {
    const map = new Map<string, string>();
    checks.forEach((item) => {
      if (!map.has(item.memberId)) {
        map.set(item.memberId, item.memberName);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [checks]);

  const filteredChecks = useMemo(() => {
    const q = (searchQuery || globalSearch).trim().toLowerCase();

    return checks.filter((item) => {
      if (q) {
        const hit =
          item.code.toLowerCase().includes(q) ||
          item.memberName.toLowerCase().includes(q) ||
          item.memberId.toLowerCase().includes(q) ||
          item.zoneLabel.toLowerCase().includes(q) ||
          item.zoneId.toLowerCase().includes(q) ||
          item.aiDiagnosis.toLowerCase().includes(q);
        if (!hit) return false;
      }

      if (zoneQueryFilter) {
        const zq = zoneQueryFilter.toLowerCase();
        if (
          item.zoneId.toLowerCase() !== zq &&
          !item.zoneLabel.toLowerCase().includes(zq)
        ) {
          return false;
        }
      }

      if (memberFilter !== 'all' && item.memberId !== memberFilter) {
        return false;
      }

      if (diseaseFilter !== 'all' && item.aiDiagnosis !== diseaseFilter) {
        return false;
      }

      if (confidenceFilter === 'high' && item.confidence < 85) return false;
      if (
        confidenceFilter === 'medium' &&
        (item.confidence < 70 || item.confidence >= 85)
      ) {
        return false;
      }
      if (confidenceFilter === 'low' && item.confidence >= 70) return false;

      if (dateRangeFilter === '2026-11' && !item.isoDate.startsWith('2026-11')) {
        return false;
      }
      if (dateRangeFilter === '2026-10' && !item.isoDate.startsWith('2026-10')) {
        return false;
      }
      if (dateRangeFilter === 'last7' && item.isoDate < '2026-11-07') {
        return false;
      }

      if (expertOnly && item.expertStatus !== 'pending') {
        return false;
      }

      return true;
    });
  }, [
    checks,
    searchQuery,
    globalSearch,
    zoneQueryFilter,
    memberFilter,
    diseaseFilter,
    confidenceFilter,
    dateRangeFilter,
    expertOnly,
  ]);

  const {
    safePage,
    totalPages,
    pagedItems: pagedChecks,
    setPage,
    resetPage,
  } = usePagination(filteredChecks, pageSize);

  useEffect(() => {
    const paramZone = searchParams.get('zone') ?? '';
    const paramMember = searchParams.get('member') ?? 'all';
    setZoneQueryFilter(paramZone);
    setMemberFilter(paramMember);
    resetPage();
  }, [searchParams, resetPage]);

  const startCount = filteredChecks.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endCount = Math.min(safePage * pageSize, filteredChecks.length);

  const handleResetFilters = () => {
    setGlobalSearch('');
    setSearchQuery('');
    setDiseaseFilter('all');
    setConfidenceFilter('all');
    setDateRangeFilter('all');
    setMemberFilter('all');
    setZoneQueryFilter('');
    setExpertOnly(false);
    resetPage();
    if (searchParams.has('zone') || searchParams.has('member')) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleClearZoneParam = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('zone');
    setZoneQueryFilter('');
    setSearchParams(next, { replace: true });
  };

  const handleExportReport = () => {
    const headers = [
      'Mã kiểm tra',
      'Thành viên',
      'Mã thành viên',
      'Khu trồng',
      'Mã vùng',
      'Ngày kiểm tra',
      'Giờ',
      'Chẩn đoán AI',
      'Độ tin cậy (%)',
      'Trạng thái chuyên gia',
    ];
    const rows = filteredChecks.map((item) => [
      item.code,
      item.memberName,
      item.memberId,
      item.zoneLabel,
      item.zoneId,
      item.checkDate,
      item.checkTime,
      item.aiDiagnosis,
      String(item.confidence),
      item.expertStatus === 'recommended'
        ? 'Đã có khuyến nghị'
        : item.expertStatus === 'not_needed'
          ? 'Không cần'
          : 'Đang chờ chuyên gia',
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    try {
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bao-cao-kiem-tra-suc-khoe-htx.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback to toast notification in restricted environments
    }
    showToast(`Đã xuất báo cáo gồm ${filteredChecks.length} lượt kiểm tra sức khỏe.`);
  };

  return (
    <PortalLayout
      activeNav="health-checks"
      canvas="slate"
      searchValue={globalSearch}
      onSearchChange={(val) => {
        setGlobalSearch(val);
        resetPage();
      }}
    >
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 pt-[10px] pb-[10px] mid:pt-[14px] mid:pb-[16px] lg:px-[24px]">
        {/* Top Breadcrumb + Page Title */}
        <div className="mb-[6px] flex shrink-0 items-center gap-[8px] text-[13px] leading-[1.45]">
          <Link
            to={ROUTES.dashboard}
            className="text-ink-muted transition-colors hover:text-brand-deep"
          >
            Không gian quản lý
          </Link>
          <span className="text-ink-muted">/</span>
          <span className="font-medium text-brand-deep">Kiểm tra sức khỏe</span>
        </div>

        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[24px] font-bold leading-[1.3] text-portal-ink">
              Lịch sử kiểm tra sức khỏe cây
            </h1>
            <p className="mt-[2px] text-[14px] font-normal leading-[20.3px] text-ink-muted">
              Theo dõi chẩn đoán AI và tiến độ hỗ trợ thành viên trong HTX.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex h-[40px] w-[164px] shrink-0 cursor-pointer items-center justify-center gap-[10px] rounded-[7px] bg-primary-solid px-[14px] text-[14px] font-semibold leading-[20.3px] text-white transition-colors duration-150 hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 active:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            <img
              src="/assets/health/icon-export-report.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Xuất báo cáo</span>
          </button>
        </header>

        {toastMessage && (
          <p
            role="status"
            className="mt-3 rounded-[8px] border border-mint-soft bg-[#ecfdf5] px-4 py-2 text-[12px] font-medium text-brand-deep"
          >
            {toastMessage}
          </p>
        )}

        {/* Analytics Cards */}
        <div className="mt-[12px] shrink-0">
          <DiseaseAnalyticsSection
            selectedDisease={diseaseFilter}
            onSelectDisease={(next) => {
              setDiseaseFilter(next);
              resetPage();
            }}
          />
        </div>

        <HealthChecksFilterBar
          searchQuery={searchQuery}
          onSearchQueryChange={(val) => {
            setSearchQuery(val);
            resetPage();
          }}
          diseaseFilter={diseaseFilter}
          onDiseaseFilterChange={(val) => {
            setDiseaseFilter(val);
            resetPage();
          }}
          confidenceFilter={confidenceFilter}
          onConfidenceFilterChange={(val) => {
            setConfidenceFilter(val);
            resetPage();
          }}
          dateRangeFilter={dateRangeFilter}
          onDateRangeFilterChange={(val) => {
            setDateRangeFilter(val);
            resetPage();
          }}
          memberFilter={memberFilter}
          onMemberFilterChange={(nextVal) => {
            setMemberFilter(nextVal);
            resetPage();
            const nextParams = new URLSearchParams(searchParams);
            if (nextVal === 'all') nextParams.delete('member');
            else nextParams.set('member', nextVal);
            setSearchParams(nextParams, { replace: true });
          }}
          memberOptions={memberOptions}
          expertOnly={expertOnly}
          onToggleExpertOnly={() => {
            setExpertOnly((prev) => !prev);
            resetPage();
          }}
          zoneQueryFilter={zoneQueryFilter}
          onClearZoneParam={handleClearZoneParam}
          onResetFilters={handleResetFilters}
        />

        <HealthChecksTable
          rowsRef={rowsRef}
          totalFiltered={filteredChecks.length}
          pagedChecks={pagedChecks}
          safePage={safePage}
          totalPages={totalPages}
          startCount={startCount}
          endCount={endCount}
          onPageChange={setPage}
          onResetFilters={handleResetFilters}
        />
      </main>
    </PortalLayout>
  );
}
