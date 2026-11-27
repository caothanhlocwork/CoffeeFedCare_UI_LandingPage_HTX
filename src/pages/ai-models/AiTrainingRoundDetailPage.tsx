import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { AiModelsSubHeader } from '../../components/ai-models/AiModelsSubHeader';
import { EpochMetricsChart } from '../../components/ai-models/EpochMetricsChart';
import { RoundStatusBadge } from '../../components/ai-models/RoundStatusBadge';
import { SubmitRoundUpdateModal } from '../../components/ai-models/SubmitRoundUpdateModal';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  formatIntVi,
  formatPctVi,
  loadAiModelsState,
  submitActiveRoundUpdate,
  type AiModelsStoreState,
  type RoundNodeContribution,
} from '../../data/aiModelsData';

type NodeUploadFilter = 'all' | RoundNodeContribution['uploadStatus'];

const NODE_STATUS_BADGE: Record<
  RoundNodeContribution['uploadStatus'],
  { label: string; className: string }
> = {
  submitted: {
    label: 'Đã gửi mã hóa',
    className: 'bg-[#ecfdf5] text-primary-solid',
  },
  pending: {
    label: 'Chờ đồng bộ',
    className: 'bg-[#fff8e6] text-[#92400e]',
  },
  excluded: {
    label: 'Tạm loại khỏi đợt',
    className: 'bg-canvas text-ink-secondary',
  },
};

/**
 * Dynamic detail page for any Federated Learning training round (/ai-models/rounds/:roundId).
 */
