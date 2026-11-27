import { readStorage, readStorageString, writeStorage, writeStorageString } from '../services/storage';

export type AlertSeverity = 'high' | 'medium' | 'low';
export type AlertStatus = 'active' | 'expired';
export type AlertSourceType = 'ai' | 'farmer';
export type FarmerFollowUpStatus = 'needs_check' | 'monitoring' | 'resolved';
export type BroadcastChannel = 'app' | 'sms' | 'zalo';

export interface AlertAffectedFarmer {
  id: string;
  memberId?: string;
  name: string;
  hamlet: string;
  areaHa: number;
  distanceKm: number;
  followUpStatus: FarmerFollowUpStatus;
  phone: string;
}

export interface AlertRecommendationStep {
  step: number;
  title: string;
  description: string;
}

export interface AlertTimelineEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  note?: string;
  tone: 'alert' | 'action' | 'broadcast' | 'resolved';
}

export interface FarmerBroadcastRecord {
  id: string;
  sentAt: string;
  channel: BroadcastChannel;
  recipientCount: number;
  targetLabel: string;
  message: string;
  deliveryRate: string;
}

export interface AlertMapPosition {
  xPct: number;
  yPct: number;
  circleVariant: 'lg' | 'md';
}

export interface DiseaseAlertRecord {
  id: string;
  code: string;
  diseaseName: string;
  title: string;
  severity: AlertSeverity;
  status: AlertStatus;
  regionName: string;
  affectedHouseholds: number;
  radiusKm: number;
  areaHa: number;
  source: string;
  sourceType: AlertSourceType;
  issuedDate: string;
  validRange: string;
  summary: string;
  zoneId: string;
  zoneLabel: string;
  checkId?: string;
  guideId: string;
  guideTitle: string;
  mapPosition: AlertMapPosition;
  recommendations: AlertRecommendationStep[];
  affectedFarmers: AlertAffectedFarmer[];
  timeline: AlertTimelineEntry[];
  notifications: FarmerBroadcastRecord[];
}

export interface FarmerReportPin {
  id: string;
  xPct: number;
  yPct: number;
  label: string;
  linkedAlertId: string;
}

export const FARMER_REPORT_PINS: FarmerReportPin[] = [
  { id: 'FR-1', xPct: 16.5, yPct: 62, label: 'Hộ Thôn 1 báo đốm lá', linkedAlertId: 'CB-014' },
  { id: 'FR-2', xPct: 46.5, yPct: 38, label: 'Hộ Thôn 4 báo rệp sáp', linkedAlertId: 'CB-012' },
  { id: 'FR-3', xPct: 74.5, yPct: 64, label: 'Hộ Hòa Khánh báo thối rễ', linkedAlertId: 'CB-013' },
  { id: 'FR-4', xPct: 85.5, yPct: 37, label: 'Hộ Hòa Xuân báo đốm mắt cua', linkedAlertId: 'CB-011' },
];

const STORAGE_KEY = 'coffeefed_alerts_v1';
const LAST_SYNC_KEY = 'coffeefed_alerts_sync_v1';

