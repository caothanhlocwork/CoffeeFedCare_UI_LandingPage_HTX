import { readStorage, writeStorage } from '../services/storage';

export type ExpertReviewStatus = 'recommended' | 'not_needed' | 'pending';

export type DiseaseCategory =
  | 'Gỉ sắt'
  | 'Đốm mắt cua'
  | 'Thiếu dinh dưỡng'
  | 'Nấm hồng'
  | 'Khỏe mạnh';

export type SeverityLevel = 'low' | 'medium' | 'high';

export interface TreatmentStep {
  step: number;
  title: string;
  description: string;
}

export interface RoiBox {
  topPct: number;
  leftPct: number;
  widthPct: number;
  heightPct: number;
}

export interface HealthCheckRecord {
  id: string;
  code: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  zoneId: string;
  zoneLabel: string;
  shortLocation: string;
  location: string;
  areaHa: number;
  variety: 'Robusta' | 'Arabica';
  checkDate: string;
  checkTime: string;
  isoDate: string;
  scanImage: string;
  roi?: RoiBox;
  aiDiagnosis: DiseaseCategory;
  confidence: number;
  aiSummary: string;
  severity: SeverityLevel;
  expertStatus: ExpertReviewStatus;
  expertReviewedAt?: string;
  sentToMemberAt?: string;
  expertFeedback: string;
  fieldNotes: string;
  treatmentSteps: TreatmentStep[];
  relatedAlertId?: string;
  relatedGuideId?: string;
  relatedGuideTitle?: string;
}

export interface DiseaseTrendPoint {
  month: string;
  rust: number;
  brownEye: number;
  pinkMold: number;
}

export const HEALTH_CHECKS_STORAGE_KEY = 'coffeefed_health_checks_v1';

export const DISEASE_TREND_BY_PERIOD: Record<'3m' | '6m' | '12m', DiseaseTrendPoint[]> = {
  '3m': [
    { month: 'Thg 9', rust: 44, brownEye: 30, pinkMold: 20 },
    { month: 'Thg 10', rust: 40, brownEye: 27, pinkMold: 23 },
    { month: 'Thg 11', rust: 50, brownEye: 29, pinkMold: 20 },
  ],
  '6m': [
    { month: 'Thg 6', rust: 29, brownEye: 19, pinkMold: 13 },
    { month: 'Thg 7', rust: 35, brownEye: 25, pinkMold: 17 },
    { month: 'Thg 8', rust: 32, brownEye: 22, pinkMold: 14 },
    { month: 'Thg 9', rust: 43, brownEye: 29, pinkMold: 19 },
    { month: 'Thg 10', rust: 39, brownEye: 26, pinkMold: 22 },
    { month: 'Thg 11', rust: 49, brownEye: 28, pinkMold: 19 },
  ],
  '12m': [
    { month: 'Thg 12', rust: 18, brownEye: 14, pinkMold: 9 },
    { month: 'Thg 2', rust: 15, brownEye: 12, pinkMold: 8 },
    { month: 'Thg 4', rust: 22, brownEye: 16, pinkMold: 11 },
    { month: 'Thg 6', rust: 29, brownEye: 19, pinkMold: 13 },
    { month: 'Thg 8', rust: 32, brownEye: 22, pinkMold: 14 },
    { month: 'Thg 11', rust: 49, brownEye: 28, pinkMold: 19 },
  ],
};

export const TOP_DISEASES_SUMMARY: Array<{
  rank: string;
  disease: DiseaseCategory;
  percent: number;
  color: string;
}> = [
  { rank: '01', disease: 'Gỉ sắt', percent: 48, color: '#10b981' },
  { rank: '02', disease: 'Đốm mắt cua', percent: 27, color: '#f59e0b' },
  { rank: '03', disease: 'Thiếu dinh dưỡng', percent: 25, color: '#8b5cf6' },
];

