import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import {
  FARMER_REPORT_PINS,
  type DiseaseAlertRecord,
} from '../../data/alertsData';

interface OutbreakMapCardProps {
  mode: 'regional' | 'detail';
  alerts: DiseaseAlertRecord[];
  focusedAlert?: DiseaseAlertRecord;
  selectedAlertId?: string | null;
  onSelectAlert?: (alertId: string) => void;
}

/**
 * Satellite outbreak map matching Figma 463:2218 (regional) & 463:2426 (detail).
 * Uses local assets in /assets/alerts/* with exact intrinsic SVG dimensions.
 */
export function OutbreakMapCard({
  mode,
  alerts,
  focusedAlert,
  selectedAlertId,
  onSelectAlert,
}: OutbreakMapCardProps) {
  const [showSystemAlerts, setShowSystemAlerts] = useState(true);
  const [showFarmerReports, setShowFarmerReports] = useState(true);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

  const visibleZoneAlerts = alerts.filter((a) => a.status === 'active').slice(0, 4);

  const primaryAlert =
    focusedAlert ??
    visibleZoneAlerts.find((a) => a.id === 'CB-014') ??
    visibleZoneAlerts[0];
  const secondaryAlert =
    visibleZoneAlerts.find((a) => a.id !== primaryAlert?.id && a.severity === 'high') ??
    visibleZoneAlerts.find((a) => a.id !== primaryAlert?.id);

  const handleZoomIn = () => setZoomLevel((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))));

  const mapHeightClass =
    mode === 'regional'
      ? 'h-[146px] mid:h-[208px] tall:h-[233px]'
      : 'h-[229px]';

  return (
    <section
      aria-label={
        mode === 'regional'
          ? 'Bản đồ vùng dịch'
          : `Vùng ảnh hưởng · ${focusedAlert?.regionName ?? 'Hòa Phú'}`
      }
      className="overflow-hidden rounded-[12px] border border-border-subtle bg-white"
    >
      {/* Header */}
      {mode === 'regional' ? (
        <div className="flex flex-wrap items-center justify-between gap-3 px-[19px] py-[12px]">
          <div>
            <h2 className="text-[18px] font-semibold leading-[26px] text-portal-ink">
              Bản đồ vùng dịch
            </h2>
            <p className="mt-[2px] text-[12px] font-normal leading-[17px] text-ink-muted">
              Hòa Phú, Đắk Lắk
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[10px]">
            <button
              type="button"
              onClick={() => setShowSystemAlerts((prev) => !prev)}
              aria-pressed={showSystemAlerts}
              className="flex h-[30px] cursor-pointer items-center gap-[8px] rounded-[6px] border border-border-subtle bg-canvas px-[10px] text-[12px] font-medium leading-[17px] text-[#334155] transition-colors hover:bg-[#f1f5f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-solid"
            >
              <span
                className={`flex h-[14px] w-[14px] items-center justify-center rounded-[3px] text-[11px] font-bold leading-none ${
                  showSystemAlerts
                    ? 'bg-primary-solid text-white active:bg-brand-deep'
                    : 'border border-border-control bg-white text-transparent'
                }`}
                aria-hidden="true"
              >
                ✓
              </span>
              <span>Cảnh báo hệ thống</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFarmerReports((prev) => !prev)}
              aria-pressed={showFarmerReports}
              className="flex h-[30px] cursor-pointer items-center gap-[8px] rounded-[6px] border border-border-subtle bg-canvas px-[10px] text-[12px] font-medium leading-[17px] text-[#334155] transition-colors hover:bg-[#f1f5f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-solid"
            >
              <span
                className={`flex h-[14px] w-[14px] items-center justify-center rounded-[3px] text-[11px] font-bold leading-none ${
                  showFarmerReports
                    ? 'bg-primary-solid text-white active:bg-brand-deep'
                    : 'border border-border-control bg-white text-transparent'
                }`}
                aria-hidden="true"
              >
                ✓
              </span>
              <span>Nông dân báo cáo</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between px-[17px] py-[12px]">
          <h2 className="text-[18px] font-semibold leading-[26px] text-portal-ink">
            Vùng ảnh hưởng · {focusedAlert?.regionName ?? 'Hòa Phú'}
          </h2>
          {focusedAlert && (
            <span className="text-[12px] font-medium text-ink-muted">
              Bán kính {focusedAlert.radiusKm} km · {focusedAlert.areaHa} ha
            </span>
          )}
        </div>
      )}

      {/* Satellite Canvas */}
      <div className={`relative w-full overflow-hidden border-t border-border-subtle ${mapHeightClass}`}>
        <div
          className="relative h-full w-full transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
        >
          <img
            src="/assets/alerts/satellite-hoa-phu.png"
            alt={`Ảnh vệ tinh vùng trồng ${focusedAlert?.regionName ?? 'Hòa Phú, Đắk Lắk'}`}
            className="block h-full w-full object-cover select-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[#052e25]/24"
            aria-hidden="true"
          />

          {/* Alert Zone Circles */}
          {showSystemAlerts && primaryAlert && (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: mode === 'regional' ? '29.5%' : '31%',
                top: mode === 'regional' ? '48%' : '52%',
              }}
            >
              <div className="relative flex items-center justify-center">
                <img
                  src={
                    mode === 'regional'
                      ? '/assets/alerts/zone-circle-144.svg'
                      : '/assets/alerts/zone-circle-130.svg'
                  }
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none select-none"
                />
                <span className="absolute flex items-center justify-center" aria-hidden="true">
                  <img
                    src="/assets/alerts/zone-center-dot.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>

                {mode === 'regional' ? (
                  <Link
                    to={ROUTES.alerts.detail(primaryAlert.id)}
                    onClick={() => onSelectAlert?.(primaryAlert.id)}
                    className={`absolute -top-[20px] left-0 inline-flex h-[26px] items-center rounded-[6px] bg-white px-[10px] text-[13px] font-medium leading-[18px] text-[#991b1b] shadow-sm transition-transform hover:scale-[1.03] whitespace-nowrap ${
                      selectedAlertId === primaryAlert.id ? 'ring-2 ring-primary-solid' : ''
                    }`}
                  >
                    {primaryAlert.code} · {primaryAlert.affectedHouseholds} hộ
                  </Link>
                ) : (
                  <span className="absolute -top-[20px] left-0 inline-flex h-[26px] items-center rounded-[6px] bg-white px-[10px] text-[13px] font-medium leading-[18px] text-[#991b1b] shadow-sm whitespace-nowrap">
                    {primaryAlert.code} · {primaryAlert.affectedHouseholds} hộ
                  </span>
                )}
              </div>
            </div>
          )}

          {showSystemAlerts && secondaryAlert && (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: mode === 'regional' ? '63.8%' : '68.5%',
                top: mode === 'regional' ? '52%' : '56.5%',
              }}
            >
              <div className="relative flex items-center justify-center">
                <img
                  src={
                    mode === 'regional'
                      ? '/assets/alerts/zone-circle-118.svg'
                      : '/assets/alerts/zone-circle-92.svg'
                  }
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none select-none"
                />
                <span className="absolute flex items-center justify-center" aria-hidden="true">
                  <img
                    src="/assets/alerts/zone-center-dot.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
                <Link
                  to={ROUTES.alerts.detail(secondaryAlert.id)}
                  onClick={() => onSelectAlert?.(secondaryAlert.id)}
                  className={`absolute -top-[20px] left-0 inline-flex h-[26px] items-center rounded-[6px] bg-white px-[10px] text-[13px] font-medium leading-[18px] text-[#991b1b] shadow-sm transition-transform hover:scale-[1.03] whitespace-nowrap ${
                    selectedAlertId === secondaryAlert.id ? 'ring-2 ring-primary-solid' : ''
                  }`}
                >
                  {secondaryAlert.code} · {secondaryAlert.affectedHouseholds} hộ
                </Link>
              </div>
            </div>
          )}

          {/* Farmer report amber pins */}
          {showFarmerReports &&
            (mode === 'regional' ? FARMER_REPORT_PINS : FARMER_REPORT_PINS.slice(0, 3)).map(
              (pin, index) => {
                const detailPositions = [
                  { left: '16.5%', top: '58%' },
                  { left: '53.5%', top: '34%' },
                  { left: '82.5%', top: '63%' },
                ];
                const pos =
                  mode === 'regional'
                    ? { left: `${pin.xPct}%`, top: `${pin.yPct}%` }
                    : detailPositions[index] ?? { left: `${pin.xPct}%`, top: `${pin.yPct}%` };

                return (
                  <div
                    key={pin.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={pos}
                  >
                    <Link
                      to={ROUTES.alerts.detail(pin.linkedAlertId)}
                      onMouseEnter={() => setHoveredPinId(pin.id)}
                      onMouseLeave={() => setHoveredPinId(null)}
                      aria-label={pin.label}
                      className="flex h-[28px] w-[24px] items-center justify-center rounded-[12px] border border-white bg-[#f59e0b] text-[14px] font-bold leading-[21px] text-[#422006] shadow-sm transition-transform hover:scale-110"
                    >
                      !
                    </Link>
                    {hoveredPinId === pin.id && (
                      <div className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-[6px] bg-[#0f172a] px-2 py-1 text-[11px] font-medium text-white shadow whitespace-nowrap">
                        {pin.label}
                      </div>
                    )}
                  </div>
                );
              },
            )}

          {/* Region Label Pill */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 rounded-[6px] bg-white px-[10px] py-[4px] text-[13px] font-medium leading-[18px] text-[#334155] shadow-sm whitespace-nowrap"
            style={{
              left: mode === 'regional' ? '49.5%' : '48.5%',
              top: mode === 'regional' ? '77%' : '66%',
            }}
          >
            {focusedAlert?.regionName ?? 'Hòa Phú'}
          </div>
        </div>

        {/* Zoom Controls (not scaled) */}
        <div className="absolute right-[14px] top-[16px] flex flex-col overflow-hidden rounded-[7px] bg-white shadow-sm">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Phóng to bản đồ"
            className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center border-b border-[#f1f5f9] text-[20px] font-normal leading-none text-[#334155] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            +
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Thu nhỏ bản đồ"
            className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center text-[20px] font-normal leading-none text-[#334155] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            −
          </button>
        </div>

        {/* Bottom Legend */}
        <div className="absolute bottom-[11px] left-[14px] flex flex-wrap items-center gap-x-6 gap-y-1 rounded-[6px] bg-white px-[10px] py-[5px] shadow-sm">
          <span className="inline-flex items-center gap-[7px] text-[11px] font-normal leading-[15px] text-[#475569]">
            <img
              src="/assets/alerts/legend-dot-red.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Vùng dịch đang hiệu lực</span>
          </span>
          <span className="inline-flex items-center gap-[7px] text-[11px] font-normal leading-[15px] text-[#475569]">
            <img
              src="/assets/alerts/legend-dot-amber.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Nông dân báo cáo</span>
          </span>
          <span className="text-[11px] font-normal leading-[15px] text-[#475569]">
            1 km ━━━
          </span>
        </div>

        <p className="pointer-events-none absolute bottom-[6px] right-[14px] text-[12px] font-normal leading-[14px] text-white/95">
          Ảnh vệ tinh: Esri · Dữ liệu cảnh báo minh họa
        </p>
      </div>
    </section>
  );
}
