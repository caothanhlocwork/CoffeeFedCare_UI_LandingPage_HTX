import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PortalLayout } from '../components/layout/PortalLayout';
import { SettingsHeader } from '../components/layout/SettingsHeader';
import { loadCoopProfile, saveCoopProfile, type CoopProfile } from '../data/coopProfile';

/**
 * HTX Portal Screen 3 — Thông tin HTX · Chỉnh sửa (Figma node 463:4816, 1440×1024).
 */
export function CoopInfoEditPage() {
  const navigate = useNavigate();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<CoopProfile>(() => loadCoopProfile());
  const [pinPos, setPinPos] = useState({ x: 185, y: 104 });
  const [logoError, setLogoError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Chỉnh sửa thông tin HTX — CoffeeFed Care';
  }, []);

  const handleLogoChange = (file: File | null) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setLogoError('Định dạng logo không hợp lệ. Chỉ hỗ trợ PNG hoặc JPG.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Dung lượng logo vượt quá giới hạn tối đa 2 MB.');
      return;
    }
    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMapClick = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = Math.max(16, Math.min(rect.width - 16, event.clientX - rect.left));
    const clickY = Math.max(16, Math.min(rect.height - 16, event.clientY - rect.top));
    setPinPos({ x: Math.round(clickX - 11), y: Math.round(clickY - 11) });

    // Derive plausible Cầu Đất coordinate adjustments around (11.8669, 108.5683)
    const nextLat = (11.8669 + ((104 - (clickY - 11)) / 233.5) * 0.02).toFixed(4);
    const nextLng = (108.5683 + (((clickX - 11) - 185) / 408) * 0.02).toFixed(4);
    setForm((prev) => ({ ...prev, latitude: nextLat, longitude: nextLng }));
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.address.trim()) {
      setValidationError('Vui lòng nhập đầy đủ Tên hợp tác xã và Địa chỉ trụ sở (*).');
      return;
    }
    setValidationError(null);

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const updatedAt = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} lúc ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    saveCoopProfile({
      ...form,
      name: form.name.trim(),
      address: form.address.trim(),
      updatedAt,
    });
    navigate('/settings');
  };

  const badgeLeft = Math.max(8, Math.min(235, pinPos.x - 71));
  const badgeTop = Math.max(8, pinPos.y - 40);

  return (
    <PortalLayout activeNav="settings" canvas="slate">
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[30px] pb-[24px] lg:px-[32px]">
        <SettingsHeader
          subtitle="Cập nhật hồ sơ hợp tác xã. Kiểm tra thông tin trước khi lưu."
          activeTab="coop"
          rightSlot={
            <span className="inline-flex h-[32px] w-[173px] items-center rounded-[16px] bg-[#ecfdf5] pl-[18px] text-[13px] font-medium leading-[20px] text-brand-deep sm:mt-[6px]">
              Đang chỉnh sửa
            </span>
          }
        />

        <form onSubmit={handleSave} noValidate>
          {/* 2-Column Content Grid */}
          <div className="mt-[24px] grid grid-cols-1 gap-[24px] xl:grid-cols-[minmax(0,636fr)_minmax(0,456fr)]">
            {/* Left Card: Editable Co-op Profile */}
            <section
              aria-labelledby="edit-coop-heading"
              className="flex flex-col rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[20px]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2
                    id="edit-coop-heading"
                    className="text-[18px] font-semibold leading-[27px] text-portal-ink"
                  >
                    Thông tin hợp tác xã
                  </h2>
                  <p className="mt-[4px] text-[12px] font-normal leading-[18px] text-ink-muted">
                    Được Quản trị vận hành xác minh và cấp phép.
                  </p>
                </div>
                <span
                  title="Trạng thái hoạt động do Quản trị vận hành quản lý"
                  className="inline-flex h-[28px] w-[160px] items-center rounded-[14px] bg-[#ecfdf5] pl-[12px] text-[12px] font-semibold leading-[18px] text-brand-deep"
                >
                  {'●\u00A0\u00A0Đang hoạt động'}
                </span>
              </div>

              {/* Logo Upload Row */}
              <div className="mt-[16px] flex items-start gap-[16px]">
                <img
                  src={form.logoUrl || '/assets/logo-coffeefed.png'}
                  alt={form.name || 'Logo hợp tác xã'}
                  width={68}
                  height={68}
                  className="h-[68px] w-[68px] shrink-0 rounded-[38px] object-cover"
                />
                <div className="min-w-0 flex-1 pt-[1px]">
                  <p className="truncate text-[16px] font-semibold leading-[24px] text-portal-ink">
                    {form.name || 'HTX Cà phê Hòa Phú'}
                  </p>
                  <div className="mt-[6px] flex flex-wrap items-center gap-[16px]">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg"
                      className="sr-only"
                      onChange={(e) => handleLogoChange(e.target.files?.[0] ?? null)}
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex h-[44px] w-[130px] cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-white text-[14px] font-semibold leading-[1.5] text-portal-ink transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                    >
                      Tải logo mới
                    </button>
                    <span className="text-[12px] font-normal leading-[18px] text-ink-muted">
                      PNG, JPG · Tối đa 2 MB
                    </span>
                  </div>
                  {logoError && (
                    <p role="alert" className="mt-1 text-[12px] text-[#b91c1c]">
                      {logoError}
                    </p>
                  )}
                </div>
              </div>

              {/* Editable Form Fields */}
              <div className="mt-[16px] space-y-[14px]">
                <div>
                  <label
                    htmlFor="edit-coop-name"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Tên hợp tác xã *
                  </label>
                  <input
                    id="edit-coop-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-[24px] sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit-coop-tax"
                      className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                    >
                      Mã số thuế / Giấy phép kinh doanh
                    </label>
                    <input
                      id="edit-coop-tax"
                      type="text"
                      value={form.taxCode}
                      onChange={(e) => setForm((prev) => ({ ...prev, taxCode: e.target.value }))}
                      className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] tabular-nums text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-coop-phone"
                      className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                    >
                      Số điện thoại liên hệ
                    </label>
                    <input
                      id="edit-coop-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                      className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] tabular-nums text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-coop-email"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Email hợp tác xã
                  </label>
                  <input
                    id="edit-coop-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-coop-specialty"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Lĩnh vực / Giống cà phê chủ lực
                  </label>
                  <textarea
                    id="edit-coop-specialty"
                    value={form.specialty}
                    onChange={(e) => setForm((prev) => ({ ...prev, specialty: e.target.value }))}
                    className="block h-[68px] w-full resize-none rounded-[8px] border border-border-subtle bg-white px-[13px] py-[10px] text-[14px] font-normal leading-[21px] text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-coop-criteria"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Quy định / Tiêu chí duyệt thành viên mới
                  </label>
                  <textarea
                    id="edit-coop-criteria"
                    value={form.membershipCriteria}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, membershipCriteria: e.target.value }))
                    }
                    className="block h-[64px] w-full resize-none rounded-[8px] border border-border-subtle bg-white px-[13px] py-[10px] text-[14px] font-normal leading-[21px] text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Right Column */}
            <div className="flex flex-col gap-[20px]">
              {/* Top Card: Vị trí & Trụ sở hợp tác xã */}
              <section
                aria-labelledby="edit-location-heading"
                className="rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[18px]"
              >
                <h2
                  id="edit-location-heading"
                  className="text-[18px] font-semibold leading-[1.45] text-portal-ink"
                >
                  Vị trí &amp; Trụ sở hợp tác xã
                </h2>

                <div
                  onClick={handleMapClick}
                  title="Nhấn trên bản đồ để điều chỉnh ghim trụ sở"
                  className="relative mt-[17px] h-[233.5px] w-full cursor-crosshair overflow-hidden rounded-[10px] bg-[#eaf1e5]"
                >
                  <img
                    src="/assets/portal/gis-hq-map.svg"
                    alt="Bản đồ vị trí trụ sở HTX Hòa Phú"
                    className="pointer-events-none block h-full w-full object-cover"
                  />
                  <span className="pointer-events-none absolute left-[157.3px] top-[9.8px] text-[14px] font-semibold leading-[1.5] text-ink-secondary">
                    CẦU ĐẤT
                  </span>
                  <span className="pointer-events-none absolute left-[59px] top-[52.8px] text-[14px] font-medium leading-[1.5] text-[#064e3b]">
                    Đồi cà phê
                  </span>
                  <span className="pointer-events-none absolute left-[307.2px] top-[110.6px] text-[14px] font-medium leading-[1.5] text-[#064e3b]">
                    Đồi cà phê
                  </span>
                  <span className="pointer-events-none absolute left-[188px] top-[163.5px] text-[14px] font-medium leading-[1.5] text-[#7f1d1d]">
                    Đồi cà phê
                  </span>
                  <span className="pointer-events-none absolute right-[12.3px] top-[12.3px] flex h-[34.4px] w-[29.5px] items-center justify-center rounded-[5px] bg-white text-[14px] font-semibold leading-[1.5] text-portal-ink">
                    N
                  </span>

                  <span
                    aria-hidden="true"
                    style={{ left: pinPos.x, top: pinPos.y }}
                    className="pointer-events-none absolute flex h-[22px] w-[22px] items-center justify-center"
                  >
                    <img
                      src="/assets/portal/icon-hq-pin.svg"
                      alt=""
                      aria-hidden="true"
                      className="block max-w-none"
                    />
                  </span>

                  <span
                    style={{ left: badgeLeft, top: badgeTop }}
                    className="pointer-events-none absolute flex h-[30px] w-[163px] items-center rounded-[6px] border border-border-subtle bg-white px-[8px] text-[12px] font-semibold leading-[1.5] text-brand-deep"
                  >
                    Trụ sở HTX Hòa Phú
                  </span>
                </div>

                <div className="mt-[18.5px]">
                  <label
                    htmlFor="edit-coop-address"
                    className="mb-[6px] block text-[13px] font-medium leading-[20px] text-ink-muted"
                  >
                    Địa chỉ trụ sở *
                  </label>
                  <input
                    id="edit-coop-address"
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                    className="h-[44px] w-full rounded-[8px] border border-border-subtle bg-white px-[13px] text-[14px] font-normal leading-[21px] text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                  />
                </div>

                <div className="mt-[5px] grid grid-cols-2 gap-[16px]">
                  <div>
                    <label
                      htmlFor="edit-coop-lat"
                      className="mb-[5px] block text-[12px] font-medium leading-[14px] text-ink-muted"
                    >
                      Vĩ độ
                    </label>
                    <input
                      id="edit-coop-lat"
                      type="text"
                      value={form.latitude}
                      onChange={(e) => setForm((prev) => ({ ...prev, latitude: e.target.value }))}
                      className="h-[28px] w-full rounded-[6px] border border-border-subtle bg-white px-[9px] text-[12px] font-normal leading-normal tabular-nums text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-coop-lng"
                      className="mb-[5px] block text-[12px] font-medium leading-[14px] text-ink-muted"
                    >
                      Kinh độ
                    </label>
                    <input
                      id="edit-coop-lng"
                      type="text"
                      value={form.longitude}
                      onChange={(e) => setForm((prev) => ({ ...prev, longitude: e.target.value }))}
                      className="h-[28px] w-full rounded-[6px] border border-border-subtle bg-white px-[9px] text-[12px] font-normal leading-normal tabular-nums text-portal-ink transition-colors duration-150 focus:border-brand-deep focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Bottom Card: Người quản lý chính */}
              <section
                aria-labelledby="edit-manager-heading"
                className="rounded-[8px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[18px]"
              >
                <h2
                  id="edit-manager-heading"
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

          {/* Bottom Save/Cancel Action Bar (463:4955) */}
          <footer className="mt-[24px] flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-white px-[23px] py-4 sm:h-[80px] sm:flex-row sm:items-center sm:justify-between sm:py-0">
            <div>
              {validationError ? (
                <p role="alert" className="text-[13px] font-medium leading-[20px] text-[#b91c1c]">
                  {validationError}
                </p>
              ) : (
                <p className="text-[13px] font-medium leading-[20px] text-portal-ink">
                  Các trường có dấu * là bắt buộc.
                </p>
              )}
              <p className="mt-[3px] text-[12px] font-normal leading-[18px] text-ink-muted">
                Trạng thái hoạt động chỉ do Quản trị vận hành cập nhật.
              </p>
            </div>

            <div className="flex items-center gap-[16px]">
              <Link
                to="/settings"
                className="inline-flex h-[44px] w-[100px] items-center justify-center rounded-[8px] border border-border-subtle bg-white text-[14px] font-semibold leading-[1.5] text-portal-ink transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
              >
                Hủy
              </Link>
              <button
                type="submit"
                className="inline-flex h-[44px] w-[178px] cursor-pointer items-center justify-center rounded-[8px] border border-border-control bg-primary text-[14px] font-semibold leading-[1.5] text-[#043e2e] transition-colors duration-150 hover:bg-[#0ea572] active:bg-[#0c9668] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Lưu thay đổi
              </button>
            </div>
          </footer>
        </form>
      </main>
    </PortalLayout>
  );
}
