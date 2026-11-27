import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../components/layout/PortalLayout';
import { SettingsHeader } from '../components/layout/SettingsHeader';
import { loadCoopProfile, type CoopProfile } from '../data/coopProfile';

/**
 * HTX Portal Screen 2 — Thông tin HTX · Xem thông tin (Figma node 463:4680, 1440×1024).
 */
export function CoopInfoViewPage() {
  const [profile] = useState<CoopProfile>(() => loadCoopProfile());

  useEffect(() => {
    document.title = 'Thông tin HTX & Cài đặt — CoffeeFed Care';
  }, []);

  return (
    <PortalLayout activeNav="settings" canvas="slate">
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[30px] pb-[24px] lg:px-[32px]">
        <SettingsHeader
          subtitle="Quản lý hồ sơ hợp tác xã và thông tin tài khoản của bạn."
          activeTab="coop"
          rightSlot={
            <Link
              to="/settings/edit"
              className="inline-flex h-[44px] w-[204px] items-center justify-center rounded-[8px] border border-border-control bg-primary text-[14px] font-semibold leading-[1.5] text-[#043e2e] transition-colors duration-150 hover:bg-[#0ea572] active:bg-[#0c9668] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2"
            >
              Chỉnh sửa thông tin
            </Link>
          }
        />

        {/* 2-Column Content Grid */}
        <div className="mt-[24px] grid grid-cols-1 gap-[24px] xl:grid-cols-[minmax(0,636fr)_minmax(0,456fr)]">
          {/* Left Card: Thông tin hợp tác xã */}
          <section
            aria-labelledby="coop-info-heading"
            className="flex flex-col rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[20px]"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2
                  id="coop-info-heading"
                  className="text-[18px] font-semibold leading-[27px] text-portal-ink"
                >
                  Thông tin hợp tác xã
                </h2>
                <p className="mt-[4px] text-[12px] font-normal leading-[18px] text-ink-muted">
                  Được Quản trị vận hành xác minh và cấp phép.
                </p>
              </div>
              <span className="inline-flex h-[28px] w-[160px] items-center rounded-[14px] bg-[#ecfdf5] pl-[12px] text-[12px] font-semibold leading-[18px] text-brand-deep">
                {'●\u00A0\u00A0Đang hoạt động'}
              </span>
            </div>

            {/* Co-op Identity Row */}
            <div className="mt-[16px] flex items-start gap-[16px]">
              <img
                src={profile.logoUrl || '/assets/logo-coffeefed.png'}
                alt={profile.name}
                width={68}
                height={68}
                className="h-[68px] w-[68px] shrink-0 rounded-[38px] object-cover"
              />
              <div className="pt-[1px]">
                <p className="text-[16px] font-semibold leading-[24px] text-portal-ink">
                  {profile.name}
                </p>
                <p className="mt-[8px] text-[13px] font-normal leading-[20px] text-ink-muted">
                  Hồ sơ hợp tác xã đã xác minh
                </p>
              </div>
            </div>

            {/* Read-only Fields */}
            <div className="mt-[23px] space-y-[14px]">
              <div>
                <p className="mb-[6px] text-[13px] font-medium leading-[20px] text-ink-muted">
                  Tên hợp tác xã
                </p>
                <div className="flex h-[44px] items-center rounded-[8px] bg-canvas px-[14px] text-[14px] font-normal leading-[21px] text-portal-ink">
                  {profile.name}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-[24px] sm:grid-cols-2">
                <div>
                  <p className="mb-[6px] text-[13px] font-medium leading-[20px] text-ink-muted">
                    Mã số thuế / Giấy phép kinh doanh
                  </p>
                  <div className="flex h-[44px] items-center rounded-[8px] bg-canvas px-[14px] text-[14px] font-normal leading-[21px] tabular-nums text-portal-ink">
                    {profile.taxCode}
                  </div>
                </div>
                <div>
                  <p className="mb-[6px] text-[13px] font-medium leading-[20px] text-ink-muted">
                    Số điện thoại liên hệ
                  </p>
                  <div className="flex h-[44px] items-center rounded-[8px] bg-canvas px-[14px] text-[14px] font-normal leading-[21px] tabular-nums text-portal-ink">
                    {profile.phone}
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-[6px] text-[13px] font-medium leading-[20px] text-ink-muted">
                  Email hợp tác xã
                </p>
                <div className="flex h-[44px] items-center rounded-[8px] bg-canvas px-[14px] text-[14px] font-normal leading-[21px] text-portal-ink">
                  {profile.email}
                </div>
              </div>

              <div>
                <p className="mb-[6px] text-[13px] font-medium leading-[20px] text-ink-muted">
                  Lĩnh vực / Giống cà phê chủ lực
                </p>
                <div className="min-h-[68px] whitespace-pre-line rounded-[8px] bg-canvas px-[14px] py-[11px] text-[14px] font-normal leading-[21px] text-portal-ink">
                  {profile.specialty}
                </div>
              </div>

              <div>
                <p className="mb-[6px] text-[13px] font-medium leading-[20px] text-ink-muted">
                  Quy định / Tiêu chí duyệt thành viên mới
                </p>
                <div className="min-h-[64px] whitespace-pre-line rounded-[8px] bg-canvas px-[14px] py-[11px] text-[14px] font-normal leading-[21px] text-portal-ink">
                  {profile.membershipCriteria}
                </div>
              </div>
            </div>
          </section>

          {/* Right Column */}
          <div className="flex flex-col gap-[20px]">
            {/* Top Card: Vị trí & Trụ sở hợp tác xã */}
            <section
              aria-labelledby="coop-location-heading"
              className="rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[20px]"
            >
              <h2
                id="coop-location-heading"
                className="text-[18px] font-semibold leading-[1.45] text-portal-ink"
              >
                Vị trí &amp; Trụ sở hợp tác xã
              </h2>

              <div className="relative mt-[17px] h-[233.5px] w-full overflow-hidden rounded-[10px] bg-[#eaf1e5]">
                <img
                  src="/assets/portal/gis-hq-map.svg"
                  alt="Bản đồ vị trí trụ sở HTX Hòa Phú"
                  className="block h-full w-full object-cover"
                />
                <span className="absolute left-[157.3px] top-[9.8px] text-[14px] font-semibold leading-[1.5] text-ink-secondary">
                  CẦU ĐẤT
                </span>
                <span className="absolute left-[59px] top-[52.8px] text-[14px] font-medium leading-[1.5] text-[#064e3b]">
                  Đồi cà phê
                </span>
                <span className="absolute left-[307.2px] top-[110.6px] text-[14px] font-medium leading-[1.5] text-[#064e3b]">
                  Đồi cà phê
                </span>
                <span className="absolute left-[188px] top-[163.5px] text-[14px] font-medium leading-[1.5] text-[#7f1d1d]">
                  Đồi cà phê
                </span>
                <span className="absolute right-[12.3px] top-[12.3px] flex h-[34.4px] w-[29.5px] items-center justify-center rounded-[5px] bg-white text-[14px] font-semibold leading-[1.5] text-portal-ink">
                  N
                </span>

                <span
                  aria-hidden="true"
                  className="absolute left-[185px] top-[104px] flex h-[22px] w-[22px] items-center justify-center"
                >
                  <img
                    src="/assets/portal/icon-hq-pin.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>

                <span className="absolute left-[114px] top-[64px] flex h-[30px] w-[163px] items-center rounded-[6px] border border-border-subtle bg-white px-[8px] text-[12px] font-semibold leading-[1.5] text-brand-deep">
                  Trụ sở HTX Hòa Phú
                </span>
              </div>

              <div className="mt-[18.5px]">
                <p className="mb-[6px] text-[13px] font-medium leading-[20px] text-ink-muted">
                  Địa chỉ trụ sở
                </p>
                <div className="flex h-[44px] items-center rounded-[8px] bg-canvas px-[14px] text-[14px] font-normal leading-[21px] text-portal-ink">
                  {profile.address}
                </div>
              </div>

              <p className="mt-[12px] whitespace-pre-wrap text-[12px] font-medium leading-[18px] tabular-nums text-ink-muted">
                {`Vĩ độ: ${profile.latitude}° N     ·     Kinh độ: ${profile.longitude}° E`}
              </p>
            </section>

            {/* Bottom Card: Người quản lý chính */}
            <section
              aria-labelledby="coop-manager-heading"
              className="rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[18px]"
            >
              <h2
                id="coop-manager-heading"
                className="text-[16px] font-semibold leading-[24px] text-portal-ink"
              >
                Người quản lý chính
              </h2>

              <div className="mt-[18px] flex items-center gap-[16px]">
                <img
                  src="/assets/portal/avatar-manager-48.png"
                  alt="Nguyễn Văn Hùng"
                  width={48}
                  height={48}
                  className="h-[48px] w-[48px] shrink-0 rounded-full object-cover"
                />
                <div>
                  <p className="text-[14px] font-semibold leading-[1.45] text-portal-ink">
                    Nguyễn Văn Hùng
                  </p>
                  <p className="mt-[2px] text-[13px] font-normal leading-[20px] text-ink-muted">
                    Người đại diện · Quản lý HTX
                  </p>
                </div>
              </div>

              <hr className="mt-[15px] border-0 border-t border-border-subtle" />

              <Link
                to="/settings/account"
                className="mt-[15px] inline-block text-[13px] font-medium leading-[20px] text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
              >
                Quản lý thông tin tại tab Tài khoản cá nhân →
              </Link>
            </section>
          </div>
        </div>

        {/* Bottom Metadata Footer (463:4812) */}
        <footer className="mt-[24px] flex flex-col gap-2 pt-[4px] sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[12px] font-normal leading-[18px] text-ink-muted">
              Cập nhật gần nhất: {profile.updatedAt}
            </p>
            <p className="mt-[6px] text-[12px] font-normal leading-[18px] text-ink-muted">
              Trạng thái hoạt động do Quản trị vận hành quản lý.
            </p>
          </div>
          <p className="text-[12px] font-normal leading-[18px] text-ink-muted">
            CoffeeFed Care · Hồ sơ hợp tác xã
          </p>
        </footer>
      </main>
    </PortalLayout>
  );
}