export function AiTrainingRoundDetailPage() {
  const { roundId } = useParams<{ roundId: string }>();
  const [store, setStore] = useState<AiModelsStoreState>(() => loadAiModelsState());
  const [nodeFilter, setNodeFilter] = useState<NodeUploadFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [nodesPage, setNodesPage] = useState(1);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const NODES_PAGE_SIZE = 5;
  const { toastMessage, showToast } = useToast(3500);

  const decodedId = roundId ? decodeURIComponent(roundId) : '';
  const round = useMemo(
    () => store.rounds.find((r) => r.id === decodedId),
    [store.rounds, decodedId],
  );

  useEffect(() => {
    document.title = round
      ? `${round.title} (${round.id}) — AI & Mô hình HTX`
      : 'Không tìm thấy đợt huấn luyện — CoffeeFed Care';
  }, [round]);

  const filteredNodes = useMemo(() => {
    if (!round) return [];
    const q = searchQuery.trim().toLowerCase();
    return round.nodeContributions.filter((n) => {
      if (nodeFilter !== 'all' && n.uploadStatus !== nodeFilter) return false;
      if (!q) return true;
      return (
        n.memberId.toLowerCase().includes(q) ||
        n.memberName.toLowerCase().includes(q) ||
        n.zoneLabel.toLowerCase().includes(q)
      );
    });
  }, [round, nodeFilter, searchQuery]);

  const totalNodesPages = Math.max(1, Math.ceil(filteredNodes.length / NODES_PAGE_SIZE));
  const safeNodesPage = Math.min(nodesPage, totalNodesPages);
  const pagedNodes = useMemo(
    () =>
      filteredNodes.slice(
        (safeNodesPage - 1) * NODES_PAGE_SIZE,
        safeNodesPage * NODES_PAGE_SIZE,
      ),
    [filteredNodes, safeNodesPage],
  );

  if (!round) {
    return (
      <PortalLayout activeNav="ai-models" canvas="slate">
        <div className="min-h-full bg-canvas">
          <AiModelsSubHeader trailLabel={decodedId || 'Không xác định'} />
          <main className="mx-auto w-full max-w-[1180px] px-4 py-[32px] lg:px-[32px]">
            <div className="rounded-[14px] border border-border-subtle bg-white p-[32px] text-center">
              <p className="text-[11px] font-bold tracking-[1px] text-ink-secondary">
                KHÔNG TÌM THẤY ĐỢT HUẤN LUYỆN
              </p>
              <h1 className="mt-[8px] text-[24px] font-bold text-portal-ink">
                Không tồn tại mã đợt “{decodedId || 'trống'}”
              </h1>
              <p className="mx-auto mt-[8px] max-w-[460px] text-[14px] text-ink-secondary">
                Đợt huấn luyện bạn yêu cầu không có trong dữ liệu hợp tác xã hoặc đường dẫn không
                hợp lệ.
              </p>
              <div className="mt-[20px] flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={ROUTES.aiModels.list}
                  className="inline-flex h-[40px] items-center rounded-[8px] bg-brand-deep px-[18px] text-[14px] font-semibold text-white hover:bg-brand-deep"
                >
                  ← Quay lại AI &amp; Mô hình HTX
                </Link>
                {store.rounds.slice(0, 3).map((r) => (
                  <Link
                    key={r.id}
                    to={ROUTES.aiModels.round(r.id)}
                    className="inline-flex h-[40px] items-center rounded-[8px] border border-border-control bg-white px-[14px] text-[13px] font-medium text-[#365847] hover:bg-canvas"
                  >
                    Xem {r.id}
                  </Link>
                ))}
              </div>
            </div>
          </main>
        </div>
      </PortalLayout>
    );
  }

  const baseModel = store.models.find((m) => m.id === round.baseModelVersionId);
  const outputModel = round.outputModelVersionId
    ? store.models.find((m) => m.id === round.outputModelVersionId)
    : undefined;

  const handleConfirmSubmit = (note: string) => {
    const next = submitActiveRoundUpdate(round.id, note);
    setStore(next);
    setSubmitModalOpen(false);
    showToast(`Đã gửi trọng số mã hóa cho ${round.title} (${round.id}).`);
  };

  const handleExportRoundLog = () => {
    const text = [
      `${round.title} (${round.id} · ${round.code})`,
      `Mục tiêu: ${round.objective}`,
      `Nút hoàn tất: ${round.participatingNodesCount}/${round.targetNodesCount}`,
      `Tổng mẫu ảnh: ${round.totalCoopImages} ảnh`,
      `Độ chính xác tổng hợp: ${formatPctVi(round.aggregatedAccuracy)}`,
      `Ngân sách bảo mật: ε = ${round.privacyEpsilonUsed}`,
    ].join('\n');
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `coffeefed-round-${round.id.toLowerCase()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback to toast
    }
    showToast(`Đã xuất nhật ký tổng hợp cho đợt ${round.id}.`);
  };

  return (
    <PortalLayout
      activeNav="ai-models"
      canvas="slate"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="min-h-full bg-canvas">
        <AiModelsSubHeader trailLabel={round.id} />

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
                onClick={handleExportRoundLog}
                className="inline-flex h-[38px] cursor-pointer items-center rounded-[8px] border border-border-control bg-white px-[14px] text-[13px] font-medium text-[#365847] hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                Xuất nhật ký đợt
              </button>
              {outputModel && (
                <Link
                  to={ROUTES.aiModels.version(outputModel.id)}
                  className="inline-flex h-[38px] items-center rounded-[8px] border border-[#a7e5c9] bg-[#f1fbf6] px-[14px] text-[13px] font-semibold text-brand-deep hover:bg-[#e3f7ec]"
                >
                  Xem mô hình {outputModel.displayName} →
                </Link>
              )}
              {(round.status === 'ready_to_submit' || round.status === 'training') && (
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(true)}
                  className="inline-flex h-[38px] cursor-pointer items-center rounded-[8px] bg-primary-solid px-[16px] text-[13px] font-bold text-white hover:bg-brand-deep active:bg-brand-deep"
                >
                  Xác nhận gửi kết quả AI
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

          {/* Round Summary Banner */}
          <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-[10px]">
                  <span className="font-mono text-[12px] font-bold text-brand-deep">
                    {round.id}
                  </span>
                  <span className="inline-flex h-[24px] items-center rounded-[6px] bg-canvas px-[8px] text-[12px] font-medium text-ink-secondary">
                    {round.code}
                  </span>
                  <RoundStatusBadge status={round.status} />
                </div>
                <h1 className="mt-[8px] text-[24px] font-bold leading-[1.35] text-portal-ink">
                  {round.title}
                </h1>
                <p className="mt-[4px] text-[14px] text-ink-secondary">{round.objective}</p>
              </div>

              <div className="flex flex-col items-start gap-[6px] sm:items-end">
                <span className="inline-flex h-[28px] items-center rounded-[6px] bg-[#fff8e6] px-[10px] text-[12px] font-medium text-[#92400e]">
                  Hạn gửi: {round.deadline}
                </span>
                <span className="text-[12px] text-ink-secondary">
                  Bắt đầu: {round.startedAt}
                  {round.completedAt ? ` · Hoàn tất: ${round.completedAt}` : ''}
                </span>
              </div>
            </div>

            <div className="mt-[16px] flex flex-wrap items-center gap-[8px] rounded-[8px] bg-[#ecfdf5] px-[12px] py-[8px] text-[12px] font-medium text-primary-solid">
              <img
                src="/assets/ai-models/icon-lock.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
              />
              <span>
                Ảnh gốc luôn được giữ tại nông trại · Chỉ tổng hợp trọng số mã hóa SecureAgg (ε ={' '}
                {String(round.privacyEpsilonUsed).replace('.', ',')})
              </span>
            </div>
          </section>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Tổng mẫu ảnh tại vườn</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-portal-ink">
                {formatIntVi(round.totalCoopImages)}
              </p>
              <p className="mt-[4px] text-[12px] text-primary-solid">
                Nút cục bộ: {formatIntVi(round.localImagesCount)} ảnh
              </p>
            </div>

            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Nút nông trại tham gia</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-portal-ink">
                {round.participatingNodesCount} / {round.targetNodesCount}
              </p>
              <p className="mt-[4px] text-[12px] text-ink-secondary">
                Lượt học: {round.localEpochsDone}/{round.localEpochsTotal} lượt
              </p>
            </div>

            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Độ chính xác tổng hợp</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-primary-solid">
                {formatPctVi(round.aggregatedAccuracy)}
              </p>
              <p className="mt-[4px] text-[12px] tabular-nums text-ink-secondary">
                Loss kiểm định: {round.aggregatedLoss.toFixed(3).replace('.', ',')}
              </p>
            </div>

            <div className="rounded-[12px] border border-border-subtle bg-white p-[18px]">
              <p className="text-[12px] font-medium text-ink-secondary">Ngân sách bảo mật (DP)</p>
              <p className="mt-[6px] text-[24px] font-bold tabular-nums text-brand-deep">
                ε = {String(round.privacyEpsilonUsed).replace('.', ',')}
              </p>
              <p className="mt-[4px] text-[12px] text-ink-secondary">
                {store.settings.aggregationStrategy} · δ = {store.settings.deltaParam}
              </p>
            </div>
          </div>

          {/* Chart + Cryptographic Metadata */}
          <div className="grid grid-cols-1 gap-[20px] xl:grid-cols-[1fr_360px]">
            <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
              <h2 className="text-[16px] font-bold text-portal-ink">
                Tiến trình hội tụ qua các lượt học cục bộ
              </h2>
              <p className="mt-[2px] mb-[16px] text-[13px] text-ink-secondary">
                Di chuột qua từng lượt học (L1–L{round.localEpochsTotal}) để xem độ chính xác và
                hàm mất mát.
              </p>
              <EpochMetricsChart metrics={round.epochMetrics} />
            </section>

            <section className="flex flex-col justify-between rounded-[14px] border border-border-subtle bg-white p-[24px]">
              <div>
                <h2 className="text-[16px] font-bold text-portal-ink">
                  Thông số tổng hợp &amp; kiểm chứng
                </h2>
                <dl className="mt-[16px] space-y-3 text-[13px]">
                  <div className="flex items-center justify-between gap-2 border-b border-[#edf2ef] pb-2">
                    <dt className="text-ink-secondary">Mô hình nền</dt>
                    <dd className="font-semibold text-portal-ink">
                      {baseModel ? (
                        <Link
                          to={ROUTES.aiModels.version(baseModel.id)}
                          className="text-brand-deep hover:underline"
                        >
                          {baseModel.displayName} ({baseModel.id})
                        </Link>
                      ) : (
                        round.baseModelVersionId
                      )}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#edf2ef] pb-2">
                    <dt className="text-ink-secondary">Chiến lược tổng hợp</dt>
                    <dd className="font-medium text-portal-ink">
                      {store.settings.aggregationStrategy}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#edf2ef] pb-2">
                    <dt className="text-ink-secondary">Tốc độ học / Batch</dt>
                    <dd className="font-medium tabular-nums text-portal-ink">
                      {store.settings.learningRate} · {store.settings.batchSize} ảnh
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#edf2ef] pb-2">
                    <dt className="text-ink-secondary">Mã băm trọng số</dt>
                    <dd className="font-mono text-[12px] text-[#365847]">
                      {round.gradientHash ?? 'sha256:9f84c2e1...7b31a8d4'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-ink-secondary">Dữ liệu thô rời vườn</dt>
                    <dd className="font-bold text-primary-solid">0 KB (Tuân thủ 100%)</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-[18px] rounded-[10px] bg-[#f5faf7] p-[14px] text-[12px] text-[#3d6b53]">
                Mỗi nút nông trại chỉ gửi phần chênh lệch trọng số sau khi cộng nhiễu vi phân và
                mã hóa đầu cuối.
              </div>
            </section>
          </div>

          {/* Participating Nodes Breakdown Table */}
          <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold text-portal-ink">
                  Đóng góp của các nút nông trại ({round.nodeContributions.length} hộ)
                </h2>
                <p className="mt-[2px] text-[13px] text-ink-secondary">
                  Tỷ trọng tổng hợp FedAvg tính theo số lượng ảnh lá cà phê hợp lệ tại từng nông
                  hộ.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-[8px]">
                <select
                  aria-label="Lọc trạng thái nút nông trại"
                  value={nodeFilter}
                  onChange={(e) => {
                    setNodeFilter(e.target.value as NodeUploadFilter);
                    setNodesPage(1);
                  }}
                  className="h-[36px] rounded-[8px] border border-border-control bg-white px-[10px] text-[13px] text-portal-ink hover:border-[#b7cac0] focus:border-brand-deep focus:outline-none"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="submitted">Đã gửi mã hóa</option>
                  <option value="pending">Chờ đồng bộ</option>
                  <option value="excluded">Tạm loại khỏi đợt</option>
                </select>
              </div>
            </div>

            <div className="mt-[16px] overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border-subtle text-[12px] font-semibold text-ink-secondary">
                    <th className="py-[10px] pr-3">Thành viên</th>
                    <th className="py-[10px] pr-3">Khu vực</th>
                    <th className="py-[10px] pr-3">Mẫu ảnh</th>
                    <th className="py-[10px] pr-3">Độ chính xác cục bộ</th>
                    <th className="py-[10px] pr-3">Tỷ trọng FedAvg</th>
                    <th className="py-[10px] pr-3">Trạng thái</th>
                    <th className="py-[10px] text-right">Cập nhật</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf2ef]">
                  {pagedNodes.map((node) => {
                    const badge = NODE_STATUS_BADGE[node.uploadStatus];
                    return (
                      <tr key={node.memberId} className="hover:bg-canvas">
                        <td className="py-[12px] pr-3">
                          <span className="font-semibold text-portal-ink">
                            {node.memberName}
                          </span>
                          <span className="ml-2 font-mono text-[11px] text-ink-secondary">
                            {node.memberId}
                          </span>
                        </td>
                        <td className="py-[12px] pr-3 text-ink-secondary">{node.zoneLabel}</td>
                        <td className="py-[12px] pr-3 tabular-nums text-portal-ink">
                          {formatIntVi(node.samplesCount)} ảnh
                        </td>
                        <td className="py-[12px] pr-3 font-semibold tabular-nums text-primary-solid">
                          {formatPctVi(node.localAccuracy)}
                        </td>
                        <td className="py-[12px] pr-3">
                          <div className="flex items-center gap-2">
                            <div className="h-[6px] w-[72px] overflow-hidden rounded-full bg-border-subtle">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{ width: `${Math.min(100, node.weightSharePct * 4)}%` }}
                              />
                            </div>
                            <span className="text-[12px] tabular-nums text-portal-ink">
                              {formatPctVi(node.weightSharePct)}
                            </span>
                          </div>
                        </td>
                        <td className="py-[12px] pr-3">
                          <span
                            className={`inline-flex h-[24px] items-center rounded-[6px] px-[8px] text-[12px] font-medium ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-[12px] text-right text-[12px] text-ink-secondary">
                          {node.updatedAt}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredNodes.length > NODES_PAGE_SIZE && (
              <div className="mt-4 border-t border-[#edf2ef] pt-3">
                <PaginationBar
                  compact
                  currentPage={safeNodesPage}
                  totalPages={totalNodesPages}
                  totalItems={filteredNodes.length}
                  pageSize={NODES_PAGE_SIZE}
                  itemLabel="nút nông trại"
                  onPageChange={setNodesPage}
                />
              </div>
            )}
          </section>

          {/* Aggregation Audit Log */}
          <section className="rounded-[14px] border border-border-subtle bg-white p-[24px]">
            <h2 className="text-[16px] font-bold text-portal-ink">
              Nhật ký tổng hợp &amp; bảo mật ({round.auditLog.length})
            </h2>
            <div className="mt-[14px] space-y-3">
              {round.auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-2 rounded-[10px] border border-[#edf2ef] bg-canvas px-[16px] py-[12px] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-block h-[8px] w-[8px] rounded-full ${
                          entry.tone === 'emerald'
                            ? 'bg-primary'
                            : entry.tone === 'amber'
                              ? 'bg-[#f59e0b]'
                              : 'bg-[#64748b]'
                        }`}
                      />
                      <span className="text-[14px] font-semibold text-portal-ink">
                        {entry.action}
                      </span>
                      <span className="text-[12px] text-ink-secondary">· {entry.actor}</span>
                    </div>
                    <p className="mt-[3px] pl-[16px] text-[13px] text-ink-secondary">
                      {entry.detail}
                    </p>
                  </div>
                  <span className="shrink-0 pl-[16px] text-[12px] tabular-nums text-ink-secondary sm:pl-0">
                    {entry.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      {submitModalOpen && (
        <SubmitRoundUpdateModal
          round={round}
          settings={store.settings}
          onClose={() => setSubmitModalOpen(false)}
          onConfirm={handleConfirmSubmit}
        />
      )}
    </PortalLayout>
  );
}
