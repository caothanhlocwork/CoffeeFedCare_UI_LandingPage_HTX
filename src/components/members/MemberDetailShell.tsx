import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../layout/PortalLayout';
import { SuspendMemberModal } from './SuspendMemberModal';
import { ROUTES } from '../../config/routes';
import {
  formatAreaVi,
  getZonesForMember,
  loadMembers,
  updateMemberStatusInStore,
  type MemberRecord,
} from '../../data/membersData';

interface MemberDetailShellProps {
  activeTab: 'profile' | 'zones' | 'activity';
  children: (member: MemberRecord) => ReactNode;
}

/**
 * Shared Member Detail shell covering Header, Status Card, Privacy Banner, and 3-Tab Bar
 * across Screens 2 (463:3834), 3 (463:4020), and 4 (463:4240), backed strictly by :id.
 */
export function MemberDetailShell({ activeTab, children }: MemberDetailShellProps) {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [members, setMembers] = useState<MemberRecord[]>(() => loadMembers());
  const [suspendTarget, setSuspendTarget] = useState<MemberRecord | null>(null);

  const decodedId = id ? decodeURIComponent(id).trim().toLowerCase() : '';
  const member = members.find(
    (m) => m.id.toLowerCase() === decodedId || m.code.toLowerCase() === decodedId,
  );

  useEffect(() => {
    if (searchParams.get('suspend') === '1' && member) {
      setSuspendTarget(member);
    }
  }, [searchParams, member]);

  if (!member) {
    return (
      <PortalLayout activeNav="members" canvas="slate">
        <main className="mx-auto w-full max-w-[1180px] px-4 py-[28px] lg:px-[32px]">
          <Link
            to={ROUTES.members.list}
            className="inline-flex h-[24px] items-center gap-[8px] text-[12px] font-medium leading-[18px] text-ink-muted transition-colors duration-150 hover:text-brand-deep"
          >
            <img
              src="/assets/members/icon-back.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Danh sách thành viên</span>
          </Link>

          <section className="mt-[20px] rounded-[10px] border border-border-subtle bg-white p-10 text-center">
            <h1 className="text-[20px] font-semibold text-portal-ink">
              Không tìm thấy thành viên ({id ?? 'N/A'})
            </h1>
            <p className="mt-2 text-[13px] text-ink-muted">
              Mã thành viên không tồn tại hoặc đã bị xóa khỏi danh sách hợp tác xã.
            </p>
            <Link
              to={ROUTES.members.list}
              className="mt-5 inline-flex h-[38px] items-center justify-center rounded-[8px] bg-primary-solid px-5 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-brand-deep active:bg-brand-deep"
            >
              Quay lại danh sách thành viên
            </Link>
          </section>
        </main>
      </PortalLayout>
    );
  }

  const handleActivate = () => {
    if (member.status === 'active') return;
    const updated = updateMemberStatusInStore(member.id, 'active');
    setMembers(updated);
  };

  const handleConfirmSuspend = (memberId: string, reason: string) => {
    const updated = updateMemberStatusInStore(memberId, 'suspended', reason);
    setMembers(updated);
    setSuspendTarget(null);
    if (searchParams.get('suspend')) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleCloseModal = () => {
    setSuspendTarget(null);
    if (searchParams.get('suspend')) {
      setSearchParams({}, { replace: true });
    }
  };

  const isSuspended = member.status === 'suspended';
  const zonesCount = getZonesForMember(member).length;

  const statusPillStyle = isSuspended
    ? 'bg-[#f3f4f6] text-[#4b5563]'
    : 'bg-[#ecfdf5] text-primary-solid';

  const statusLabel = isSuspended ? 'Tạm ngưng' : 'Hoạt động';

  return (
    <PortalLayout activeNav="members" canvas="slate">
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[24px] pb-[28px] lg:px-[32px]">
        {/* Header (463:3878) */}
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to={ROUTES.members.list}
              className="inline-flex h-[24px] items-center gap-[8px] text-[12px] font-medium leading-[18px] text-ink-muted transition-colors duration-150 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
            >
              <img
                src="/assets/members/icon-back.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Danh sách thành viên</span>
            </Link>
            <h1 className="mt-[5px] text-[24px] font-semibold leading-[42px] text-portal-ink sm:text-[28px]">
              Chi tiết thành viên
            </h1>
          </div>
          <p className="pb-[8px] text-[11px] font-medium leading-[17px] tracking-wide text-ink-muted">
            THÀNH VIÊN / {member.code}
          </p>
        </header>

        {/* Profile Summary & Status Card (1116×160) */}
        <section
          aria-label="Thông tin và trạng thái thành viên"
          className="mt-[20px] flex flex-col justify-between rounded-[10px] border border-border-subtle bg-white p-5 xl:h-[160px] xl:flex-row xl:items-stretch xl:p-0"
        >
          {/* Left Profile Column */}
          <div className="flex flex-1 flex-col justify-between xl:px-[23px] xl:py-[23px]">
            <div className="flex items-start gap-[20px]">
              <img
                src={member.avatar}
                alt={member.name}
                width={72}
                height={72}
                className="h-[72px] w-[72px] shrink-0 rounded-[36px] object-cover"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-[16px]">
                  <h2 className="text-[24px] font-semibold leading-[36px] text-portal-ink sm:text-[24px]">
                    {member.name}
                  </h2>
                  <span
                    className={`inline-flex h-[26px] items-center gap-[7px] rounded-[13px] px-[10px] text-[12px] font-medium leading-[18px] ${statusPillStyle}`}
                  >
                    {!isSuspended && (
                      <img
                        src="/assets/members/icon-check-15.svg"
                        alt=""
                        aria-hidden="true"
                        className="block max-w-none"
                      />
                    )}
                    <span>{statusLabel}</span>
                  </span>
                </div>
                <p className="mt-[3px] text-[12px] font-normal leading-[18px] text-ink-muted">
                  {member.roleLabel ?? 'Thành viên chính thức của HTX'}
                </p>
              </div>
            </div>

            {/* Metadata Row */}
            <div className="mt-4 flex flex-wrap items-center gap-x-10 gap-y-2 xl:mt-0">
              <div className="flex items-center gap-[16px]">
                <span className="text-[11px] font-normal leading-[17px] text-ink-muted">
                  Số điện thoại
                </span>
                <span className="text-[13px] font-medium leading-[20px] tabular-nums text-portal-ink">
                  {member.phone}
                </span>
              </div>
              <div className="flex items-center gap-[16px]">
                <span className="text-[11px] font-normal leading-[17px] text-ink-muted">
                  Mã thành viên
                </span>
                <span className="text-[13px] font-medium leading-[20px] tabular-nums text-portal-ink">
                  {member.code}
                </span>
              </div>
              <div className="flex items-center gap-[16px]">
                <span className="text-[11px] font-normal leading-[17px] text-ink-muted">
                  Ngày tham gia
                </span>
                <span className="text-[13px] font-medium leading-[20px] tabular-nums text-portal-ink">
                  {member.joinDate}
                </span>
              </div>
            </div>
          </div>

          {/* Vertical Divider */}
          <div
            aria-hidden="true"
            className="my-[20px] hidden w-px bg-[#e2e8f0] xl:block"
          />

          {/* Right Status Controls */}
          <div className="mt-4 flex flex-col justify-start border-t border-border-subtle pt-4 xl:mt-0 xl:w-[322px] xl:border-t-0 xl:px-[26px] xl:pt-[24px]">
            <p className="text-[12px] font-semibold leading-[15px] tracking-wide text-ink-muted">
              TRẠNG THÁI THÀNH VIÊN
            </p>
            <div className="mt-[10px] flex items-center gap-[10px]">
              <button
                type="button"
                onClick={handleActivate}
                className={`inline-flex h-[36px] w-[124px] cursor-pointer items-center gap-[8px] rounded-[7px] border px-[10px] text-[12px] leading-[18px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                  !isSuspended
                    ? 'border-[#a7f3d0] bg-[#ecfdf5] font-semibold text-brand-deep'
                    : 'border-border-subtle bg-white font-medium text-[#475569] hover:bg-canvas'
                }`}
              >
                <img
                  src="/assets/members/icon-check-16.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
                <span>Hoạt động</span>
              </button>

              <button
                type="button"
                onClick={() => setSuspendTarget(member)}
                className={`inline-flex h-[36px] w-[138px] cursor-pointer items-center gap-[8px] rounded-[7px] border px-[10px] text-[12px] leading-[18px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                  isSuspended
                    ? 'border-[#fde68a] bg-[#fffbeb] font-semibold text-[#92400e]'
                    : 'border-border-subtle bg-white font-medium text-[#475569] hover:bg-[#fffbeb] hover:border-[#fde68a] hover:text-[#92400e]'
                }`}
              >
                <img
                  src="/assets/members/icon-pause-16.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none"
                />
                <span>Tạm ngưng</span>
              </button>
            </div>
            <p className="mt-[13px] text-[11px] font-normal leading-[17px] text-ink-muted">
              {isSuspended && member.suspendReason
                ? `Lý do: ${member.suspendReason}`
                : 'Tạm ngưng cần xác nhận và nhập lý do.'}
            </p>
          </div>
        </section>

        {/* Privacy Scope Banner (1116×64) */}
        <section
          aria-label="Thông báo phạm vi chia sẻ"
          className="mt-[20px] flex flex-col justify-between gap-3 rounded-[8px] border border-mint-soft bg-[#f0fdf8] px-[15px] py-3 sm:flex-row sm:items-center xl:h-[64px] xl:py-0"
        >
          <div className="flex items-center gap-[12px]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
              <img
                src="/assets/members/icon-shield-24.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
            </span>
            <div>
              <p className="text-[13px] font-semibold leading-[20px] text-brand-deep">
                Chỉ hiển thị dữ liệu thành viên cho phép chia sẻ
              </p>
              <p className="mt-[2px] text-[12px] font-normal leading-[18px] text-ink-secondary">
                Dữ liệu riêng tư được bảo vệ và đánh dấu “Chưa chia sẻ”. HTX không thể tự mở quyền truy cập.
              </p>
            </div>
          </div>

          <span className="inline-flex h-[28px] w-[158px] shrink-0 items-center justify-center rounded-[14px] border border-mint-soft bg-white text-[11px] font-medium leading-[17px] text-brand-deep">
            Quyền xem của HTX
          </span>
        </section>

        {/* 3-Tab Bar (1116×48) */}
        <nav
          aria-label="Điều hướng thông tin thành viên"
          className="mt-[20px] flex flex-wrap items-center justify-between overflow-hidden rounded-[8px] border border-border-subtle bg-white xl:h-[48px] xl:flex-nowrap"
        >
          <div className="flex w-full flex-wrap items-center xl:w-auto xl:flex-nowrap">
            <Link
              to={ROUTES.members.profile(member.id)}
              aria-current={activeTab === 'profile' ? 'page' : undefined}
              className={`relative flex h-[48px] items-center gap-[10px] px-[20px] text-[13px] leading-[20px] transition-colors duration-150 sm:w-[306px] ${
                activeTab === 'profile'
                  ? 'bg-[#ecfdf5] font-semibold text-brand-deep'
                  : 'font-medium text-ink-muted hover:bg-canvas hover:text-portal-ink'
              }`}
            >
              <img
                src={
                  activeTab === 'profile'
                    ? '/assets/members/icon-tab-profile-active.svg'
                    : '/assets/members/icon-tab-profile.svg'
                }
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Hồ sơ &amp; quyền riêng tư</span>
              {activeTab === 'profile' && (
                <span className="absolute bottom-0 left-[16px] h-[3px] w-[274px] rounded-[1px] bg-primary" />
              )}
            </Link>

            <Link
              to={ROUTES.members.zones(member.id)}
              aria-current={activeTab === 'zones' ? 'page' : undefined}
              className={`relative flex h-[48px] items-center gap-[10px] px-[20px] text-[13px] leading-[20px] transition-colors duration-150 sm:w-[220px] ${
                activeTab === 'zones'
                  ? 'bg-[#ecfdf5] font-semibold text-brand-deep'
                  : 'font-medium text-ink-muted hover:bg-canvas hover:text-portal-ink'
              }`}
            >
              <img
                src={
                  activeTab === 'zones'
                    ? '/assets/members/icon-tab-map-active.svg'
                    : '/assets/members/icon-tab-map.svg'
                }
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Khu trồng ({zonesCount})</span>
              {activeTab === 'zones' && (
                <span className="absolute bottom-0 left-[16px] h-[3px] w-[188px] rounded-[1px] bg-primary" />
              )}
            </Link>

            <Link
              to={ROUTES.members.activity(member.id)}
              aria-current={activeTab === 'activity' ? 'page' : undefined}
              className={`relative flex h-[48px] items-center gap-[10px] px-[20px] text-[13px] leading-[20px] transition-colors duration-150 sm:w-[320px] ${
                activeTab === 'activity'
                  ? 'bg-[#ecfdf5] font-semibold text-brand-deep'
                  : 'font-medium text-ink-muted hover:bg-canvas hover:text-portal-ink'
              }`}
            >
              <img
                src={
                  activeTab === 'activity'
                    ? '/assets/members/icon-tab-clock-active.svg'
                    : '/assets/members/icon-tab-clock.svg'
                }
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Hoạt động &amp; sức khỏe</span>
              {activeTab === 'activity' && (
                <span className="absolute bottom-0 left-[16px] h-[3px] w-[288px] rounded-[1px] bg-primary" />
              )}
            </Link>
          </div>

          <span className="hidden pr-[20px] text-[11px] font-normal leading-[17px] text-ink-muted xl:block">
            Dữ liệu được chia sẻ
          </span>
        </nav>

        {/* Tab Content */}
        <div className="mt-[24px]">{children(member)}</div>

        <SuspendMemberModal
          member={suspendTarget}
          onClose={handleCloseModal}
          onConfirm={handleConfirmSuspend}
        />
      </main>
    </PortalLayout>
  );
}

export { formatAreaVi };
