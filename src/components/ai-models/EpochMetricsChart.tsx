import { useState } from 'react';
import { formatPctVi, type RoundEpochMetric } from '../../data/aiModelsData';

interface EpochMetricsChartProps {
  metrics: RoundEpochMetric[];
}

/**
 * Interactive SVG dual-curve chart displaying accuracy (%) and loss across local FL epochs.
 */
export function EpochMetricsChart({ metrics }: EpochMetricsChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(
    metrics.length > 0 ? metrics.length - 1 : null,
  );

  if (metrics.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center rounded-[10px] border border-dashed border-border-control text-[13px] text-ink-secondary">
        Chưa có dữ liệu lượt học cục bộ.
      </div>
    );
  }

  const width = 620;
  const height = 228;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minAcc = 70;
  const maxAcc = 100;

  const xFor = (idx: number) =>
    metrics.length === 1
      ? padL + plotW / 2
      : padL + (idx / (metrics.length - 1)) * plotW;

  const yAccFor = (val: number) => {
    const clamped = Math.max(minAcc, Math.min(maxAcc, val));
    return padT + ((maxAcc - clamped) / (maxAcc - minAcc)) * plotH;
  };

  const trainPoints = metrics
    .map((m, i) => `${xFor(i).toFixed(1)},${yAccFor(m.trainAccuracy).toFixed(1)}`)
    .join(' ');

  const valPoints = metrics
    .map((m, i) => `${xFor(i).toFixed(1)},${yAccFor(m.valAccuracy).toFixed(1)}`)
    .join(' ');

  const valArea = `${xFor(0).toFixed(1)},${(padT + plotH).toFixed(1)} ${valPoints} ${xFor(
    metrics.length - 1,
  ).toFixed(1)},${(padT + plotH).toFixed(1)}`;

  const activePoint =
    hoveredIdx !== null && metrics[hoveredIdx]
      ? metrics[hoveredIdx]
      : metrics[metrics.length - 1];

  return (
    <div>
      <div className="mb-[12px] flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-[6px] font-medium text-portal-ink">
            <span className="h-[3px] w-[14px] rounded-full bg-primary" />
            Độ chính xác kiểm định (Val)
          </span>
          <span className="inline-flex items-center gap-[6px] font-medium text-ink-secondary">
            <span className="h-[3px] w-[14px] rounded-full bg-brand-deep" />
            Độ chính xác huấn luyện (Train)
          </span>
        </div>

        <div className="rounded-[6px] bg-canvas px-[10px] py-[4px] text-[12px] tabular-nums text-portal-ink">
          Lượt #{activePoint.epoch}: Val{' '}
          <strong className="text-primary-solid">{formatPctVi(activePoint.valAccuracy)}</strong> ·
          Train <strong>{formatPctVi(activePoint.trainAccuracy)}</strong> · Loss{' '}
          <strong>{activePoint.loss.toFixed(3).replace('.', ',')}</strong>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Biểu đồ độ chính xác qua các lượt học cục bộ"
      >
        {/* Horizontal gridlines */}
        {[70, 80, 90, 100].map((tick) => {
          const y = yAccFor(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#edf2ef"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fill="#7b8a83"
                fontSize="11"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* Area fill under validation curve */}
        <polygon points={valArea} fill="rgba(16, 185, 129, 0.10)" />

        {/* Train curve */}
        <polyline
          fill="none"
          stroke="#065f46"
          strokeWidth="2"
          strokeDasharray="4 3"
          points={trainPoints}
        />

        {/* Validation curve */}
        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={valPoints}
        />

        {/* Interactive epoch dots & x-axis labels */}
        {metrics.map((m, idx) => {
          const cx = xFor(idx);
          const cy = yAccFor(m.valAccuracy);
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={m.epoch}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
            >
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                fill={isHovered ? '#065f46' : '#7b8a83'}
                fontWeight={isHovered ? '700' : '400'}
                fontSize="11"
              >
                L{m.epoch}
              </text>
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 5.5 : 3.5}
                fill={isHovered ? '#065f46' : '#10b981'}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <rect
                x={cx - 16}
                y={padT}
                width={32}
                height={plotH}
                fill="transparent"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
