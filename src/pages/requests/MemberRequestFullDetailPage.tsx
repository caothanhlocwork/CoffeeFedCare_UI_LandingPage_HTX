import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApproveRequestModal } from '../../components/requests/ApproveRequestModal';
import { RejectRequestModal } from '../../components/requests/RejectRequestModal';
import { RequestStatusBadge } from '../../components/requests/RequestStatusBadge';
import { downloadRequestDocument } from '../../components/requests/documentDownload';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  approveMemberRequest,
  formatRequestAreaHa,
  loadMemberRequests,
  rejectMemberRequest,
  updateMemberRequestNote,
  type MemberRequestDocument,
  type MemberRequestRecord,
} from '../../data/memberRequestsData';

/**
 * Full-screen Member Join Request Detail Page (Figma 463:1607) dynamically rendered for any :requestId.
 */
export function MemberRequestFullDetailPage() {
  const { requestId } = useParams<{ requestId: string }>();
  const decodedId = requestId ? decodeURIComponent(requestId) : '';

  const [requests, setRequests] = useState<MemberRequestRecord[]>(() =>
    loadMemberRequests(),
  );
  const request = requests.find((r) => r.id === decodedId) ?? null;

  const [selectedDocIndex, setSelectedDocIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const { toastMessage, showToast, clearToast } = useToast(3800);

  useEffect(() => {
    setSelectedDocIndex(0);
    setZoomed(false);
    if (request) {
      setNoteDraft(request.reviewerNote ?? '');
      document.title = `Chi tiết hồ sơ ${request.id} — CoffeeFed Care`;
    } else {
      document.title = 'Không tìm thấy hồ sơ — CoffeeFed Care';
    }
  }, [decodedId, request]);

  if (!request) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas">
        <header className="flex h-[80px] items-center justify-between border-b border-border-subtle bg-white px-4 lg:px-[32px]">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to={ROUTES.requests.list}
              className="inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] border border-border-subtle bg-white px-3 text-[13px] font-medium text-[#475569] transition-colors hover:bg-canvas hover:text-portal-ink"
            >
              ← Quay lại danh sách
            </Link>
            <span aria-hidden="true" className="hidden h-[24px] w-px bg-[#e2e8f0] sm:block" />
            <h1 className="text-[18px] font-semibold leading-[1.35] text-portal-ink sm:text-[20px]">
              Chi tiết hồ sơ
            </h1>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="w-full rounded-[12px] border border-border-subtle bg-white p-8">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
              Không tìm thấy dữ liệu
            </p>
            <h2 className="mt-2 text-[24px] font-semibold text-portal-ink">
              Hồ sơ yêu cầu không tồn tại
            </h2>
            <p className="mt-2 text-[14px] leading-[1.5] text-ink-muted">
              Không tìm thấy yêu cầu tham gia với mã{' '}
              <span className="font-semibold text-portal-ink">
                {decodedId || 'không xác định'}
              </span>
              . Hồ sơ có thể đã được chuyển hoặc đường dẫn chưa chính xác.
            </p>
            <Link
              to={ROUTES.requests.list}
              className="mt-6 inline-flex h-[42px] items-center justify-center rounded-[8px] bg-primary-solid px-5 text-[14px] font-semibold text-white hover:bg-brand-deep active:bg-brand-deep"
            >
              ← Quay lại Yêu cầu tham gia
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const activeDoc: MemberRequestDocument | undefined =
    request.documents[selectedDocIndex] ?? request.documents[0];

  const handleConfirmApprove = (id: string, note: string) => {
    const updated = approveMemberRequest(id, note);
    setRequests(updated);
    setApproveOpen(false);
    showToast(`Đã phê duyệt yêu cầu ${request.id} của ${request.farmerName}.`);
  };

  const handleConfirmReject = (id: string, reason: string, note?: string) => {
    const updated = rejectMemberRequest(id, reason, note);
    setRequests(updated);
    setRejectOpen(false);
    showToast(`Đã từ chối yêu cầu ${request.id} của ${request.farmerName}.`);
  };

  const handleSaveNote = () => {
    const updated = updateMemberRequestNote(request.id, noteDraft);
    setRequests(updated);
    showToast('Đã lưu ghi chú thẩm định hồ sơ.');
  };

  const handleDownload = (doc: MemberRequestDocument) => {
    const msg = downloadRequestDocument(request, doc);
    showToast(msg);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Top Full-Screen Header (80px, matching Figma 463:1621) */}
      <header className="sticky top-0 z-20 border-b border-border-subtle bg-white">
        <div className="mx-auto flex h-[80px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-[32px]">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link
              to={ROUTES.requests.list}
              className="inline-flex h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] border border-border-subtle bg-white px-3 text-[13px] font-medium text-[#475569] transition-colors hover:bg-canvas hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
            >
              <span aria-hidden="true">←</span>
              <span className="hidden sm:inline">Danh sách</span>
            </Link>
            <span aria-hidden="true" className="hidden h-[24px] w-px bg-[#e2e8f0] sm:block" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium leading-[1.3] text-ink-muted">
                Yêu cầu tham gia · <span className="tabular-nums">{request.id}</span>
              </p>
              <h1 className="truncate text-[18px] font-semibold leading-[1.35] text-portal-ink sm:text-[20px]">
                Chi tiết hồ sơ
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-[20px]">
            <Link
              to={ROUTES.requests.preview(request.id)}
              className="inline-flex h-[42px] items-center justify-center gap-[12px] rounded-[8px] border border-border-subtle bg-white px-[18px] text-[14px] font-semibold leading-[1.5] text-portal-ink transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
                <img
                  src="/assets/requests/icon-fullscreen-exit.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
              </span>
              <span>Thu gọn</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-[28px] pb-[32px] lg:px-[32px]">
        {toastMessage && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between gap-3 rounded-[8px] border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-2.5 text-[13px] font-medium text-brand-deep"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Đóng thông báo"
              className="cursor-pointer text-primary-solid hover:text-brand-deep"
            >
              ✕
            </button>
          </div>
        )}

        {/* Top Applicant Banner Card (1376×124 in Figma) */}
        <section
          aria-label="Thông tin yêu cầu"
          className="flex flex-col justify-between gap-4 rounded-[10px] border border-border-subtle bg-white px-[23px] py-[24px] sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-[20px]">
            <img
              src={request.avatar}
              alt={request.farmerName}
              width={64}
              height={64}
              className="h-[64px] w-[64px] shrink-0 rounded-[32px] object-cover"
            />
            <div>
              <h2 className="text-[20px] font-semibold leading-[1.45] text-portal-ink">
                {request.farmerName}
              </h2>
              <div className="mt-[6px] flex flex-wrap items-center gap-2.5">
                <RequestStatusBadge status={request.status} size="sm" />
                <span className="text-[12px] text-ink-muted">
                  {request.roleLabel} · {request.district}, {request.province}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-[6px] text-[12px] font-normal leading-[1.45] text-ink-muted sm:text-right">
            <p className="tabular-nums">Mã yêu cầu: {request.id}</p>
            <p className="tabular-nums">Gửi ngày {request.submittedDate}</p>
          </div>
        </section>

        {/* Two-Column Content: 432px Left Info Cards + Right Document Card */}
        <div className="mt-[24px] grid grid-cols-1 gap-[24px] lg:grid-cols-[432px_minmax(0,1fr)]">
          {/* Left Column */}
          <div className="flex flex-col gap-[24px]">
            {/* Thông tin cá nhân */}
            <section
              aria-label="Thông tin cá nhân"
              className="rounded-[10px] border border-border-subtle bg-white p-[23px]"
            >
              <h3 className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
                Thông tin cá nhân
              </h3>
              <p className="mt-[4px] text-[11px] font-normal leading-[1.45] text-ink-muted">
                THÔNG TIN CÁ NHÂN
              </p>

              <div className="mt-[22px] grid grid-cols-2 gap-x-6 gap-y-[24px]">
                <div>
                  <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                    Số điện thoại
                  </p>
                  <p className="mt-[6px] text-[14px] font-medium leading-[1.45] tabular-nums text-portal-ink">
                    {request.phone}
                  </p>
                </div>

                <div>
                  <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                    Tuổi
                  </p>
                  <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                    {request.age} tuổi
                  </p>
                </div>

                <div>
                  <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                    Số nhân khẩu
                  </p>
                  <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                    {request.householdSize} người
                  </p>
                </div>

                <div>
                  <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                    Kinh nghiệm
                  </p>
                  <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                    {request.farmingExperienceYears} năm
                  </p>
                </div>
              </div>

              <div className="mt-[20px] border-t border-[#f1f5f9] pt-[16px]">
                <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                  Địa chỉ thường trú
                </p>
                <p className="mt-[4px] text-[13px] font-medium leading-[1.5] text-portal-ink">
                  {request.address}
                </p>
              </div>
            </section>

            {/* Thông tin canh tác */}
            <section
              aria-label="Thông tin canh tác"
              className="rounded-[10px] border border-border-subtle bg-white p-[23px]"
            >
              <h3 className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
                Thông tin canh tác
              </h3>
              <p className="mt-[4px] text-[11px] font-normal leading-[1.45] text-ink-muted">
                THÔNG TIN CANH TÁC
              </p>

              <div className="mt-[22px] grid grid-cols-2 gap-x-6 gap-y-[24px]">
                <div>
                  <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                    Vùng trồng
                  </p>
                  <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                    {request.district}, {request.province}
                  </p>
                </div>

                <div>
                  <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                    Diện tích
                  </p>
                  <p className="mt-[6px] text-[14px] font-medium leading-[1.45] tabular-nums text-portal-ink">
                    {formatRequestAreaHa(request.areaHa)}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
                    Giống cà phê
                  </p>
                  <p className="mt-[6px] text-[14px] font-medium leading-[1.45] text-portal-ink">
                    {request.coffeeVarieties.join(', ')}
                  </p>
                </div>
              </div>

              {/* Ghi chú thẩm định */}
              <div className="mt-[20px] border-t border-[#f1f5f9] pt-[16px]">
                <label
                  htmlFor="detail-reviewer-note"
                  className="block text-[12px] font-medium text-ink-muted"
                >
                  Ghi chú thẩm định của cán bộ HTX
                </label>
                <textarea
                  id="detail-reviewer-note"
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Nhập ghi chú đối chiếu thực địa hoặc sổ đỏ..."
                  className="mt-2 w-full rounded-[8px] border border-border-subtle bg-canvas px-3 py-2 text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-brand-deep focus:bg-white focus:outline-none"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="cursor-pointer rounded-[6px] border border-border-subtle bg-white px-3 py-1.5 text-[12px] font-medium text-brand-deep hover:bg-[#ecfdf5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Lưu ghi chú
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Hồ sơ đính kèm (matching Figma 463:1655) */}
          <section
            aria-label="Hồ sơ đính kèm"
            className="flex flex-col rounded-[10px] border border-border-subtle bg-white p-[23px]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
                  Hồ sơ đính kèm
                </h3>
                <p className="mt-[4px] text-[11px] font-normal leading-[1.45] text-ink-muted">
                  ĐÍNH KÈM · {String(request.documents.length).padStart(2, '0')} TÀI LIỆU
                </p>
              </div>

              {activeDoc && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-[6px] bg-canvas px-2.5 py-1 text-[11px] font-medium text-[#475569]">
                    Số CN: {activeDoc.certificateNumber} · Cấp ngày {activeDoc.issuedDate}
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="cursor-pointer rounded-[6px] border border-border-subtle bg-white px-2.5 py-1 text-[11px] font-medium text-portal-ink hover:bg-canvas"
                  >
                    {zoomed ? 'Thu nhỏ ảnh' : 'Phóng to xem rõ'}
                  </button>
                </div>
              )}
            </div>

            {activeDoc && (
              <div
                className={`mt-[18px] w-full overflow-auto rounded-[8px] border border-border-subtle bg-canvas ${
                  zoomed ? 'h-[500px]' : 'h-[340px] sm:h-[422px]'
                }`}
              >
                <img
                  src={activeDoc.previewImage}
                  alt={`Xem trước ${activeDoc.fileName}`}
                  className={
                    zoomed
                      ? 'min-h-full min-w-full scale-125 origin-center object-contain transition-transform duration-200'
                      : 'h-full w-full object-contain transition-transform duration-200'
                  }
                />
              </div>
            )}

            {/* Document Rows */}
            <div className="mt-[24px] space-y-3">
              {request.documents.map((doc, idx) => {
                const isSelectedDoc = idx === selectedDocIndex;
                return (
                  <div
                    key={doc.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 transition-colors ${
                      isSelectedDoc
                        ? 'bg-canvas ring-1 ring-[#e2e8f0]'
                        : 'hover:bg-canvas'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDocIndex(idx)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-[12px] text-left"
                    >
                      <span className="flex h-[38px] w-[36px] shrink-0 items-center justify-center rounded-[6px] bg-[#fef2f2]">
                        <img
                          src="/assets/requests/icon-pdf-card.svg"
                          alt=""
                          aria-hidden="true"
                          className="block max-w-none"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium leading-[1.45] text-portal-ink">
                          {doc.fileName}
                        </p>
                        <p className="mt-[2px] truncate text-[12px] font-normal leading-[1.45] text-ink-muted">
                          {doc.fileType} · {doc.fileSize} · {doc.description} · {doc.landParcelCode}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(doc)}
                      aria-label={`Tải xuống ${doc.fileName}`}
                      title={`Tải xuống ${doc.fileName}`}
                      className="inline-flex h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-[7px] border border-border-subtle bg-white px-3 text-[12px] font-medium text-portal-ink transition-colors hover:bg-[#f1f5f9]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                        <img
                          src="/assets/requests/icon-download.svg"
                          alt=""
                          aria-hidden="true"
                          className="block max-w-none"
                        />
                      </span>
                      <span>Tải về</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {request.status === 'rejected' && request.rejectionReason && (
              <div className="mt-5 rounded-[8px] border border-[#fecdd3] bg-[#fff1f2] p-4">
                <p className="text-[12px] font-semibold text-[#be123c]">
                  Lý do từ chối hồ sơ
                </p>
                <p className="mt-1 text-[13px] leading-[1.5] text-[#881337]">
                  {request.rejectionReason}
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Sticky Bottom Approval Footer (96px, matching Figma 463:1608) */}
      <footer className="sticky bottom-0 z-20 border-t border-border-subtle bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-4 px-4 py-4 sm:flex-row sm:items-center lg:h-[96px] lg:px-[32px] lg:py-0">
          <p className="text-[14px] font-normal leading-[1.45] text-ink-muted">
            {request.status === 'pending' ? (
              'Đối chiếu thông tin và hồ sơ đính kèm trước khi xét duyệt.'
            ) : request.status === 'approved' ? (
              <span>
                Hồ sơ đã được{' '}
                <strong className="font-semibold text-[#0369a1]">phê duyệt</strong>{' '}
                bởi {request.reviewedBy} ({request.reviewedAt}).
              </span>
            ) : (
              <span>
                Hồ sơ đã bị{' '}
                <strong className="font-semibold text-[#be123c]">từ chối</strong>{' '}
                bởi {request.reviewedBy} ({request.reviewedAt}).
              </span>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-[14px] sm:gap-[24px]">
            {request.status === 'pending' ? (
              <>
                <button
                  type="button"
                  onClick={() => setApproveOpen(true)}
                  className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-[7px] bg-primary-solid text-[14px] font-semibold leading-[1.45] text-white transition-colors hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 sm:w-[210px] active:bg-brand-deep"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                    <img
                      src="/assets/requests/icon-approve-check.svg"
                      alt=""
                      aria-hidden="true"
                      className="block max-w-none"
                    />
                  </span>
                  <span>Phê duyệt</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRejectOpen(true)}
                  className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-[7px] border border-[#dc2626] bg-white text-[14px] font-semibold leading-[1.45] text-[#b91c1c] transition-colors hover:bg-[#fef2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] focus-visible:ring-offset-2 sm:w-[210px]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                    <img
                      src="/assets/requests/icon-reject-x.svg"
                      alt=""
                      aria-hidden="true"
                      className="block max-w-none"
                    />
                  </span>
                  <span>Từ chối</span>
                </button>
              </>
            ) : (
              <Link
                to={ROUTES.requests.list}
                className="inline-flex h-[44px] items-center justify-center rounded-[7px] border border-border-subtle bg-white px-6 text-[14px] font-semibold text-portal-ink hover:bg-canvas"
              >
                ← Quay lại danh sách yêu cầu
              </Link>
            )}
          </div>
        </div>
      </footer>

      <ApproveRequestModal
        request={approveOpen ? request : null}
        onClose={() => setApproveOpen(false)}
        onConfirm={handleConfirmApprove}
      />

      <RejectRequestModal
        request={rejectOpen ? request : null}
        onClose={() => setRejectOpen(false)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}
