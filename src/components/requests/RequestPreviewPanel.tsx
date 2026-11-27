import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import {
  formatRequestAreaHa,
  type MemberRequestDocument,
  type MemberRequestRecord,
} from '../../data/memberRequestsData';
import { RequestStatusBadge } from './RequestStatusBadge';

interface RequestPreviewPanelProps {
  request: MemberRequestRecord | null;
  onApproveClick: (request: MemberRequestRecord) => void;
  onRejectClick: (request: MemberRequestRecord) => void;
  onDownloadDocument: (
    request: MemberRequestRecord,
    doc: MemberRequestDocument,
  ) => void;
  onClearSelection?: () => void;
}

/**
 * Side preview panel matching Figma 463:1396 (empty) and 463:1402 (selected applicant).
 */
export function RequestPreviewPanel({
  request,
  onApproveClick,
  onRejectClick,
  onDownloadDocument,
  onClearSelection,
}: RequestPreviewPanelProps) {
  if (!request) {
    return (
      <aside
        aria-label="Chi tiết tổng quan yêu cầu"
        className="flex min-h-[420px] w-full flex-col rounded-[10px] border border-border-subtle bg-white xl:h-full xl:min-h-0"
      >
        <div className="flex h-[71px] items-center border-b border-border-subtle px-[23px]">
          <h2 className="text-[18px] font-semibold text-portal-ink">
            Chi tiết tổng quan
          </h2>
        </div>

        <div className="px-[23px] pt-[160px] pb-12 xl:pt-[72px]">
          <h3 className="text-[18px] font-semibold text-portal-ink">
            Chưa chọn yêu cầu
          </h3>
          <p className="mt-[14px] text-[14px] leading-[1.5] text-ink-muted">
            Nhấn vào tên nông dân trong danh sách để xem thông tin cá nhân, canh
            tác và hồ sơ đính kèm tại đây.
          </p>
          <p className="mt-[36px] text-[13px] leading-[1.5] text-ink-muted">
            Danh sách luôn hiển thị bên trái để bạn dễ dàng đối chiếu và chuyển
            giữa các yêu cầu.
          </p>
        </div>
      </aside>
    );
  }

  const primaryDoc = request.documents[0];

  return (
    <aside
      aria-label={`Tổng quan hồ sơ ${request.farmerName}`}
      className="flex w-full flex-col overflow-hidden rounded-[10px] border border-border-subtle bg-white xl:h-full xl:overflow-y-auto"
    >
      {/* Header (71px) */}
      <div className="flex h-[71px] items-center justify-between gap-2 border-b border-border-subtle px-[23px]">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="truncate text-[18px] font-semibold leading-[1.45] text-portal-ink">
            Tổng quan hồ sơ
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={ROUTES.requests.detail(request.id)}
            className="inline-flex h-[40px] items-center justify-center gap-[10px] rounded-[8px] border border-border-subtle bg-white px-[16px] text-[14px] font-semibold leading-[1.5] text-portal-ink transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
              <img
                src="/assets/requests/icon-fullscreen.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </span>
            <span>Toàn màn hình</span>
          </Link>

          {onClearSelection && (
            <button
              type="button"
              onClick={onClearSelection}
              aria-label="Đóng bảng xem nhanh"
              title="Đóng bảng xem nhanh"
              className="flex h-[40px] w-[34px] cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle text-[14px] text-ink-muted hover:bg-canvas hover:text-portal-ink xl:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Applicant Profile Header */}
      <div className="px-[23px] pt-[16px] pb-[14px]">
        <div className="flex items-start gap-[16px]">
          <img
            src={request.avatar}
            alt={request.farmerName}
            width={64}
            height={64}
            className="h-[64px] w-[64px] shrink-0 rounded-[32px] object-cover"
          />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[20px] font-semibold leading-[1.35] text-portal-ink">
              {request.farmerName}
            </h3>
            <div className="mt-[6px]">
              <RequestStatusBadge status={request.status} size="sm" />
            </div>
          </div>
        </div>

        <div className="mt-[14px] flex flex-wrap items-center justify-between gap-2 text-[12px] font-normal leading-[1.45] text-ink-muted">
          <span>Gửi ngày {request.submittedDate}</span>
          <span className="tabular-nums">Mã yêu cầu: {request.id}</span>
        </div>
      </div>

      <div className="mx-[23px] h-px bg-[#e2e8f0]" aria-hidden="true" />

      {/* Thông tin cá nhân */}
      <section className="px-[23px] py-[14px]" aria-label="Thông tin cá nhân">
        <h4 className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
          Thông tin cá nhân
        </h4>
        <p className="mt-[2px] text-[11px] font-normal leading-[1.45] text-ink-muted">
          THÔNG TIN CÁ NHÂN
        </p>

        <div className="mt-[12px] grid grid-cols-3 gap-3">
          <div>
            <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
              Số điện thoại
            </p>
            <p className="mt-[4px] text-[14px] font-medium leading-[1.45] tabular-nums text-portal-ink">
              {request.phone}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
              Tuổi
            </p>
            <p className="mt-[4px] text-[14px] font-medium leading-[1.45] text-portal-ink">
              {request.age} tuổi
            </p>
          </div>
          <div>
            <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
              Số nhân khẩu
            </p>
            <p className="mt-[4px] text-[14px] font-medium leading-[1.45] text-portal-ink">
              {request.householdSize} người
            </p>
          </div>
        </div>
      </section>

      <div className="mx-[23px] h-px bg-[#e2e8f0]" aria-hidden="true" />

      {/* Thông tin canh tác */}
      <section className="px-[23px] py-[14px]" aria-label="Thông tin canh tác">
        <h4 className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
          Thông tin canh tác
        </h4>
        <p className="mt-[2px] text-[11px] font-normal leading-[1.45] text-ink-muted">
          THÔNG TIN CANH TÁC
        </p>

        <div className="mt-[12px] grid grid-cols-[1.4fr_1fr] gap-3">
          <div>
            <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
              Vùng trồng
            </p>
            <p className="mt-[4px] text-[14px] font-medium leading-[1.45] text-portal-ink">
              {request.district}, {request.province}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
              Diện tích
            </p>
            <p className="mt-[4px] text-[14px] font-medium leading-[1.45] tabular-nums text-portal-ink">
              {formatRequestAreaHa(request.areaHa)}
            </p>
          </div>
        </div>

        <div className="mt-[14px]">
          <p className="text-[12px] font-normal leading-[1.45] text-ink-muted">
            Giống cà phê
          </p>
          <p className="mt-[4px] text-[14px] font-medium leading-[1.45] text-portal-ink">
            {request.coffeeVarieties.join(', ')}
          </p>
        </div>
      </section>

      <div className="mx-[23px] h-px bg-[#e2e8f0]" aria-hidden="true" />

      {/* Hồ sơ đính kèm */}
      <section className="flex-1 px-[23px] pt-[14px] pb-[18px]" aria-label="Hồ sơ đính kèm">
        <h4 className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
          Hồ sơ đính kèm
        </h4>
        <p className="mt-[2px] text-[11px] font-normal leading-[1.45] text-ink-muted">
          ĐÍNH KÈM · {String(request.documents.length).padStart(2, '0')} TÀI LIỆU
        </p>

        {primaryDoc && (
          <>
            <Link
              to={ROUTES.requests.detail(request.id)}
              title="Mở toàn màn hình để xem rõ giấy chứng nhận"
              className="mt-[12px] block h-[92px] w-full overflow-hidden rounded-[8px] border border-border-subtle bg-canvas transition-opacity hover:opacity-95"
            >
              <img
                src={primaryDoc.previewImage}
                alt={`Xem trước ${primaryDoc.fileName}`}
                className="h-full w-full object-cover"
              />
            </Link>

            <div className="mt-[10px] flex items-center justify-between gap-2 rounded-[6px] bg-canvas px-2.5 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                  <img
                    src="/assets/requests/icon-pdf.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-portal-ink">
                    {primaryDoc.fileName}
                  </p>
                  <p className="text-[12px] text-ink-muted">
                    {primaryDoc.fileType} · {primaryDoc.fileSize} · {primaryDoc.landParcelCode}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onDownloadDocument(request, primaryDoc)}
                className="shrink-0 cursor-pointer rounded-[6px] border border-border-subtle bg-white px-2.5 py-1 text-[11px] font-medium text-brand-deep hover:bg-[#ecfdf5]"
              >
                Tải xuống
              </button>
            </div>
          </>
        )}

        {request.status === 'rejected' && request.rejectionReason && (
          <div className="mt-3 rounded-[8px] border border-[#fecdd3] bg-[#fff1f2] p-3">
            <p className="text-[11px] font-semibold text-[#be123c]">
              Lý do từ chối
            </p>
            <p className="mt-1 text-[12px] leading-[1.45] text-[#881337]">
              {request.rejectionReason}
            </p>
          </div>
        )}

        {request.status === 'approved' && request.reviewerNote && (
          <div className="mt-3 rounded-[8px] border border-[#bae6fd] bg-[#f0f9ff] p-3">
            <p className="text-[11px] font-semibold text-[#0369a1]">
              Ghi chú phê duyệt
            </p>
            <p className="mt-1 text-[12px] leading-[1.45] text-[#0c4a6e]">
              {request.reviewerNote}
            </p>
          </div>
        )}
      </section>

      {/* Bottom Action Bar (92px) */}
      <div className="mt-auto border-t border-border-subtle bg-white px-[24px] py-[22px]">
        {request.status === 'pending' ? (
          <div className="grid grid-cols-2 gap-[12px]">
            <button
              type="button"
              onClick={() => onApproveClick(request)}
              className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-[10px] rounded-[7px] bg-primary-solid text-[14px] font-semibold leading-[1.45] text-white transition-colors hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 active:bg-brand-deep"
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
              onClick={() => onRejectClick(request)}
              className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-[10px] rounded-[7px] border border-[#dc2626] bg-white text-[14px] font-semibold leading-[1.45] text-[#b91c1c] transition-colors hover:bg-[#fef2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] focus-visible:ring-offset-2"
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
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-portal-ink">
                {request.status === 'approved'
                  ? 'Đã phê duyệt gia nhập HTX'
                  : 'Đã từ chối yêu cầu'}
              </p>
              {request.reviewedAt && (
                <p className="truncate text-[11px] text-ink-muted">
                  {request.reviewedBy} · {request.reviewedAt}
                </p>
              )}
            </div>
            <Link
              to={ROUTES.requests.detail(request.id)}
              className="inline-flex h-[38px] shrink-0 items-center justify-center rounded-[7px] border border-border-subtle bg-canvas px-3.5 text-[12px] font-semibold text-brand-deep hover:bg-[#ecfdf5]"
            >
              Xem chi tiết
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