export const DEFAULT_ALERTS: DiseaseAlertRecord[] = [
  {
    id: 'CB-014',
    code: 'CB-014',
    diseaseName: 'Gỉ sắt cà phê',
    title: 'Bệnh gỉ sắt trên cây cà phê',
    severity: 'high',
    status: 'active',
    regionName: 'Hòa Phú',
    affectedHouseholds: 28,
    radiusKm: 2,
    areaHa: 86,
    source: 'Hệ thống AI',
    sourceType: 'ai',
    issuedDate: '13/11/2026',
    validRange: '13/11 – 20/11/2026',
    summary:
      'Phát hiện nguy cơ lây lan tại vùng trồng Hòa Phú. Cần ưu tiên kiểm tra 28 hộ trong bán kính 2 km.',
    zoneId: 'LO-A2',
    zoneLabel: 'Lô A2 · Tiểu vùng Hòa Phú',
    checkId: 'HC-2026-001',
    guideId: 'gi-sat-la-ca-phe',
    guideTitle: 'Phác đồ phòng trừ bệnh gỉ sắt lá cà phê (Hemileia vastatrix)',
    mapPosition: { xPct: 29.5, yPct: 48, circleVariant: 'lg' },
    recommendations: [
      {
        step: 1,
        title: 'Kiểm tra vùng nguy cơ',
        description: 'Ưu tiên 28 hộ trong bán kính 2 km.',
      },
      {
        step: 2,
        title: 'Hướng dẫn phòng trừ',
        description: 'Tỉa cành, vệ sinh vườn; xử lý theo cán bộ kỹ thuật.',
      },
      {
        step: 3,
        title: 'Theo dõi diễn biến',
        description: 'Cập nhật tình trạng cây và báo cáo hằng ngày.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-014-1',
        memberId: 'TV-0001',
        name: 'Nguyễn Văn Hùng',
        hamlet: 'Thôn 2, Hòa Phú',
        areaHa: 3.2,
        distanceKm: 0.6,
        followUpStatus: 'needs_check',
        phone: '0912 345 678',
      },
      {
        id: 'F-014-2',
        memberId: 'TV-0002',
        name: 'Trần Thị Lan',
        hamlet: 'Thôn 3, Hòa Phú',
        areaHa: 2.8,
        distanceKm: 1.1,
        followUpStatus: 'monitoring',
        phone: '0987 654 321',
      },
      {
        id: 'F-014-3',
        memberId: 'TV-0003',
        name: 'Lê Văn Minh',
        hamlet: 'Thôn 2, Hòa Phú',
        areaHa: 4.1,
        distanceKm: 1.3,
        followUpStatus: 'needs_check',
        phone: '0903 112 233',
      },
      {
        id: 'F-014-4',
        name: 'Đặng Quốc Bảo',
        hamlet: 'Thôn 1, Hòa Phú',
        areaHa: 2.5,
        distanceKm: 1.6,
        followUpStatus: 'monitoring',
        phone: '0918 441 209',
      },
      {
        id: 'F-014-5',
        name: 'Y Blê Niê',
        hamlet: 'Buôn Kmrơng, Hòa Phú',
        areaHa: 3.6,
        distanceKm: 1.8,
        followUpStatus: 'resolved',
        phone: '0945 772 190',
      },
    ],
    timeline: [
      {
        id: 'TL-014-1',
        timestamp: '13/11/2026 · 08:15',
        actor: 'Hệ thống AI CoffeeFed',
        action: 'Khởi tạo cảnh báo mức độ cao từ phân tích ảnh lá vùng Hòa Phú',
        note: 'Độ tin cậy mô hình 94% trên 14 mẫu chụp tại Lô A2.',
        tone: 'alert',
      },
      {
        id: 'TL-014-2',
        timestamp: '13/11/2026 · 08:25',
        actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
        action: 'Gửi khuyến cáo khẩn qua ứng dụng CoffeeFed tới 28 hộ',
        tone: 'broadcast',
      },
      {
        id: 'TL-014-3',
        timestamp: '13/11/2026 · 09:10',
        actor: 'KS. Trần Minh Tâm',
        action: 'Phân công đội kỹ thuật kiểm tra thực địa tại Thôn 2 và Thôn 3',
        tone: 'action',
      },
    ],
    notifications: [
      {
        id: 'NT-014-1',
        sentAt: '13/11/2026 · 08:25',
        channel: 'app',
        recipientCount: 28,
        targetLabel: '28 hộ trong bán kính 2 km · Hòa Phú',
        message:
          'Cảnh báo Gỉ sắt cà phê mức độ cao tại Hòa Phú. Đề nghị bà con kiểm tra mặt dưới lá và gửi ảnh về HTX trong hôm nay.',
        deliveryRate: '27/28 đã nhận (96%)',
      },
      {
        id: 'NT-014-2',
        sentAt: '13/11/2026 · 08:30',
        channel: 'zalo',
        recipientCount: 28,
        targetLabel: 'Nhóm Zalo Tổ hợp tác Hòa Phú',
        message:
          'Lịch hướng dẫn tỉa cành và phun phòng sinh học lúc 14:00 chiều nay tại nhà văn hóa Thôn 2.',
        deliveryRate: '28/28 đã xem',
      },
    ],
  },
  {
    id: 'CB-013',
    code: 'CB-013',
    diseaseName: 'Thối rễ',
    title: 'Bệnh thối rễ tơ cây cà phê',
    severity: 'high',
    status: 'active',
    regionName: 'Hòa Khánh',
    affectedHouseholds: 20,
    radiusKm: 1.5,
    areaHa: 62,
    source: 'Nông dân báo cáo',
    sourceType: 'farmer',
    issuedDate: '13/11/2026',
    validRange: '13/11 – 19/11/2026',
    summary:
      'Ghi nhận 6 vườn có hiện tượng vàng lá, thối rễ tơ sau đợt mưa kéo dài tại Hòa Khánh. Cần kiểm tra thoát nước cho 20 hộ lân cận.',
    zoneId: 'KT-0003',
    zoneLabel: 'Khu vực KT-0003 · Hòa Khánh',
    checkId: 'KT-0128',
    guideId: 'cai-tao-dat-va-can-bang-ph',
    guideTitle: 'Cải tạo đất, thoát nước và phục hồi bộ rễ cà phê',
    mapPosition: { xPct: 63.8, yPct: 52, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Khơi thông rãnh thoát nước',
        description: 'Kiểm tra ngay các lô đất trũng thuộc 20 hộ khu vực Hòa Khánh.',
      },
      {
        step: 2,
        title: 'Xử lý chế phẩm Trichoderma',
        description: 'Bổ sung nấm đối kháng quanh vùng rễ tơ theo hướng dẫn kỹ thuật.',
      },
      {
        step: 3,
        title: 'Cách ly cây bệnh nặng',
        description: 'Đào rãnh ngăn cách rễ, tránh lây lan qua dòng nước tưới.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-013-1',
        memberId: 'TV-0004',
        name: 'Phạm Thị Hương',
        hamlet: 'Thôn 4, Hòa Khánh',
        areaHa: 2.9,
        distanceKm: 0.4,
        followUpStatus: 'needs_check',
        phone: '0935 678 901',
      },
      {
        id: 'F-013-2',
        memberId: 'TV-0005',
        name: 'Hoàng Văn Đức',
        hamlet: 'Thôn 5, Hòa Khánh',
        areaHa: 3.8,
        distanceKm: 0.9,
        followUpStatus: 'monitoring',
        phone: '0978 234 567',
      },
      {
        id: 'F-013-3',
        name: 'Nguyễn Hữu Phước',
        hamlet: 'Thôn 4, Hòa Khánh',
        areaHa: 3.1,
        distanceKm: 1.2,
        followUpStatus: 'needs_check',
        phone: '0905 882 314',
      },
    ],
    timeline: [
      {
        id: 'TL-013-1',
        timestamp: '13/11/2026 · 07:40',
        actor: 'Phạm Thị Hương (Xã viên)',
        action: 'Gửi báo cáo thực địa kèm ảnh rễ tơ bị thâm đen',
        tone: 'alert',
      },
      {
        id: 'TL-013-2',
        timestamp: '13/11/2026 · 08:05',
        actor: 'Ban kỹ thuật HTX',
        action: 'Xác minh hiện trường và phát cảnh báo vùng bán kính 1,5 km',
        tone: 'action',
      },
    ],
    notifications: [
      {
        id: 'NT-013-1',
        sentAt: '13/11/2026 · 08:10',
        channel: 'sms',
        recipientCount: 20,
        targetLabel: '20 hộ tiểu vùng Hòa Khánh',
        message:
          'HTX Hòa Phú thông báo kiểm tra thoát nước vườn cà phê và không bón phân hóa học khi cây đang vàng lá thối rễ.',
        deliveryRate: '20/20 đã gửi thành công',
      },
    ],
  },
  {
    id: 'CB-012',
    code: 'CB-012',
    diseaseName: 'Rệp sáp',
    title: 'Rệp sáp hại chùm quả và rễ cà phê',
    severity: 'medium',
    status: 'active',
    regionName: 'Hòa Phú',
    affectedHouseholds: 18,
    radiusKm: 1.2,
    areaHa: 45,
    source: 'Nông dân báo cáo',
    sourceType: 'farmer',
    issuedDate: '12/11/2026',
    validRange: '12/11 – 19/11/2026',
    summary:
      'Rệp sáp xuất hiện rải rác trên chùm quả xanh tại phía Đông Hòa Phú. Cần theo dõi 18 hộ và kiểm soát kiến cộng sinh.',
    zoneId: 'LO-B1',
    zoneLabel: 'Lô B1 · Đông Hòa Phú',
    checkId: 'KT-0127',
    guideId: 'rep-sap-hai-re',
    guideTitle: 'Biện pháp phòng trừ rệp sáp hại chùm quả và rễ cà phê',
    mapPosition: { xPct: 47.2, yPct: 39, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Khoanh vùng ổ rệp ban đầu',
        description: 'Kiểm tra các chùm quả khuất ánh sáng tại 18 hộ thuộc Lô B1.',
      },
      {
        step: 2,
        title: 'Dọn cỏ và kiểm soát kiến',
        description: 'Vệ sinh gốc cây, phá bỏ tổ kiến đen cộng sinh mang rệp phát tán.',
      },
      {
        step: 3,
        title: 'Phun dầu khoáng sinh học',
        description: 'Ưu tiên chế phẩm sinh học hoặc dầu khoáng vào buổi chiều mát.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-012-1',
        name: 'Võ Thị Thu Hà',
        hamlet: 'Thôn 4, Hòa Phú',
        areaHa: 2.4,
        distanceKm: 0.5,
        followUpStatus: 'monitoring',
        phone: '0914 223 889',
      },
      {
        id: 'F-012-2',
        name: 'Trần Văn Tùng',
        hamlet: 'Thôn 5, Hòa Phú',
        areaHa: 3.0,
        distanceKm: 0.9,
        followUpStatus: 'needs_check',
        phone: '0983 412 005',
      },
    ],
    timeline: [
      {
        id: 'TL-012-1',
        timestamp: '12/11/2026 · 15:20',
        actor: 'Võ Thị Thu Hà (Xã viên)',
        action: 'Báo cáo mật độ rệp sáp tăng tại Lô B1',
        tone: 'alert',
      },
      {
        id: 'TL-012-2',
        timestamp: '12/11/2026 · 16:00',
        actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
        action: 'Gửi hướng dẫn kiểm soát kiến cộng sinh qua ứng dụng',
        tone: 'broadcast',
      },
    ],
    notifications: [
      {
        id: 'NT-012-1',
        sentAt: '12/11/2026 · 16:00',
        channel: 'app',
        recipientCount: 18,
        targetLabel: '18 hộ khu vực Lô B1 · Hòa Phú',
        message:
          'Ghi nhận rệp sáp mức trung bình tại Lô B1. Bà con kiểm tra cổ rễ và chùm quả, áp dụng phun dầu khoáng sinh học theo tài liệu HTX.',
        deliveryRate: '17/18 đã nhận (94%)',
      },
    ],
  },
  {
    id: 'CB-011',
    code: 'CB-011',
    diseaseName: 'Đốm lá',
    title: 'Bệnh đốm mắt cua trên lá cà phê',
    severity: 'low',
    status: 'active',
    regionName: 'Hòa Xuân',
    affectedHouseholds: 12,
    radiusKm: 1,
    areaHa: 34,
    source: 'Hệ thống AI',
    sourceType: 'ai',
    issuedDate: '12/11/2026',
    validRange: '12/11 – 18/11/2026',
    summary:
      'Phát hiện dấu hiệu đốm mắt cua ở mức độ nhẹ trên các vườn thiếu dinh dưỡng tại Hòa Xuân. Khuyến nghị cân đối phân bón.',
    zoneId: 'KT-0002',
    zoneLabel: 'Khu vực KT-0002 · Hòa Xuân',
    checkId: 'HC-2026-002',
    guideId: 'dom-mat-cua',
    guideTitle: 'Nhận diện và phòng trừ bệnh đốm mắt cua (Cercospora coffeicola)',
    mapPosition: { xPct: 83.5, yPct: 44, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Đánh giá tán và che bóng',
        description: 'Kiểm tra 12 hộ có vườn thiếu cây che bóng tại Hòa Xuân.',
      },
      {
        step: 2,
        title: 'Bổ sung Kali và trung vi lượng',
        description: 'Tăng sức đề kháng cho lá và quả giai đoạn tích lũy chất khô.',
      },
      {
        step: 3,
        title: 'Thu gom lá bệnh rụng',
        description: 'Vệ sinh mặt đất quanh tán để giảm nguồn bào tử nấm.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-011-1',
        name: 'Hồ Minh Tuấn',
        hamlet: 'Thôn 1, Hòa Xuân',
        areaHa: 2.7,
        distanceKm: 0.7,
        followUpStatus: 'monitoring',
        phone: '0932 554 119',
      },
      {
        id: 'F-011-2',
        name: 'Phan Thị Ngọc',
        hamlet: 'Thôn 2, Hòa Xuân',
        areaHa: 2.1,
        distanceKm: 0.9,
        followUpStatus: 'resolved',
        phone: '0977 801 442',
      },
    ],
    timeline: [
      {
        id: 'TL-011-1',
        timestamp: '12/11/2026 · 10:15',
        actor: 'Hệ thống AI CoffeeFed',
        action: 'Phát hiện 11 mẫu lá có vòng đốm mắt cua tại Lô C2',
        tone: 'alert',
      },
    ],
    notifications: [
      {
        id: 'NT-011-1',
        sentAt: '12/11/2026 · 11:00',
        channel: 'app',
        recipientCount: 12,
        targetLabel: '12 hộ tiểu vùng Hòa Xuân',
        message:
          'Cảnh báo nhẹ bệnh đốm mắt cua. Khuyến nghị bà con kiểm tra độ che bóng và bổ sung Kali hợp lý.',
        deliveryRate: '12/12 đã nhận',
      },
    ],
  },
  {
    id: 'CB-010',
    code: 'CB-010',
    diseaseName: 'Khô cành',
    title: 'Bệnh khô cành khô quả cà phê',
    severity: 'medium',
    status: 'expired',
    regionName: 'Hòa Khánh',
    affectedHouseholds: 9,
    radiusKm: 1,
    areaHa: 28,
    source: 'Hệ thống AI',
    sourceType: 'ai',
    issuedDate: '05/11/2026',
    validRange: '05/11 – 12/11/2026',
    summary:
      'Cảnh báo khô cành tại tiểu vùng Hòa Khánh đã được kiểm soát sau đợt tỉa cành và phun phòng đồng loạt.',
    zoneId: 'KT-0001',
    zoneLabel: 'Khu vực KT-0001 · Hòa Khánh',
    checkId: 'KT-0125',
    guideId: 'tia-canh-tao-tan-ben-vung',
    guideTitle: 'Kỹ thuật tỉa cành tạo tán phòng bệnh khô cành cà phê',
    mapPosition: { xPct: 72, yPct: 68, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Cắt tỉa cành khô bệnh',
        description: 'Cắt sâu dưới phần cành bị hại 10 cm và tiêu hủy ngoài vườn.',
      },
      {
        step: 2,
        title: 'Phun gốc đồng phòng nấm',
        description: 'Phun nhắc lại 1 lần sau thu hoạch để bảo vệ cành dự trữ.',
      },
      {
        step: 3,
        title: 'Nghiệm thu sau xử lý',
        description: '9/9 hộ đã hoàn thành kiểm tra lại không phát sinh ổ mới.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-010-1',
        name: 'Lý Văn Tài',
        hamlet: 'Thôn 6, Hòa Khánh',
        areaHa: 3.1,
        distanceKm: 0.5,
        followUpStatus: 'resolved',
        phone: '0911 667 345',
      },
      {
        id: 'F-010-2',
        name: 'Nguyễn Thị Hoa',
        hamlet: 'Thôn 6, Hòa Khánh',
        areaHa: 2.6,
        distanceKm: 0.8,
        followUpStatus: 'resolved',
        phone: '0989 123 774',
      },
    ],
    timeline: [
      {
        id: 'TL-010-1',
        timestamp: '05/11/2026 · 09:00',
        actor: 'Hệ thống AI CoffeeFed',
        action: 'Khởi tạo cảnh báo khô cành tại Lô A3',
        tone: 'alert',
      },
      {
        id: 'TL-010-2',
        timestamp: '12/11/2026 · 17:00',
        actor: 'KS. Trần Minh Tâm',
        action: 'Xác nhận vùng dịch đã ổn định, chuyển trạng thái Hết hạn',
        tone: 'resolved',
      },
    ],
    notifications: [
      {
        id: 'NT-010-1',
        sentAt: '05/11/2026 · 09:30',
        channel: 'app',
        recipientCount: 9,
        targetLabel: '9 hộ tiểu vùng Hòa Khánh',
        message: 'Đề nghị bà con cắt tỉa cành khô và thu gom quả bệnh trước khi mưa lớn.',
        deliveryRate: '9/9 đã nhận',
      },
    ],
  },
  {
    id: 'CB-009',
    code: 'CB-009',
    diseaseName: 'Sâu đục thân',
    title: 'Sâu đục thân mình hồng hại cà phê',
    severity: 'medium',
    status: 'active',
    regionName: 'Cư Suê',
    affectedHouseholds: 14,
    radiusKm: 1.5,
    areaHa: 41,
    source: 'Nông dân báo cáo',
    sourceType: 'farmer',
    issuedDate: '10/11/2026',
    validRange: '10/11 – 17/11/2026',
    summary:
      'Phát hiện mùn cưa tại gốc một số cây cà phê chè và vối già tại Cư Suê. Cần quét vôi gốc và bắt trưởng thành.',
    zoneId: 'LO-B2',
    zoneLabel: 'Lô B2 · Cư Suê',
    checkId: 'KT-0124',
    guideId: 'sau-duc-than-canh-ca-phe',
    guideTitle: 'Quy trình phòng chống sâu đục thân mình trắng và mình hồng',
    mapPosition: { xPct: 21, yPct: 35, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Kiểm tra thân chính',
        description: 'Tìm lỗ đục và vết mùn gỗ quanh gốc cao 30–80 cm.',
      },
      {
        step: 2,
        title: 'Quét vôi kết hợp lưu huỳnh',
        description: 'Quét thân để hạn chế bọ xén tóc đẻ trứng vào vết nứt vỏ.',
      },
      {
        step: 3,
        title: 'Loại bỏ cây suy kiệt',
        description: 'Cưa bỏ và đốt ngay cành/thân có ấu trùng sâu bên trong.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-009-1',
        name: 'Y Ngơ Mlô',
        hamlet: 'Buôn Sút M’grư, Cư Suê',
        areaHa: 3.4,
        distanceKm: 0.7,
        followUpStatus: 'needs_check',
        phone: '0944 331 552',
      },
      {
        id: 'F-009-2',
        name: 'Lê Thanh Sơn',
        hamlet: 'Thôn 6, Cư Suê',
        areaHa: 2.9,
        distanceKm: 1.2,
        followUpStatus: 'monitoring',
        phone: '0916 908 221',
      },
    ],
    timeline: [
      {
        id: 'TL-009-1',
        timestamp: '10/11/2026 · 14:10',
        actor: 'Y Ngơ Mlô (Xã viên)',
        action: 'Báo cáo phát hiện lỗ đục thân trên 8 cây tại Lô B2',
        tone: 'alert',
      },
    ],
    notifications: [
      {
        id: 'NT-009-1',
        sentAt: '10/11/2026 · 15:00',
        channel: 'zalo',
        recipientCount: 14,
        targetLabel: '14 hộ tiểu vùng Cư Suê',
        message: 'Cảnh báo sâu đục thân tại Cư Suê. Bà con kiểm tra thân gốc và quét vôi phòng ngừa.',
        deliveryRate: '14/14 đã xem',
      },
    ],
  },
  {
    id: 'CB-008',
    code: 'CB-008',
    diseaseName: 'Nấm hồng',
    title: 'Bệnh nấm hồng trên cành cấp 1',
    severity: 'medium',
    status: 'active',
    regionName: 'Ea Kpam',
    affectedHouseholds: 11,
    radiusKm: 1,
    areaHa: 30,
    source: 'Hệ thống AI',
    sourceType: 'ai',
    issuedDate: '09/11/2026',
    validRange: '09/11 – 16/11/2026',
    summary:
      'Độ ẩm cao tại vườn trồng rậm rạp ở Ea Kpam làm phát sinh nấm hồng trên mặt dưới cành mang quả.',
    zoneId: 'LO-D1',
    zoneLabel: 'Lô D1 · Ea Kpam',
    checkId: 'HC-2026-005',
    guideId: 'phat-hien-som-benh-nam-hong',
    guideTitle: 'Phác đồ xử lý nấm hồng (Corticium salmonicolor) trên cà phê',
    mapPosition: { xPct: 55, yPct: 28, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Tạo độ thông thoáng tán',
        description: 'Tỉa chồi vượt và cành vô hiệu giúp ánh nắng chiếu vào thân.',
      },
      {
        step: 2,
        title: 'Quét thuốc gốc đồng tại vết bệnh',
        description: 'Xử lý trực tiếp lớp phấn hồng trước khi bào tử phát tán.',
      },
      {
        step: 3,
        title: 'Kiểm tra lại sau 5 ngày',
        description: 'Chụp ảnh đối chiếu qua mục Kiểm tra sức khỏe trên app.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-008-1',
        name: 'Đoàn Văn Khải',
        hamlet: 'Thôn 3, Ea Kpam',
        areaHa: 2.5,
        distanceKm: 0.4,
        followUpStatus: 'monitoring',
        phone: '0971 220 988',
      },
    ],
    timeline: [
      {
        id: 'TL-008-1',
        timestamp: '09/11/2026 · 11:20',
        actor: 'Hệ thống AI CoffeeFed',
        action: 'Phát hiện mảng nấm hồng trên cành mang quả tại Lô D1',
        tone: 'alert',
      },
    ],
    notifications: [
      {
        id: 'NT-008-1',
        sentAt: '09/11/2026 · 12:00',
        channel: 'app',
        recipientCount: 11,
        targetLabel: '11 hộ khu vực Ea Kpam',
        message: 'Phát hiện nấm hồng tại Lô D1. Đề nghị tỉa thông thoáng tán và xử lý thuốc gốc đồng.',
        deliveryRate: '11/11 đã nhận',
      },
    ],
  },
  {
    id: 'CB-007',
    code: 'CB-007',
    diseaseName: 'Tuyến trùng rễ',
    title: 'Tuyến trùng gây vàng lá trên vườn tái canh',
    severity: 'medium',
    status: 'active',
    regionName: 'Hòa Xuân',
    affectedHouseholds: 16,
    radiusKm: 1.8,
    areaHa: 52,
    source: 'Hệ thống AI',
    sourceType: 'ai',
    issuedDate: '08/11/2026',
    validRange: '08/11 – 15/11/2026',
    summary:
      'Theo dõi vùng tái canh Hòa Xuân có biểu hiện nốt sưng nhẹ trên rễ tơ. Cần bổ sung phân hữu cơ hoai mục.',
    zoneId: 'LO-C1',
    zoneLabel: 'Lô C1 · Vùng tái canh Hòa Xuân',
    checkId: 'HC-2026-003',
    guideId: 'cai-tao-dat-va-can-bang-ph',
    guideTitle: 'Cải tạo đất & cân bằng pH phòng tuyến trùng rễ cà phê',
    mapPosition: { xPct: 79, yPct: 58, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Lấy mẫu đất kiểm tra mật độ',
        description: 'Ưu tiên 16 hộ có vườn tái canh dưới 3 năm tuổi.',
      },
      {
        step: 2,
        title: 'Bổ sung chế phẩm Paecilomyces',
        description: 'Tưới sinh học kết hợp phân hữu cơ vi sinh quanh tán.',
      },
      {
        step: 3,
        title: 'Hạn chế xới xáo làm đứt rễ',
        description: 'Giữ thảm cỏ che phủ tự nhiên để điều hòa ẩm độ đất.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-007-1',
        name: 'Bùi Thị Mai',
        hamlet: 'Thôn 4, Hòa Xuân',
        areaHa: 3.3,
        distanceKm: 0.8,
        followUpStatus: 'monitoring',
        phone: '0909 441 732',
      },
    ],
    timeline: [
      {
        id: 'TL-007-1',
        timestamp: '08/11/2026 · 09:40',
        actor: 'Hệ thống AI CoffeeFed',
        action: 'Ghi nhận chỉ số NDVI suy giảm cục bộ tại Lô C1',
        tone: 'alert',
      },
    ],
    notifications: [],
  },
  {
    id: 'CB-006',
    code: 'CB-006',
    diseaseName: 'Mọt đục quả',
    title: 'Mọt đục quả cà phê giai đoạn chín bói',
    severity: 'low',
    status: 'active',
    regionName: 'Hòa Phú',
    affectedHouseholds: 8,
    radiusKm: 0.8,
    areaHa: 22,
    source: 'Nông dân báo cáo',
    sourceType: 'farmer',
    issuedDate: '07/11/2026',
    validRange: '07/11 – 14/11/2026',
    summary:
      'Ghi nhận rải rác quả rụng có lỗ đục nhỏ ở phần núm quả tại Lô A1. Khuyến cáo đặt bẫy cồn và thu gom quả rụng.',
    zoneId: 'LO-A1',
    zoneLabel: 'Lô A1 · Hòa Phú',
    checkId: 'KT-0126',
    guideId: 'thu-hai-qua-chin-nang-chat-luong',
    guideTitle: 'Thu hái quả chín & phòng trừ mọt đục quả cà phê',
    mapPosition: { xPct: 38, yPct: 67, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Thu gom quả chín sớm và quả rụng',
        description: 'Không để quả rơi vãi dưới gốc tạo nơi trú ẩn cho mọt.',
      },
      {
        step: 2,
        title: 'Treo bẫy dẫn dụ cồn Methanol–Ethanol',
        description: 'Mật độ 15–20 bẫy/ha ở độ cao 1,2 m trong tán cây.',
      },
      {
        step: 3,
        title: 'Theo dõi số lượng mọt vào bẫy',
        description: 'Báo cáo tuần cho tổ kỹ thuật HTX.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-006-1',
        name: 'Tạ Quang Huy',
        hamlet: 'Thôn 1, Hòa Phú',
        areaHa: 2.7,
        distanceKm: 0.5,
        followUpStatus: 'monitoring',
        phone: '0938 776 512',
      },
    ],
    timeline: [
      {
        id: 'TL-006-1',
        timestamp: '07/11/2026 · 16:45',
        actor: 'Tạ Quang Huy (Xã viên)',
        action: 'Gửi ảnh quả cà phê bị đục núm tại Lô A1',
        tone: 'alert',
      },
    ],
    notifications: [],
  },
  {
    id: 'CB-005',
    code: 'CB-005',
    diseaseName: 'Tuyến trùng rễ',
    title: 'Đợt theo dõi tuyến trùng rễ cuối mùa mưa',
    severity: 'high',
    status: 'expired',
    regionName: 'Hòa Xuân',
    affectedHouseholds: 15,
    radiusKm: 1.5,
    areaHa: 48,
    source: 'Hệ thống AI',
    sourceType: 'ai',
    issuedDate: '01/11/2026',
    validRange: '01/11 – 08/11/2026',
    summary:
      'Đợt cảnh báo tuyến trùng đầu tháng 11 đã hoàn tất xử lý sinh học trên 15 hộ và chuyển sang giám sát định kỳ.',
    zoneId: 'KT-0004',
    zoneLabel: 'Khu vực KT-0004 · Hòa Xuân',
    checkId: 'HC-2026-004',
    guideId: 'cai-tao-dat-va-can-bang-ph',
    guideTitle: 'Cải tạo đất & cân bằng pH phòng tuyến trùng rễ cà phê',
    mapPosition: { xPct: 77, yPct: 55, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Đánh giá rễ sau xử lý',
        description: 'Đã kiểm tra mẫu rễ tơ mới ra khỏe ở 14/15 vườn.',
      },
      {
        step: 2,
        title: 'Duy trì phân hữu cơ vi sinh',
        description: 'Tiếp tục bổ sung định kỳ 6 tháng/lần.',
      },
      {
        step: 3,
        title: 'Đóng cảnh báo khu vực',
        description: 'Chuyển dữ liệu sang lịch sử vùng trồng Lô C1.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-005-1',
        name: 'Nguyễn Văn Toàn',
        hamlet: 'Thôn 3, Hòa Xuân',
        areaHa: 3.4,
        distanceKm: 0.6,
        followUpStatus: 'resolved',
        phone: '0913 552 809',
      },
    ],
    timeline: [
      {
        id: 'TL-005-1',
        timestamp: '08/11/2026 · 17:30',
        actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
        action: 'Đóng cảnh báo sau khi nghiệm thu phục hồi bộ rễ',
        tone: 'resolved',
      },
    ],
    notifications: [],
  },
  {
    id: 'CB-004',
    code: 'CB-004',
    diseaseName: 'Gỉ sắt cà phê',
    title: 'Gỉ sắt lá cà phê đợt đầu tháng 10',
    severity: 'medium',
    status: 'expired',
    regionName: 'Ea Kpam',
    affectedHouseholds: 10,
    radiusKm: 1.2,
    areaHa: 29,
    source: 'Hệ thống AI',
    sourceType: 'ai',
    issuedDate: '28/10/2026',
    validRange: '28/10 – 04/11/2026',
    summary: 'Ổ bệnh gỉ sắt nhỏ tại Ea Kpam đã được xử lý dứt điểm, không ghi nhận lây lan mới.',
    zoneId: 'LO-D1',
    zoneLabel: 'Lô D1 · Ea Kpam',
    guideId: 'gi-sat-la-ca-phe',
    guideTitle: 'Phác đồ phòng trừ bệnh gỉ sắt lá cà phê (Hemileia vastatrix)',
    mapPosition: { xPct: 58, yPct: 33, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Kiểm tra lại tán lá',
        description: 'Tỉ lệ lá bệnh giảm xuống dưới 3% trên toàn bộ 10 hộ.',
      },
      {
        step: 2,
        title: 'Theo dõi tái nhiễm',
        description: 'Tiếp tục quét ảnh lá định kỳ 2 tuần/lần.',
      },
      {
        step: 3,
        title: 'Lưu trữ hồ sơ',
        description: 'Đã cập nhật kết quả vào nhật ký vùng trồng Lô D2.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-004-1',
        name: 'Phạm Văn Lợi',
        hamlet: 'Thôn 2, Ea Kpam',
        areaHa: 2.9,
        distanceKm: 0.7,
        followUpStatus: 'resolved',
        phone: '0965 321 884',
      },
    ],
    timeline: [
      {
        id: 'TL-004-1',
        timestamp: '04/11/2026 · 16:00',
        actor: 'KS. Trần Minh Tâm',
        action: 'Kết thúc đợt theo dõi gỉ sắt tại Lô D2',
        tone: 'resolved',
      },
    ],
    notifications: [],
  },
  {
    id: 'CB-003',
    code: 'CB-003',
    diseaseName: 'Đốm lá',
    title: 'Đốm lá và thán thư nhẹ tại Cư Suê',
    severity: 'low',
    status: 'expired',
    regionName: 'Cư Suê',
    affectedHouseholds: 7,
    radiusKm: 0.8,
    areaHa: 19,
    source: 'Nông dân báo cáo',
    sourceType: 'farmer',
    issuedDate: '22/10/2026',
    validRange: '22/10 – 29/10/2026',
    summary: 'Cảnh báo mức độ thấp đã hết hạn sau khi các hộ hoàn tất vệ sinh vườn và bổ sung dinh dưỡng lá.',
    zoneId: 'LO-B2',
    zoneLabel: 'Lô B2 · Cư Suê',
    guideId: 'dom-mat-cua',
    guideTitle: 'Nhận diện và phòng trừ bệnh đốm mắt cua (Cercospora coffeicola)',
    mapPosition: { xPct: 24, yPct: 40, circleVariant: 'md' },
    recommendations: [
      {
        step: 1,
        title: 'Thu gom lá rụng',
        description: 'Đã thực hiện vệ sinh gốc tại 7/7 hộ.',
      },
      {
        step: 2,
        title: 'Bổ sung trung vi lượng',
        description: 'Cây ra chồi non khỏe, không xuất hiện vết bệnh mới.',
      },
      {
        step: 3,
        title: 'Đóng cảnh báo',
        description: 'Hoàn tất theo dõi định kỳ tháng 10.',
      },
    ],
    affectedFarmers: [
      {
        id: 'F-003-1',
        name: 'Nguyễn Thị Kim Anh',
        hamlet: 'Thôn 4, Cư Suê',
        areaHa: 2.2,
        distanceKm: 0.5,
        followUpStatus: 'resolved',
        phone: '0973 884 112',
      },
    ],
    timeline: [
      {
        id: 'TL-003-1',
        timestamp: '29/10/2026 · 15:30',
        actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
        action: 'Đóng cảnh báo CB-003 sau 7 ngày theo dõi an toàn',
        tone: 'resolved',
      },
    ],
    notifications: [],
  },
];

