import { useMemo, useState } from 'react';
import {
  formatNumberVi,
  getComparisonOptions,
  type ZoneComparisonProfile,
  type ZonePlotRecord,
} from '../../data/zonesData';

interface ZoneComparisonCardProps {
  zone: ZonePlotRecord;
  allPlots: ZonePlotRecord[];
}

const SERIES_STYLES = [
  {
    chipBg: 'bg-[#ecfdf5]',
    chipText: 'text-primary-solid',
    dotBg: 'bg-primary',
    barBg: 'bg-primary',
    chevron: '/assets/zones/icon-chevron-emerald.svg',
  },
  {
    chipBg: 'bg-[#ecfeff]',
    chipText: 'text-[#0e7490]',
    dotBg: 'bg-[#06b6d4]',
    barBg: 'bg-[#06b6d4]',
    chevron: '/assets/zones/icon-chevron-cyan.svg',
  },
  {
    chipBg: 'bg-[#f1f5f9]',
    chipText: 'text-[#475569]',
    dotBg: 'bg-[#94a3b8]',
    barBg: 'bg-[#94a3b8]',
    chevron: '/assets/zones/icon-chevron-slate.svg',
  },
] as const;

/**
 * Interactive comparison card ("Đối sánh khu trồng") matching Figma 463:2818.
 */
