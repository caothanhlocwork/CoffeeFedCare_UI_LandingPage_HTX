import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import {
  formatAreaVi,
  ZONE_STATUS_META,
  type CoffeeVariety,
  type ZoneHealthStatus,
  type ZonePlotRecord,
} from '../../data/zonesData';

interface ZoneMapCanvasProps {
  plots: ZonePlotRecord[];
  visiblePlotIds: Set<string>;
  selectedPlot: ZonePlotRecord;
  onSelectPlot: (zoneId: string) => void;
  varietyFilter: 'all' | CoffeeVariety;
  onVarietyChange: (value: 'all' | CoffeeVariety) => void;
  statusFilter: 'all' | ZoneHealthStatus;
  onStatusChange: (value: 'all' | ZoneHealthStatus) => void;
}

/**
 * Interactive GIS Map panel ("Bản đồ GIS") matching Figma 463:2512.
 */
export function ZoneMapCanvas({
  plots,
  visiblePlotIds,
  selectedPlot,
  onSelectPlot,
  varietyFilter,
  onVarietyChange,
  statusFilter,
  onStatusChange,
}: ZoneMapCanvasProps) {
  const [satelliteMode, setSatelliteMode] = useState(true);
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showTopography, setShowTopography] = useState(false);
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))));
  const handleLocateReset = () => setZoom(1);

  const selectedStatusMeta = ZONE_STATUS_META[selectedPlot.status];
  const scaleMeters = Math.round(200 / zoom);

  return (
    <section
      aria-label="Bản đồ khu trồng GIS"
      className="flex min-h-[480px] flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-white xl:h-full xl:min-h-0"
    >
      {/* Top Map Filter & Layer Controls */}
      <div className="shrink-0 border-b border-border-subtle bg-white px-[16px] py-[12px]">
        {/* Row 1: Filters + Satellite toggle */}
        <div className="flex flex-wrap items-center justify-between gap-[12px]">
          <div className="flex flex-wrap items-center gap-[12px]">
            {/* Variety dropdown */}
            <div className="relative">
              <select
                aria-label="Lọc giống cà phê"
                value={varietyFilter}
                onChange={(e) => onVarietyChange(e.target.value as 'all' | CoffeeVariety)}
                className="h-[36px] w-[202px] cursor-pointer appearance-none rounded-[6px] border border-border-subtle bg-white pl-[11px] pr-[30px] text-[12px] font-medium text-[#334155] transition-colors hover:border-border-control focus:border-brand-deep focus:outline-none"
              >
                <option value="all">Lọc giống cà phê</option>
                <option value="Robusta">Giống Robusta</option>
                <option value="Arabica">Giống Arabica</option>
              </select>
              <img
                src="/assets/zones/icon-chevron-down.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[10px] top-[10px] block max-w-none"
              />
            </div>

            {/* Status dropdown */}
            <div className="relative">
              <select
                aria-label="Lọc trạng thái lô đất"
                value={statusFilter}
                onChange={(e) => onStatusChange(e.target.value as 'all' | ZoneHealthStatus)}
                className="h-[36px] w-[168px] cursor-pointer appearance-none rounded-[6px] border border-border-subtle bg-white pl-[11px] pr-[30px] text-[12px] font-medium text-[#334155] transition-colors hover:border-border-control focus:border-brand-deep focus:outline-none"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="healthy">Ổn định</option>
                <option value="warning">Cảnh báo</option>
                <option value="diseased">Nhiễm bệnh</option>
                <option value="uncultivated">Chưa trồng</option>
              </select>
              <img
                src="/assets/zones/icon-chevron-down.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[10px] top-[10px] block max-w-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSatelliteMode((prev) => !prev)}
            aria-pressed={satelliteMode}
            className={`inline-flex h-[36px] min-w-[140px] cursor-pointer items-center gap-[9px] rounded-[6px] px-[12px] text-[12px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
              satelliteMode
                ? 'bg-canvas text-[#334155] hover:bg-[#f1f5f9]'
                : 'border border-[#a7f3d0] bg-[#ecfdf5] text-primary-solid'
            }`}
          >
            <img
              src="/assets/zones/icon-layers.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none shrink-0"
            />
            <span>{satelliteMode ? 'Ảnh vệ tinh' : 'Bản đồ nền'}</span>
          </button>
        </div>

        {/* Row 2: Layer switches */}
        <div className="mt-[16px] flex flex-wrap items-center gap-x-[36px] gap-y-2">
          <LayerSwitch
            label="Ranh giới"
            checked={showBoundaries}
            onToggle={() => setShowBoundaries((v) => !v)}
          />
          <LayerSwitch
            label="Bản đồ nhiệt"
            checked={showHeatmap}
            onToggle={() => setShowHeatmap((v) => !v)}
          />
          <LayerSwitch
            label="Địa hình"
            checked={showTopography}
            onToggle={() => setShowTopography((v) => !v)}
          />
        </div>
      </div>

      {/* Satellite Map Viewport */}
      <div className="relative min-h-[380px] w-full flex-1 overflow-hidden bg-[#d8e3d6] xl:min-h-0">
        {/* Zoomable layer */}
        <div
          className="relative h-full w-full origin-center transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoom})` }}
        >
          {/* Base Map Image or Vector Grid */}
          {satelliteMode ? (
            <img
              src="/assets/zones/satellite-map.png"
              alt="Ảnh vệ tinh nông trại minh họa"
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
            />
          ) : (
            <div
              className="absolute inset-0 bg-[#eef4ee]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />
          )}

          {/* Optional Heatmap Overlay */}
          {showHeatmap && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 48% 68%, rgba(239,68,68,0.42) 0%, rgba(245,158,11,0.28) 22%, transparent 45%), radial-gradient(circle at 72% 48%, rgba(245,158,11,0.36) 0%, transparent 28%), radial-gradient(circle at 22% 28%, rgba(16,185,129,0.28) 0%, transparent 32%)',
              }}
            />
          )}

          {/* Optional Topography Contour Overlay */}
          {showTopography && (
            <svg
              aria-hidden="true"
              viewBox="0 0 690 728"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              preserveAspectRatio="none"
            >
              <path
                d="M-20,160 Q170,110 340,180 T710,140"
                fill="none"
                stroke="#fef3c7"
                strokeWidth="1.4"
                strokeDasharray="6 4"
              />
              <path
                d="M-20,280 Q210,220 390,310 T710,270"
                fill="none"
                stroke="#fef3c7"
                strokeWidth="1.4"
                strokeDasharray="6 4"
              />
              <path
                d="M-20,420 Q180,380 350,450 T710,410"
                fill="none"
                stroke="#fef3c7"
                strokeWidth="1.4"
                strokeDasharray="6 4"
              />
              <path
                d="M-20,560 Q220,510 410,590 T710,550"
                fill="none"
                stroke="#fef3c7"
                strokeWidth="1.4"
                strokeDasharray="6 4"
              />
            </svg>
          )}

          {/* Plot Polygons & Badges */}
          {plots.map((plot) => {
            const isSelected = plot.id === selectedPlot.id;
            const isVisible = visiblePlotIds.has(plot.id);
            const shouldRenderShape = plot.isPrimaryMapPlot || isSelected;
            if (!shouldRenderShape) return null;

            const statusMeta = ZONE_STATUS_META[plot.status];
            const { mapPlacement } = plot;
            const opacityClass = isVisible ? 'opacity-100' : 'opacity-25';

            return (
              <div key={plot.id} className={`transition-opacity duration-200 ${opacityClass}`}>
                {/* Boundary Polygon */}
                {showBoundaries && (
                  <button
                    type="button"
                    onClick={() => onSelectPlot(plot.id)}
                    aria-label={`Chọn ${plot.fullName}`}
                    style={{
                      left: `${mapPlacement.leftPct}%`,
                      top: `${mapPlacement.topPct}%`,
                      width: `${mapPlacement.widthPct}%`,
                      height: `${mapPlacement.heightPct}%`,
                    }}
                    className="group absolute cursor-pointer focus:outline-none"
                  >
                    {mapPlacement.svgAsset ? (
                      <img
                        src={mapPlacement.svgAsset}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-fill"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="h-full w-full"
                        aria-hidden="true"
                      >
                        <polygon
                          points={mapPlacement.fallbackPolygon ?? '10,15 88,10 94,75 45,92 6,65'}
                          fill={statusMeta.borderHex}
                          fillOpacity={isSelected ? 0.34 : 0.24}
                          stroke={isSelected ? '#06b6d4' : statusMeta.borderHex}
                          strokeWidth={isSelected ? '3.5' : '2.2'}
                        />
                      </svg>
                    )}

                    {/* Selected Glow Overlay */}
                    {isSelected && mapPlacement.selectedSvgAsset && (
                      <img
                        src={mapPlacement.selectedSvgAsset}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[3%] h-[106%] w-[106%] object-fill"
                      />
                    )}
                    {isSelected && !mapPlacement.selectedSvgAsset && mapPlacement.svgAsset && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[3px] rounded-[12px] border-[3px] border-[#06b6d4] bg-[#06b6d4]/10 shadow-[0_0_0_2px_rgba(6,182,212,0.28)]"
                      />
                    )}
                  </button>
                )}

                {/* Plot Code Label Chip */}
                <button
                  type="button"
                  onClick={() => onSelectPlot(plot.id)}
                  style={{
                    left: `${mapPlacement.labelLeftPct}%`,
                    top: `${mapPlacement.labelTopPct}%`,
                    borderColor: isSelected ? '#06b6d4' : statusMeta.borderHex,
                  }}
                  className={`absolute flex h-[27px] min-w-[43px] cursor-pointer items-center justify-center rounded-[6px] border-[1.5px] bg-white px-[8px] text-[12px] font-semibold leading-[1.45] text-portal-ink shadow-sm transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                    isSelected ? 'ring-2 ring-[#06b6d4]/30' : ''
                  }`}
                >
                  {plot.shortBadge}
                </button>
              </div>
            );
          })}

          {/* Selected Plot Floating Popover Card */}
          <div
            style={{
              left: `${selectedPlot.mapPlacement.popoverLeftPct}%`,
              top: `${selectedPlot.mapPlacement.popoverTopPct}%`,
            }}
            className="absolute z-10 w-[254px] rounded-[9px] border-[1.5px] border-[#06b6d4] bg-white px-[12.5px] py-[9px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.16)]"
          >
            <div className="flex items-center gap-[8px]">
              <img
                src={selectedStatusMeta.dotAsset}
                alt=""
                aria-hidden="true"
                className="block h-[8px] w-[8px] max-w-none shrink-0"
              />
              <p className="truncate text-[13px] font-semibold leading-[1.45] text-portal-ink">
                {selectedPlot.fullName}
              </p>
            </div>
            <p className="mt-[4px] truncate text-[12px] font-normal leading-[1.45] text-ink-muted">
              {selectedPlot.ownerName} · {formatAreaVi(selectedPlot.areaHa)} ha
            </p>
            <div className="mt-[5px] flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium leading-[1.45] text-[#0e7490]">
                Đang chọn trong danh sách
              </span>
              <Link
                to={ROUTES.zones.detail(selectedPlot.id)}
                className="text-[12px] font-semibold text-primary-solid hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
              >
                Xem nhật ký →
              </Link>
            </div>
          </div>
        </div>

        {/* Fixed Map HUD Overlays */}
        {/* Top-Right North Compass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[12px] top-[16px] flex h-[58px] w-[40px] flex-col items-center justify-center rounded-[8px] bg-white shadow-sm"
        >
          <span className="text-[12px] font-bold leading-[1.45] text-[#334155]">N</span>
          <img
            src="/assets/zones/icon-compass.svg"
            alt=""
            className="mt-[2px] block max-w-none"
          />
        </div>

        {/* Bottom-Right Locate & Zoom Controls */}
        <div className="absolute bottom-[36px] right-[12px] z-10 flex flex-col items-center gap-[14px]">
          <button
            type="button"
            onClick={handleLocateReset}
            title="Về vị trí vùng trồng"
            aria-label="Về vị trí vùng trồng"
            className="flex h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-[7px] bg-white shadow-sm transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            <img
              src="/assets/zones/icon-locate.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
          </button>

          <div className="flex h-[80px] w-[40px] flex-col items-center justify-between rounded-[7px] bg-white py-[8px] shadow-sm">
            <button
              type="button"
              onClick={handleZoomIn}
              title="Phóng to"
              aria-label="Phóng to bản đồ"
              className="flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-[4px] hover:bg-[#f1f5f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src="/assets/zones/icon-zoom-in.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </button>
            <div className="h-px w-[26px] bg-[#e2e8f0]" aria-hidden="true" />
            <button
              type="button"
              onClick={handleZoomOut}
              title="Thu nhỏ"
              aria-label="Thu nhỏ bản đồ"
              className="flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-[4px] hover:bg-[#f1f5f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src="/assets/zones/icon-zoom-out.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </button>
          </div>
        </div>

        {/* Bottom-Left Status Legend */}
        <div className="absolute bottom-[36px] left-[15px] z-10 w-[210px] rounded-[8px] bg-white px-[14px] py-[11px] shadow-sm">
          <p className="text-[12px] font-semibold leading-[1.45] text-ink-muted">
            TÌNH TRẠNG LÔ ĐẤT
          </p>
          <ul className="mt-[7px] space-y-[5px]">
            {(['healthy', 'warning', 'diseased', 'uncultivated'] as const).map((statusKey) => {
              const item = ZONE_STATUS_META[statusKey];
              return (
                <li key={statusKey} className="flex items-center gap-[9px]">
                  <img
                    src={item.dotAsset}
                    alt=""
                    aria-hidden="true"
                    className="block h-[8px] w-[8px] max-w-none shrink-0"
                  />
                  <span className="text-[11px] font-normal leading-[1.45] text-[#334155]">
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Scale Bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[36px] left-[247px] z-10 hidden h-[29px] w-[107px] flex-col justify-between rounded-[5px] bg-white px-[8px] py-[3px] shadow-sm sm:flex"
        >
          <div className="flex items-center justify-between text-[12px] leading-[1.45] text-[#475569]">
            <span>0</span>
            <span>{scaleMeters} m</span>
          </div>
          <div className="relative h-[7px] w-full">
            <div className="absolute bottom-0 left-0 h-[7px] w-[2px] bg-[#475569]" />
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#475569]" />
            <div className="absolute bottom-0 right-0 h-[7px] w-[2px] bg-[#475569]" />
          </div>
        </div>

        {/* Bottom Disclaimer Strip */}
        <div className="absolute bottom-0 left-0 right-0 z-10 flex h-[23px] items-center bg-white/92 px-[12px]">
          <p className="truncate text-[12px] font-normal leading-[1.45] text-[#475569]">
            Ảnh vệ tinh &amp; ranh giới minh họa · Không dùng cho đo đạc địa chính
          </p>
        </div>
      </div>
    </section>
  );
}

interface LayerSwitchProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function LayerSwitch({ label, checked, onToggle }: LayerSwitchProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-[8px] select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-[18px] w-[30px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
          checked ? 'bg-primary' : 'bg-[#cbd5e1]'
        }`}
      >
        <span
          className={`inline-block h-[14px] w-[14px] transform rounded-full bg-white shadow transition-transform duration-150 ${
            checked ? 'translate-x-[14px]' : 'translate-x-[2px]'
          }`}
        />
      </button>
      <span className="text-[11px] font-medium leading-[1.45] text-[#475569]">{label}</span>
    </label>
  );
}
