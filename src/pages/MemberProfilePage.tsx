import { useEffect } from 'react';
import {
  formatAreaVi,
  MemberDetailShell,
} from '../components/members/MemberDetailShell';
import {
  getPrivateFieldsForMember,
  getSharingScopeForMember,
} from '../data/membersData';

/**
 * Member Screen 2 — Chi tiết thành viên · Hồ sơ và quyền riêng tư (Figma node 463:3834).
 */
export function MemberProfilePage() {
  useEffect(() => {
    document.title = 'Chi tiết thành viên · Hồ sơ & quyền riêng tư — CoffeeFed Care';
  }, []);

  return (
    <MemberDetailShell activeTab="profile">
      {(member) => {
        const privateFields = getPrivateFieldsForMember(member);
        const sharingScope = getSharingScopeForMember(member);

        return (
          <div className="grid grid-cols-1 gap-[24px] xl:grid-cols-[minmax(0,676fr)_minmax(0,416fr)]">
            {/* Left Column */}
            <div className="flex flex-col gap-[20px]">
              {/* Card 1: Thông tin cơ bản */}
              <section
                aria-labelledby="basic-profile-heading"
                className="rounded-[10px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[18px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2
                      id="basic-profile-heading"
                      className="text-[16px] font-semibold leading-[24px] text-portal-ink"
                    >
                      Thông tin cơ bản
                    </h2>
                    <p className="mt-[4px] text-[12px] font-normal leading-[18px] text-ink-muted">
                      Thông tin thành viên cho phép HTX xem.
                    </p>
                  </div>
                  <span className="inline-flex h-[26px] w-[122px] shrink-0 items-center justify-center rounded-[13px] bg-[#ecfdf5] text-[12px] font-medium leading-[18px] text-primary-solid">
                    Đã chia sẻ
                  </span>
                </div>

                <div className="mt-[22px]">
                  <p className="text-[12px] font-normal leading-[18px] text-ink-muted">
                    Địa chỉ
                  </p>
                  <p className="mt-[3px] text-[14px] font-medium leading-[21px] text-portal-ink">
                    {member.address}
                  </p>
                </div>

                <div className="mt-[21px] grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[12px] font-normal leading-[18px] text-ink-muted">
                      Số nhân khẩu
                    </p>
                    <p className="mt-[4px] text-[14px] font-medium leading-[21px] text-portal-ink">
                      {member.householdSize} người
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] font-normal leading-[18px] text-ink-muted">
                      Tổng diện tích đăng ký
                    </p>
                    <p className="mt-[4px] text-[14px] font-medium leading-[21px] tabular-nums text-portal-ink">
                      {formatAreaVi(member.areaHa)} ha
                    </p>
                  </div>
                </div>
              </section>

              {/* Card 2: Thông tin riêng tư */}
              <section
                aria-labelledby="private-info-heading"
                className="rounded-[10px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[18px]"
              >
                <div className="flex items-center gap-[12px]">
                  <img
                    src="/assets/members/icon-lock-20.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none shrink-0"
                  />
                  <h2
                    id="private-info-heading"
                    className="text-[16px] font-semibold leading-[24px] text-portal-ink"
                  >
                    Thông tin riêng tư
                  </h2>
                </div>
                <p className="mt-[7px] text-[12px] font-normal leading-[18px] text-ink-muted">
                  HTX không được xem nội dung khi chưa có quyền chia sẻ.
                </p>

                <div className="mt-[15px]">
                  {privateFields.length === 0 ? (
                    <p className="py-4 text-[13px] text-ink-muted">
                      Thành viên chưa ẩn thêm trường thông tin riêng tư nào.
                    </p>
                  ) : (
                    privateFields.map((fieldLabel, idx) => (
                      <div
                        key={fieldLabel}
                        className={`flex h-[46px] items-center justify-between ${
                          idx > 0 ? 'border-t border-[#f1f5f9]' : ''
                        }`}
                      >
                        <span className="text-[13px] font-medium leading-[20px] text-[#475569]">
                          {fieldLabel}
                        </span>
                        <span className="inline-flex h-[27px] w-[134px] shrink-0 items-center gap-[8px] rounded-[14px] bg-[#f3f4f6] px-[10px] text-[11px] font-medium leading-[17px] text-[#4b5563]">
                          <img
                            src="/assets/members/icon-lock-14.svg"
                            alt=""
                            aria-hidden="true"
                            className="block max-w-none shrink-0"
                          />
                          <span>Chưa chia sẻ</span>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* Right Column: Phạm vi chia sẻ với HTX */}
            <section
              aria-labelledby="sharing-scope-heading"
              className="flex flex-col rounded-[10px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[19px]"
            >
              <h2
                id="sharing-scope-heading"
                className="text-[16px] font-semibold leading-[24px] text-portal-ink"
              >
                Phạm vi chia sẻ với HTX
              </h2>
              <p className="mt-[5px] text-[12px] font-normal leading-[18px] text-ink-muted">
                Quyền truy cập theo sự đồng ý của thành viên.
              </p>

              <ul className="mt-[29px] space-y-[28px]">
                {sharingScope.map((item) => (
                  <li key={item.key} className="flex items-start gap-[14px]">
                    {item.shared ? (
                      <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center">
                        <img
                          src="/assets/members/icon-scope-check.svg"
                          alt=""
                          aria-hidden="true"
                          className="block max-w-none"
                        />
                      </span>
                    ) : (
                      <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9]">
                        <img
                          src="/assets/members/icon-lock-14.svg"
                          alt=""
                          aria-hidden="true"
                          className="block max-w-none"
                        />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-medium leading-[20px] text-portal-ink">
                          {item.title}
                        </p>
                        {!item.shared && (
                          <span className="rounded-[10px] bg-[#f3f4f6] px-2 py-0.5 text-[12px] font-medium text-ink-muted">
                            Chưa cấp quyền
                          </span>
                        )}
                      </div>
                      <p className="mt-[2px] text-[12px] font-normal leading-[18px] text-ink-muted">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-start gap-[12px] rounded-[8px] bg-canvas px-[14px] py-[13px] xl:h-[66px]">
                <img
                  src="/assets/members/icon-notice-lock.svg"
                  alt=""
                  aria-hidden="true"
                  className="mt-[3px] block max-w-none shrink-0"
                />
                <p className="text-[11px] font-normal leading-[17px] text-ink-muted">
                  <span className="block">Chỉ thành viên có thể thay đổi quyền chia sẻ.</span>
                  <span className="block">HTX không thể tự mở khóa dữ liệu riêng tư.</span>
                </p>
              </div>
            </section>
          </div>
        );
      }}
    </MemberDetailShell>
  );
}
