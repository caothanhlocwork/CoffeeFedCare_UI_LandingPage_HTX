import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  ConfidenceBadge,
  ExpertStatusBadge,
} from '../../components/health/HealthCheckStatusBadge';
import { LeafRoiViewer } from '../../components/health/LeafRoiViewer';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  getHealthCheckById,
  saveHealthCheckNote,
  updateHealthCheckStatus,
  type ExpertReviewStatus,
  type HealthCheckRecord,
} from '../../data/healthChecksData';

/**
 * HTX Portal Health Checks Screen 2 — Chi tiết kiểm tra sức khỏe cây
 * (Figma node 463:2095, dynamically rendered for any :checkId).
 */
export function HealthCheckDetailPage() {
  const { checkId } = useParams<{ checkId: string }>();
  const navigate = useNavigate();

  const [record, setRecord] = useState<HealthCheckRecord | undefined>(() =>
    checkId ? getHealthCheckById(decodeURIComponent(checkId)) : undefined,
  );
  const [expertFeedback, setExpertFeedback] = useState('');
  const [fieldNotes, setFieldNotes] = useState('');
  const { toastMessage, showToast } = useToast(3500);

  useEffect(() => {
    const decoded = checkId ? decodeURIComponent(checkId) : '';
    const found = decoded ? getHealthCheckById(decoded) : undefined;
    setRecord(found);
    setExpertFeedback(found?.expertFeedback ?? '');
    setFieldNotes(found?.fieldNotes ?? '');
    document.title = found
      ? `Chi tiết kiểm tra ${found.code} — CoffeeFed Care`
      : 'Không tìm thấy lượt kiểm tra — CoffeeFed Care';
  }, [checkId]);

  if (!record) {
    return (
      <PortalLayout activeNav="health-checks" canvas="slate">
        <main className="mx-auto w-full max-w-[1180px] px-4 py-12 lg:px-[32px]">
          <div className="rounded-[10px] border border-border-subtle bg-white p-8 text-center">
            <h1 className="text-[24px] font-semibold text-portal-ink">
              Không tìm thấy lượt kiểm tra sức khỏe
            </h1>
            <p className="mt-2 text-[14px] text-ink-muted">
              Mã kiểm tra <span className="font-medium text-portal-ink">{checkId}</span> không
              tồn tại hoặc đã bị lưu trữ khỏi hệ thống HTX.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                to={ROUTES.healthChecks.list}
                className="inline-flex h-[40px] items-center gap-2 rounded-[8px] bg-brand-deep px-5 text-[14px] font-semibold text-white hover:bg-brand-deep"
              >
                Quay lại lịch sử kiểm tra
              </Link>
            </div>
          </div>
        </main>
      </PortalLayout>
    );
  }

  const handleStatusUpdate = (nextStatus: ExpertReviewStatus) => {
    const updatedList = updateHealthCheckStatus(record.id, nextStatus, expertFeedback.trim());
    const nextRecord = updatedList.find((item) => item.id === record.id);
    if (nextRecord) {
      setRecord(nextRecord);
    }
    if (nextStatus === 'recommended') {
      showToast(`Đã xác nhận và gửi khuyến nghị cho ${record.memberName} (${record.code}).`);
    } else if (nextStatus === 'not_needed') {
      showToast(`Đã đánh dấu ${record.code} ở trạng thái Không cần can thiệp.`);
    } else {
      showToast(`Đã chuyển ${record.code} về trạng thái Đang chờ chuyên gia.`);
    }
  };

  const handleSaveNotes = () => {
    const updatedList = saveHealthCheckNote(
      record.id,
      fieldNotes.trim(),
      expertFeedback.trim(),
    );
    const nextRecord = updatedList.find((item) => item.id === record.id);
    if (nextRecord) {
      setRecord(nextRecord);
    }
    showToast(`Đã lưu ghi chú chuyên môn cho lượt kiểm tra ${record.code}.`);
  };

  const statusMetaLine =
    record.expertStatus === 'recommended'
      ? `Chuyên gia đã duyệt · ${record.expertReviewedAt ?? `${record.checkDate} lúc ${record.checkTime}`}`
      : record.expertStatus === 'not_needed'
        ? `Chuyên gia xác nhận không cần xử lý · ${record.expertReviewedAt ?? record.checkDate}`
        : 'Đang chờ chuyên gia HTX xem xét và phản hồi';

  const statusMetaColor =
    record.expertStatus === 'recommended'
      ? 'text-[#2563eb]'
      : record.expertStatus === 'not_needed'
        ? 'text-primary-solid'
        : 'text-[#b45309]';

  return (
    <PortalLayout activeNav="health-checks" canvas="slate">
      <div className="flex min-h-[calc(100vh-64px)] flex-col">
        {/* Top Screen Header Bar (463:2099) */}
        <div className="border-b border-border-subtle bg-white px-4 py-4 lg:px-[32px]">
          <div className="mx-auto flex max-w-[1376px] flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <Link
                to={ROUTES.healthChecks.list}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:text-brand-deep"
              >
                <span aria-hidden="true">←</span>
                <span>Lịch sử kiểm tra sức khỏe cây</span>
              </Link>
              <h1 className="text-[24px] font-semibold leading-[1.45] text-portal-ink">
                Chi tiết kiểm tra
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-[12px]">
              <button
                type="button"
                onClick={() => navigate(ROUTES.healthChecks.list)}
                className="inline-flex h-[42px] cursor-pointer items-center justify-center gap-[12px] rounded-[8px] border border-border-subtle bg-white px-[20px] text-[14px] font-semibold leading-[1.5] text-portal-ink transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
              >
                <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center" aria-hidden="true">
                  <img
                    src="/assets/health/icon-fullscreen-exit.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
                <span>Đóng chi tiết</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Workspace Body */}
        <main className="mx-auto w-full max-w-[1376px] flex-1 px-4 pt-[24px] pb-[28px] lg:px-[32px]">
          {toastMessage && (
            <p
              role="status"
              className="mb-4 rounded-[8px] border border-mint-soft bg-[#ecfdf5] px-4 py-2.5 text-[13px] font-medium text-brand-deep"
            >
              {toastMessage}
            </p>
          )}

          {/* Request Summary Card (463:2108) */}
          <section
            aria-label="Tóm tắt lượt kiểm tra"
            className="flex flex-col justify-between gap-4 rounded-[10px] border border-border-subtle bg-white px-[23px] py-[22px] sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-[20px]">
              <Link to={ROUTES.members.profile(record.memberId)} className="shrink-0">
                <img
                  src={record.memberAvatar}
                  alt={record.memberName}
                  width={64}
                  height={64}
                  className="h-[64px] w-[64px] rounded-[32px] object-cover"
                />
              </Link>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={ROUTES.members.profile(record.memberId)}
                    className="text-[16px] font-semibold leading-[24px] text-portal-ink hover:text-brand-deep hover:underline"
                  >
                    {record.memberName}
                  </Link>
                  <span className="rounded-[5px] bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                    {record.memberId}
                  </span>
                </div>
                <p className="mt-[4px] text-[24px] font-bold leading-[34.5px] text-portal-ink">
                  {record.code}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-[10px] sm:items-end">
              <ExpertStatusBadge status={record.expertStatus} showDot={false} size="md" />
              <p className="text-[13px] font-normal leading-[18px] text-ink-muted">
                Kiểm tra lúc {record.checkTime} · {record.checkDate}
              </p>
            </div>
          </section>

          {/* 2-Column Main Detail Grid */}
          <div className="mt-[24px] grid grid-cols-1 gap-[24px] xl:grid-cols-12">
            {/* Left Column: Farming Info + Recommendation Protocol (432/1376 -> 4 cols) */}
            <div className="space-y-[24px] xl:col-span-4">
              {/* Card: Thông tin canh tác (463:2115) */}
              <section
                aria-label="Thông tin canh tác"
                className="rounded-[10px] border border-border-subtle bg-white p-[23px]"
              >
                <h2 className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
                  Thông tin canh tác
                </h2>
                <p className="mt-[4px] text-[11px] font-normal leading-[1.45] text-ink-muted">
                  THÔNG TIN CANH TÁC
                </p>

                <div className="mt-[24px] grid grid-cols-2 gap-x-6 gap-y-[22px]">
                  <div>
                    <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                      Vùng trồng
                    </p>
                    <Link
                      to={ROUTES.zones.detail(record.zoneId)}
                      className="mt-[6px] block text-[14px] font-medium leading-[1.45] text-portal-ink hover:text-brand-deep hover:underline"
                    >
                      {record.zoneLabel}
                      <br />
                      {record.location}
                    </Link>
                  </div>

                  <div>
                    <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                      Diện tích
                    </p>
                    <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                      {record.areaHa} Ha
                    </p>
                  </div>

                  <div>
                    <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                      Giống cà phê
                    </p>
                    <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                      {record.variety}
                    </p>
                  </div>

                  <div>
                    <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                      Mã vùng / Lô
                    </p>
                    <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                      {record.zoneId}
                    </p>
                  </div>
                </div>

                {/* Cross-module Navigation Links */}
                <div className="mt-[22px] border-t border-[#f1f5f9] pt-[16px]">
                  <p className="text-[11px] font-semibold tracking-wide text-ink-muted">
                    LIÊN KẾT NHANH
                  </p>
                  <div className="mt-[10px] flex flex-col gap-[8px] text-[13px]">
                    <Link
                      to={ROUTES.zones.detail(record.zoneId)}
                      className="inline-flex items-center justify-between rounded-[7px] border border-border-subtle bg-canvas px-3 py-2 font-medium text-brand-deep transition-colors hover:border-[#a7f3d0] hover:bg-[#ecfdf5]"
                    >
                      <span>Xem vùng canh tác ({record.zoneId})</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    <Link
                      to={ROUTES.members.profile(record.memberId)}
                      className="inline-flex items-center justify-between rounded-[7px] border border-border-subtle bg-canvas px-3 py-2 font-medium text-[#334155] transition-colors hover:border-border-control hover:bg-[#f1f5f9]"
                    >
                      <span>Hồ sơ thành viên ({record.memberName})</span>
                      <span aria-hidden="true">→</span>
                    </Link>

                    {record.relatedAlertId && (
                      <Link
                        to={ROUTES.alerts.detail(record.relatedAlertId)}
                        className="inline-flex items-center justify-between rounded-[7px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2 font-medium text-[#b91c1c] transition-colors hover:bg-[#fee2e2]"
                      >
                        <span>Cảnh báo dịch bệnh ({record.relatedAlertId})</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    )}

                    {record.relatedGuideId && (
                      <Link
                        to={ROUTES.knowledge.article(record.relatedGuideId)}
                        className="inline-flex items-center justify-between rounded-[7px] border border-mint-soft bg-[#f0fdf4] px-3 py-2 font-medium text-primary-solid transition-colors hover:bg-[#dcfce7]"
                      >
                        <span>
                          Tài liệu: {record.relatedGuideTitle ?? record.relatedGuideId}
                        </span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                </div>
              </section>

              {/* Section: Khuyến nghị đã cấp cho nông dân (463:2124) */}
              <section aria-label="Khuyến nghị xử lý">
                <h2 className="text-[16px] font-semibold leading-[24px] text-portal-ink">
                  Khuyến nghị đã cấp cho nông dân
                </h2>
                <p className={`mt-[4px] text-[12px] font-normal leading-[18px] ${statusMetaColor}`}>
                  {statusMetaLine}
                </p>

                <div className="mt-[14px] space-y-[16px] rounded-[8px] border border-mint-soft bg-[#f0fdf4] p-[16px]">
                  {record.treatmentSteps.map((st) => (
                    <div key={st.step} className="flex items-start gap-[11px]">
                      <span className="mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full bg-mint-soft text-[11px] font-semibold leading-[16.5px] text-primary-solid">
                        {st.step}
                      </span>
                      <div>
                        <p className="text-[12px] font-semibold leading-[18px] text-brand-deep">
                          {st.title}
                        </p>
                        <p className="mt-[2px] text-[12px] font-normal leading-[18px] text-[#47685a]">
                          {st.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column: Leaf Scan Image + ROI + AI Diagnosis + Expert Notes (8 cols) */}
            <div className="space-y-[20px] xl:col-span-8">
              <section
                aria-label="Ảnh kiểm tra và chẩn đoán AI"
                className="rounded-[10px] border border-border-subtle bg-white p-5 lg:p-6"
              >
                <h2 className="mb-[18px] text-[20px] font-semibold leading-[24px] text-[#334155]">
                  Ảnh kiểm tra &amp; vùng nghi ngờ
                </h2>

                <LeafRoiViewer
                  imageSrc={record.scanImage}
                  aiDiagnosis={record.aiDiagnosis}
                  confidence={record.confidence}
                  roi={record.roi}
                />

                {/* AI Diagnosis Box (463:2149) */}
                <div className="mt-[22px] max-w-[520px] rounded-[8px] border border-border-subtle bg-canvas p-[16px]">
                  <p className="text-[12px] font-semibold leading-[15px] tracking-wide text-ink-muted">
                    CHẨN ĐOÁN AI
                  </p>

                  <div className="mt-[10px] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[20px] font-bold leading-[30px] text-portal-ink">
                      {record.aiDiagnosis}
                    </p>
                    <ConfidenceBadge confidence={record.confidence} size="md" />
                  </div>

                  <p className="mt-[14px] text-[12px] font-normal leading-[18px] text-ink-muted">
                    {record.aiSummary}
                  </p>
                </div>
              </section>

              {/* Expert Verification & Field Notes Interactive Panel */}
              <section
                aria-label="Xác nhận của chuyên gia và ghi chú thực địa"
                className="rounded-[10px] border border-border-subtle bg-white p-5 lg:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[16px] font-semibold text-portal-ink">
                      Xác nhận chuyên gia &amp; Ghi chú thực địa
                    </h2>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      Cập nhật phản hồi chuyên môn gửi đến thành viên và lưu hồ sơ HTX.
                    </p>
                  </div>
                  <ExpertStatusBadge status={record.expertStatus} showDot size="md" />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="expert-feedback-input"
                      className="block text-[12px] font-medium text-[#334155]"
                    >
                      Phản hồi &amp; khuyến nghị gửi thành viên
                    </label>
                    <textarea
                      id="expert-feedback-input"
                      rows={3}
                      value={expertFeedback}
                      onChange={(e) => setExpertFeedback(e.target.value)}
                      placeholder="Nhập nhận định chuyên môn hoặc hướng dẫn xử lý cho nông dân..."
                      className="mt-1.5 w-full rounded-[8px] border border-border-control bg-white px-3 py-2 text-[13px] leading-[1.5] text-portal-ink placeholder:text-ink-muted focus:border-brand-deep focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="field-notes-input"
                      className="block text-[12px] font-medium text-[#334155]"
                    >
                      Ghi chú thực địa nội bộ (HTX)
                    </label>
                    <textarea
                      id="field-notes-input"
                      rows={3}
                      value={fieldNotes}
                      onChange={(e) => setFieldNotes(e.target.value)}
                      placeholder="Ghi chú tình trạng vườn, độ che bóng, lịch kiểm tra tiếp theo..."
                      className="mt-1.5 w-full rounded-[8px] border border-border-control bg-white px-3 py-2 text-[13px] leading-[1.5] text-portal-ink placeholder:text-ink-muted focus:border-brand-deep focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="h-[38px] cursor-pointer rounded-[7px] border border-border-subtle bg-white px-4 text-[13px] font-medium text-[#334155] transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Lưu ghi chú
                  </button>

                  {record.expertStatus !== 'not_needed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate('not_needed')}
                      className="h-[38px] cursor-pointer rounded-[7px] border border-[#a7f3d0] bg-[#ecfdf5] px-4 text-[13px] font-medium text-primary-solid transition-colors hover:bg-mint-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                    >
                      Đánh dấu không cần xử lý
                    </button>
                  )}

                  {record.expertStatus !== 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate('pending')}
                      className="h-[38px] cursor-pointer rounded-[7px] border border-[#fde68a] bg-[#fffbeb] px-4 text-[13px] font-medium text-[#b45309] transition-colors hover:bg-[#fef3c7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b45309]"
                    >
                      Chuyển về chờ duyệt
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleStatusUpdate('recommended')}
                    className="h-[38px] cursor-pointer rounded-[7px] bg-primary-solid px-4 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep active:bg-brand-deep"
                  >
                    Duyệt &amp; gửi khuyến nghị
                  </button>
                </div>
              </section>
            </div>
          </div>
        </main>

        {/* Bottom Review Bar (463:2096) */}
        <footer className="mt-auto border-t border-border-subtle bg-white px-4 py-5 lg:px-[32px]">
          <div className="mx-auto flex max-w-[1376px] flex-wrap items-center justify-between gap-3">
            <Link
              to={ROUTES.healthChecks.list}
              className="text-[13px] font-medium text-brand-deep hover:underline"
            >
              ← Quay lại danh sách lịch sử kiểm tra
            </Link>

            <p className="text-[14px] font-normal leading-[1.45] text-ink-muted">
              {record.sentToMemberAt
                ? `Đã gửi đến thành viên lúc ${record.sentToMemberAt}`
                : 'Chưa gửi khuyến nghị chính thức đến thành viên'}
            </p>
          </div>
        </footer>
      </div>
    </PortalLayout>
  );
}
