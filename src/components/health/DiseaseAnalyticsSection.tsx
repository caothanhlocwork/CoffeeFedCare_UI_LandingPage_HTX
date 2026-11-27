import { useState } from 'react';
import {
  DISEASE_TREND_BY_PERIOD,
  TOP_DISEASES_SUMMARY,
  type DiseaseCategory,
} from '../../data/healthChecksData';

interface DiseaseAnalyticsSectionProps {
  selectedDisease: string;
  onSelectDisease: (disease: DiseaseCategory | 'all') => void;
}

const PERIOD_LABELS: Record<'3m' | '6m' | '12m', string> = {
  '3m': '3 tháng gần nhất',
  '6m': '6 tháng gần nhất',
  '12m': '12 tháng gần nhất',
};

/**
 * Analytics cards matching Figma 463:1875:
 * 1) Xu hướng phát hiện bệnh theo thời gian (line chart)
 * 2) Bệnh phổ biến trong HTX (top 3 ranked horizontal bars)
 */
export function DiseaseAnalyticsSection({
  selectedDisease,
  onSelectDisease,
}: DiseaseAnalyticsSectionProps) {
  const [period, setPeriod] = useState<'3m' | '6m' | '12m'>('6m');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const points = DISEASE_TREND_BY_PERIOD[period];

  // SVG chart coordinate system matching Figma proportions (550 x 93 plot area)
  const plotLeft = 40;
  const plotRight = 590;
  const plotTop = 14;
  const plotBottom = 107;
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;
  const maxVal = 60;

  const getX = (idx: number) => {
    if (points.length <= 1) return plotLeft;
    return plotLeft + (idx / (points.length - 1)) * plotWidth;
  };

  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(maxVal, val));
    return plotBottom - (clamped / maxVal) * plotHeight;
  };

  const buildPath = (key: 'rust' | 'brownEye' | 'pinkMold') =>
    points
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(pt[key]).toFixed(1)}`)
      .join(' ');

  return (
    <section
      aria-label="Phân tích xu hướng và bệnh phổ biến"
      className="grid grid-cols-1 gap-[20px] xl:grid-cols-12"
    >
      {/* Left Card: Disease Trend Chart (622/1116 -> ~7 cols) */}
      <div className="rounded-[10px] border border-border-subtle bg-white px-[19px] pt-[12px] pb-[10px] mid:pt-[16px] mid:pb-[14px] xl:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold leading-[23.2px] text-portal-ink">
              Xu hướng phát hiện bệnh theo thời gian
            </h2>
            <p className="mt-[2px] text-[12px] font-normal leading-[1.45] text-ink-muted">
              Tỷ lệ trên tổng lượt kiểm tra (%)
            </p>
          </div>

          <label className="relative inline-flex items-center">
            <span className="sr-only">Chọn kỳ phân tích</span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as '3m' | '6m' | '12m')}
              className="h-[29px] cursor-pointer appearance-none rounded-[6px] border border-border-subtle bg-canvas pr-[24px] pl-[9px] text-[11px] font-normal leading-[15.95px] text-[#475569] focus:border-brand-deep focus:outline-none"
            >
              {Object.entries(PERIOD_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <img
              src="/assets/health/icon-chevron-down.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-[6px] block max-w-none"
              style={{ width: 12, height: 12 }}
            />
          </label>
        </div>

        {/* Chart Area */}
        <div className="relative mt-[6px] w-full mid:mt-[10px]">
          <svg
            viewBox="0 0 612 132"
            className="h-[96px] w-full overflow-visible mid:h-[124px] tall:h-[132px]"
            role="img"
            aria-label="Biểu đồ xu hướng phát hiện bệnh gỉ sắt, đốm mắt cua và nấm hồng"
          >
            {/* Horizontal gridlines at 60, 40, 20, 0 */}
            {[60, 40, 20, 0].map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={plotLeft}
                    x2={plotRight}
                    y1={y}
                    y2={y}
                    stroke="#edf2f7"
                    strokeWidth="1"
                  />
                  <text
                    x={plotLeft - 24}
                    y={y + 3}
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="Roboto, sans-serif"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Lines */}
            <path
              d={buildPath('rust')}
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={buildPath('brownEye')}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={buildPath('pinkMold')}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Hover vertical guide & data points */}
            {points.map((pt, idx) => {
              const cx = getX(idx);
              const isHovered = hoveredIndex === idx;
              return (
                <g
                  key={pt.month}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer"
                >
                  {isHovered && (
                    <line
                      x1={cx}
                      x2={cx}
                      y1={plotTop}
                      y2={plotBottom}
                      stroke="#cbd5e1"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={getY(pt.rust)}
                    r={isHovered ? 4.5 : 3}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={cx}
                    cy={getY(pt.brownEye)}
                    r={isHovered ? 4.5 : 3}
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={cx}
                    cy={getY(pt.pinkMold)}
                    r={isHovered ? 4.5 : 3}
                    fill="#8b5cf6"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={cx}
                    y={plotBottom + 17}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="Roboto, sans-serif"
                  >
                    {pt.month}
                  </text>
                  {/* Transparent hover hit column */}
                  <rect
                    x={cx - 24}
                    y={plotTop}
                    width={48}
                    height={plotHeight + 20}
                    fill="transparent"
                  />
                </g>
              );
            })}
          </svg>

          {hoveredIndex !== null && points[hoveredIndex] && (
            <div className="pointer-events-none absolute top-0 right-2 rounded-[6px] border border-border-subtle bg-white/95 px-2.5 py-1.5 text-[11px] shadow-sm">
              <p className="font-semibold text-portal-ink">{points[hoveredIndex].month}</p>
              <p className="text-primary-solid">Gỉ sắt: {points[hoveredIndex].rust}%</p>
              <p className="text-[#b45309]">Đốm mắt cua: {points[hoveredIndex].brownEye}%</p>
              <p className="text-[#6d28d9]">Nấm hồng: {points[hoveredIndex].pinkMold}%</p>
            </div>
          )}
        </div>

        {/* Legend Row */}
        <div className="mt-[6px] flex flex-wrap items-center justify-center gap-x-[28px] gap-y-1 text-[11px] font-normal leading-[15.95px] text-ink-muted">
          <span className="inline-flex items-center gap-[6px]">
            <img
              src="/assets/health/legend-dot-rust.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Gỉ sắt</span>
          </span>
          <span className="inline-flex items-center gap-[6px]">
            <img
              src="/assets/health/legend-dot-brown-eye.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Đốm mắt cua</span>
          </span>
          <span className="inline-flex items-center gap-[6px]">
            <img
              src="/assets/health/legend-dot-pink-mold.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Nấm hồng</span>
          </span>
        </div>
      </div>

      {/* Right Card: Common Diseases in HTX (474/1116 -> ~5 cols) */}
      <div className="flex flex-col justify-between rounded-[10px] border border-border-subtle bg-white px-[19px] pt-[16px] pb-[20px] xl:col-span-5">
        <div>
          <h2 className="text-[16px] font-semibold leading-[23.2px] text-portal-ink">
            Bệnh phổ biến trong HTX
          </h2>
          <p className="mt-[2px] text-[12px] font-normal leading-[1.45] text-ink-muted">
            Phân bố 3 kết quả được ghi nhận nhiều nhất
          </p>
        </div>

        <div className="mt-[18px] space-y-[18px]">
          {TOP_DISEASES_SUMMARY.map((item) => {
            const isSelected = selectedDisease === item.disease;
            return (
              <button
                key={item.rank}
                type="button"
                onClick={() =>
                  onSelectDisease(isSelected ? 'all' : item.disease)
                }
                title={`Lọc theo ${item.disease}`}
                className={`flex w-full cursor-pointer items-center gap-[12px] rounded-[6px] px-1 py-1 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                  isSelected ? 'bg-[#ecfdf5]' : 'hover:bg-canvas'
                }`}
              >
                <span className="w-[16px] shrink-0 text-[11px] font-medium leading-[15.95px] tabular-nums text-ink-muted">
                  {item.rank}
                </span>
                <span className="w-[116px] shrink-0 text-[13px] font-normal leading-[1.45] text-[#475569]">
                  {item.disease}
                </span>
                <span className="relative h-[11px] flex-1 overflow-hidden rounded-[5px] bg-[#f1f5f9]">
                  <span
                    className="block h-full rounded-[5px] transition-[width] duration-300 ease-[var(--ease-out-expo)]"
                    style={{
                      width: `${Math.min(100, item.percent * 2)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </span>
                <span className="w-[34px] shrink-0 text-right text-[14px] font-semibold leading-[20.3px] tabular-nums text-portal-ink">
                  {item.percent}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