export const DEFAULT_HEALTH_CHECKS: HealthCheckRecord[] = [
  {
    id: 'KT-0128',
    code: 'KT-0128',
    memberId: 'TV-0001',
    memberName: 'Nguyễn Văn Hùng',
    memberAvatar: '/assets/health/farmer-hung.png',
    zoneId: 'KT-0003',
    zoneLabel: 'Khu A · Lô 03',
    shortLocation: 'Cư M’gar',
    location: 'Cư M’gar, Đắk Lắk',
    areaHa: 1.5,
    variety: 'Robusta',
    checkDate: '13/11/2026',
    checkTime: '08:45',
    isoDate: '2026-11-13',
    scanImage: '/assets/health/leaf-rust.png',
    roi: { topPct: 18.3, leftPct: 16.8, widthPct: 17.2, heightPct: 23.7 },
    aiDiagnosis: 'Gỉ sắt',
    confidence: 88,
    aiSummary: 'Đốm bào tử màu vàng cam trên mặt dưới lá.',
    severity: 'high',
    expertStatus: 'recommended',
    expertReviewedAt: '13/11/2026 lúc 10:30',
    sentToMemberAt: '10:35 · 13/11/2026',
    expertFeedback:
      'Xác nhận nhiễm gỉ sắt mức độ trung bình – cao trên tầng lá giữa. Cần thu gom lá rụng và phun phòng diện hẹp theo khuyến nghị.',
    fieldNotes:
      'Vườn có mật độ che bóng hơi dày ở góc Tây Bắc lô 03; đã nhắc hộ tỉa cành vượt sau thu hoạch.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Vệ sinh vùng trồng',
        description: 'Thu gom lá bệnh, tỉa cành để vườn thông thoáng.',
      },
      {
        step: 2,
        title: 'Xử lý theo hướng dẫn chuyên gia',
        description:
          'Áp dụng biện pháp đã tư vấn; tuân thủ nhãn và quy định an toàn khi dùng thuốc.',
      },
      {
        step: 3,
        title: 'Theo dõi sau xử lý',
        description: 'Kiểm tra lại sau 7 ngày và gửi ảnh lá mới.',
      },
    ],
    relatedAlertId: 'CB-014',
    relatedGuideId: 'gi-sat-la-ca-phe',
    relatedGuideTitle: 'Phòng trị bệnh gỉ sắt lá cà phê',
  },
  {
    id: 'KT-0127',
    code: 'KT-0127',
    memberId: 'TV-0002',
    memberName: 'Trần Thị Lan',
    memberAvatar: '/assets/members/avatar-tv0002.png',
    zoneId: 'LO-B1',
    zoneLabel: 'Khu B · Lô 07',
    shortLocation: 'Cư M’gar',
    location: 'Ea Kpam, Cư M’gar, Đắk Lắk',
    areaHa: 2.4,
    variety: 'Robusta',
    checkDate: '12/11/2026',
    checkTime: '15:20',
    isoDate: '2026-11-12',
    scanImage: '/assets/health/leaf-brown-eye.png',
    roi: { topPct: 26.5, leftPct: 34.0, widthPct: 19.5, heightPct: 24.5 },
    aiDiagnosis: 'Đốm mắt cua',
    confidence: 92,
    aiSummary: 'Vết đốm tròn tâm xám tro viền nâu đỏ xuất hiện rải rác trên lá già.',
    severity: 'low',
    expertStatus: 'not_needed',
    expertReviewedAt: '12/11/2026 lúc 16:05',
    sentToMemberAt: '16:10 · 12/11/2026',
    expertFeedback:
      'Mức độ nhẹ dưới ngưỡng gây hại kinh tế, chưa cần can thiệp thuốc hóa học.',
    fieldNotes: 'Hộ đã chủ động tỉa thoáng tán và bổ sung phân kali đợt cuối.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Cắt tỉa cành sát đất',
        description: 'Loại bỏ lá già bị đốm và cành tăm khu vực ẩm thấp.',
      },
      {
        step: 2,
        title: 'Cân đối dinh dưỡng',
        description: 'Bổ sung kali và hữu cơ hoai mục giúp tăng sức đề kháng thành tế bào lá.',
      },
      {
        step: 3,
        title: 'Giám sát định kỳ',
        description: 'Quét lại sau 10–14 ngày nếu thời tiết tiếp tục âm u.',
      },
    ],
    relatedGuideId: 'dom-mat-cua',
    relatedGuideTitle: 'Nhận biết & xử lý bệnh đốm mắt cua',
  },
  {
    id: 'KT-0126',
    code: 'KT-0126',
    memberId: 'TV-0003',
    memberName: 'Lê Văn Minh',
    memberAvatar: '/assets/members/avatar-tv0003.png',
    zoneId: 'LO-A2',
    zoneLabel: 'Khu A · Lô 01',
    shortLocation: 'Cư M’gar',
    location: 'Cư Suê, Cư M’gar, Đắk Lắk',
    areaHa: 3.1,
    variety: 'Robusta',
    checkDate: '12/11/2026',
    checkTime: '10:12',
    isoDate: '2026-11-12',
    scanImage: '/assets/health/leaf-rust.png',
    roi: { topPct: 33.0, leftPct: 42.0, widthPct: 21.0, heightPct: 25.0 },
    aiDiagnosis: 'Gỉ sắt',
    confidence: 65,
    aiSummary: 'Nghi ngờ bào tử gỉ sắt giai đoạn sớm, ảnh hơi thiếu sáng mặt dưới lá.',
    severity: 'medium',
    expertStatus: 'pending',
    expertFeedback: '',
    fieldNotes: 'Chờ kỹ thuật viên kiểm tra thực địa hoặc yêu cầu nông dân chụp lại rõ gân lá.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Chụp bổ sung mặt dưới lá',
        description: 'Kiểm tra 5–10 cây đại diện ở giữa lô để xác định mật độ bào tử.',
      },
      {
        step: 2,
        title: 'Đánh dấu cây nghi nhiễm',
        description: 'Khoanh vùng tạm thời các hàng sát bờ rào có độ ẩm cao.',
      },
      {
        step: 3,
        title: 'Chờ khuyến nghị chuyên gia',
        description: 'Thực hiện phun xử lý khi có phê duyệt chính thức từ HTX.',
      },
    ],
    relatedAlertId: 'CB-014',
    relatedGuideId: 'gi-sat-la-ca-phe',
    relatedGuideTitle: 'Phòng trị bệnh gỉ sắt lá cà phê',
  },
  {
    id: 'KT-0125',
    code: 'KT-0125',
    memberId: 'TV-0004',
    memberName: 'Phạm Thị Hương',
    memberAvatar: '/assets/members/avatar-tv0004.png',
    zoneId: 'KT-0001',
    zoneLabel: 'Khu C · Lô 02',
    shortLocation: 'Cư M’gar',
    location: 'Trạm Hành, Đà Lạt, Lâm Đồng',
    areaHa: 1.8,
    variety: 'Arabica',
    checkDate: '11/11/2026',
    checkTime: '14:30',
    isoDate: '2026-11-11',
    scanImage: '/assets/health/leaf-nutrient.png',
    roi: { topPct: 22.0, leftPct: 29.0, widthPct: 24.0, heightPct: 28.0 },
    aiDiagnosis: 'Thiếu dinh dưỡng',
    confidence: 95,
    aiSummary: 'Phiến lá ngả vàng đều từ mép lá, biểu hiện thiếu đạm và magie nhẹ.',
    severity: 'low',
    expertStatus: 'not_needed',
    expertReviewedAt: '11/11/2026 lúc 15:40',
    sentToMemberAt: '15:45 · 11/11/2026',
    expertFeedback:
      'Không phải nấm bệnh. Đã hướng dẫn nông dân bổ sung phân hữu cơ vi sinh kết hợp trung vi lượng Mg.',
    fieldNotes: 'Đất dốc nhẹ, có hiện tượng rửa trôi dinh dưỡng sau đợt mưa kéo dài.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Kiểm tra độ ẩm và pH đất',
        description: 'Đo pH tầng mặt quanh tán cây trước khi bón bổ sung.',
      },
      {
        step: 2,
        title: 'Bón phân hữu cơ kết hợp vi lượng',
        description: 'Bổ sung phân bón lá giàu Mg, Zn theo liều khuyến cáo giai đoạn nuôi quả.',
      },
      {
        step: 3,
        title: 'Che phủ gốc giữ ẩm',
        description: 'Phủ rơm rạ hoặc tàn dư thực vật hạn chế rửa trôi bề mặt.',
      },
    ],
    relatedGuideId: 'bon-phan-can-doi-theo-giai-doan',
    relatedGuideTitle: 'Bổ sung vi lượng & cân đối phân bón mùa nuôi quả',
  },
  {
    id: 'KT-0124',
    code: 'KT-0124',
    memberId: 'TV-0005',
    memberName: 'Hoàng Văn Đức',
    memberAvatar: '/assets/members/avatar-tv0005.png',
    zoneId: 'LO-B2',
    zoneLabel: 'Khu B · Lô 04',
    shortLocation: 'Cư M’gar',
    location: 'Hòa An, Krông Pắc, Đắk Lắk',
    areaHa: 2.9,
    variety: 'Robusta',
    checkDate: '10/11/2026',
    checkTime: '09:05',
    isoDate: '2026-11-10',
    scanImage: '/assets/health/leaf-pink-mold.png',
    roi: { topPct: 35.0, leftPct: 28.0, widthPct: 22.0, heightPct: 26.0 },
    aiDiagnosis: 'Nấm hồng',
    confidence: 68,
    aiSummary: 'Lớp tơ nấm màu hồng nhạt bám dọc vỏ cành mang quả, có dấu hiệu khô lá ngọn.',
    severity: 'high',
    expertStatus: 'pending',
    expertFeedback: '',
    fieldNotes: 'Cần chuyên gia xác nhận sớm để tránh lây lan sang chạc cành cấp 1.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Cắt bỏ cành nhiễm nặng',
        description: 'Cắt dưới vết nấm 10–15 cm và thu gom tiêu hủy ngoài lô trồng.',
      },
      {
        step: 2,
        title: 'Quét dung dịch gốc đồng hoặc thuốc đặc trị',
        description: 'Thực hiện theo chỉ định của chuyên gia HTX tại các cành lân cận.',
      },
      {
        step: 3,
        title: 'Kiểm tra lại sau 5 ngày',
        description: 'Chụp ảnh vị trí chạc cành đã xử lý để chuyên gia đánh giá.',
      },
    ],
    relatedAlertId: 'CB-008',
    relatedGuideId: 'phat-hien-som-benh-nam-hong',
    relatedGuideTitle: 'Phát hiện sớm & phòng trừ bệnh nấm hồng trên cành cà phê',
  },
  {
    id: 'HC-2026-001',
    code: 'HC-2026-001',
    memberId: 'TV-0001',
    memberName: 'Nguyễn Văn Hùng',
    memberAvatar: '/assets/health/farmer-hung.png',
    zoneId: 'LO-A2',
    zoneLabel: 'Khu A · Lô A2',
    shortLocation: 'Cư M’gar',
    location: 'Cư Suê, Cư M’gar, Đắk Lắk',
    areaHa: 3.5,
    variety: 'Robusta',
    checkDate: '08/11/2026',
    checkTime: '07:50',
    isoDate: '2026-11-08',
    scanImage: '/assets/health/leaf-rust.png',
    roi: { topPct: 21.0, leftPct: 24.0, widthPct: 20.0, heightPct: 24.0 },
    aiDiagnosis: 'Gỉ sắt',
    confidence: 91,
    aiSummary: 'Cụm bào tử gỉ sắt tập trung dày ở tầng lá giữa khu vực rợp bóng.',
    severity: 'high',
    expertStatus: 'recommended',
    expertReviewedAt: '08/11/2026 lúc 09:15',
    sentToMemberAt: '09:20 · 08/11/2026',
    expertFeedback:
      'Đã cấp phác đồ vệ sinh vườn và phun phòng theo ngưỡng. Liên kết cảnh báo dịch bệnh CB-014 cho toàn Lô A2.',
    fieldNotes: 'Hộ đã hoàn tất đợt xử lý 1 vào sáng 09/11.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Vệ sinh tán lá bệnh',
        description: 'Thu gom lá vàng rụng dưới gốc và tỉa thoáng cành vô hiệu.',
      },
      {
        step: 2,
        title: 'Phun phòng theo ngưỡng an toàn',
        description: 'Phun kỹ mặt dưới lá vào sáng sớm hoặc chiều mát theo hướng dẫn.',
      },
      {
        step: 3,
        title: 'Đánh giá lại sau 7 ngày',
        description: 'Gửi ảnh lá kiểm chứng sau khi kết thúc đợt xử lý.',
      },
    ],
    relatedAlertId: 'CB-014',
    relatedGuideId: 'gi-sat-la-ca-phe',
    relatedGuideTitle: 'Phòng trị bệnh gỉ sắt lá cà phê',
  },
  {
    id: 'HC-2026-002',
    code: 'HC-2026-002',
    memberId: 'TV-0006',
    memberName: 'Đặng Thị Mai',
    memberAvatar: '/assets/members/avatar-tv0006.png',
    zoneId: 'KT-0002',
    zoneLabel: 'Khu Suối 2 · Lô 05',
    shortLocation: 'Tân Hà',
    location: 'Tân Hà, Lâm Hà, Lâm Đồng',
    areaHa: 2.2,
    variety: 'Arabica',
    checkDate: '05/11/2026',
    checkTime: '16:15',
    isoDate: '2026-11-05',
    scanImage: '/assets/health/leaf-brown-eye.png',
    roi: { topPct: 29.0, leftPct: 38.0, widthPct: 18.5, heightPct: 22.0 },
    aiDiagnosis: 'Đốm mắt cua',
    confidence: 86,
    aiSummary: 'Vết đốm mắt cua trên cành tầng thấp do ẩm độ cao kéo dài.',
    severity: 'medium',
    expertStatus: 'recommended',
    expertReviewedAt: '05/11/2026 lúc 17:40',
    sentToMemberAt: '17:45 · 05/11/2026',
    expertFeedback:
      'Khuyến nghị tỉa cành tạo thông thoáng hàng và bổ sung phân kali giúp cứng thành lá.',
    fieldNotes: 'Khu vực gần suối, sương mù sáng sớm dày.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Thoát ẩm khu vực gần suối',
        description: 'Phát quang cỏ dại và nâng tán cành thấp cách mặt đất tối thiểu 30 cm.',
      },
      {
        step: 2,
        title: 'Xử lý điểm cục bộ',
        description: 'Chỉ xử lý tại các hàng có tỷ lệ lá đốm vượt 15%.',
      },
      {
        step: 3,
        title: 'Kiểm tra lại định kỳ',
        description: 'Cập nhật lại ảnh sau 10 ngày để theo dõi diễn biến.',
      },
    ],
    relatedGuideId: 'dom-mat-cua',
    relatedGuideTitle: 'Nhận biết & xử lý bệnh đốm mắt cua',
  },
  {
    id: 'HC-2026-003',
    code: 'HC-2026-003',
    memberId: 'TV-0007',
    memberName: 'Bùi Văn Thành',
    memberAvatar: '/assets/members/avatar-tv0007.png',
    zoneId: 'LO-C1',
    zoneLabel: 'Khu Đông · Lô C1',
    shortLocation: 'Ea Yông',
    location: 'Ea Yông, Krông Pắc, Đắk Lắk',
    areaHa: 4.1,
    variety: 'Robusta',
    checkDate: '29/10/2026',
    checkTime: '08:20',
    isoDate: '2026-10-29',
    scanImage: '/assets/health/leaf-nutrient.png',
    roi: { topPct: 20.0, leftPct: 35.0, widthPct: 25.0, heightPct: 28.0 },
    aiDiagnosis: 'Thiếu dinh dưỡng',
    confidence: 73,
    aiSummary: 'Lá non nhạt màu giữa gân, có dấu hiệu thiếu vi lượng kẽm và magie.',
    severity: 'medium',
    expertStatus: 'pending',
    expertFeedback: '',
    fieldNotes: 'Đang chờ tổng hợp kết quả đo pH đất của hộ TV-0007.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Lấy mẫu đất kiểm tra pH',
        description: 'Kiểm tra tầng đất 0–20 cm tại 3 điểm trong lô C1.',
      },
      {
        step: 2,
        title: 'Bổ sung vi lượng cân đối',
        description: 'Phun phân bón lá trung vi lượng khi pH ổn định trong khoảng 5.5–6.5.',
      },
      {
        step: 3,
        title: 'Theo dõi lá lộc mới',
        description: 'Chụp lại lá cành mới sau 14 ngày để xác nhận phục hồi.',
      },
    ],
    relatedGuideId: 'bon-phan-can-doi-theo-giai-doan',
    relatedGuideTitle: 'Bổ sung vi lượng & cân đối phân bón mùa nuôi quả',
  },
  {
    id: 'HC-2026-004',
    code: 'HC-2026-004',
    memberId: 'TV-0008',
    memberName: 'Võ Thị Thu',
    memberAvatar: '/assets/members/avatar-tv0008.png',
    zoneId: 'KT-0004',
    zoneLabel: 'Khu Cao Nguyên 4',
    shortLocation: 'Cư Êbur',
    location: 'Cư Êbur, Buôn Ma Thuột, Đắk Lắk',
    areaHa: 2.25,
    variety: 'Arabica',
    checkDate: '22/10/2026',
    checkTime: '11:10',
    isoDate: '2026-10-22',
    scanImage: '/assets/health/leaf-brown-eye.png',
    aiDiagnosis: 'Khỏe mạnh',
    confidence: 97,
    aiSummary: 'Phiến lá xanh đậm đồng đều, không phát hiện dấu hiệu nấm bệnh hay sâu hại.',
    severity: 'low',
    expertStatus: 'not_needed',
    expertReviewedAt: '22/10/2026 lúc 11:30',
    sentToMemberAt: '11:32 · 22/10/2026',
    expertFeedback: 'Vườn phát triển ổn định, tiếp tục duy trì lịch chăm sóc định kỳ.',
    fieldNotes: 'Chế độ tưới và phân hữu cơ đạt chuẩn canh tác bền vững của HTX.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Duy trì chăm sóc định kỳ',
        description: 'Tiếp tục theo dõi ẩm độ đất và giữ lớp thảm phủ hữu cơ.',
      },
      {
        step: 2,
        title: 'Quét kiểm tra định kỳ',
        description: 'Thực hiện kiểm tra ngẫu nhiên 2 tuần/lần trong mùa mưa.',
      },
      {
        step: 3,
        title: 'Ghi nhật ký canh tác',
        description: 'Cập nhật đầy đủ lịch bón phân và tỉa cành trên ứng dụng.',
      },
    ],
  },
  {
    id: 'HC-2026-005',
    code: 'HC-2026-005',
    memberId: 'TV-0003',
    memberName: 'Lê Văn Minh',
    memberAvatar: '/assets/members/avatar-tv0003.png',
    zoneId: 'LO-B1',
    zoneLabel: 'Khu B · Lô B1',
    shortLocation: 'Cư M’gar',
    location: 'Cư Suê, Cư M’gar, Đắk Lắk',
    areaHa: 3.0,
    variety: 'Robusta',
    checkDate: '14/10/2026',
    checkTime: '15:05',
    isoDate: '2026-10-14',
    scanImage: '/assets/health/leaf-pink-mold.png',
    roi: { topPct: 31.0, leftPct: 33.0, widthPct: 21.0, heightPct: 24.0 },
    aiDiagnosis: 'Nấm hồng',
    confidence: 84,
    aiSummary: 'Vết nấm hồng trên chạc ba cành mang quả, cần tỉa bỏ cành khô.',
    severity: 'high',
    expertStatus: 'recommended',
    expertReviewedAt: '14/10/2026 lúc 16:45',
    sentToMemberAt: '16:50 · 14/10/2026',
    expertFeedback:
      'Đã cấp hướng dẫn cắt tỉa cành bệnh và xử lý thuốc gốc đồng tại các điểm phát sinh.',
    fieldNotes: 'Đã kiểm tra lại sau 10 ngày, vết bệnh đã khô.',
    treatmentSteps: [
      {
        step: 1,
        title: 'Cắt tỉa cành nhiễm bệnh',
        description: 'Loại bỏ hoàn toàn cành khô và mang ra khỏi vườn.',
      },
      {
        step: 2,
        title: 'Xử lý gốc đồng đúng liều',
        description: 'Phun phủ đều khu vực chạc ba cành theo đúng hướng dẫn kỹ thuật.',
      },
      {
        step: 3,
        title: 'Theo dõi hồi phục',
        description: 'Cập nhật hình ảnh cành mới sau 7–10 ngày.',
      },
    ],
    relatedAlertId: 'CB-008',
    relatedGuideId: 'phat-hien-som-benh-nam-hong',
    relatedGuideTitle: 'Phát hiện sớm & phòng trừ bệnh nấm hồng trên cành cà phê',
  },
];

