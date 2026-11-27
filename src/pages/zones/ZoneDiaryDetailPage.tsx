import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ZoneBreadcrumbs } from '../../components/zones/ZoneBreadcrumbs';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  ACTIVITY_META,
  formatAreaVi,
  getDiaryById,
  getZoneById,
} from '../../data/zonesData';

function formatAudioClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Zones Screen 3 — Chi tiết nhật ký canh tác (Figma node 463:2998).
 */
export function ZoneDiaryDetailPage() {
  const { zoneId, diaryId } = useParams<{ zoneId: string; diaryId: string }>();

  const resolved = useMemo(() => getDiaryById(zoneId, diaryId), [zoneId, diaryId]);
  const fallbackZone = useMemo(() => getZoneById(zoneId), [zoneId]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const { toastMessage, showToast } = useToast(2800);

  const audioDuration = resolved?.diary.audioDurationSec ?? 24;

  useEffect(() => {
    document.title = resolved
      ? `${resolved.diary.code} · Chi tiết nhật ký — CoffeeFed Care`
      : 'Không tìm thấy bản ghi nhật ký — CoffeeFed Care';
  }, [resolved]);

  useEffect(() => {
    setIsPlaying(false);
    setElapsedSec(0);
  }, [zoneId, diaryId]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= audioDuration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, audioDuration]);

  if (!resolved) {
    const backTarget = fallbackZone ? ROUTES.zones.detail(fallbackZone.id) : ROUTES.zones.list;
    const backLabel = fallbackZone ? `Quay lại ${fallbackZone.shortLabel}` : 'Quay lại bản đồ khu trồng';
    return (
      <PortalLayout activeNav="zones" canvas="slate">
        <main className="mx-auto w-full max-w-[1180px] px-4 py-[28px] lg:px-[28px]">
          <ZoneBreadcrumbs
            items={[
              { label: 'Không gian quản lý', to: ROUTES.dashboard },
              { label: 'Bản đồ & giám sát', to: ROUTES.zones.list },
              { label: 'Không tìm thấy bản ghi' },
            ]}
          />
          <Link
            to={backTarget}
            className="inline-flex h-[28px] items-center gap-[9px] rounded-[4px] text-[12px] font-medium leading-[1.45] text-ink-muted transition-colors duration-150 hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/zones/icon-back.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>{backLabel}</span>
          </Link>

          <div className="mt-6 rounded-[12px] border border-border-subtle bg-white p-10 text-center">
            <h1 className="text-[20px] font-semibold text-portal-ink">
              Không tìm thấy nhật ký canh tác ({diaryId ?? 'N/A'})
            </h1>
            <p className="mt-2 text-[13px] text-ink-muted">
              Bản ghi nhật ký không tồn tại hoặc đã bị thu hồi quyền chia sẻ.
            </p>
            <Link
              to={backTarget}
              className="mt-5 inline-flex h-[38px] items-center rounded-[7px] bg-primary-solid px-5 text-[12px] font-medium text-white hover:bg-brand-deep active:bg-brand-deep"
            >
              {backLabel}
            </Link>
          </div>
        </main>
      </PortalLayout>
    );
  }

  const { zone, diary } = resolved;
  const actMeta = ACTIVITY_META[diary.activityType];
  const progressPct = Math.min(100, Math.max(2, (elapsedSec / audioDuration) * 100));

  const handleExportRecord = () => {
    const content = [
      `BẢN GHI NHẬT KÝ CANH TÁC — COFFEEFED CARE`,
      `Mã bản ghi: ${diary.code}`,
      `Thời gian ghi nhận: ${diary.timeLabel}, ngày ${diary.dateLabel}`,
      `Thành viên: ${diary.memberName} (${diary.memberCode})`,
      `Khu trồng / Lô đất: ${zone.fullName} (${zone.location})`,
      `Cây trồng: Cà phê ${zone.variety} (${zone.seasonLabel})`,
      `Hoạt động: ${diary.activityLabel}`,
      `Diện tích thực hiện: ${formatAreaVi(diary.appliedAreaHa)} ha`,
      `Trạng thái chia sẻ: ${diary.isShared ? 'Đã chia sẻ với HTX' : 'Chưa chia sẻ'}`,
      ``,
      `NỘI DUNG:`,
      ...(diary.isShared
        ? diary.transcriptLines
        : ['Thành viên chưa chia sẻ nội dung chi tiết cho bản ghi này.']),
      ``,
      `THÔNG SỐ GHI NHẬN:`,
      ...diary.specs.map((s) => `- ${s.label}: ${s.value}`),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${diary.code.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất bản ghi ${diary.code}`);
  };

  return (
    <PortalLayout activeNav="zones" canvas="slate">
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[20px] pb-[28px] lg:px-[28px]">
        <ZoneBreadcrumbs
          items={[
            { label: 'Không gian quản lý', to: ROUTES.dashboard },
            { label: 'Bản đồ & giám sát', to: ROUTES.zones.list },
            { label: `${zone.shortLabel} · Nhật ký & Thống kê`, to: ROUTES.zones.detail(zone.id) },
            { label: 'Chi tiết nhật ký canh tác' },
          ]}
        />

        {/* Back Link */}
        <Link
          to={ROUTES.zones.detail(zone.id)}
          className="inline-flex h-[28px] items-center gap-[9px] rounded-[4px] text-[12px] font-medium leading-[1.45] text-ink-muted transition-colors duration-150 hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
        >
          <img
            src="/assets/zones/icon-back.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none"
          />
          <span>Quay lại nhật ký</span>
        </Link>

        {/* Title & Export Row */}
        <header className="mt-[12px] flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[24px] font-bold leading-[1.35] text-portal-ink">
              Chi tiết nhật ký canh tác
            </h1>
            <p className="mt-[6px] text-[13px] font-normal leading-[1.45] text-ink-muted">
              {diary.code} &nbsp;·&nbsp; Ghi nhận lúc {diary.timeLabel}, ngày {diary.dateLabel}
            </p>
            <div className="mt-[12px] flex flex-wrap items-center gap-[12px]">
              <span
                className={`inline-flex h-[26px] items-center rounded-[5px] px-[10px] text-[11px] font-medium ${actMeta.bg} ${actMeta.text}`}
              >
                {actMeta.label}
              </span>
              <span
                className={`inline-flex h-[26px] items-center rounded-[5px] px-[10px] text-[11px] font-medium ${
                  diary.isShared
                    ? 'bg-[#cffafe] text-[#0e7490]'
                    : 'bg-[#f1f5f9] text-[#475569]'
                }`}
              >
                {diary.isShared ? 'Đã chia sẻ với HTX' : 'Chưa chia sẻ chi tiết'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportRecord}
            className="inline-flex h-[38px] w-[157px] shrink-0 cursor-pointer items-center justify-center gap-[9px] rounded-[7px] border border-border-subtle bg-white px-[13px] text-[12px] font-medium text-portal-ink transition-colors hover:border-border-control hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            <img
              src="/assets/zones/icon-download-dark.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none shrink-0"
            />
            <span>Xuất bản ghi</span>
          </button>
        </header>

        {/* Card 1: Thông tin hoạt động */}
        <section
          aria-label="Thông tin hoạt động"
          className="mt-[20px] rounded-[10px] border border-border-subtle bg-white px-[23px] pb-[20px] pt-[17px]"
        >
          <h2 className="text-[16px] font-semibold leading-[1.45] text-portal-ink">
            Thông tin hoạt động
          </h2>
          <p className="mt-[2px] text-[12px] font-normal leading-[1.45] text-ink-muted">
            Nhật ký do thành viên ghi nhận và xác nhận nội dung.
          </p>

          <div className="my-[15px] h-px w-full bg-[#e2e8f0]" />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[12px] font-normal text-ink-muted">Thành viên</p>
              {diary.memberId ? (
                <Link
                  to={ROUTES.members.profile(diary.memberId)}
                  className="mt-[5px] inline-block text-[16px] font-semibold leading-[1.45] text-portal-ink hover:text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                >
                  {diary.memberName}
                </Link>
              ) : (
                <p className="mt-[5px] text-[16px] font-semibold leading-[1.45] text-portal-ink">
                  {diary.memberName}
                </p>
              )}
              <p className="mt-[4px] text-[11px] font-normal text-ink-muted">
                Mã thành viên: {diary.memberCode}
              </p>
            </div>

            <div>
              <p className="text-[12px] font-normal text-ink-muted">Khu trồng / Lô đất</p>
              <Link
                to={ROUTES.zones.withPlot(zone.id)}
                className="mt-[5px] inline-block text-[16px] font-semibold leading-[1.45] text-portal-ink hover:text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
              >
                {zone.fullName}
              </Link>
              <p className="mt-[4px] text-[11px] font-normal text-ink-muted">{zone.location}</p>
            </div>

            <div>
              <p className="text-[12px] font-normal text-ink-muted">Cây trồng</p>
              <p className="mt-[5px] text-[16px] font-semibold leading-[1.45] text-portal-ink">
                Cà phê {zone.variety}
              </p>
              <p className="mt-[4px] text-[11px] font-normal text-ink-muted">
                {zone.seasonLabel}
              </p>
            </div>

            <div>
              <p className="text-[12px] font-normal text-ink-muted">Diện tích thực hiện</p>
              <p className="mt-[5px] text-[16px] font-semibold leading-[1.45] text-portal-ink">
                {formatAreaVi(diary.appliedAreaHa)} ha
              </p>
              <p className="mt-[4px] text-[11px] font-normal text-ink-muted">
                {diary.appliedScopeLabel}
              </p>
            </div>
          </div>

          {/* Record Source Strip */}
          <div className="mt-[18px] flex flex-wrap items-center justify-between gap-3 rounded-[6px] bg-canvas px-[12px] py-[8px]">
            <div className="flex flex-wrap items-center gap-x-[24px] gap-y-2">
              <span className="inline-flex items-center gap-[9px] text-[12px] font-medium text-primary-solid">
                <img
                  src={
                    diary.recordMethod === 'voice'
                      ? '/assets/zones/icon-mic-detail.svg'
                      : '/assets/zones/icon-pen.svg'
                  }
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none shrink-0"
                />
                <span>
                  {diary.recordMethod === 'voice' ? 'Ghi bằng giọng nói' : 'Nhập tay trực tiếp'}
                </span>
              </span>

              <span className="inline-flex items-center gap-[8px] text-[12px] font-normal text-ink-muted">
                <img
                  src="/assets/zones/icon-check-green.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none shrink-0"
                />
                <span>{diary.confirmationText}</span>
              </span>
            </div>

            <span className="text-[11px] font-normal text-ink-muted">
              Cập nhật: {diary.updatedAtLabel}
            </span>
          </div>
        </section>

        {/* Card 2: Nội dung canh tác */}
        <section
          aria-label="Nội dung canh tác"
          className="mt-[20px] rounded-[10px] border border-border-subtle bg-white px-[23px] pb-[24px] pt-[17px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold leading-[1.45] text-portal-ink">
              Nội dung canh tác
            </h2>
            <span
              className={`inline-flex h-[26px] items-center rounded-[5px] px-[10px] text-[11px] font-medium ${
                diary.isShared
                  ? 'bg-[#ecfdf5] text-primary-solid'
                  : 'bg-[#f1f5f9] text-[#475569]'
              }`}
            >
              {diary.isShared ? 'Được phép xem' : 'Hạn chế quyền xem'}
            </span>
          </div>

          <div className="mt-[18px] grid grid-cols-1 gap-7 lg:grid-cols-[1.35fr_1fr] lg:gap-0">
            {/* Left: Transcript & Audio Player */}
            <div className="lg:border-r lg:border-border-subtle lg:pr-[28px]">
              {!diary.isShared ? (
                <div className="rounded-[8px] border border-dashed border-border-control bg-canvas p-5">
                  <p className="text-[13px] font-semibold text-[#334155]">
                    Nội dung chi tiết chưa được chia sẻ
                  </p>
                  <p className="mt-1.5 text-[12px] leading-[1.5] text-ink-muted">
                    Thành viên hiện chỉ chia sẻ trạng thái hoạt động tổng hợp với HTX. Khi thành
                    viên bật chia sẻ chi tiết trong ứng dụng di động, bản ghi văn bản và âm thanh
                    sẽ hiển thị tại đây.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
                    {diary.recordMethod === 'voice'
                      ? 'BẢN GHI ĐƯỢC CHUYỂN TỪ GIỌNG NÓI'
                      : 'NỘI DUNG GHI NHẬN TỪ THÀNH VIÊN'}
                  </p>

                  <div className="mt-[12px] space-y-1 text-[14px] font-normal leading-[1.55] text-portal-ink">
                    {diary.transcriptLines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>

                  {diary.recordMethod === 'voice' && diary.audioDurationSec && (
                    <div className="mt-[22px] flex h-[70px] items-center gap-[15px] rounded-[8px] bg-canvas px-[14px]">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label={isPlaying ? 'Tạm dừng bản ghi âm' : 'Phát bản ghi âm gốc'}
                        className="flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-mint-soft transition-colors hover:bg-[#a7f3d0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                      >
                        {isPlaying ? (
                          <span className="flex items-center gap-[3px]" aria-hidden="true">
                            <span className="h-[12px] w-[3px] rounded-full bg-brand-deep" />
                            <span className="h-[12px] w-[3px] rounded-full bg-brand-deep" />
                          </span>
                        ) : (
                          <img
                            src="/assets/zones/icon-play.svg"
                            alt=""
                            aria-hidden="true"
                            className="block max-w-none pl-[2px]"
                          />
                        )}
                      </button>

                      <div className="shrink-0">
                        <p className="text-[12px] font-medium text-portal-ink">Bản ghi âm gốc</p>
                        <p className="mt-[2px] text-[11px] tabular-nums text-ink-muted">
                          {formatAudioClock(elapsedSec)} / {formatAudioClock(audioDuration)}
                        </p>
                      </div>

                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label="Tiến trình phát âm thanh"
                        aria-valuemin={0}
                        aria-valuemax={audioDuration}
                        aria-valuenow={elapsedSec}
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                          setElapsedSec(Math.round(ratio * audioDuration));
                        }}
                        className="relative ml-2 h-[6px] flex-1 cursor-pointer rounded-full bg-[#cbd5e1]"
                      >
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-200 ease-[var(--ease-out-expo)]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right: Thông số ghi nhận */}
            <div className="lg:pl-[27px]">
              <h3 className="text-[13px] font-semibold text-portal-ink">Thông số ghi nhận</h3>
              <dl className="mt-[14px] divide-y divide-[#f1f5f9]">
                {diary.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-4 py-[10px] first:pt-0 last:pb-0"
                  >
                    <dt className="text-[12px] font-normal text-ink-muted">{spec.label}</dt>
                    <dd className="text-right text-[13px] font-semibold text-portal-ink">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Bottom 2-Column Row: Quyền chia sẻ & Lịch sử bản ghi */}
        <div className="mt-[20px] grid grid-cols-1 gap-[20px] lg:grid-cols-2">
          {/* Left Card: Quyền chia sẻ dữ liệu */}
          <section
            aria-label="Quyền chia sẻ dữ liệu"
            className="flex min-h-[168px] flex-col justify-between rounded-[10px] border border-[#ccfbf1] bg-[#f0fdfa] p-[19px]"
          >
            <div>
              <div className="flex items-center gap-[11px]">
                <img
                  src="/assets/zones/icon-lock-green.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none shrink-0"
                />
                <h2 className="text-[14px] font-semibold text-portal-ink">
                  Quyền chia sẻ dữ liệu
                </h2>
              </div>
              <p className="mt-[12px] text-[12px] font-normal leading-[1.55] text-ink-muted">
                {diary.isShared
                  ? 'Thành viên cho phép Quản lý HTX xem nội dung hoạt động, thông số canh tác và bản ghi âm gốc.'
                  : 'Thành viên giới hạn quyền xem chi tiết, chỉ hiển thị thông tin tóm tắt phục vụ thống kê tổng hợp.'}
              </p>
            </div>

            <p className="mt-[16px] text-[11px] font-medium text-primary-solid">
              Chỉ sử dụng trong phạm vi quản lý sản xuất của HTX.
            </p>
          </section>

          {/* Right Card: Lịch sử bản ghi */}
          <section
            aria-label="Lịch sử bản ghi"
            className="flex min-h-[168px] flex-col justify-between rounded-[10px] border border-border-subtle bg-white p-[19px]"
          >
            <div>
              <h2 className="text-[14px] font-semibold text-portal-ink">Lịch sử bản ghi</h2>
              <ul className="mt-[14px] space-y-[14px]">
                {diary.history.map((ev, idx) => (
                  <li key={idx} className="flex items-center gap-[13px]">
                    <span
                      aria-hidden="true"
                      className={`h-[7px] w-[7px] shrink-0 rounded-[3px] ${
                        ev.tone === 'emerald' ? 'bg-primary' : 'bg-[#94a3b8]'
                      }`}
                    />
                    <span className="w-[46px] shrink-0 text-[12px] font-semibold tabular-nums text-portal-ink">
                      {ev.time}
                    </span>
                    <span className="text-[12px] font-normal text-ink-muted">{ev.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-[16px] pl-[20px] text-[12px] font-normal text-ink-muted">
              {diary.dateLabel} · {diary.memberName}
            </p>
          </section>
        </div>

        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 rounded-[8px] bg-brand-deep px-4 py-2.5 text-[12px] font-medium text-white shadow-lg"
          >
            {toastMessage}
          </div>
        )}
      </main>
    </PortalLayout>
  );
}