export function ZoneComparisonCard({ zone, allPlots }: ZoneComparisonCardProps) {
  const [mode, setMode] = useState<'zone' | 'member'>('zone');

  const options = useMemo(() => getComparisonOptions(mode, allPlots), [mode, allPlots]);

  const defaultSlotIds = useMemo(() => {
    if (mode === 'zone') {
      const primaryId =
        zone.areaLabel === 'Khu A' || zone.areaLabel === 'Khu B' || zone.areaLabel === 'Khu C'
          ? zone.areaLabel
          : zone.id;
      const secondaryId = primaryId === 'Khu B' ? 'Khu A' : 'Khu B';
      return [primaryId, secondaryId, 'htx-avg'] as [string, string, string];
    }
    const firstOwner = options.find((o) => o.id === zone.ownerName)?.id ?? options[0]?.id ?? 'Nguyễn Văn Hùng';
    const secondOwner = options.find((o) => o.id !== firstOwner && o.id !== 'htx-avg')?.id ?? 'Trần Thị Mai';
    return [firstOwner, secondOwner, 'htx-avg'] as [string, string, string];
  }, [mode, zone, options]);

  const [slotIds, setSlotIds] = useState<[string, string, string]>(defaultSlotIds);

  // Sync defaults when switching mode or zone changes
  const handleModeChange = (nextMode: 'zone' | 'member') => {
    setMode(nextMode);
    const nextOptions = getComparisonOptions(nextMode, allPlots);
    if (nextMode === 'zone') {
      const primaryId =
        zone.areaLabel === 'Khu A' || zone.areaLabel === 'Khu B' || zone.areaLabel === 'Khu C'
          ? zone.areaLabel
          : zone.id;
      const secondaryId = primaryId === 'Khu B' ? 'Khu A' : 'Khu B';
      setSlotIds([primaryId, secondaryId, 'htx-avg']);
    } else {
      const first = nextOptions.find((o) => o.id === zone.ownerName)?.id ?? nextOptions[0]?.id ?? 'Nguyễn Văn Hùng';
      const second = nextOptions.find((o) => o.id !== first && o.id !== 'htx-avg')?.id ?? 'Trần Thị Mai';
      setSlotIds([first, second, 'htx-avg']);
    }
  };

  const selectedProfiles: ZoneComparisonProfile[] = slotIds.map(
    (id, index) =>
      options.find((opt) => opt.id === id) ??
      options[index] ??
      options[0]
  );

  const handleSlotChange = (index: 0 | 1 | 2, nextId: string) => {
    setSlotIds((prev) => {
      const copy: [string, string, string] = [...prev] as [string, string, string];
      copy[index] = nextId;
      return copy;
    });
  };

  // Chart scales matching Figma: Care frequency 0..8 (max height 84px), Yield 0..4 (max height 84px)
  const CARE_MAX = 8;
  const YIELD_MAX = 4;
  const CHART_HEIGHT_PX = 84;

  return (
    <section
      aria-label={`Đối sánh khu trồng của ${zone.shortLabel}`}
      className="rounded-[10px] border border-border-subtle bg-white p-[18px]"
    >
      {/* Top row: Title + Mode toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-[16px] font-semibold leading-[1.45] text-portal-ink">
            Đối sánh khu trồng của {zone.shortLabel}
          </h2>
          <p className="mt-[3px] text-[12px] font-normal leading-[1.45] text-ink-muted">
            Toàn HTX: 842 lượt chăm sóc · 145,8 tấn thu hoạch · 14 ngày / đợt · 68% ghi giọng nói.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Kiểu đối sánh"
          className="inline-flex h-[34px] w-[250px] shrink-0 items-center rounded-[6px] border border-border-subtle bg-canvas p-[2px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'zone'}
            onClick={() => handleModeChange('zone')}
            className={`flex h-[28px] flex-1 cursor-pointer items-center justify-center rounded-[4px] text-[11px] transition-colors duration-150 ${
              mode === 'zone'
                ? 'border border-border-subtle bg-white font-semibold text-primary-solid'
                : 'font-normal text-ink-muted hover:text-portal-ink'
            }`}
          >
            Khu trồng
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'member'}
            onClick={() => handleModeChange('member')}
            className={`flex h-[28px] flex-1 cursor-pointer items-center justify-center rounded-[4px] text-[11px] transition-colors duration-150 ${
              mode === 'member'
                ? 'border border-border-subtle bg-white font-semibold text-primary-solid'
                : 'font-normal text-ink-muted hover:text-portal-ink'
            }`}
          >
            Thành viên
          </button>
        </div>
      </div>

      {/* Series selector chips */}
      <div className="mt-[18px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-[12px]">
          <span className="mr-[6px] text-[12px] font-normal text-ink-muted">Đang so sánh</span>
          {selectedProfiles.map((profile, idx) => {
            const style = SERIES_STYLES[idx];
            return (
              <div
                key={`slot-${idx}`}
                className={`relative inline-flex h-[34px] items-center rounded-[6px] ${style.chipBg} pl-[10px] pr-[8px]`}
              >
                <span
                  className={`mr-[8px] h-[8px] w-[8px] shrink-0 rounded-[2px] ${style.dotBg}`}
                  aria-hidden="true"
                />
                <select
                  aria-label={`Đối tượng so sánh ${idx + 1}`}
                  value={profile.id}
                  onChange={(e) => handleSlotChange(idx as 0 | 1 | 2, e.target.value)}
                  className={`cursor-pointer appearance-none bg-transparent pr-[18px] text-[11px] font-medium ${style.chipText} focus:outline-none`}
                >
                  {options.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-white text-portal-ink">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <img
                  src={style.chevron}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[8px] block max-w-none"
                />
              </div>
            );
          })}
        </div>

        <span className="text-[11px] font-normal text-ink-muted">Chọn 2–3 đối tượng</span>
      </div>

      {/* Dual Charts Grid */}
      <div className="mt-[18px] grid grid-cols-1 gap-6 lg:grid-cols-[1.85fr_1fr] lg:gap-0">
        {/* Left Chart: Tần suất chăm sóc */}
        <div className="lg:border-r lg:border-border-subtle lg:pr-[28px]">
          <p className="text-[12px] font-semibold leading-[1.45] text-portal-ink">
            Tần suất chăm sóc
          </p>
          <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
            lượt / ha / tháng
          </p>

          <div className="relative mt-[18px] pl-[26px]">
            {/* Gridlines 8, 6, 4, 2, 0 */}
            <div className="relative flex flex-col justify-between" style={{ height: `${CHART_HEIGHT_PX}px` }}>
              {[8, 6, 4, 2, 0].map((tick) => (
                <div key={tick} className="relative flex items-center">
                  <span className="absolute -left-[26px] w-[18px] text-right text-[12px] tabular-nums text-ink-muted">
                    {tick}
                  </span>
                  <div className="h-px w-full bg-[#f1f5f9]" />
                </div>
              ))}

              {/* Bars overlay */}
              <div className="absolute inset-0 flex items-end justify-around px-4">
                {/* Group 1: Bón phân */}
                <div className="flex items-end gap-[9px]">
                  {selectedProfiles.map((prof, idx) => {
                    const val = prof.fertilizeFreq;
                    const barHeight = Math.max(4, (Math.min(val, CARE_MAX) / CARE_MAX) * CHART_HEIGHT_PX);
                    return (
                      <div key={`fert-${idx}`} className="flex flex-col items-center">
                        <span className="mb-[3px] text-[12px] font-medium tabular-nums text-ink-muted">
                          {formatNumberVi(val, 1)}
                        </span>
                        <div
                          className={`w-[24px] rounded-[3px] transition-[height] duration-300 ease-[var(--ease-out-expo)] ${SERIES_STYLES[idx].barBg}`}
                          style={{ height: `${barHeight}px` }}
                          title={`${prof.label} · Bón phân: ${formatNumberVi(val, 1)} lượt/ha/tháng`}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Group 2: Tưới nước */}
                <div className="flex items-end gap-[9px]">
                  {selectedProfiles.map((prof, idx) => {
                    const val = prof.waterFreq;
                    const barHeight = Math.max(4, (Math.min(val, CARE_MAX) / CARE_MAX) * CHART_HEIGHT_PX);
                    return (
                      <div key={`water-${idx}`} className="flex flex-col items-center">
                        <span className="mb-[3px] text-[12px] font-medium tabular-nums text-ink-muted">
                          {formatNumberVi(val, 1)}
                        </span>
                        <div
                          className={`w-[24px] rounded-[3px] transition-[height] duration-300 ease-[var(--ease-out-expo)] ${SERIES_STYLES[idx].barBg}`}
                          style={{ height: `${barHeight}px` }}
                          title={`${prof.label} · Tưới nước: ${formatNumberVi(val, 1)} lượt/ha/tháng`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-[10px] flex justify-around px-4 text-[11px] font-medium text-portal-ink">
              <span>Bón phân</span>
              <span>Tưới nước</span>
            </div>
          </div>
        </div>

        {/* Right Chart: Năng suất thu hoạch */}
        <div className="lg:pl-[26px]">
          <p className="text-[12px] font-semibold leading-[1.45] text-portal-ink">
            Năng suất thu hoạch
          </p>
          <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
            tấn / ha
          </p>

          <div className="relative mt-[18px] pl-[22px]">
            <div className="relative flex flex-col justify-between" style={{ height: `${CHART_HEIGHT_PX}px` }}>
              {[4, 3, 2, 1, 0].map((tick) => (
                <div key={tick} className="relative flex items-center">
                  <span className="absolute -left-[22px] w-[14px] text-right text-[12px] tabular-nums text-ink-muted">
                    {tick}
                  </span>
                  <div className="h-px w-full bg-[#f1f5f9]" />
                </div>
              ))}

              {/* Bars overlay */}
              <div className="absolute inset-0 flex items-end justify-center">
                <div className="flex items-end gap-[12px]">
                  {selectedProfiles.map((prof, idx) => {
                    const val = prof.yieldPerHa;
                    const barHeight =
                      val <= 0 ? 3 : Math.max(4, (Math.min(val, YIELD_MAX) / YIELD_MAX) * CHART_HEIGHT_PX);
                    return (
                      <div key={`yield-${idx}`} className="flex flex-col items-center">
                        <span className="mb-[3px] text-[12px] font-medium tabular-nums text-ink-muted">
                          {formatNumberVi(val, 1)}
                        </span>
                        <div
                          className={`w-[31px] rounded-[3px] transition-[height] duration-300 ease-[var(--ease-out-expo)] ${SERIES_STYLES[idx].barBg}`}
                          style={{ height: `${barHeight}px` }}
                          title={`${prof.label} · Năng suất: ${formatNumberVi(val, 1)} tấn/ha`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-[10px] text-center text-[11px] font-medium text-portal-ink">
              Cà phê nhân
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