function formatCurrentTimeLabel(): { reviewedAt: string; sentAt: string } {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return {
    reviewedAt: `${dd}/${mo}/${yyyy} lúc ${hh}:${mm}`,
    sentAt: `${hh}:${mm} · ${dd}/${mo}/${yyyy}`,
  };
}

/**
 * Load persisted health check records with safe fallback to seeded defaults.
 */
export function loadHealthChecks(): HealthCheckRecord[] {
  const parsed = readStorage<HealthCheckRecord[] | null>(HEALTH_CHECKS_STORAGE_KEY, null);
  return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_HEALTH_CHECKS;
}

/**
 * Persist health check records to localStorage.
 */
export function saveHealthChecks(records: HealthCheckRecord[]): void {
  writeStorage(HEALTH_CHECKS_STORAGE_KEY, records);
}

/**
 * Lookup a single health check record by ID.
 */
export function getHealthCheckById(checkId: string): HealthCheckRecord | undefined {
  const records = loadHealthChecks();
  return records.find((item) => item.id === checkId || item.code === checkId);
}

/**
 * Update expert review status (and optionally feedback) for a health check and persist.
 */
export function updateHealthCheckStatus(
  checkId: string,
  nextStatus: ExpertReviewStatus,
  feedback?: string,
): HealthCheckRecord[] {
  const records = loadHealthChecks();
  const { reviewedAt, sentAt } = formatCurrentTimeLabel();
  const updated = records.map((item) => {
    if (item.id !== checkId) return item;
    return {
      ...item,
      expertStatus: nextStatus,
      expertReviewedAt: nextStatus === 'pending' ? undefined : reviewedAt,
      sentToMemberAt: nextStatus === 'recommended' ? sentAt : item.sentToMemberAt,
      expertFeedback: feedback !== undefined ? feedback : item.expertFeedback,
    };
  });
  saveHealthChecks(updated);
  return updated;
}

/**
 * Save field notes (and optional expert feedback) for a health check and persist.
 */
export function saveHealthCheckNote(
  checkId: string,
  fieldNotes: string,
  expertFeedback?: string,
): HealthCheckRecord[] {
  const records = loadHealthChecks();
  const updated = records.map((item) => {
    if (item.id !== checkId) return item;
    return {
      ...item,
      fieldNotes,
      expertFeedback: expertFeedback !== undefined ? expertFeedback : item.expertFeedback,
    };
  });
  saveHealthChecks(updated);
  return updated;
}
