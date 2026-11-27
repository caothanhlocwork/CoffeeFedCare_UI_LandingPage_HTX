import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MemberDetailShell } from '../components/members/MemberDetailShell';
import { PaginationBar } from '../components/ui/PaginationBar';
import { ROUTES } from '../config/routes';
import {
  getActivitiesForMember,
  getHealthSummaryForMember,
} from '../data/membersData';

const ACTIVITY_PAGE_SIZE = 4;

/**
 * Member Screen 4 — Chi tiết thành viên · Hoạt động và sức khỏe (Figma node 463:4240).
 */
export function MemberActivityPage() {
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    document.title = 'Chi tiết thành viên · Hoạt động & sức khỏe — CoffeeFed Care';
  }, []);

  return (
    <MemberDetailShell activeTab="activity">
      {(member) => {
        const activities = getActivitiesForMember(member);
        const healthSummary = getHealthSummaryForMember(member);
        const fieldAlert = healthSummary.fieldCheckAlert;
        const totalPages = Math.max(1, Math.ceil(activities.length / ACTIVITY_PAGE_SIZE));
        const safePage = Math.min(currentPage, totalPages);
        const pagedActivities = activities.slice(
          (safePage - 1) * ACTIVITY_PAGE_SIZE,
          safePage * ACTIVITY_PAGE_SIZE,
        );

        return (
          <div className="grid grid-cols-1 gap-[24px] xl:grid-cols-[minmax(0,700fr)_minmax(0,392fr)]">
            {/* Left Card: Hoạt động gần đây */}
            <section
              aria-labelledby="recent-activity-heading"
              className="flex flex-col rounded-[10px] border border-border-subtle bg-white px-[23px] pt-[19px] pb-[20px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="recent-activity-heading"
                    className="text-[16px] font-semibold leading-[24px] text-portal-ink"
                  >
                    Hoạt động gần đây
                  </h2>
                  <p className="mt-[4px] text-[12px] font-normal leading-[18px] text-ink-muted">
                    Nhật ký canh tác và lịch sử sức khỏe được chia sẻ.
                  </p>
                </div>
                <span className="inline-flex h-[32px] w-[170px] shrink-0 items-center justify-center rounded-[6px] border border-border-subtle bg-canvas text-[11px] font-medium leading-[17px] text-[#475569]">
                  {healthSummary.periodLabel}
                </span>
              </div>

              {/* Adaptive Vertical Timeline */}
              {activities.length === 0 ? (
                <div className="mt-10 rounded-[8px] border border-dashed border-border-subtle p-8 text-center">
                  <p className="text-[13px] font-medium text-portal-ink">
                    Chưa có hoạt động nào được chia sẻ trong giai đoạn này
                  </p>
                  <p className="mt-1 text-[12px] text-ink-muted">
                    Khi thành viên đồng ý chia sẻ nhật ký canh tác, dữ liệu sẽ hiển thị tại đây.
                  </p>
                </div>
              ) : (
                <div className="relative mt-[22px]">
                  {pagedActivities.length > 1 && (
                    <div
                      aria-hidden="true"
                      className="absolute left-[16px] top-[17px] bottom-[26px] w-px bg-border-subtle"
                    />
                  )}

                  <ul className="relative">
                    {pagedActivities.map((item, idx) => (
                      <li
                        key={item.id}
                        className={`relative flex items-start justify-between gap-4 ${
                          idx < pagedActivities.length - 1 ? 'min-h-[72px] pb-3' : 'min-h-[45px]'
                        }`}
                      >
                        <div className="flex items-start gap-[16px]">
                          <span
                            className={`relative z-10 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[17px] ${
                              item.tone === 'warn' ? 'bg-[#fffbeb]' : 'bg-[#ecfdf5]'
                            }`}
                          >
                            <img
                              src={item.icon}
                              alt=""
                              aria-hidden="true"
                              className="block max-w-none"
                            />
                          </span>

                          <div>
                            <p
                              className={`text-[13px] font-medium leading-[20px] ${
                                item.tone === 'warn' ? 'text-[#92400e]' : 'text-portal-ink'
                              }`}
                            >
                              {item.title}
                            </p>
                            <p className="mt-[3px] text-[11px] font-normal leading-[17px] text-ink-muted">
                              {item.subtitle}
                            </p>
                            {item.privateNote && (
                              <span className="mt-[4px] inline-flex h-[22px] w-[180px] items-center gap-[8px] rounded-[11px] bg-[#f3f4f6] px-[8px] text-[12px] font-normal leading-[15px] text-[#4b5563]">
                                <img
                                  src="/assets/members/icon-tl-lock.svg"
                                  alt=""
                                  aria-hidden="true"
                                  className="block max-w-none shrink-0"
                                />
                                <span>{item.privateNote}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="shrink-0 pt-[1px] text-[12px] font-normal leading-[15px] tabular-nums text-ink-muted">
                          {item.timestamp}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activities.length > ACTIVITY_PAGE_SIZE && (
                <div className="mt-4 border-t border-border-subtle pt-3">
                  <PaginationBar
                    compact
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalItems={activities.length}
                    pageSize={ACTIVITY_PAGE_SIZE}
                    itemLabel="hoạt động"
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </section>

            {/* Right Column Stack */}
            <div className="flex flex-col gap-[20px]">
              {/* Card 1: Tóm tắt sức khỏe */}
              <section
                aria-labelledby="health-summary-heading"
                className="rounded-[10px] border border-border-subtle bg-white px-[23px] pt-[17px] pb-[20px]"
              >
                <h2
                  id="health-summary-heading"
                  className="text-[16px] font-semibold leading-[24px] text-portal-ink"
                >
                  Tóm tắt sức khỏe
                </h2>
                <p className="mt-[3px] text-[11px] font-normal leading-[17px] text-ink-muted">
                  {healthSummary.periodLabel}
                </p>

                <div className="mt-[10px] flex items-center">
                  <div className="flex flex-1 items-baseline gap-[16px]">
                    <span className="text-[24px] font-semibold leading-[39px] tabular-nums text-brand-deep">
                      {healthSummary.aiScanCount}
                    </span>
                    <span className="text-[12px] font-normal leading-[18px] text-ink-muted">
                      lần quét AI
                    </span>
                  </div>

                  <div className="mx-4 h-[43px] w-px bg-[#e2e8f0]" aria-hidden="true" />

                  <div className="flex flex-1 items-baseline gap-[13px]">
                    <span
                      className={`text-[24px] font-semibold leading-[39px] tabular-nums ${
                        healthSummary.suspectedCount > 0 ? 'text-[#92400e]' : 'text-brand-deep'
                      }`}
                    >
                      {healthSummary.suspectedCount}
                    </span>
                    <span className="text-[12px] font-normal leading-[18px] text-ink-muted">
                      ca nghi ngờ
                    </span>
                  </div>
                </div>
              </section>

              {/* Card 2: Cần kiểm tra thực địa OR healthy status */}
              {fieldAlert ? (
                <section
                  aria-labelledby="field-check-heading"
                  className="rounded-[10px] border border-[#fde68a] bg-[#fffbeb] px-[19px] pt-[20px] pb-[18px] xl:min-h-[170px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-[12px]">
                      <img
                        src="/assets/members/icon-zone-alert.svg"
                        alt=""
                        aria-hidden="true"
                        className="block max-w-none shrink-0"
                      />
                      <h2
                        id="field-check-heading"
                        className="text-[14px] font-semibold leading-[21px] text-[#92400e]"
                      >
                        Cần kiểm tra thực địa
                      </h2>
                    </div>

                    {fieldAlert.relatedCheckId && (
                      <Link
                        to={ROUTES.healthChecks.detail(fieldAlert.relatedCheckId)}
                        className="text-[11px] font-semibold text-[#92400e] hover:underline"
                      >
                        Chi tiết →
                      </Link>
                    )}
                  </div>

                  <p className="mt-[15px] text-[13px] font-medium leading-[20px] text-[#78350f]">
                    {fieldAlert.zoneName} · {fieldAlert.issueLabel}
                  </p>
                  <p className="mt-[6px] text-[11px] font-normal leading-[17px] text-[#92400e]">
                    {fieldAlert.recordedDate}
                  </p>
                  <p className="mt-[13px] text-[12px] font-normal leading-[18px] text-[#92400e]">
                    <span className="block">{fieldAlert.noteLine1}</span>
                    <span className="block">{fieldAlert.noteLine2}</span>
                  </p>
                </section>
              ) : (
                <section
                  aria-labelledby="field-check-heading"
                  className="rounded-[10px] border border-mint-soft bg-[#f0fdf8] px-[19px] pt-[20px] pb-[18px] xl:min-h-[170px]"
                >
                  <div className="flex items-center gap-[12px]">
                    <img
                      src="/assets/members/icon-scope-check.svg"
                      alt=""
                      aria-hidden="true"
                      className="block max-w-none shrink-0"
                    />
                    <h2
                      id="field-check-heading"
                      className="text-[14px] font-semibold leading-[21px] text-brand-deep"
                    >
                      Không có ca cần kiểm tra thực địa
                    </h2>
                  </div>

                  <p className="mt-[15px] text-[13px] font-medium leading-[20px] text-brand-deep">
                    Các lô trồng của {member.name} đang ổn định
                  </p>
                  <p className="mt-[6px] text-[11px] font-normal leading-[17px] text-ink-secondary">
                    Toàn bộ {healthSummary.aiScanCount} lần quét AI gần đây chưa ghi nhận dấu hiệu bất thường.
                  </p>
                  <p className="mt-[13px] text-[12px] font-normal leading-[18px] text-primary-solid">
                    <Link
                      to={ROUTES.healthChecks.list}
                      className="font-medium hover:underline"
                    >
                      Xem lịch sử kiểm tra sức khỏe →
                    </Link>
                  </p>
                </section>
              )}

              {/* Card 3: Chỉ xem nhật ký đã được chia sẻ */}
              <section
                aria-labelledby="log-scope-heading"
                className="rounded-[10px] border border-border-subtle bg-white px-[19px] pt-[17px] pb-[18px]"
              >
                <div className="flex items-center gap-[10px]">
                  <img
                    src="/assets/members/icon-log-lock.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none shrink-0"
                  />
                  <h2
                    id="log-scope-heading"
                    className="text-[13px] font-medium leading-[20px] text-portal-ink"
                  >
                    Chỉ xem nhật ký đã được chia sẻ
                  </h2>
                </div>
                <p className="mt-[11px] text-[12px] font-normal leading-[18px] text-ink-muted">
                  <span className="block">Ghi chú cá nhân và chi tiết tài chính không</span>
                  <span className="block">được hiển thị khi thành viên chưa cấp quyền.</span>
                </p>
              </section>
            </div>
          </div>
        );
      }}
    </MemberDetailShell>
  );
}
