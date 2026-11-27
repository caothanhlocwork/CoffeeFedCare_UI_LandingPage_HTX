import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import {
  getChannelLabel,
  type BroadcastChannel,
  type DiseaseAlertRecord,
} from '../../data/alertsData';

interface AlertOperationsPanelProps {
  alert: DiseaseAlertRecord;
  onAddNote: (actionTitle: string, noteText: string) => void;
  onSendBroadcast: (
    channel: BroadcastChannel,
    message: string,
    targetLabel: string,
  ) => void;
}

export function AlertOperationsPanel({
  alert,
  onAddNote,
  onSendBroadcast,
}: AlertOperationsPanelProps) {
  const [channel, setChannel] = useState<BroadcastChannel>('app');
  const [targetLabel, setTargetLabel] = useState(
    `${alert.affectedHouseholds} hộ vùng ${alert.regionName} (bán kính ${alert.radiusKm} km)`,
  );
  const [broadcastMessage, setBroadcastMessage] = useState(
    `[Cảnh báo ${alert.code}] ${alert.diseaseName} tại ${alert.regionName}. Đề nghị bà con kiểm tra vườn và thực hiện: ${alert.recommendations[1]?.description ?? 'theo dõi sát theo hướng dẫn HTX'}.`,
  );

  const [actionTitle, setActionTitle] = useState('');
  const [noteText, setNoteText] = useState('');

  const handleBroadcastSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;
    onSendBroadcast(channel, broadcastMessage, targetLabel);
  };

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!actionTitle.trim() && !noteText.trim()) return;
    onAddNote(
      actionTitle.trim() || 'Ghi chú kiểm tra thực địa',
      noteText.trim(),
    );
    setActionTitle('');
    setNoteText('');
  };

  return (
    <div className="space-y-4">
      {/* Cross-module quick links */}
      <section
        aria-label="Liên kết hồ sơ liên quan"
        className="rounded-[12px] border border-border-subtle bg-white p-[20px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold leading-[24px] text-portal-ink">
              Hồ sơ & tài liệu liên quan
            </h2>
            <p className="text-[13px] font-normal leading-[19px] text-ink-muted">
              Truy cập nhanh vùng canh tác, kết quả kiểm tra sức khỏe và phác đồ xử lý chuẩn.
            </p>
          </div>
          <span className="rounded-[6px] bg-canvas px-2.5 py-1 text-[12px] font-medium text-[#475569]">
            Mã vùng: {alert.zoneId}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-[10px] border border-border-subtle bg-canvas p-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                VÙNG CANH TÁC
              </p>
              <p className="mt-1 text-[14px] font-semibold text-portal-ink">
                {alert.zoneLabel}
              </p>
              <p className="mt-1 text-[12px] text-ink-muted">
                {alert.affectedHouseholds} hộ · {alert.areaHa} ha vùng nguy cơ
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Link
                to={ROUTES.zones.detail(alert.zoneId)}
                className="text-[13px] font-medium text-primary-solid hover:underline"
              >
                Chi tiết vùng →
              </Link>
              <Link
                to={ROUTES.zones.withPlot(alert.zoneId)}
                className="text-[13px] font-medium text-[#475569] hover:text-primary-solid hover:underline"
              >
                Mở bản đồ GIS
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[10px] border border-border-subtle bg-canvas p-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                THƯ VIỆN TRI THỨC
              </p>
              <p className="mt-1 text-[14px] font-semibold text-portal-ink">
                {alert.guideTitle}
              </p>
              <p className="mt-1 text-[12px] text-ink-muted">
                Phác đồ khuyến nghị cho {alert.diseaseName}
              </p>
            </div>
            <div className="mt-3">
              <Link
                to={ROUTES.knowledge.article(alert.guideId)}
                className="text-[13px] font-medium text-primary-solid hover:underline"
              >
                Xem hướng dẫn xử lý →
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[10px] border border-border-subtle bg-canvas p-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                KIỂM TRA SỨC KHỎE
              </p>
              <p className="mt-1 text-[14px] font-semibold text-portal-ink">
                {alert.checkId ? `Phiếu kiểm tra ${alert.checkId}` : 'Lịch sử sàng lọc vùng'}
              </p>
              <p className="mt-1 text-[12px] text-ink-muted">
                {alert.checkId
                  ? 'Đối chiếu mẫu ảnh lá & chẩn đoán AI gốc'
                  : 'Xem tất cả lượt kiểm tra tại vùng này'}
              </p>
            </div>
            <div className="mt-3">
              <Link
                to={
                  alert.checkId
                    ? ROUTES.healthChecks.detail(alert.checkId)
                    : ROUTES.healthChecks.forZone(alert.zoneId)
                }
                className="text-[13px] font-medium text-primary-solid hover:underline"
              >
                {alert.checkId ? `Mở phiếu ${alert.checkId} →` : 'Xem kiểm tra vùng →'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Broadcast + Action Log */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Broadcast Advisory to Affected Farmers */}
        <section
          aria-label="Phát thông báo khuyến cáo tới nông dân"
          className="rounded-[12px] border border-border-subtle bg-white p-[20px] lg:col-span-6"
        >
          <h2 className="text-[16px] font-semibold leading-[24px] text-portal-ink">
            Phát khuyến cáo tới hộ nông dân
          </h2>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            Gửi thông báo trực tiếp tới các hộ trong phạm vi cảnh báo {alert.code}.
          </p>

          <form onSubmit={handleBroadcastSubmit} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="broadcast-channel"
                  className="block text-[12px] font-medium text-[#475569]"
                >
                  Kênh gửi
                </label>
                <select
                  id="broadcast-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as BroadcastChannel)}
                  className="mt-1 h-[36px] w-full rounded-[8px] border border-border-subtle bg-white px-3 text-[13px] text-portal-ink focus:border-primary-solid focus:outline-none"
                >
                  <option value="app">App CoffeeFed</option>
                  <option value="zalo">Zalo HTX</option>
                  <option value="sms">SMS khẩn cấp</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="broadcast-target"
                  className="block text-[12px] font-medium text-[#475569]"
                >
                  Đối tượng nhận
                </label>
                <input
                  id="broadcast-target"
                  type="text"
                  value={targetLabel}
                  onChange={(e) => setTargetLabel(e.target.value)}
                  className="mt-1 h-[36px] w-full rounded-[8px] border border-border-subtle bg-white px-3 text-[13px] text-portal-ink focus:border-primary-solid focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="broadcast-message"
                className="block text-[12px] font-medium text-[#475569]"
              >
                Nội dung thông báo
              </label>
              <textarea
                id="broadcast-message"
                rows={3}
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                className="mt-1 w-full rounded-[8px] border border-border-subtle bg-white p-3 text-[13px] leading-[19px] text-portal-ink focus:border-primary-solid focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[12px] text-ink-muted">
                Đã phát {alert.notifications.length} đợt thông báo
              </span>
              <button
                type="submit"
                className="inline-flex h-[36px] cursor-pointer items-center rounded-[8px] bg-primary-solid px-4 text-[13px] font-medium text-white transition-colors hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-solid disabled:cursor-not-allowed disabled:opacity-50"
              >
                Gửi thông báo tới {alert.affectedHouseholds} hộ
              </button>
            </div>
          </form>

          {/* Notification Dispatch History */}
          <div className="mt-5 border-t border-[#f1f5f9] pt-4">
            <h3 className="text-[13px] font-semibold text-portal-ink">
              Lịch sử thông báo đã gửi
            </h3>
            {alert.notifications.length === 0 ? (
              <p className="mt-2 text-[13px] text-ink-muted">
                Chưa có đợt phát thông báo nào cho cảnh báo này.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2.5">
                {alert.notifications.map((nt) => (
                  <li
                    key={nt.id}
                    className="rounded-[8px] border border-border-subtle bg-canvas p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-portal-ink">
                        <span className="rounded-[4px] bg-[#ecfdf5] px-1.5 py-0.5 text-[11px] font-medium text-primary-solid">
                          {getChannelLabel(nt.channel)}
                        </span>
                        <span>{nt.targetLabel}</span>
                      </span>
                      <span className="text-[11px] text-ink-muted">{nt.sentAt}</span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-[18px] text-[#334155]">
                      {nt.message}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-primary-solid">
                      {nt.deliveryRate}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Action Log & Inspection Notes */}
        <section
          aria-label="Nhật ký xử lý và ghi chú thực địa"
          className="rounded-[12px] border border-border-subtle bg-white p-[20px] lg:col-span-6"
        >
          <h2 className="text-[16px] font-semibold leading-[24px] text-portal-ink">
            Nhật ký xử lý & phản hồi
          </h2>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            Ghi nhận tiến độ kiểm tra thực địa, kết quả phun phòng và đóng cảnh báo.
          </p>

          <form onSubmit={handleNoteSubmit} className="mt-4 space-y-2.5">
            <input
              type="text"
              value={actionTitle}
              onChange={(e) => setActionTitle(e.target.value)}
              placeholder="Tiêu đề hoạt động (vd: Đã kiểm tra 12 hộ Thôn 2)"
              aria-label="Tiêu đề hoạt động xử lý"
              className="h-[36px] w-full rounded-[8px] border border-border-subtle bg-white px-3 text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-primary-solid focus:outline-none"
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Ghi chú chi tiết của cán bộ kỹ thuật..."
                aria-label="Ghi chú chi tiết"
                className="h-[36px] flex-1 rounded-[8px] border border-border-subtle bg-white px-3 text-[13px] text-portal-ink placeholder:text-ink-muted focus:border-primary-solid focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-canvas px-4 text-[13px] font-medium text-portal-ink transition-colors hover:bg-[#ecfdf5] hover:text-primary-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-solid disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Lưu ghi chú
              </button>
            </div>
          </form>

          <ol className="mt-5 space-y-3 border-t border-[#f1f5f9] pt-4">
            {alert.timeline.map((entry) => {
              const dotColor =
                entry.tone === 'alert'
                  ? 'bg-[#ef4444]'
                  : entry.tone === 'broadcast'
                    ? 'bg-[#0284c7]'
                    : entry.tone === 'resolved'
                      ? 'bg-primary'
                      : 'bg-[#f59e0b]';

              return (
                <li key={entry.id} className="relative flex gap-3">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-portal-ink">
                        {entry.action}
                      </p>
                      <span className="text-[11px] text-ink-muted">{entry.timestamp}</span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-ink-muted">{entry.actor}</p>
                    {entry.note && (
                      <p className="mt-1 rounded-[6px] bg-canvas px-2.5 py-1.5 text-[12px] text-[#334155]">
                        {entry.note}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
