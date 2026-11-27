import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { AiModelsSubHeader } from '../../components/ai-models/AiModelsSubHeader';
import { DeployOrRollbackModal } from '../../components/ai-models/DeployOrRollbackModal';
import { ModelStatusBadge } from '../../components/ai-models/RoundStatusBadge';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  deployModelVersion,
  formatIntVi,
  formatPctVi,
  loadAiModelsState,
  rollbackToModelVersion,
  type AiModelsStoreState,
} from '../../data/aiModelsData';

/**
 * Dynamic detail page for any AI model version (/ai-models/models/:versionId).
 */
export function AiModelVersionDetailPage() {
  const { versionId } = useParams<{ versionId: string }>();
  const [store, setStore] = useState<AiModelsStoreState>(() => loadAiModelsState());
  const [modalMode, setModalMode] = useState<'deploy' | 'rollback' | null>(null);
  const { toastMessage, showToast } = useToast(3500);

  const decodedId = versionId ? decodeURIComponent(versionId) : '';
  const model = useMemo(
    () => store.models.find((m) => m.id === decodedId),
    [store.models, decodedId],
  );

  const deployedModel = useMemo(
    () => store.models.find((m) => m.status === 'deployed') ?? store.models[0],
    [store.models],
  );

  useEffect(() => {
    document.title = model
      ? `${model.displayName} (${model.id}) — AI & Mô hình HTX`
      : 'Không tìm thấy phiên bản mô hình — CoffeeFed Care';
  }, [model]);

  if (!model) {
    return (
      <PortalLayout activeNav="ai-models" canvas="slate">
        <div className="min-h-full bg-canvas">
          <AiModelsSubHeader trailLabel={decodedId || 'Không xác định'} />
          <main className="mx-auto w-full max-w-[1180px] px-4 py-[32px] lg:px-[32px]">
            <div className="rounded-[14px] border border-border-subtle bg-white p-[32px] text-center">
              <p className="text-[11px] font-bold tracking-[1px] text-ink-secondary">
                KHÔNG TÌM THẤY PHIÊN BẢN MÔ HÌNH
              </p>
              <h1 className="mt-[8px] text-[24px] font-bold text-portal-ink">
                Không tồn tại phiên bản “{decodedId || 'trống'}”
              </h1>
              <p className="mx-auto mt-[8px] max-w-[460px] text-[14px] text-ink-secondary">
                Phiên bản mô hình bạn yêu cầu không nằm trong kho mô hình của hợp tác xã.
              </p>
              <div className="mt-[20px] flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={ROUTES.aiModels.list}
                  className="inline-flex h-[40px] items-center rounded-[8px] bg-brand-deep px-[18px] text-[14px] font-semibold text-white hover:bg-brand-deep"
                >
                  ← Quay lại AI &amp; Mô hình HTX
                </Link>
                {store.models.slice(0, 3).map((m) => (
                  <Link
                    key={m.id}
                    to={ROUTES.aiModels.version(m.id)}
                    className="inline-flex h-[40px] items-center rounded-[8px] border border-border-control bg-white px-[14px] text-[13px] font-medium text-[#365847] hover:bg-canvas"
                  >
                    {m.displayName} ({m.id})
                  </Link>
                ))}
              </div>
            </div>
          </main>
        </div>
      </PortalLayout>
    );
  }

  const handleConfirmModal = (targetVersionId: string, reason?: string) => {
    if (modalMode === 'deploy') {
      const next = deployModelVersion(targetVersionId);
      setStore(next);
      const updated = next.models.find((m) => m.id === targetVersionId);
      showToast(
        `Đã triển khai ${updated?.displayName ?? targetVersionId} làm mô hình chính thức của HTX.`,
      );
    } else if (modalMode === 'rollback') {
      const next = rollbackToModelVersion(targetVersionId, reason);
      setStore(next);
      const restored = next.models.find((m) => m.id === targetVersionId);
      showToast(
        `Đã khôi phục phiên bản ${restored?.displayName ?? targetVersionId} làm mô hình hoạt động.`,
      );
    }
    setModalMode(null);
  };

  const handleExportModelCard = () => {
    const lines = [
      `Model Card — ${model.displayName} (${model.id})`,
      `Trạng thái: ${model.status}`,
      `Độ chính xác tổng thể: ${formatPctVi(model.accuracy)} | Macro F1: ${formatPctVi(model.macroF1)}`,
      `Nguồn huấn luyện: ${model.sourceRoundId} (${model.sourceRoundLabel})`,
      `Độ trễ trên thiết bị: ${model.inferenceLatencyMs}ms | Dung lượng: ${model.modelSizeMb} MB`,
      ...model.diseaseMetrics.map(
        (d) =>
          `- ${d.diseaseName}: P=${formatPctVi(d.precision)}, R=${formatPctVi(d.recall)}, F1=${formatPctVi(d.f1Score)}`,
      ),
    ].join('\n');

    try {
      const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `coffeefed-model-card-${model.id}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback to toast
    }
    showToast(`Đã xuất hồ sơ đánh giá Model Card cho ${model.displayName} (${model.id}).`);
  };

  const otherVersions = store.models.filter((m) => m.id !== deployedModel.id);

  return (
    <PortalLayout activeNav="ai-models" canvas="slate">
      <div className="min-h-full bg-canvas">
        <AiModelsSubHeader trailLabel={`${model.displayName} (${model.id})`} />

        <main className="mx-auto flex w-full max-w-[1180px] flex-col gap-[20px] px-4 py-[24px] lg:px-[32px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={ROUTES.aiModels.list}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-brand-deep hover:underline"
            >
              <span>← Quay lại AI &amp; Mô hình HTX</span>
            </Link>

            <div className="flex flex-wrap items-center gap-[8px]">
              <button
                type="button"
                onClick={handleExportModelCard}
                className="inline-flex h-[38px] cursor-pointer items-center rounded-[8px] border border-border-control bg-white px-[14px] text-[13px] font-medium text-[#365847] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                Xuất thẻ mô hình
              </button>

              {model.status === 'deployed' ? (
                <button
                  type="button"
                  onClick={() => setModalMode('rollback')}
                  className="inline-flex h-[38px] cursor-pointer items-center rounded-[8px] border border-border-control bg-white px-[16px] text-[13px] font-semibold text-[#365847] hover:bg-canvas"
                >
                  Khôi phục bản khác
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setModalMode(model.status === 'candidate' ? 'deploy' : 'rollback')
                  }
                  className="inline-flex h-[38px] cursor-pointer items-center rounded-[8px] bg-primary-solid px-[18px] text-[13px] font-bold text-white hover:bg-brand-deep active:bg-brand-deep"
                >
                  {model.status === 'candidate'
                    ? 'Triển khai cho toàn HTX'
                    : 'Khôi phục phiên bản này'}
                </button>
              )}
            </div>
          </div>

          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-[10px] border border-[#a7e5c9] bg-[#ecfdf5] px-[16px] py-[10px] text-[13px] font-medium text-brand-deep"
            >
              {toastMessage}
            </div>
          )}

          {/* Header Summary Card */}
          <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-[10px]">
                  <span className="font-mono text-[12px] font-bold text-brand-deep">
                    {model.id}
                  </span>
                  <ModelStatusBadge status={model.status} />
                  {model.accuracyDeltaLabel && (
                    <span className="inline-flex h-[26px] items-center rounded-[6px] bg-[#ecfdf5] px-[10px] text-[12px] font-medium text-primary-solid">
                      {model.accuracyDeltaLabel}
                    </span>
                  )}
                </div>
                <h1 className="mt-[8px] text-[24px] font-bold leading-[1.35] text-portal-ink">
                  {model.displayName}
                </h1>
                <p className="mt-[4px] text-[14px] text-[#3d6b53]">{model.summary}</p>
              </div>

              <div className="flex flex-col items-start gap-[6px] sm:items-end">
                <Link
                  to={ROUTES.aiModels.round(model.sourceRoundId)}
                  className="inline-flex h-[30px] items-center rounded-[6px] bg-canvas px-[10px] text-[12px] font-semibold text-brand-deep hover:bg-[#e7f0eb]"
                >
                  Tổng hợp từ {model.sourceRoundId} ({model.sourceRoundLabel}) →
                </Link>
                <span className="text-[12px] text-ink-secondary">
                  Cập nhật lần cuối: {model.updatedAt}
                </span>
              </div>
            </div>
          </section>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Độ chính xác tổng thể</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-primary-solid">
                {formatPctVi(model.accuracy)}
              </p>
              <p className="mt-[4px] text-[12px] text-ink-secondary">
                Trên tập kiểm định đa vùng HTX
              </p>
            </div>

            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Macro F1-Score</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-portal-ink">
                {formatPctVi(model.macroF1)}
              </p>
              <p className="mt-[4px] text-[12px] text-ink-secondary">
                Cân bằng 5 nhóm bệnh &amp; lá khỏe
              </p>
            </div>

            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Độ trễ suy luận tại vườn</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-portal-ink">
                {model.inferenceLatencyMs} ms
              </p>
              <p className="mt-[4px] text-[12px] text-primary-solid">
                Chạy ngoại tuyến mượt mà
              </p>
            </div>

            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Dung lượng gói TFLite</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-portal-ink">
                {model.modelSizeMb.toFixed(1).replace('.', ',')} MB
              </p>
              <p className="mt-[4px] text-[12px] text-ink-secondary">Lượng tử hóa INT8 tối ưu 4G</p>
            </div>
          </div>

          {/* Per-Disease Classification Metrics Table */}
          <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[18px] font-bold text-portal-ink">
                  Độ chính xác theo từng loại sâu bệnh cà phê
                </h2>
                <p className="mt-[2px] text-[13px] text-ink-secondary">
                  So sánh chỉ số Precision, Recall và F1-Score so với phiên bản liền trước.
                </p>
              </div>
              <span className="inline-flex h-[26px] items-center rounded-[6px] bg-[#ecfdf5] px-[10px] text-[12px] font-medium text-primary-solid">
                Đã kiểm định {formatIntVi(model.diseaseMetrics.reduce((s, d) => s + d.supportSamples, 0))} ảnh chuẩn
              </span>
            </div>

            <div className="mt-[16px] overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border-subtle text-[12px] font-semibold text-ink-secondary">
                    <th className="py-[10px] pr-3">Nhóm nhận diện</th>
                    <th className="py-[10px] pr-3">Precision</th>
                    <th className="py-[10px] pr-3">Recall</th>
                    <th className="py-[10px] pr-3">F1-Score</th>
                    <th className="py-[10px] pr-3">Cải thiện F1</th>
                    <th className="py-[10px] text-right">Số mẫu kiểm thử</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf2ef]">
                  {model.diseaseMetrics.map((metric) => {
                    const delta = Number((metric.f1Score - metric.previousF1).toFixed(1));
                    return (
                      <tr key={metric.diseaseKey} className="hover:bg-canvas">
                        <td className="py-[13px] pr-3 font-semibold text-portal-ink">
                          {metric.diseaseName}
                        </td>
                        <td className="py-[13px] pr-3 tabular-nums text-portal-ink">
                          {formatPctVi(metric.precision)}
                        </td>
                        <td className="py-[13px] pr-3 tabular-nums text-portal-ink">
                          {formatPctVi(metric.recall)}
                        </td>
                        <td className="py-[13px] pr-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-[8px] w-[110px] overflow-hidden rounded-full bg-border-subtle">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{ width: `${metric.f1Score}%` }}
                              />
                            </div>
                            <span className="font-bold tabular-nums text-primary-solid">
                              {formatPctVi(metric.f1Score)}
                            </span>
                          </div>
                        </td>
                        <td className="py-[13px] pr-3">
                          <span className="inline-flex h-[24px] items-center rounded-[6px] bg-[#ecfdf5] px-[8px] text-[12px] font-semibold tabular-nums text-primary-solid">
                            +{delta.toFixed(1).replace('.', ',')}%
                          </span>
                        </td>
                        <td className="py-[13px] text-right tabular-nums text-ink-secondary">
                          {formatIntVi(metric.supportSamples)} ảnh
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Release Notes & Other Versions */}
          <div className="grid grid-cols-1 gap-[20px] xl:grid-cols-[1fr_380px]">
            <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
              <h2 className="text-[16px] font-bold text-portal-ink">
                Ghi chú phát hành &amp; cải tiến kỹ thuật
              </h2>
              <ul className="mt-[14px] space-y-2.5">
                {model.releaseNotes.map((note, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-[10px] rounded-[8px] bg-canvas px-[14px] py-[10px] text-[13px] leading-[1.5] text-portal-ink"
                  >
                    <img
                      src="/assets/ai-models/icon-check.svg"
                      alt=""
                      aria-hidden="true"
                      className="mt-[2px] block max-w-none shrink-0"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
              <h2 className="text-[16px] font-bold text-portal-ink">
                Chuyển nhanh phiên bản khác
              </h2>
              <div className="mt-[14px] space-y-2.5">
                {store.models.map((item) => {
                  const isCurrent = item.id === model.id;
                  return (
                    <Link
                      key={item.id}
                      to={ROUTES.aiModels.version(item.id)}
                      className={`flex items-center justify-between gap-2 rounded-[10px] border px-[14px] py-[10px] transition-colors ${
                        isCurrent
                          ? 'border-primary bg-[#f1fbf6]'
                          : 'border-border-subtle bg-white hover:bg-canvas'
                      }`}
                    >
                      <div>
                        <p className="text-[14px] font-bold text-portal-ink">
                          {item.displayName}{' '}
                          <span className="font-mono text-[12px] font-normal text-ink-secondary">
                            ({item.id})
                          </span>
                        </p>
                        <p className="text-[12px] tabular-nums text-primary-solid">
                          Độ chính xác {formatPctVi(item.accuracy)}
                        </p>
                      </div>
                      <ModelStatusBadge status={item.status} />
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      </div>

      {modalMode && (
        <DeployOrRollbackModal
          mode={modalMode}
          currentDeployed={deployedModel}
          targetOptions={
            modalMode === 'deploy'
              ? [model, ...otherVersions.filter((v) => v.id !== model.id)]
              : model.status === 'deployed'
                ? otherVersions
                : [model, ...otherVersions.filter((v) => v.id !== model.id)]
          }
          initialTargetId={
            model.status === 'deployed' ? otherVersions[0]?.id : model.id
          }
          onClose={() => setModalMode(null)}
          onConfirm={handleConfirmModal}
        />
      )}
    </PortalLayout>
  );
}
