import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { ZoneBreadcrumbs } from '../../components/zones/ZoneBreadcrumbs';
import { ZoneMapCanvas } from '../../components/zones/ZoneMapCanvas';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  formatAreaVi,
  loadZonesStore,
  syncZonesTimestamp,
  ZONE_STATUS_META,
  type CoffeeVariety,
  type ZoneHealthStatus,
  type ZonesStoreState,
} from '../../data/zonesData';

/**
 * Zones Screen 1 — Bản đồ khu trồng & Giám sát liên nông trại (Figma node 463:2495).
 */
export function ZonesMapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [store, setStore] = useState<ZonesStoreState>(() => loadZonesStore());

  const [globalSearch, setGlobalSearch] = useState('');
  const [listSearch, setListSearch] = useState('');
  const [varietyFilter, setVarietyFilter] = useState<'all' | CoffeeVariety>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ZoneHealthStatus>('all');
  const [selectedId, setSelectedId] = useState<string>(() => {
    const param = searchParams.get('plot') ?? searchParams.get('zone');
    if (param) {
      const matched = store.plots.find(
        (p) =>
          p.id.toLowerCase() === param.trim().toLowerCase() ||
          p.code.toLowerCase() === param.trim().toLowerCase() ||
          p.shortBadge.toLowerCase() === param.trim().toLowerCase()
      );
      if (matched) return matched.id;
    }
    return 'LO-A2';
  });
  const { toastMessage: syncNotice, showToast } = useToast(2600);
  const [currentPage, setCurrentPage] = useState(1);

  const PLOTS_PAGE_SIZE = 5;
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    document.title = 'Bản đồ khu trồng — CoffeeFed Care';
  }, []);

  // Respond to ?plot= or ?zone= URL changes (e.g. navigating from MemberZonesPage)
  useEffect(() => {
    const param = searchParams.get('plot') ?? searchParams.get('zone');
    if (!param) return;
    const target = store.plots.find(
      (p) =>
        p.id.toLowerCase() === param.trim().toLowerCase() ||
        p.code.toLowerCase() === param.trim().toLowerCase() ||
        p.shortBadge.toLowerCase() === param.trim().toLowerCase()
    );
    if (target) {
      setSelectedId(target.id);
      const el = itemRefs.current[target.id];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [searchParams, store.plots]);

  const filteredPlots = useMemo(() => {
    const q = (listSearch || globalSearch).trim().toLowerCase();
    return store.plots.filter((plot) => {
      if (varietyFilter !== 'all' && plot.variety !== varietyFilter) return false;
      if (statusFilter !== 'all' && plot.status !== statusFilter) return false;
      if (q) {
        const hit =
          plot.fullName.toLowerCase().includes(q) ||
          plot.shortLabel.toLowerCase().includes(q) ||
          plot.code.toLowerCase().includes(q) ||
          plot.ownerName.toLowerCase().includes(q) ||
          plot.variety.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [store.plots, varietyFilter, statusFilter, listSearch, globalSearch]);

  const visiblePlotIds = useMemo(
    () => new Set(filteredPlots.map((p) => p.id)),
    [filteredPlots]
  );

  const selectedPlot = useMemo(
    () =>
      store.plots.find((p) => p.id === selectedId) ??
      filteredPlots[0] ??
      store.plots[0],
    [store.plots, selectedId, filteredPlots]
  );

  const totalAreaHa = useMemo(
    () => filteredPlots.reduce((acc, p) => acc + p.areaHa, 0),
    [filteredPlots]
  );

  const uniqueHouseholds = useMemo(() => {
    const set = new Set(filteredPlots.map((p) => p.ownerName));
    return set.size;
  }, [filteredPlots]);

  const totalPages = Math.max(1, Math.ceil(filteredPlots.length / PLOTS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedPlots = useMemo(
    () =>
      filteredPlots.slice(
        (safePage - 1) * PLOTS_PAGE_SIZE,
        safePage * PLOTS_PAGE_SIZE,
      ),
    [filteredPlots, safePage],
  );

  // Keep pagination page synced when selected plot changes from map/URL
  useEffect(() => {
    const idx = filteredPlots.findIndex((p) => p.id === selectedPlot?.id);
    if (idx >= 0) {
      const targetPage = Math.floor(idx / PLOTS_PAGE_SIZE) + 1;
      setCurrentPage(targetPage);
    }
  }, [selectedPlot?.id, filteredPlots]);

  const handleSelectPlot = (zoneId: string) => {
    setSelectedId(zoneId);
    setSearchParams({ plot: zoneId }, { replace: true });
  };

  const handleSyncData = () => {
    const next = syncZonesTimestamp();
    setStore(next);
    showToast('Đã đồng bộ dữ liệu vùng trồng');
  };

  return (
    <PortalLayout
      activeNav="zones"
      canvas="slate"
      lockViewport
      searchValue={globalSearch}
      onSearchChange={setGlobalSearch}
    >
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 pt-[14px] pb-[14px] lg:px-[28px] xl:h-full xl:min-h-0 xl:overflow-hidden 2xl:max-w-[1440px]">
        <ZoneBreadcrumbs
          items={[
            { label: 'Không gian quản lý', to: ROUTES.dashboard },
            { label: 'Bản đồ khu trồng' },
          ]}
        />

        {/* Page Title & Sync Status Row */}
        <header className="mb-[12px] flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[24px] font-bold leading-[1.3] text-portal-ink 2xl:text-[28px]">
              Bản đồ khu trồng
            </h1>
            <p className="mt-[2px] text-[13px] font-normal leading-[1.45] text-ink-muted">
              Giám sát liên nông trại · Cư M’gar, Đắk Lắk
            </p>
          </div>

          <button
            type="button"
            onClick={handleSyncData}
            className="flex h-[44px] w-full cursor-pointer items-center gap-[10px] rounded-[8px] border border-border-control bg-white px-[12px] text-left transition-colors hover:border-[#b7cac0] hover:bg-canvas active:bg-[#edf2ef] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep sm:w-[247px] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <img
              src="/assets/zones/icon-sync.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none shrink-0"
            />
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium leading-[1.4] text-portal-ink">
                Cập nhật: {store.lastSyncedLabel}
              </p>
              <p className="truncate text-[11px] font-normal leading-[1.4] text-ink-muted">
                {syncNotice ?? 'Dữ liệu minh họa · Nhấn để đồng bộ'}
              </p>
            </div>
          </button>
        </header>

        {/* Main 2-Column Map & Plot List Layout */}
        <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,1fr)_400px] xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,684fr)_446px]">
          <ZoneMapCanvas
            plots={store.plots}
            visiblePlotIds={visiblePlotIds}
            selectedPlot={selectedPlot}
            onSelectPlot={handleSelectPlot}
            varietyFilter={varietyFilter}
            onVarietyChange={(v) => {
              setVarietyFilter(v);
              setCurrentPage(1);
            }}
            statusFilter={statusFilter}
            onStatusChange={(s) => {
              setStatusFilter(s);
              setCurrentPage(1);
            }}
          />

          {/* Right Panel: Danh sách lô đất (paginated + internal scroll fallback) */}
          <aside
            aria-label="Danh sách lô đất"
            className="flex min-h-[420px] flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white xl:h-full xl:min-h-0"
          >
            <div className="shrink-0 px-[15px] pt-[14px]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[18px] font-semibold leading-[1.4] text-portal-ink">
                  Danh sách lô đất
                </h2>
                <span className="inline-flex h-[26px] min-w-[52px] items-center justify-center rounded-[13px] bg-[#f1f5f9] px-[12px] text-[12px] font-medium text-[#475569]">
                  {filteredPlots.length} lô
                </span>
              </div>

              <p className="mt-[2px] text-[12px] font-normal leading-[1.4] text-ink-muted">
                {filteredPlots.length} lô đất · {formatAreaVi(Number(totalAreaHa.toFixed(2)))} Ha ·{' '}
                {uniqueHouseholds} nông hộ
              </p>

              {/* Plot Search Input */}
              <div className="mt-[10px] flex h-[38px] items-center gap-[9px] rounded-[7px] border border-border-control bg-white px-[11px] hover:border-[#b7cac0] focus-within:border-brand-deep focus-within:ring-2 focus-within:ring-brand-deep/20">
                <img
                  src="/assets/zones/icon-search.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none shrink-0"
                />
                <input
                  type="search"
                  value={listSearch}
                  onChange={(e) => {
                    setListSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Tìm tên lô hoặc thành viên..."
                  aria-label="Tìm tên lô hoặc thành viên"
                  className="h-full w-full bg-transparent text-[12px] text-portal-ink placeholder:text-ink-muted focus:outline-none"
                />
              </div>
            </div>

            {/* Paginated List of Plots */}
            <div className="mt-[12px] flex-1 space-y-[8px] overflow-y-auto px-[15px] pb-[10px]">
              {pagedPlots.length === 0 ? (
                <div className="rounded-[8px] border border-dashed border-border-control bg-canvas px-4 py-8 text-center">
                  <p className="text-[13px] font-medium text-[#334155]">
                    Không tìm thấy lô đất phù hợp
                  </p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Thử thay đổi bộ lọc giống cà phê hoặc trạng thái.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setListSearch('');
                      setGlobalSearch('');
                      setVarietyFilter('all');
                      setStatusFilter('all');
                    }}
                    className="mt-3 inline-flex h-[30px] cursor-pointer items-center rounded-[6px] bg-[#ecfdf5] px-3 text-[11px] font-semibold text-primary-solid hover:bg-mint-soft"
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              ) : (
                pagedPlots.map((plot) => {
                  const isSelected = plot.id === selectedPlot.id;
                  const statusMeta = ZONE_STATUS_META[plot.status];
                  return (
                    <div
                      key={plot.id}
                      ref={(el) => {
                        itemRefs.current[plot.id] = el;
                      }}
                      onClick={() => handleSelectPlot(plot.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectPlot(plot.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      className={`cursor-pointer rounded-[8px] px-[12px] py-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                        isSelected
                          ? 'border-[1.5px] border-[#06b6d4] bg-[#ecfeff]'
                          : 'border border-border-subtle bg-white hover:border-border-control hover:bg-canvas'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-[12px]">
                          <span
                            className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[11px] font-semibold ${
                              plot.shortBadge === 'A1'
                                ? 'bg-[#cffafe] text-[#0e7490]'
                                : 'bg-[#f1f5f9] text-[#475569]'
                            }`}
                          >
                            {plot.shortBadge}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold leading-[1.45] text-portal-ink">
                              {plot.fullName}
                            </p>
                            <p className="truncate text-[12px] font-normal leading-[1.45] text-ink-muted">
                              {plot.ownerName}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`inline-flex h-[24px] shrink-0 items-center justify-center rounded-[12px] px-[10px] text-[12px] font-medium ${statusMeta.pillBg} ${statusMeta.pillText}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="mt-[10px] flex min-h-[28px] items-center justify-between gap-2 pl-[46px]">
                        <p className="text-[11px] font-medium text-[#334155] tabular-nums">
                          {plot.areaHa.toString()} Ha{' '}
                          <span className="mx-[6px] font-normal text-ink-muted">·</span>
                          <span className="font-normal text-ink-muted">{plot.variety}</span>
                        </p>

                        {isSelected && (
                          <Link
                            to={ROUTES.zones.detail(plot.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-[28px] shrink-0 items-center rounded-[5px] bg-mint-soft px-[12px] text-[11px] font-semibold text-brand-deep transition-colors hover:bg-[#a7f3d0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                          >
                            Xem nhật ký &amp; thống kê &nbsp;→
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Hint + Pagination */}
            <div className="shrink-0 border-t border-border-subtle bg-white px-[15px] py-[8px]">
              {filteredPlots.length > PLOTS_PAGE_SIZE ? (
                <PaginationBar
                  compact
                  currentPage={safePage}
                  totalPages={totalPages}
                  totalItems={filteredPlots.length}
                  pageSize={PLOTS_PAGE_SIZE}
                  itemLabel="lô"
                  onPageChange={setCurrentPage}
                />
              ) : (
                <div className="flex h-[24px] items-center gap-[8px]">
                  <img
                    src="/assets/zones/icon-pointer-hint.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none shrink-0"
                  />
                  <span className="text-[12px] font-normal text-ink-muted">
                    Chọn lô để xem nhật ký và thống kê canh tác
                  </span>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </PortalLayout>
  );
}
