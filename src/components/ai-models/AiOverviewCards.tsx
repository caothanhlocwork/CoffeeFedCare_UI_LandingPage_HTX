import { Link } from 'react-router-dom';
import { ModelStatusBadge, RoundStatusBadge } from './RoundStatusBadge';
import { ROUTES } from '../../config/routes';
import {
  formatIntVi,
  formatPctVi,
  type FlPrivacySettings,
  type ModelVersionRecord,
  type TrainingRoundRecord,
} from '../../data/aiModelsData';

interface ActiveRoundCardProps {
  activeRound: TrainingRoundRecord;
  progressPct: number;
  settings: FlPrivacySettings;
  onOpenSettings: () => void;
  onTogglePause: () => void;
  onOpenSubmit: () => void;
}

/**
 * Active FL training round hero card (Figma 463:1726).
 */
export function ActiveRoundCard({
  activeRound,
  progressPct,
  settings,
  onOpenSettings,
  onTogglePause,
  onOpenSubmit,
}: ActiveRoundCardProps) {
  return (
    <section
      aria-labelledby="active-round-heading"
      className="flex flex-col gap-[16px] rounded-[14px] border border-border-subtle bg-white p-[24px]"
    >
      {/* Round header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-[12px]">
          <Link
            to={ROUTES.aiModels.round(activeRound.id)}
            id="active-round-heading"
            className="text-[20px] font-bold leading-[1.4] text-portal-ink transition-colors hover:text-brand-deep hover:underline"
          >
            {activeRound.title}
          </Link>
          <span className="inline-flex h-[28px] items-center rounded-[6px] bg-canvas px-[10px] text-[12px] font-medium text-ink-secondary">
            {activeRound.code}
          </span>
          <RoundStatusBadge status={activeRound.status} />
        </div>

        <div className="flex flex-wrap items-center gap-[10px]">
          <span className="inline-flex h-[28px] items-center rounded-[6px] bg-[#fff8e6] px-[10px] text-[12px] font-medium text-[#92400e]">
            Hạn gửi: {activeRound.deadline}
          </span>
          <Link
            to={ROUTES.aiModels.round(activeRound.id)}
            className="inline-flex h-[28px] items-center rounded-[6px] border border-border-control bg-white px-[10px] text-[12px] font-medium text-[#365847] transition-colors hover:bg-canvas"
          >
            Chi tiết đợt ({activeRound.id}) →
          </Link>
        </div>
      </div>

      {/* Privacy security tag */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] bg-[#ecfdf5] px-[10px] py-[6px]">
        <div className="flex items-center gap-[8px]">
          <img
            src="/assets/ai-models/icon-lock.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none shrink-0"
          />
          <span className="text-[12px] font-medium leading-[1.5] text-primary-solid">
            Bảo mật dữ liệu: Ảnh gốc luôn được giữ tại nông trại
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="cursor-pointer text-[12px] font-semibold text-brand-deep hover:underline"
        >
          {settings.aggregationStrategy} · ε ={' '}
          {String(settings.epsilonBudget).replace('.', ',')}
        </button>
      </div>

      {/* Training readiness 3-column row */}
      <div className="flex flex-col items-start gap-[24px] lg:flex-row">
        {/* Left donut (200px) */}
        <div className="flex w-full shrink-0 flex-col items-center gap-[4px] lg:w-[200px]">
          <div className="relative flex h-[120px] w-[120px] items-center justify-center">
            {activeRound.readinessPct === 100 ? (
              <img
                src="/assets/ai-models/readiness-ring.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            ) : (
              <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
                <circle cx="56" cy="56" r="51" stroke="#e5ece8" strokeWidth="10" fill="none" />
                <circle
                  cx="56"
                  cy="56"
                  r="51"
                  stroke="#10b981"
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 51}
                  strokeDashoffset={
                    2 * Math.PI * 51 * (1 - activeRound.readinessPct / 100)
                  }
                  transform="rotate(-90 56 56)"
                />
              </svg>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[24px] font-bold leading-[1.2] tabular-nums text-brand-deep">
                {activeRound.readinessPct}%
              </span>
              <span className="mt-[2px] text-[12px] font-bold tracking-[1px] text-ink-secondary">
                SẴN SÀNG
              </span>
            </div>
          </div>
          <p className="text-[13px] font-medium leading-[1.5] text-portal-ink">
            Dữ liệu đã sẵn sàng {activeRound.readinessPct}%
          </p>
          <p className="text-[12px] font-normal leading-[1.5] text-ink-secondary">
            Đã chuẩn bị {formatIntVi(activeRound.localImagesCount)} ảnh
          </p>
        </div>

        {/* Center metadata */}
        <div className="flex w-full flex-1 flex-col gap-[12px]">
          <div className="flex items-center justify-between text-[14px] leading-[1.5]">
            <span className="font-medium text-portal-ink">
              {activeRound.status === 'submitted' || activeRound.status === 'completed'
                ? 'Đã hoàn tất gửi kết quả tại nông trại'
                : activeRound.status === 'paused'
                  ? 'Đang tạm dừng huấn luyện tại nông trại'
                  : activeRound.status === 'training'
                    ? 'Đang huấn luyện tại nông trại'
                    : 'Đã huấn luyện xong tại nông trại'}
            </span>
            <span className="font-bold tabular-nums text-primary-solid">{progressPct}%</span>
          </div>

          <div className="h-[8px] w-full overflow-hidden rounded-[4px] bg-border-subtle">
            <div
              className="h-full rounded-[4px] bg-primary transition-[width] duration-300 ease-[var(--ease-out-expo)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[13px] leading-[1.5]">
            <span className="text-ink-secondary">Dữ liệu dùng để huấn luyện</span>
            <span className="font-medium tabular-nums text-portal-ink">
              {formatIntVi(activeRound.localImagesCount)} ảnh lá cà phê
            </span>
          </div>

          <div className="flex items-center justify-between text-[13px] leading-[1.5]">
            <span className="text-ink-secondary">Số lượt học đã hoàn tất</span>
            <span className="font-medium tabular-nums text-portal-ink">
              {activeRound.localEpochsDone} / {activeRound.localEpochsTotal} lượt
            </span>
          </div>

          <div className="flex items-center justify-between text-[13px] leading-[1.5]">
            <span className="text-ink-secondary">Trạng thái huấn luyện</span>
            <span className="font-medium text-primary-solid">
              {activeRound.status === 'submitted'
                ? `Đã gửi (${activeRound.participatingNodesCount}/${activeRound.targetNodesCount} nút)`
                : activeRound.status === 'paused'
                  ? 'Đang tạm dừng theo lệnh quản lý'
                  : activeRound.status === 'training'
                    ? `Đang học cục bộ (${activeRound.participatingNodesCount}/${activeRound.targetNodesCount} nút)`
                    : 'Sẵn sàng gửi kết quả'}
            </span>
          </div>
        </div>

        {/* Right CTA panel (370px) */}
        <div className="flex w-full shrink-0 flex-col justify-between gap-[10px] rounded-[10px] bg-[#f5faf7] p-[16px] lg:min-h-[190px] lg:w-[370px]">
          <div className="flex items-center gap-[8px]">
            <img
              src="/assets/ai-models/icon-check.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none shrink-0"
            />
            <h2 className="text-[14px] font-bold leading-[1.5] text-portal-ink">
              {activeRound.status === 'submitted'
                ? 'Đã gửi trọng số AI mã hóa'
                : activeRound.status === 'paused'
                  ? 'Phiên huấn luyện đang tạm dừng'
                  : 'Kết quả huấn luyện đã sẵn sàng'}
            </h2>
          </div>

          <p className="text-[13px] font-normal leading-[1.5] text-ink-secondary">
            Chỉ gửi kết quả AI đã được mã hóa.
            <br />
            Ảnh gốc vẫn được giữ tại nông trại.
          </p>

          {activeRound.status === 'paused' ? (
            <button
              type="button"
              onClick={onTogglePause}
              className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-[8px] bg-brand-deep text-[14px] font-bold text-white transition-colors hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Tiếp tục đợt huấn luyện</span>
            </button>
          ) : activeRound.status === 'submitted' || activeRound.status === 'completed' ? (
            <Link
              to={ROUTES.aiModels.round(activeRound.id)}
              className="flex h-[46px] w-full items-center justify-center gap-[10px] rounded-[8px] bg-brand-deep text-[14px] font-bold text-white transition-colors hover:bg-brand-deep"
            >
              <span>Xem chi tiết tổng hợp đợt</span>
              <img
                src="/assets/ai-models/icon-arrow-right.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
              />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onOpenSubmit}
              className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-[8px] bg-primary-solid text-[14px] font-bold text-white transition-colors hover:bg-brand-deep active:bg-brand-deep"
            >
              <span>Xác nhận gửi kết quả AI</span>
              <img
                src="/assets/ai-models/icon-arrow-right.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
              />
            </button>
          )}

          <p className="text-[11px] font-normal leading-[1.5] text-ink-secondary">
            Gửi bảo mật · Dự kiến dưới 1 phút
          </p>
        </div>
      </div>
    </section>
  );
}

interface ModelDeploymentCardProps {
  deployedModel: ModelVersionRecord;
  candidateModel: ModelVersionRecord;
  onOpenRollback: () => void;
  onOpenDeploy: (modelId: string) => void;
}

/**
 * Cooperative AI model deployment comparison card (Figma 463:1773).
 */
export function ModelDeploymentCard({
  deployedModel,
  candidateModel,
  onOpenRollback,
  onOpenDeploy,
}: ModelDeploymentCardProps) {
  return (
    <section
      aria-labelledby="model-deployment-heading"
      className="flex flex-col gap-[16px] rounded-[14px] border border-border-subtle bg-white p-[24px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="model-deployment-heading"
          className="text-[20px] font-bold leading-[1.5] text-portal-ink"
        >
          Mô hình AI của hợp tác xã
        </h2>
        <span className="inline-flex h-[26px] items-center rounded-[6px] bg-canvas px-[10px] text-[12px] font-medium text-ink-secondary">
          FR-MD05-13
        </span>
      </div>

      <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-2">
        {/* Left card: Currently deployed model */}
        <div className="flex flex-col justify-between gap-[8px] rounded-[10px] border border-border-subtle bg-canvas px-[20px] py-[18px]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold leading-[1.5] text-ink-secondary">
              MÔ HÌNH ĐANG SỬ DỤNG
            </p>
            <ModelStatusBadge status={deployedModel.status} />
          </div>

          <Link
            to={ROUTES.aiModels.version(deployedModel.id)}
            className="text-[24px] font-bold leading-[1.35] text-portal-ink hover:text-brand-deep hover:underline"
          >
            {deployedModel.displayName}
          </Link>

          <p className="text-[13px] font-normal leading-[1.5] text-ink-secondary">
            Cập nhật lần cuối: {deployedModel.updatedAt}
          </p>

          <div className="flex flex-wrap items-center gap-[12px]">
            <span className="text-[14px] font-medium tabular-nums text-[#365847]">
              Độ chính xác {formatPctVi(deployedModel.accuracy)}
            </span>
            <span className="text-[12px] text-ink-secondary">
              Nhận diện bệnh gỉ sắt cà phê
            </span>
          </div>

          <div className="mt-[6px] flex flex-wrap items-center justify-between gap-3">
            <span className="text-[12px] text-ink-secondary">{deployedModel.highlightNote}</span>
            <button
              type="button"
              onClick={onOpenRollback}
              className="inline-flex h-[40px] cursor-pointer items-center justify-center rounded-[7px] border border-border-control bg-white px-[16px] text-[14px] font-medium text-[#365847] transition-colors hover:bg-canvas"
            >
              Khôi phục bản trước
            </button>
          </div>
        </div>

        {/* Right card: New global model */}
        <div className="flex flex-col justify-between gap-[8px] rounded-[10px] border border-[#a7e5c9] bg-[#f1fbf6] px-[20px] py-[18px]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold leading-[1.5] text-brand-deep">
              {candidateModel.status === 'candidate'
                ? 'MÔ HÌNH CHUNG MỚI'
                : 'PHIÊN BẢN ĐỐI CHIẾU'}
            </p>
            <ModelStatusBadge status={candidateModel.status} />
          </div>

          <div className="flex flex-wrap items-center gap-[12px]">
            <Link
              to={ROUTES.aiModels.version(candidateModel.id)}
              className="text-[24px] font-bold leading-[1.35] text-brand-deep hover:underline"
            >
              {candidateModel.displayName}
            </Link>
            {candidateModel.accuracyDeltaLabel && (
              <span className="inline-flex h-[26px] items-center rounded-[6px] bg-[#ecfdf5] px-[10px] text-[12px] font-medium text-primary-solid">
                {candidateModel.accuracyDeltaLabel}
              </span>
            )}
          </div>

          <p className="text-[13px] font-normal leading-[1.5] text-[#3d6b53]">
            {candidateModel.summary}
          </p>

          <p className="text-[12px] font-normal leading-[1.5] text-ink-secondary">
            {candidateModel.highlightNote}
          </p>

          <div className="mt-[6px] flex flex-wrap items-center gap-[12px]">
            <button
              type="button"
              onClick={() => onOpenDeploy(candidateModel.id)}
              className="inline-flex h-[40px] min-w-[180px] cursor-pointer items-center justify-center rounded-[7px] bg-primary-solid px-[20px] text-[14px] font-medium text-white transition-colors hover:bg-brand-deep active:bg-brand-deep"
            >
              Dùng mô hình mới
            </button>
            <Link
              to={ROUTES.aiModels.version(candidateModel.id)}
              className="inline-flex h-[40px] min-w-[170px] items-center justify-center rounded-[7px] border border-border-control bg-white px-[20px] text-[14px] font-medium text-[#365847] transition-colors hover:bg-canvas"
            >
              Xem độ chính xác
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