function cloneDefaults(): DiseaseAlertRecord[] {
  return JSON.parse(JSON.stringify(DEFAULT_ALERTS)) as DiseaseAlertRecord[];
}

export function loadAlerts(): DiseaseAlertRecord[] {
  const parsed = readStorage<DiseaseAlertRecord[] | null>(STORAGE_KEY, null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    const defaults = cloneDefaults();
    writeStorage(STORAGE_KEY, defaults);
    return defaults;
  }
  return parsed;
}

export function saveAlerts(alerts: DiseaseAlertRecord[]): void {
  writeStorage(STORAGE_KEY, alerts);
}

export function getAlertById(alertId: string | undefined): DiseaseAlertRecord | undefined {
  if (!alertId) return undefined;
  const decoded = decodeURIComponent(alertId).trim().toUpperCase();
  return loadAlerts().find((a) => a.id.toUpperCase() === decoded || a.code.toUpperCase() === decoded);
}

export function getLastSyncedLabel(): string {
  return readStorageString(LAST_SYNC_KEY, '08:30 · 13/11/2026');
}

export function recordAlertsSync(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const label = `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
  writeStorageString(LAST_SYNC_KEY, label);
  return label;
}

function formatNowVi(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mo}/${yyyy} · ${hh}:${mm}`;
}

