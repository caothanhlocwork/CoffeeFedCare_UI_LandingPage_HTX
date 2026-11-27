import { useEffect, useMemo, useState } from 'react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { AiFarmNodesTab } from '../../components/ai-models/AiFarmNodesTab';
import { AiModelRegistryTab } from '../../components/ai-models/AiModelRegistryTab';
import { AiModelsSubHeader } from '../../components/ai-models/AiModelsSubHeader';
import { ActiveRoundCard, ModelDeploymentCard } from '../../components/ai-models/AiOverviewCards';
import { AiTrainingRoundsTab } from '../../components/ai-models/AiTrainingRoundsTab';
import { DeployOrRollbackModal } from '../../components/ai-models/DeployOrRollbackModal';
import { FlSettingsDrawer } from '../../components/ai-models/FlSettingsDrawer';
import { StartTrainingRoundModal } from '../../components/ai-models/StartTrainingRoundModal';
import { SubmitRoundUpdateModal } from '../../components/ai-models/SubmitRoundUpdateModal';
import { usePagination } from '../../hooks/usePagination';
import { useToast } from '../../hooks/useToast';
import {
  createTrainingRound,
  deployModelVersion,
  formatPctVi,
  loadAiModelsState,
  rollbackToModelVersion,
  submitActiveRoundUpdate,
  toggleFarmNodeEligibility,
  toggleFederationPause,
  updateFlPrivacySettings,
  type AiModelsStoreState,
  type FlPrivacySettings,
  type TrainingRoundStatus,
} from '../../data/aiModelsData';

type WorkspaceTab = 'rounds' | 'models' | 'nodes';
type RoundFilter = 'all' | TrainingRoundStatus;

const ROUNDS_PAGE_SIZE = 4;
const MODELS_PAGE_SIZE = 4;
const NODES_PAGE_SIZE = 5;

/**
 * HTX Portal — AI & Mô hình HTX (Figma node 463:1670, 1440×1024 + interactive FL workflows).
 */
