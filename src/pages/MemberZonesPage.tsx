import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatAreaVi,
  MemberDetailShell,
} from '../components/members/MemberDetailShell';
import { PaginationBar } from '../components/ui/PaginationBar';
import { ROUTES } from '../config/routes';
import { getZonesForMember } from '../data/membersData';
import { getZoneById } from '../data/zonesData';

const ZONES_PAGE_SIZE = 4;

/**
 * Member Screen 3 — Chi tiết thành viên · Khu trồng (Figma node 463:4020).
 */
export function MemberZonesPage() {
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    document.title = 'Chi tiết thành viên · Khu trồng — CoffeeFed Care';
  }, []);

  return (
    <MemberDetailShell activeTab="zones">
      {(member) => {
        const zones = getZonesForMember(member);
        const suspectedCount = zones.filter((z) => z.healthStatus === 'suspected').length;
        const totalPages = Math.max(1, Math.ceil(zones.length / ZONES_PAGE_SIZE));
        const safePage = Math.min(currentPage, totalPages);
        const pagedZones = zones.slice(
          (safePage - 1) * ZONES_PAGE_SIZE,
          safePage * ZONES_PAGE_SIZE,
        );

        return (
          <div>
            {/* Top 3 KPI Cards (356×78 each) */}
            <div className="grid grid-cols-1 gap-[24px] md:grid-cols-3">
              <div className="flex h-[78px] items-center justify-between rounded-[10px] border border-border-subtle bg-white px-[19px]">
                <div>
                  <p className="text-[11px] font-normal leading-[17px] text-ink-muted">
                    Khu trồng được chia sẻ
                  </p>
                  <p className="mt-[5px] text-[20px] font-semibold leading-[32px] tabular-nums text-brand-deep">
                    {zones.length} khu trồng
                  </p>
                </div>
                <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[9px] bg-[#ecfdf5]">
                  <img
                    src="/assets/members/icon-zone-kpi.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
              </div>

              <div className="flex h-[78px] items-center justify-between rounded-[10px] border border-border-subtle bg-white px-[19px]">
                <div>
                  <p className="text-[11px] font-normal leading-[17px] text-ink-muted">
                    Tổng diện tích đăng ký
                  </p>
                  <p className="mt-[5px] text-[20px] font-semibold leading-[32px] tabular-nums text-brand-deep">
                    {formatAreaVi(member.areaHa)} ha
                  </p>
                </div>
                <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[9px] bg-[#ecfdf5]">
                  <img
                    src="/assets/members/icon-zone-kpi.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
              </div>

              <div className="flex h-[78px] items-center justify-between rounded-[10px] border border-border-subtle bg-white px-[19px]">
                <div>
                  <p className="text-[11px] font-normal leading-[17px] text-ink-muted">
                    Cần theo dõi sức khỏe
                  </p>
                  <p className="mt-[5px] text-[20px] font-semibold leading-[32px] tabular-nums text-[#92400e]">
                    {suspectedCount} khu trồng
                  </p>
                </div>
                <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[9px] bg-[#fffbeb]">
                  <img
                    src="/assets/members/icon-zone-alert.svg"
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </span>
              </div>
            </div>

            {/* Growing Zones Table */}
            <section
              aria-label="Danh sách khu trồng"
              className="mt-[20px] overflow-hidden rounded-[10px] border border-border-subtle bg-white"
            >
              {zones.length === 0 ? (
                <div className="flex h-[200px] flex-col items-center justify-center px-6 text-center">
                  <p className="text-[14px] font-medium text-portal-ink">
                    Thành viên chưa chia sẻ khu trồng nào với HTX
                  </p>
                  <p className="mt-1 text-[12px] text-ink-muted">
                    Dữ liệu khu trồng sẽ hiển thị tại đây ngay khi thành viên cấp quyền chia sẻ.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <div className="min-w-[1114px]">
                    {/* Table Header (58px) */}
                    <div className="grid h-[58px] grid-cols-[270px_138px_110px_160px_238px_198px] items-center border-b border-border-subtle bg-canvas text-[11px] font-semibold leading-[17px] text-ink-muted">
                      <div className="pl-[20px]">Tên khu trồng</div>
                      <div>Giống cà phê</div>
                      <div>Diện tích</div>
                      <div>Giai đoạn</div>
                      <div>Sức khỏe hiện tại</div>
                      <div>Bản đồ liên nông trại</div>
                    </div>

                    {/* Table Rows */}
                    {pagedZones.map((zone, idx) => {
                      const isSuspected = zone.healthStatus === 'suspected';
                      const linkedZone = getZoneById(zone.code);

                      return (
                        <div
                          key={zone.id}
                          className={`grid h-[76px] grid-cols-[270px_138px_110px_160px_238px_198px] items-center ${
                            idx > 0 ? 'border-t border-border-subtle' : ''
                          } ${isSuspected ? 'bg-[#fffefa]' : 'bg-white'}`}
                        >
                          <div className="flex items-center gap-[12px] pl-[20px]">
                            <span className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[8px] bg-[#f0fdf8]">
                              <img
                                src="/assets/members/icon-zone-row.svg"
                                alt=""
                                aria-hidden="true"
                                className="block max-w-none"
                              />
                            </span>
                            <div>
                              {linkedZone ? (
                                <Link
                                  to={ROUTES.zones.detail(linkedZone.id)}
                                  className="text-[13px] font-medium leading-[20px] text-portal-ink hover:text-brand-deep hover:underline"
                                >
                                  {zone.name}
                                </Link>
                              ) : (
                                <p className="text-[13px] font-medium leading-[20px] text-portal-ink">
                                  {zone.name}
                                </p>
                              )}
                              <p className="mt-[3px] text-[11px] font-normal leading-[17px] tabular-nums text-ink-muted">
                                {zone.code}
                              </p>
                            </div>
                          </div>

                          <div className="text-[13px] font-normal leading-[20px] text-[#475569]">
                            {zone.variety}
                          </div>

                          <div className="text-[13px] font-medium leading-[20px] tabular-nums text-portal-ink">
                            {formatAreaVi(zone.areaHa)} ha
                          </div>

                          <div className="text-[13px] font-normal leading-[20px] text-[#475569]">
                            {zone.stage}
                          </div>

                          <div>
                            <span
                              className={`inline-flex h-[26px] items-center justify-center rounded-[13px] px-[12px] text-[11px] font-medium leading-[17px] ${
                                isSuspected
                                  ? 'bg-[#fffbeb] text-[#92400e]'
                                  : 'bg-[#ecfdf5] text-primary-solid'
                              }`}
                            >
                              {zone.healthLabel}
                            </span>
                            <p className="mt-[5px] text-[12px] font-normal leading-[15px] text-ink-muted">
                              {zone.updatedNote}
                            </p>
                          </div>

                          <div>
                            <Link
                              to={ROUTES.zones.withPlot(zone.code)}
                              className="inline-flex h-[36px] w-[180px] items-center gap-[9px] rounded-[6px] border border-mint-soft bg-white px-[11px] text-[11px] font-medium leading-[17px] text-brand-deep transition-colors duration-150 hover:bg-[#f0fdf8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                            >
                              <img
                                src="/assets/members/icon-zone-map-btn.svg"
                                alt=""
                                aria-hidden="true"
                                className="block max-w-none shrink-0"
                              />
                              <span>Xem trên bản đồ</span>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {zones.length > ZONES_PAGE_SIZE && (
                <div className="border-t border-border-subtle bg-white px-[20px] py-[12px]">
                  <PaginationBar
                    compact
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalItems={zones.length}
                    pageSize={ZONES_PAGE_SIZE}
                    itemLabel="khu trồng"
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </section>
          </div>
        );
      }}
    </MemberDetailShell>
  );
}
