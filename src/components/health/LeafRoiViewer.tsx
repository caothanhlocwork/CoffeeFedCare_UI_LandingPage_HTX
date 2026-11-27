import { useEffect, useState } from 'react';
import type { RoiBox } from '../../data/healthChecksData';

interface LeafRoiViewerProps {
  imageSrc: string;
  aiDiagnosis: string;
  confidence: number;
  roi?: RoiBox;
}

/**
 * Leaf image viewer with dynamic AI Region of Interest (ROI) yellow overlay
 * and interactive full-resolution lightbox zoom modal (Figma 463:2141).
 */
export function LeafRoiViewer({
  imageSrc,
  aiDiagnosis,
  confidence,
  roi,
}: LeafRoiViewerProps) {
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomOpen]);

  const renderOverlay = () => {
    if (!roi) return null;
    const labelTop = Math.max(2, roi.topPct - 6);
    return (
      <>
        <div
          className="pointer-events-none absolute inline-flex h-[22px] items-center rounded-[3px] bg-[#fbbf24] px-[8px] text-[11px] font-semibold leading-[16.5px] text-[#422006] shadow-xs"
          style={{
            top: `${labelTop}%`,
            left: `${roi.leftPct}%`,
          }}
        >
          {aiDiagnosis} · {confidence}%
        </div>
        <div
          className="pointer-events-none absolute rounded-[3px] border-2 border-[#fbbf24]"
          style={{
            top: `${roi.topPct}%`,
            left: `${roi.leftPct}%`,
            width: `${roi.widthPct}%`,
            height: `${roi.heightPct}%`,
          }}
        />
      </>
    );
  };

  return (
    <>
      <div className="relative aspect-[766/376] w-full overflow-hidden rounded-[8px] bg-[#0f172a]">
        <img
          src={imageSrc}
          alt={`Ảnh lá kiểm tra — ${aiDiagnosis}`}
          className="h-full w-full object-cover"
        />
        {renderOverlay()}

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Phóng to ảnh kiểm tra"
          title="Phóng to ảnh kiểm tra"
          className="absolute top-1/2 left-1/2 flex h-[28px] w-[28px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[5px] bg-white/95 shadow-sm transition-transform duration-150 hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src="/assets/health/icon-zoom.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none"
          />
        </button>
      </div>

      <p className="mt-[12px] text-[14px] font-normal leading-[20px] text-ink-muted">
        {roi
          ? 'Khung vàng: vùng AI phát hiện dấu hiệu bệnh (ROI)'
          : 'Không phát hiện vùng tổn thương nghi ngờ trên phiến lá.'}
      </p>

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Phóng to ảnh lá — ${aiDiagnosis}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative w-full max-w-[960px] overflow-hidden rounded-[12px] bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-semibold text-portal-ink">
                  Ảnh lá độ phân giải cao — {aiDiagnosis} ({confidence}% tin cậy)
                </h3>
                <p className="text-[12px] text-ink-muted">
                  Nhấn Esc hoặc ra ngoài khung để đóng chế độ phóng to
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="cursor-pointer rounded-[6px] border border-border-subtle px-3 py-1.5 text-[13px] font-medium text-[#334155] hover:bg-canvas"
              >
                Đóng
              </button>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] bg-[#0f172a]">
              <img
                src={imageSrc}
                alt={`Ảnh phóng to — ${aiDiagnosis}`}
                className="h-full w-full object-contain"
              />
              {renderOverlay()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