export function AiModelsPage() {
  const [store, setStore] = useState<AiModelsStoreState>(() => loadAiModelsState());
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('rounds');
  const [roundFilter, setRoundFilter] = useState<RoundFilter>('all');

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [startRoundModalOpen, setStartRoundModalOpen] = useState(false);
  const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false);
  const [deployModalMode, setDeployModalMode] = useState<'deploy' | 'rollback' | null>(null);
  const [deployModalTargetId, setDeployModalTargetId] = useState<string | undefined>(undefined);
  const { toastMessage, showToast, clearToast } = useToast(3800);

  useEffect(() => {
    document.title = 'AI & Mô hình HTX — CoffeeFed Care';
  }, []);

  const activeRound = useMemo(
    () => store.rounds.find((r) => r.id === store.activeRoundId) ?? store.rounds[0],
    [store.rounds, store.activeRoundId],
  );

  const deployedModel = useMemo(
    () => store.models.find((m) => m.status === 'deployed') ?? store.models[0],
    [store.models],
  );

  const candidateModel = useMemo(
    () =>
      store.models.find((m) => m.status === 'candidate') ??
      store.models.find((m) => m.id !== deployedModel.id) ??
      deployedModel,
    [store.models, deployedModel],
  );

  const rollbackOptions = useMemo(
    () => store.models.filter((m) => m.id !== deployedModel.id),
    [store.models, deployedModel.id],
  );

  const eligibleNodesCount = useMemo(
    () => store.nodes.filter((n) => n.eligible).length,
    [store.nodes],
  );

  const filteredRounds = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return store.rounds.filter((r) => {
      if (roundFilter !== 'all' && r.status !== roundFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.objective.toLowerCase().includes(q)
      );
    });
  }, [store.rounds, roundFilter, globalSearch]);

  const filteredModels = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return store.models;
    return store.models.filter(
      (m) =>
        m.id.toLowerCase().includes(q) ||
        m.displayName.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q),
    );
  }, [store.models, globalSearch]);

  const filteredNodes = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return store.nodes;
    return store.nodes.filter(
      (n) =>
        n.memberId.toLowerCase().includes(q) ||
        n.memberName.toLowerCase().includes(q) ||
        n.address.toLowerCase().includes(q) ||
        n.deviceLabel.toLowerCase().includes(q),
    );
  }, [store.nodes, globalSearch]);

  const roundsPagination = usePagination(filteredRounds, ROUNDS_PAGE_SIZE);
  const modelsPagination = usePagination(filteredModels, MODELS_PAGE_SIZE);
  const nodesPagination = usePagination(filteredNodes, NODES_PAGE_SIZE);

  const handleConfirmSubmitUpdate = (note: string) => {
    const next = submitActiveRoundUpdate(activeRound.id, note);
    setStore(next);
    setSubmitModalOpen(false);
    showToast(`Đã gửi trọng số mã hóa cho ${activeRound.title} (${activeRound.id}).`);
  };

  const handleCreateRound = (input: {
    title: string;
    objective: string;
    deadline: string;
    targetNodesCount: number;
    localEpochsTotal: number;
  }) => {
    const { state, createdRound } = createTrainingRound(input);
    setStore(state);
    setStartRoundModalOpen(false);
    showToast(`Đã khởi tạo ${createdRound.title} (${createdRound.id}).`);
  };

  const handleTogglePause = () => {
    const next = toggleFederationPause();
    setStore(next);
    showToast(
      next.federationPaused
        ? 'Đã tạm dừng đồng bộ huấn luyện liên kết (FL) toàn HTX.'
        : 'Đã tiếp tục tiến trình huấn luyện liên kết (FL).',
    );
  };

  const handleToggleNode = (memberId: string, memberName: string) => {
    const next = toggleFarmNodeEligibility(memberId);
    setStore(next);
    const updated = next.nodes.find((n) => n.memberId === memberId);
    showToast(
      updated?.eligible
        ? `Đã kích hoạt nút nông trại ${memberName} (${memberId}) tham gia FL.`
        : `Đã tạm loại nút nông trại ${memberName} (${memberId}) khỏi vòng FL tới.`,
    );
  };

  const handleSaveSettings = (patch: Partial<FlPrivacySettings>) => {
    const next = updateFlPrivacySettings(patch);
    setStore(next);
    setSettingsDrawerOpen(false);
    showToast(
      `Đã lưu cấu hình ${next.settings.aggregationStrategy} (ε = ${String(next.settings.epsilonBudget).replace('.', ',')}).`,
    );
  };

  const handleDeployOrRollback = (targetVersionId: string, reason?: string) => {
    if (deployModalMode === 'deploy') {
      const next = deployModelVersion(targetVersionId);
      setStore(next);
      const promoted = next.models.find((m) => m.id === targetVersionId);
      showToast(
        `Đã triển khai mô hình ${promoted?.displayName ?? targetVersionId} cho toàn HTX.`,
      );
    } else if (deployModalMode === 'rollback') {
      const next = rollbackToModelVersion(targetVersionId, reason);
      setStore(next);
      const restored = next.models.find((m) => m.id === targetVersionId);
      showToast(
        `Đã khôi phục phiên bản ${restored?.displayName ?? targetVersionId} làm mô hình hoạt động.`,
      );
    }
    setDeployModalMode(null);
    setDeployModalTargetId(undefined);
  };

  const handleExportSummary = () => {
    const summaryText = [
      `Báo cáo AI & Federated Learning — CoffeeFed Care HTX`,
      `Đợt hiện tại: ${activeRound.title} (${activeRound.id}) — Trạng thái: ${activeRound.status}`,
      `Mô hình đang sử dụng: ${deployedModel.displayName} (${deployedModel.id}) — ${formatPctVi(deployedModel.accuracy)}`,
      `Số nút đủ điều kiện: ${eligibleNodesCount}/${store.nodes.length}`,
      `Chiến lược FL: ${store.settings.aggregationStrategy} (ε = ${store.settings.epsilonBudget})`,
    ].join('\n');

    try {
      const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `coffeefed-fl-summary-${activeRound.id.toLowerCase()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback to toast only if Blob download is blocked
    }
    showToast(`Đã xuất báo cáo tổng hợp huấn luyện & đánh giá mô hình (${activeRound.id}).`);
  };

  const progressPct = Math.round(
    (activeRound.localEpochsDone / Math.max(1, activeRound.localEpochsTotal)) * 100,
  );
  const nextRoundNum =
    store.rounds.reduce((max, r) => Math.max(max, r.roundNumber), 14) + 1;

  return (
    <PortalLayout
      activeNav="ai-models"
      canvas="slate"
      searchValue={globalSearch}
      onSearchChange={(v) => {
        setGlobalSearch(v);
        roundsPagination.resetPage();
        modelsPagination.resetPage();
        nodesPagination.resetPage();
      }}
    >
      <div className="min-h-full bg-canvas">
        <AiModelsSubHeader />

        <main className="mx-auto flex w-full max-w-[1180px] flex-col gap-[24px] px-4 py-[28px] lg:px-[32px]">
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-3 rounded-[10px] border border-[#a7e5c9] bg-[#ecfdf5] px-[16px] py-[12px] text-[13px] font-medium text-brand-deep"
            >
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={clearToast}
                className="cursor-pointer text-[12px] font-bold text-primary-solid hover:underline"
              >
                Đóng
              </button>
            </div>
          )}

          {/* Page Title & Action Controls */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-[2px]">
              <p className="text-[11px] font-bold leading-[1.5] tracking-[1.1px] text-ink-secondary">
                KHÔNG GIAN AI HỢP TÁC XÃ
              </p>
              <h1 className="text-[28px] font-bold leading-[1.35] text-portal-ink">
                Huấn luyện AI &amp; quản lý mô hình
              </h1>
              <p className="text-[14px] font-normal leading-[1.5] text-ink-secondary">
                Giúp AI nhận diện bệnh chính xác hơn. Ảnh gốc luôn được giữ tại nông trại.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-[10px]">
              <button
                type="button"
                onClick={() => setSettingsDrawerOpen(true)}
                className="inline-flex h-[40px] cursor-pointer items-center gap-[8px] rounded-[8px] border border-border-control bg-white px-[14px] text-[13px] font-medium text-[#365847] transition-colors hover:bg-canvas"
              >
                <span>Cấu hình FL &amp; Bảo mật</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                className={`inline-flex h-[40px] cursor-pointer items-center rounded-[8px] border px-[14px] text-[13px] font-medium transition-colors ${
                  store.federationPaused
                    ? 'border-[#fde047] bg-[#fff8e6] text-[#92400e] hover:bg-[#fef3c7]'
                    : 'border-border-control bg-white text-[#365847] hover:bg-canvas'
                }`}
              >
                {store.federationPaused ? 'Tiếp tục huấn luyện FL' : 'Tạm dừng FL'}
              </button>

              <button
                type="button"
                onClick={handleExportSummary}
                className="inline-flex h-[40px] cursor-pointer items-center rounded-[8px] border border-border-control bg-white px-[14px] text-[13px] font-medium text-[#365847] transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                Xuất báo cáo
              </button>

              <button
                type="button"
                onClick={() => setStartRoundModalOpen(true)}
                className="inline-flex h-[40px] cursor-pointer items-center rounded-[8px] bg-brand-deep px-[16px] text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
              >
                + Đợt huấn luyện mới
              </button>
            </div>
          </div>

          <ActiveRoundCard
            activeRound={activeRound}
            progressPct={progressPct}
            settings={store.settings}
            onOpenSettings={() => setSettingsDrawerOpen(true)}
            onTogglePause={handleTogglePause}
            onOpenSubmit={() => setSubmitModalOpen(true)}
          />

          <ModelDeploymentCard
            deployedModel={deployedModel}
            candidateModel={candidateModel}
            onOpenRollback={() => {
              setDeployModalMode('rollback');
              setDeployModalTargetId(rollbackOptions[0]?.id);
            }}
            onOpenDeploy={(modelId) => {
              setDeployModalMode('deploy');
              setDeployModalTargetId(modelId);
            }}
          />

          {/* Privacy note banner */}
          <div className="flex flex-col gap-[2px] rounded-[10px] bg-[#ebf5ef] px-[18px] py-[12px]">
            <p className="text-[13px] font-bold leading-[1.5] text-brand-deep">
              Học cùng nhau. Dữ liệu vẫn là của bạn.
            </p>
            <p className="text-[12px] font-normal leading-[1.5] text-ink-secondary">
              HTX chỉ tổng hợp kết quả AI đã mã hóa. Ảnh gốc luôn được lưu tại nông trại, không gửi
              lên hệ thống.
            </p>
          </div>

          {/* Interactive FL Management Workspace (Rounds, Versions, Participating Nodes) */}
          <section
            aria-label="Chi tiết vận hành Federated Learning"
            className="rounded-[14px] border border-border-subtle bg-white p-[24px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-[16px]">
              <div className="flex flex-wrap items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => setActiveTab('rounds')}
                  className={`h-[38px] cursor-pointer rounded-[8px] px-[14px] text-[13px] font-semibold transition-colors ${
                    activeTab === 'rounds'
                      ? 'bg-brand-deep text-white'
                      : 'bg-canvas text-[#365847] hover:bg-[#e7f0eb]'
                  }`}
                >
                  Đợt huấn luyện FL ({store.rounds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('models')}
                  className={`h-[38px] cursor-pointer rounded-[8px] px-[14px] text-[13px] font-semibold transition-colors ${
                    activeTab === 'models'
                      ? 'bg-brand-deep text-white'
                      : 'bg-canvas text-[#365847] hover:bg-[#e7f0eb]'
                  }`}
                >
                  Kho phiên bản mô hình ({store.models.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('nodes')}
                  className={`h-[38px] cursor-pointer rounded-[8px] px-[14px] text-[13px] font-semibold transition-colors ${
                    activeTab === 'nodes'
                      ? 'bg-brand-deep text-white'
                      : 'bg-canvas text-[#365847] hover:bg-[#e7f0eb]'
                  }`}
                >
                  Nút nông trại tham gia ({eligibleNodesCount}/{store.nodes.length})
                </button>
              </div>

              {activeTab === 'rounds' && (
                <div className="flex flex-wrap items-center gap-[8px]">
                  <select
                    aria-label="Lọc trạng thái đợt huấn luyện"
                    value={roundFilter}
                    onChange={(e) => {
                      setRoundFilter(e.target.value as RoundFilter);
                      roundsPagination.resetPage();
                    }}
                    className="h-[36px] rounded-[8px] border border-border-control bg-white px-[10px] text-[13px] text-portal-ink hover:border-[#b7cac0] focus:border-brand-deep focus:outline-none"
                  >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="ready_to_submit">Sẵn sàng gửi kết quả</option>
                    <option value="training">Đang huấn luyện</option>
                    <option value="submitted">Đã gửi mã hóa</option>
                    <option value="completed">Hoàn tất tổng hợp</option>
                    <option value="paused">Đang tạm dừng</option>
                  </select>
                </div>
              )}
            </div>

            {activeTab === 'rounds' && (
              <AiTrainingRoundsTab
                filteredRounds={filteredRounds}
                pagedRounds={roundsPagination.pagedItems}
                safePage={roundsPagination.safePage}
                totalPages={roundsPagination.totalPages}
                pageSize={ROUNDS_PAGE_SIZE}
                onPageChange={roundsPagination.setPage}
              />
            )}

            {activeTab === 'models' && (
              <AiModelRegistryTab
                filteredModels={filteredModels}
                pagedModels={modelsPagination.pagedItems}
                safePage={modelsPagination.safePage}
                totalPages={modelsPagination.totalPages}
                pageSize={MODELS_PAGE_SIZE}
                onPageChange={modelsPagination.setPage}
                onSelectAction={(mode, modelId) => {
                  setDeployModalMode(mode);
                  setDeployModalTargetId(modelId);
                }}
              />
            )}

            {activeTab === 'nodes' && (
              <AiFarmNodesTab
                filteredNodes={filteredNodes}
                pagedNodes={nodesPagination.pagedItems}
                safePage={nodesPagination.safePage}
                totalPages={nodesPagination.totalPages}
                pageSize={NODES_PAGE_SIZE}
                onPageChange={nodesPagination.setPage}
                onToggleNode={handleToggleNode}
              />
            )}
          </section>
        </main>
      </div>

      {/* Modals & Drawers */}
      {submitModalOpen && (
        <SubmitRoundUpdateModal
          round={activeRound}
          settings={store.settings}
          onClose={() => setSubmitModalOpen(false)}
          onConfirm={handleConfirmSubmitUpdate}
        />
      )}

      {startRoundModalOpen && (
        <StartTrainingRoundModal
          nextRoundNumber={nextRoundNum}
          eligibleNodesCount={eligibleNodesCount}
          settings={store.settings}
          onClose={() => setStartRoundModalOpen(false)}
          onCreate={handleCreateRound}
        />
      )}

      {settingsDrawerOpen && (
        <FlSettingsDrawer
          settings={store.settings}
          onClose={() => setSettingsDrawerOpen(false)}
          onSave={handleSaveSettings}
        />
      )}

      {deployModalMode && (
        <DeployOrRollbackModal
          mode={deployModalMode}
          currentDeployed={deployedModel}
          targetOptions={
            deployModalMode === 'deploy'
              ? store.models.filter((m) => m.id !== deployedModel.id)
              : rollbackOptions
          }
          initialTargetId={deployModalTargetId}
          onClose={() => {
            setDeployModalMode(null);
            setDeployModalTargetId(undefined);
          }}
          onConfirm={handleDeployOrRollback}
        />
      )}
    </PortalLayout>
  );
}