export function updateAlertStatusInStore(
  alertId: string,
  nextStatus: AlertStatus,
  note?: string,
): DiseaseAlertRecord[] {
  const list = loadAlerts();
  const updated = list.map((item) => {
    if (item.id !== alertId) return item;
    const entry: AlertTimelineEntry = {
      id: `TL-${Date.now()}`,
      timestamp: formatNowVi(),
      actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
      action:
        nextStatus === 'expired'
          ? 'Đóng cảnh báo và chuyển sang trạng thái Hết hạn'
          : 'Kích hoạt lại cảnh báo sang trạng thái Đang hiệu lực',
      note: note?.trim() || undefined,
      tone: nextStatus === 'expired' ? 'resolved' : 'alert',
    };
    return {
      ...item,
      status: nextStatus,
      timeline: [entry, ...item.timeline],
    };
  });
  saveAlerts(updated);
  return updated;
}

export function addAlertNoteInStore(
  alertId: string,
  actionTitle: string,
  noteText: string,
): DiseaseAlertRecord[] {
  const list = loadAlerts();
  const updated = list.map((item) => {
    if (item.id !== alertId) return item;
    const entry: AlertTimelineEntry = {
      id: `TL-${Date.now()}`,
      timestamp: formatNowVi(),
      actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
      action: actionTitle.trim() || 'Cập nhật ghi chú xử lý thực địa',
      note: noteText.trim() || undefined,
      tone: 'action',
    };
    return {
      ...item,
      timeline: [entry, ...item.timeline],
    };
  });
  saveAlerts(updated);
  return updated;
}

