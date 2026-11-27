import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { OutbreakMapCard } from '../../components/alerts/OutbreakMapCard';
import { AlertOperationsPanel } from '../../components/alerts/AlertOperationsPanel';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  addAlertNoteInStore,
  dispatchAlertBroadcastInStore,
  formatDecimalVi,
  getFollowUpLabel,
  getSeveritySentenceLabel,
  getStatusLabel,
  loadAlerts,
  updateAlertStatusInStore,
  updateFarmerFollowUpInStore,
  type BroadcastChannel,
  type DiseaseAlertRecord,
  type FarmerFollowUpStatus,
} from '../../data/alertsData';

/**
 * HTX Portal — Chi tiết cảnh báo dịch bệnh (Figma node 463:2356, 1440×1024).
 * Dynamically renders any :alertId from alertsData store (no hardcoded CB-014 text).
 */
export function DiseaseAlertDetailPage() {
  const { alertId } = useParams<{ alertId: string }>();
  const [alerts, setAlerts] = useState<DiseaseAlertRecord[]>(() => loadAlerts());
  const [showAllFarmers, setShowAllFarmers] = useState(false);
  const { toastMessage, showToast, clearToast } = useToast(3500);

  const decodedId = alertId ? decodeURIComponent(alertId).trim().toUpperCase() : '';
  const alert = alerts.find(
    (item) => item.id.toUpperCase() === decodedId || item.code.toUpperCase() === decodedId,
  );

  useEffect(() => {
    if (alert) {
      document.title = `${alert.code} · ${alert.title} — CoffeeFed Care`;
    } else {
      document.title = 'Không tìm thấy cảnh báo — CoffeeFed Care';
    }
  }, [alert]);

  if (!alert) {
    return (
      <PortalLayout activeNav="alerts" canvas="slate">
        <main className="mx-auto w-full max-w-[1180px] px-4 pt-[28px] pb-[32px] lg:px-[32px]">
          <Link
            to={ROUTES.alerts.list}
            className="inline-flex items-center gap-2 text-[14px] font-medium leading-[20px] text-primary-solid hover:underline"
          >
            <span>{'←\u00A0\u00A0Danh sách cảnh báo'}</span>
          </Link>

          <section className="mt-6 rounded-[12px] border border-border-subtle bg-white p-8 text-center">
            <h1 className="text-[24px] font-bold text-portal-ink">
              Không tìm thấy cảnh báo dịch bệnh
            </h1>
            <p className="mt-2 text-[14px] text-ink-muted">
              Mã cảnh báo <strong className="text-portal-ink">{alertId ?? 'không xác định'}</strong>{' '}
              không tồn tại hoặc đã bị gỡ khỏi hệ thống.
            </p>
            <div className="mt-5">
              <Link
                to={ROUTES.alerts.list}
                className="inline-flex h-[38px] items-center rounded-[8px] bg-primary-solid px-5 text-[14px] font-medium text-white hover:bg-brand-deep"
              >
                Quay lại Danh sách cảnh báo
              </Link>
            </div>
          </section>
        </main>
      </PortalLayout>
    );
  }

  const handleToggleAlertStatus = () => {
    const nextStatus = alert.status === 'active' ? 'expired' : 'active';
    const updated = updateAlertStatusInStore(alert.id, nextStatus);
    setAlerts(updated);
    showToast(
      nextStatus === 'expired'
        ? `Đã đóng cảnh báo ${alert.code} (Hết hạn).`
        : `Đã kích hoạt lại cảnh báo ${alert.code} (Đang hiệu lực).`,
    );
  };

  const handleExportReport = () => {
    const lines = [
      `BÁO CÁO CẢNH BÁO DỊCH BỆNH - ${alert.code}`,
      `Tên cảnh báo: ${alert.title}`,
      `Mức độ: ${getSeveritySentenceLabel(alert.severity)} | Trạng thái: ${getStatusLabel(alert.status)}`,
      `Phạm vi: ${alert.affectedHouseholds} hộ nông dân | ${alert.radiusKm} km · ${alert.areaHa} ha`,
      `Vùng trồng: ${alert.zoneLabel} (${alert.zoneId})`,
      `Nguồn: ${alert.source} | Hiệu lực: ${alert.validRange}`,
      `Tóm tắt: ${alert.summary}`,
      '',
      'KHUYẾN NGHỊ XỬ LÝ:',
      ...alert.recommendations.map((r) => `${r.step}. ${r.title}: ${r.description}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bao-cao-${alert.code.toLowerCase()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất báo cáo chi tiết cho ${alert.code}.`);
  };

  const handleAddNote = (actionTitle: string, noteText: string) => {
    const updated = addAlertNoteInStore(alert.id, actionTitle, noteText);
    setAlerts(updated);
    showToast('Đã lưu ghi chú xử lý vào nhật ký cảnh báo.');
  };

  const handleSendBroadcast = (
    channel: BroadcastChannel,
    message: string,
    targetLabel: string,
  ) => {
    const updated = dispatchAlertBroadcastInStore(alert.id, channel, message, targetLabel);
    setAlerts(updated);
    showToast(`Đã phát thông báo tới ${alert.affectedHouseholds} hộ nông dân.`);
  };

  const handleFarmerFollowUpChange = (
    farmerId: string,
    nextStatus: FarmerFollowUpStatus,
  ) => {
    const updated = updateFarmerFollowUpInStore(alert.id, farmerId, nextStatus);
    setAlerts(updated);
    showToast('Đã cập nhật trạng thái theo dõi hộ nông dân.');
  };

  const summaryBannerTheme =
    alert.status === 'expired'
      ? 'border-border-subtle bg-canvas'
      : alert.severity === 'high'
        ? 'border-[#fecaca] bg-[#fef2f2]'
        : alert.severity === 'medium'
          ? 'border-[#fde68a] bg-[#fffbeb]'
          : 'border-[#bfdbfe] bg-[#eff6ff]';

  const summaryAccentColor =
    alert.status === 'expired'
      ? 'text-[#475569]'
      : alert.severity === 'high'
        ? 'text-[#b91c1c]'
        : alert.severity === 'medium'
          ? 'text-[#b45309]'
          : 'text-[#1d4ed8]';

  const displayedFarmers = showAllFarmers
    ? alert.affectedFarmers
    : alert.affectedFarmers.slice(0, 2);

  return (
    <PortalLayout activeNav="alerts" canvas="slate">
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[24px] pb-[32px] lg:px-[32px]">
        {/* Back link */}
        <Link
          to={ROUTES.alerts.list}
          className="inline-flex items-center text-[14px] font-medium leading-[20px] text-primary-solid transition-colors hover:text-brand-deep hover:underline"
        >
          {'←\u00A0\u00A0Danh sách cảnh báo'}
        </Link>

        {/* Page Header (matches Figma 463:2409–463:2412) */}
        <header className="mt-[13px] flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold leading-[41px] tracking-[-0.56px] text-portal-ink">
              Chi tiết cảnh báo dịch bệnh
            </h1>
            <p className="mt-[4px] text-[14px] font-normal leading-[20px] text-ink-muted">
              {`${alert.code}\u00A0\u00A0/\u00A0\u00A0${alert.title}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleAlertStatus}
              className={`inline-flex h-[36px] cursor-pointer items-center justify-center rounded-[8px] border px-[14px] text-[14px] font-medium leading-[20px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-solid ${
                alert.status === 'active'
                  ? 'border-[#fecaca] bg-white text-[#b91c1c] hover:bg-[#fef2f2]'
                  : 'border-[#a7f3d0] bg-[#ecfdf5] text-primary-solid hover:bg-mint-soft'
              }`}
            >
              {alert.status === 'active' ? 'Đóng cảnh báo' : 'Kích hoạt lại'}
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex h-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-white px-[14px] text-[14px] font-medium leading-[20px] text-[#334155] transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-solid disabled:cursor-not-allowed disabled:opacity-50"
            >
              Xuất báo cáo
            </button>
          </div>
        </header>

        {/* Action Toast */}
        {toastMessage && (
          <div
            role="status"
            className="mt-3 flex items-center justify-between rounded-[8px] border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-2 text-[13px] font-medium text-brand-deep"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={clearToast}
              className="cursor-pointer text-[12px] text-primary-solid hover:underline"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Alert Summary Banner (matches Figma 463:2413) */}
        <section
          aria-label="Tóm tắt cảnh báo"
          className={`mt-[18px] rounded-[12px] border px-[21px] py-[15px] ${summaryBannerTheme}`}
        >
          <h2 className="text-[24px] font-bold leading-[32px] tracking-[-0.44px] text-portal-ink">
            {alert.title}
          </h2>
          <p
            className={`mt-[5px] text-[14px] font-semibold leading-[20px] ${summaryAccentColor}`}
          >
            {`${getSeveritySentenceLabel(alert.severity)}\u00A0\u00A0•\u00A0\u00A0${getStatusLabel(alert.status)}`}
          </p>
          <p className="mt-[11px] text-[14px] font-normal leading-[20px] text-[#475569]">
            {alert.summary}
          </p>
        </section>

        {/* 4-Column Scope Info Card (matches Figma 463:2417) */}
        <section
          aria-label="Thông tin phạm vi"
          className="mt-[16px] grid grid-cols-1 gap-4 rounded-[12px] border border-border-subtle bg-white px-[21px] py-[14px] sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <p className="text-[11px] font-medium leading-[16px] text-ink-muted">
              PHẠM VI ẢNH HƯỞNG
            </p>
            <p className="mt-[9px] text-[18px] font-semibold leading-[26px] text-portal-ink">
              {alert.affectedHouseholds} hộ nông dân
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium leading-[16px] text-ink-muted">
              BÁN KÍNH CẢNH BÁO
            </p>
            <p className="mt-[9px] text-[18px] font-semibold leading-[26px] text-portal-ink">
              {alert.radiusKm} km · {alert.areaHa} ha
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium leading-[16px] text-ink-muted">
              NGUỒN CẢNH BÁO
            </p>
            <p className="mt-[9px] text-[18px] font-semibold leading-[26px] text-portal-ink">
              {alert.source}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium leading-[16px] text-ink-muted">
              THỜI GIAN HIỆU LỰC
            </p>
            <p className="mt-[9px] text-[18px] font-semibold leading-[26px] text-portal-ink">
              {alert.validRange}
            </p>
          </div>
        </section>

        {/* Map + Recommendations Row (matches Figma 463:2426 & 463:2456) */}
        <div className="mt-[16px] grid grid-cols-1 gap-[16px] lg:grid-cols-12">
          <div className="lg:col-span-7">
            <OutbreakMapCard mode="detail" alerts={alerts} focusedAlert={alert} />
          </div>

          <section
            aria-label="Khuyến nghị xử lý"
            className="flex flex-col justify-between rounded-[12px] border border-border-subtle bg-white px-[19px] py-[14px] lg:col-span-5"
          >
            <div>
              <h2 className="text-[18px] font-semibold leading-[26px] text-portal-ink">
                Khuyến nghị xử lý
              </h2>

              <ol className="mt-[17px] space-y-[16px]">
                {alert.recommendations.map((rec) => (
                  <li key={rec.step} className="flex items-start gap-[12px]">
                    <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[12px] bg-[#ecfdf5] text-[12px] font-semibold leading-[17px] text-primary-solid">
                      {rec.step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold leading-[20px] text-portal-ink">
                        {rec.title}
                      </p>
                      <p className="mt-[2px] text-[13px] font-normal leading-[19px] text-ink-muted">
                        {rec.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-4 border-t border-[#f1f5f9] pt-3">
              <Link
                to={ROUTES.knowledge.article(alert.guideId)}
                className="inline-flex items-center text-[13px] font-medium text-primary-solid hover:underline"
              >
                {'Xem phác đồ chi tiết trong Thư viện tri thức\u00A0\u00A0→'}
              </Link>
            </div>
          </section>
        </div>

        {/* Affected Farmers Card (matches Figma 463:2470) */}
        <section
          aria-label="Hộ nông dân trong vùng cảnh báo"
          className="mt-[16px] overflow-hidden rounded-[12px] border border-border-subtle bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 px-[19px] py-[13px]">
            <div>
              <h2 className="text-[18px] font-semibold leading-[25px] text-portal-ink">
                Hộ nông dân trong vùng cảnh báo
              </h2>
              <p className="mt-[3px] text-[12px] font-normal leading-[17px] text-ink-muted">
                {alert.affectedHouseholds} hộ · {alert.areaHa} ha vùng canh tác
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAllFarmers((prev) => !prev)}
              className="inline-flex h-[30px] cursor-pointer items-center rounded-[6px] bg-[#ecfdf5] px-[10px] text-[13px] font-medium leading-[18px] text-primary-solid transition-colors hover:bg-mint-soft"
            >
              {showAllFarmers
                ? 'Thu gọn danh sách'
                : `Xem toàn bộ ${alert.affectedHouseholds} hộ\u00A0\u00A0→`}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="h-[30px] bg-canvas text-[12px] font-medium leading-[17px] text-ink-muted">
                  <th className="pl-[20px] pr-3 font-medium">Hộ nông dân</th>
                  <th className="px-3 font-medium">Thôn / khu vực</th>
                  <th className="px-3 font-medium">Diện tích</th>
                  <th className="px-3 font-medium">Khoảng cách tới tâm dịch</th>
                  <th className="pl-3 pr-[20px] font-medium">Theo dõi</th>
                </tr>
              </thead>
              <tbody>
                {displayedFarmers.map((farmer) => {
                  const followColor =
                    farmer.followUpStatus === 'resolved'
                      ? 'text-primary-solid'
                      : 'text-[#92400e]';

                  return (
                    <tr
                      key={farmer.id}
                      className="h-[44px] border-b border-[#f1f5f9] bg-white last:border-b-0"
                    >
                      <td className="pl-[20px] pr-3 text-[13px] font-medium leading-[18px] text-[#334155] whitespace-nowrap">
                        {farmer.memberId ? (
                          <Link
                            to={ROUTES.members.profile(farmer.memberId)}
                            className="hover:text-primary-solid hover:underline"
                          >
                            {farmer.name}
                          </Link>
                        ) : (
                          farmer.name
                        )}
                      </td>
                      <td className="px-3 text-[13px] font-normal leading-[18px] text-[#334155] whitespace-nowrap">
                        {farmer.hamlet}
                      </td>
                      <td className="px-3 text-[13px] font-normal leading-[18px] text-[#334155] whitespace-nowrap">
                        {formatDecimalVi(farmer.areaHa)} ha
                      </td>
                      <td className="px-3 text-[13px] font-normal leading-[18px] text-[#334155] whitespace-nowrap">
                        {formatDecimalVi(farmer.distanceKm)} km
                      </td>
                      <td className="pl-3 pr-[20px] whitespace-nowrap">
                        <select
                          aria-label={`Trạng thái theo dõi hộ ${farmer.name}`}
                          value={farmer.followUpStatus}
                          onChange={(e) =>
                            handleFarmerFollowUpChange(
                              farmer.id,
                              e.target.value as FarmerFollowUpStatus,
                            )
                          }
                          className={`cursor-pointer rounded-[6px] border border-transparent bg-transparent py-1 pr-2 text-[13px] font-normal leading-[18px] hover:border-border-subtle focus:border-primary-solid focus:outline-none ${followColor}`}
                        >
                          <option value="needs_check">
                            {getFollowUpLabel('needs_check')}
                          </option>
                          <option value="monitoring">
                            {getFollowUpLabel('monitoring')}
                          </option>
                          <option value="resolved">
                            {getFollowUpLabel('resolved')}
                          </option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cross-Module Links, Farmer Broadcasts, Action Log */}
        <div className="mt-[16px]">
          <AlertOperationsPanel
            alert={alert}
            onAddNote={handleAddNote}
            onSendBroadcast={handleSendBroadcast}
          />
        </div>
      </main>
    </PortalLayout>
  );
}