export function dispatchAlertBroadcastInStore(
  alertId: string,
  channel: BroadcastChannel,
  message: string,
  targetLabel?: string,
): DiseaseAlertRecord[] {
  const list = loadAlerts();
  const channelLabel =
    channel === 'app' ? 'App CoffeeFed' : channel === 'zalo' ? 'Zalo HTX' : 'SMS';
  const updated = list.map((item) => {
    if (item.id !== alertId) return item;
    const timestamp = formatNowVi();
    const broadcast: FarmerBroadcastRecord = {
      id: `NT-${Date.now()}`,
      sentAt: timestamp,
      channel,
      recipientCount: item.affectedHouseholds,
      targetLabel: targetLabel?.trim() || `${item.affectedHouseholds} hộ vùng ${item.regionName}`,
      message: message.trim(),
      deliveryRate: `${item.affectedHouseholds}/${item.affectedHouseholds} đã gửi`,
    };
    const entry: AlertTimelineEntry = {
      id: `TL-${Date.now() + 1}`,
      timestamp,
      actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
      action: `Phát thông báo qua ${channelLabel} tới ${item.affectedHouseholds} hộ`,
      note: message.trim(),
      tone: 'broadcast',
    };
    return {
      ...item,
      notifications: [broadcast, ...item.notifications],
      timeline: [entry, ...item.timeline],
    };
  });
  saveAlerts(updated);
  return updated;
}

export function updateFarmerFollowUpInStore(
  alertId: string,
  farmerId: string,
  followUpStatus: FarmerFollowUpStatus,
): DiseaseAlertRecord[] {
  const list = loadAlerts();
  const updated = list.map((item) => {
    if (item.id !== alertId) return item;
    return {
      ...item,
      affectedFarmers: item.affectedFarmers.map((f) =>
        f.id === farmerId ? { ...f, followUpStatus } : f,
      ),
    };
  });
  saveAlerts(updated);
  return updated;
}

export function getSeverityLabel(severity: AlertSeverity): string {
  switch (severity) {
    case 'high':
      return 'Cao';
    case 'medium':
      return 'Trung bình';
    case 'low':
      return 'Thấp';
  }
}

export function getSeveritySentenceLabel(severity: AlertSeverity): string {
  switch (severity) {
    case 'high':
      return 'Mức độ cao';
    case 'medium':
      return 'Mức độ trung bình';
    case 'low':
      return 'Mức độ thấp';
  }
}

export function getStatusLabel(status: AlertStatus): string {
  return status === 'active' ? 'Đang hiệu lực' : 'Hết hạn';
}

export function getFollowUpLabel(status: FarmerFollowUpStatus): string {
  switch (status) {
    case 'needs_check':
      return 'Cần kiểm tra';
    case 'monitoring':
      return 'Đang theo dõi';
    case 'resolved':
      return 'Đã xử lý';
  }
}

export function getChannelLabel(channel: BroadcastChannel): string {
  switch (channel) {
    case 'app':
      return 'App CoffeeFed';
    case 'zalo':
      return 'Zalo HTX';
    case 'sms':
      return 'SMS';
  }
}

export function formatDecimalVi(value: number): string {
  return value.toFixed(1).replace('.', ',');
}
