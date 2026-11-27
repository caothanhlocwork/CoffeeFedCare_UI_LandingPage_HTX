import { readStorage, writeStorage } from '../services/storage';

export type ZoneHealthStatus = 'healthy' | 'warning' | 'diseased' | 'uncultivated';

export type CoffeeVariety = 'Robusta' | 'Arabica';

export type DiaryActivityType =
  | 'fertilize'
  | 'water'
  | 'spray'
  | 'harvest'
  | 'prune';

export type DiaryRecordMethod = 'voice' | 'manual';

export type StatsPeriodKey = 'oct-2026' | 'sep-2026' | 'season-2026';

export interface ZoneMapPlacement {
  /** Left percentage on 690×728 base map canvas */
  leftPct: number;
  /** Top percentage on 690×728 base map canvas */
  topPct: number;
  /** Width percentage on 690×728 base map canvas */
  widthPct: number;
  /** Height percentage on 690×728 base map canvas */
  heightPct: number;
  /** Label badge left% */
  labelLeftPct: number;
  /** Label badge top% */
  labelTopPct: number;
  /** Popover card preferred left% */
  popoverLeftPct: number;
  /** Popover card preferred top% */
  popoverTopPct: number;
  /** Downloaded Figma SVG boundary asset, if primary map plot */
  svgAsset?: string;
  /** Optional selected highlight SVG asset */
  selectedSvgAsset?: string;
  /** Fallback SVG polygon points in 0..100 space when custom */
  fallbackPolygon?: string;
}

export interface ZonePeriodStats {
  totalLogs: number;
  breakdown: {
    fertilize: number;
    water: number;
    prune: number;
    spray: number;
  };
  harvestTons: number;
  avgCareIntervalDays: number;
  voicePercent: number;
  voiceCount: number;
}

export interface ZoneComparisonProfile {
  id: string;
  label: string;
  groupLabel: string;
  ownerLabel: string;
  fertilizeFreq: number;
  waterFreq: number;
  yieldPerHa: number;
}

export interface DiarySpecRow {
  label: string;
  value: string;
}

export interface DiaryHistoryEvent {
  time: string;
  label: string;
  tone: 'emerald' | 'slate';
}

export interface ZoneDiaryEntry {
  id: string;
  code: string;
  zoneId: string;
  periodKey: StatsPeriodKey;
  dateTimeLabel: string;
  dateLabel: string;
  timeLabel: string;
  updatedAtLabel: string;
  memberId?: string;
  memberCode: string;
  memberName: string;
  activityType: DiaryActivityType;
  activityLabel: string;
  recordMethod: DiaryRecordMethod;
  isShared: boolean;
  summaryText: string;
  appliedAreaHa: number;
  appliedScopeLabel: string;
  confirmationText: string;
  transcriptLines: string[];
  audioDurationSec?: number;
  specs: DiarySpecRow[];
  history: DiaryHistoryEvent[];
}

export interface ZonePlotRecord {
  id: string;
  code: string;
  shortBadge: string;
  shortLabel: string;
  areaLabel: string;
  fullName: string;
  ownerName: string;
  memberId?: string;
  memberCode?: string;
  variety: CoffeeVariety;
  areaHa: number;
  stage: string;
  status: ZoneHealthStatus;
  statusLabel: string;
  location: string;
  seasonLabel: string;
  isPrimaryMapPlot: boolean;
  mapPlacement: ZoneMapPlacement;
  statsByPeriod: Record<StatsPeriodKey, ZonePeriodStats>;
  comparisonMetrics: {
    fertilizeFreq: number;
    waterFreq: number;
    yieldPerHa: number;
  };
  diaries: ZoneDiaryEntry[];
}

export interface ZonesStoreState {
  lastSyncedLabel: string;
  plots: ZonePlotRecord[];
}

const STORAGE_KEY = 'coffeefed_zones_v1';

export const STATS_PERIOD_OPTIONS: { key: StatsPeriodKey; label: string }[] = [
  { key: 'oct-2026', label: '01/10 – 31/10/2026' },
  { key: 'sep-2026', label: '01/09 – 30/09/2026' },
  { key: 'season-2026', label: 'Cả niên vụ 2026' },
];

export const ACTIVITY_META: Record<
  DiaryActivityType,
  { label: string; bg: string; text: string }
> = {
  fertilize: { label: 'Bón phân', bg: 'bg-[#ecfdf5]', text: 'text-primary-solid' },
  water: { label: 'Tưới nước', bg: 'bg-[#ecfeff]', text: 'text-[#0e7490]' },
  spray: { label: 'Phun thuốc', bg: 'bg-[#fff7ed]', text: 'text-[#9a3412]' },
  harvest: { label: 'Thu hoạch', bg: 'bg-[#fefce8]', text: 'text-[#854d0e]' },
  prune: { label: 'Tỉa cành', bg: 'bg-[#f5f3ff]', text: 'text-[#6d28d9]' },
};

export const ZONE_STATUS_META: Record<
  ZoneHealthStatus,
  {
    label: string;
    pillBg: string;
    pillText: string;
    borderHex: string;
    dotAsset: string;
  }
> = {
  healthy: {
    label: 'Ổn định',
    pillBg: 'bg-mint-soft',
    pillText: 'text-primary-solid',
    borderHex: '#10b981',
    dotAsset: '/assets/zones/dot-healthy.svg',
  },
  warning: {
    label: 'Cảnh báo',
    pillBg: 'bg-[#fef3c7]',
    pillText: 'text-[#92400e]',
    borderHex: '#f59e0b',
    dotAsset: '/assets/zones/dot-warning.svg',
  },
  diseased: {
    label: 'Nhiễm bệnh',
    pillBg: 'bg-[#fee2e2]',
    pillText: 'text-[#b91c1c]',
    borderHex: '#ef4444',
    dotAsset: '/assets/zones/dot-diseased.svg',
  },
  uncultivated: {
    label: 'Chưa trồng',
    pillBg: 'bg-[#f1f5f9]',
    pillText: 'text-[#475569]',
    borderHex: '#94a3b8',
    dotAsset: '/assets/zones/dot-uncultivated.svg',
  },
};

export const HTX_AVERAGE_COMPARISON: ZoneComparisonProfile = {
  id: 'htx-avg',
  label: 'Trung bình HTX',
  groupLabel: 'Trung bình HTX',
  ownerLabel: 'Trung bình HTX',
  fertilizeFreq: 3.5,
  waterFreq: 7,
  yieldPerHa: 3.3,
};

function makeDiary(
  zoneId: string,
  zoneName: string,
  ownerName: string,
  memberCode: string,
  memberId: string | undefined,
  areaHa: number,
  seq: number,
  params: {
    code: string;
    periodKey?: StatsPeriodKey;
    dateLabel: string;
    timeLabel: string;
    updatedTimeLabel?: string;
    activityType: DiaryActivityType;
    recordMethod: DiaryRecordMethod;
    isShared?: boolean;
    summaryText: string;
    transcriptLines: string[];
    specs: DiarySpecRow[];
    audioDurationSec?: number;
    appliedAreaHa?: number;
    appliedScopeLabel?: string;
  }
): ZoneDiaryEntry {
  const isShared = params.isShared ?? true;
  const appliedArea = params.appliedAreaHa ?? areaHa;
  const updatedTime = params.updatedTimeLabel ?? params.timeLabel;
  const activityLabel = ACTIVITY_META[params.activityType].label;

  return {
    id: `${zoneId}-NK-${String(seq).padStart(3, '0')}`,
    code: params.code,
    zoneId,
    periodKey: params.periodKey ?? 'oct-2026',
    dateTimeLabel: `${params.dateLabel} · ${params.timeLabel}`,
    dateLabel: params.dateLabel,
    timeLabel: params.timeLabel,
    updatedAtLabel: `${params.dateLabel} · ${updatedTime}`,
    memberId,
    memberCode,
    memberName: ownerName,
    activityType: params.activityType,
    activityLabel,
    recordMethod: params.recordMethod,
    isShared,
    summaryText: isShared ? params.summaryText : 'Chưa chia sẻ',
    appliedAreaHa: appliedArea,
    appliedScopeLabel:
      params.appliedScopeLabel ?? `Toàn bộ diện tích ${zoneName.split('·').pop()?.trim() ?? zoneName}`,
    confirmationText:
      params.recordMethod === 'voice'
        ? 'Thành viên đã xác nhận nội dung chuyển giọng nói'
        : 'Thành viên đã nhập và lưu trực tiếp trên ứng dụng',
    transcriptLines: params.transcriptLines,
    audioDurationSec: params.recordMethod === 'voice' ? params.audioDurationSec ?? 22 : undefined,
    specs: params.specs,
    history: [
      {
        time: updatedTime,
        label: isShared ? 'Xác nhận và chia sẻ với HTX' : 'Lưu bản ghi riêng tư',
        tone: 'emerald',
      },
      {
        time: params.timeLabel,
        label:
          params.recordMethod === 'voice'
            ? 'Tạo nhật ký bằng giọng nói'
            : 'Tạo nhật ký bằng nhập tay',
        tone: 'slate',
      },
    ],
  };
}

/**
 * Showcase diaries for LO-A2 matching Figma 463:2722 and 463:2998, plus additional pages.
 */
const LO_A2_DIARIES: ZoneDiaryEntry[] = [
  {
    id: 'NK-2026-0842',
    code: 'NK-2026-0842',
    zoneId: 'LO-A2',
    periodKey: 'oct-2026',
    dateTimeLabel: '20/10/2026 · 08:30',
    dateLabel: '20/10/2026',
    timeLabel: '08:30',
    updatedAtLabel: '20/10/2026 · 08:35',
    memberId: 'TV-0001',
    memberCode: 'TV-0001',
    memberName: 'Nguyễn Văn Hùng',
    activityType: 'fertilize',
    activityLabel: 'Bón phân',
    recordMethod: 'voice',
    isShared: true,
    summaryText: 'Bón NPK 16-16-8, 350 kg / ha',
    appliedAreaHa: 3.6,
    appliedScopeLabel: 'Toàn bộ diện tích lô A2',
    confirmationText: 'Thành viên đã xác nhận nội dung chuyển giọng nói',
    transcriptLines: [
      '“Sáng nay tôi bón phân NPK 16-16-8 cho toàn bộ lô A2.',
      'Liều lượng 350 kg mỗi ha, tổng 1.260 kg cho 3,6 ha.',
      'Bón theo tán cây sau khi đất đủ ẩm.”',
    ],
    audioDurationSec: 24,
    specs: [
      { label: 'Loại phân bón', value: 'NPK 16-16-8' },
      { label: 'Liều lượng', value: '350 kg / ha' },
      { label: 'Tổng khối lượng', value: '1.260 kg' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
    history: [
      { time: '08:35', label: 'Xác nhận và chia sẻ với HTX', tone: 'emerald' },
      { time: '08:30', label: 'Tạo nhật ký bằng giọng nói', tone: 'slate' },
    ],
  },
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 2, {
    code: 'NK-2026-0841',
    dateLabel: '20/10/2026',
    timeLabel: '07:15',
    updatedTimeLabel: '07:18',
    activityType: 'water',
    recordMethod: 'manual',
    summaryText: 'Tưới nhỏ giọt trong 3 giờ',
    transcriptLines: [
      'Vận hành hệ thống tưới nhỏ giọt khu A2 từ 04:15 đến 07:15.',
      'Lưu lượng ổn định, độ ẩm đất tầng mặt đạt 68%, không có điểm nghẹt béc.',
    ],
    specs: [
      { label: 'Phương pháp tưới', value: 'Tưới nhỏ giọt' },
      { label: 'Thời gian vận hành', value: '3 giờ' },
      { label: 'Lưu lượng ước tính', value: '42 m³ / ha' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 3, {
    code: 'NK-2026-0840',
    dateLabel: '19/10/2026',
    timeLabel: '15:40',
    updatedTimeLabel: '15:42',
    activityType: 'spray',
    recordMethod: 'voice',
    isShared: false,
    summaryText: 'Chưa chia sẻ',
    transcriptLines: [],
    specs: [
      { label: 'Hoạt động', value: 'Phun phòng nấm lá' },
      { label: 'Quyền chia sẻ', value: 'Chưa chia sẻ chi tiết' },
      { label: 'Thời điểm ghi', value: '19/10/2026 · 15:40' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 4, {
    code: 'NK-2026-0839',
    dateLabel: '19/10/2026',
    timeLabel: '09:00',
    updatedTimeLabel: '09:10',
    activityType: 'harvest',
    recordMethod: 'manual',
    summaryText: 'Thu 2,4 tấn cà phê nhân',
    transcriptLines: [
      'Thu hái đợt 1 các hàng cây chín tỷ lệ > 85% tại phần sườn đông lô A2.',
      'Tổng sản lượng quy đổi cà phê nhân đạt 2,4 tấn, độ ẩm hạt tươi đạt chuẩn thu mua HTX.',
    ],
    appliedAreaHa: 1.8,
    appliedScopeLabel: 'Phần sườn đông lô A2',
    specs: [
      { label: 'Sản lượng nhân', value: '2,4 tấn' },
      { label: 'Tỷ lệ quả chín', value: '88%' },
      { label: 'Phương thức thu', value: 'Hái chọn thủ công' },
      { label: 'Diện tích áp dụng', value: '1,8 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 5, {
    code: 'NK-2026-0838',
    dateLabel: '18/10/2026',
    timeLabel: '06:45',
    updatedTimeLabel: '06:50',
    activityType: 'prune',
    recordMethod: 'voice',
    summaryText: 'Tỉa cành khô, tạo tán 0,8 ha',
    transcriptLines: [
      '“Sáng nay cắt tỉa cành tăm, cành khô sâu bệnh trên diện tích 0,8 ha khu vực đầu lô A2.',
      'Thu gom cành tỉa ủ gốc giữ ẩm cho cây bước vào giai đoạn nuôi quả.”',
    ],
    appliedAreaHa: 0.8,
    appliedScopeLabel: 'Đầu lô A2 (hàng 1–12)',
    audioDurationSec: 19,
    specs: [
      { label: 'Hạng mục tỉa', value: 'Cành khô & cành tăm' },
      { label: 'Mật độ tạo tán', value: 'Thông thoáng tầng giữa' },
      { label: 'Xử lý phụ phẩm', value: 'Ủ gốc giữ ẩm' },
      { label: 'Diện tích áp dụng', value: '0,8 ha' },
    ],
  }),
  // Page 2 items for LO-A2
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 6, {
    code: 'NK-2026-0835',
    dateLabel: '15/10/2026',
    timeLabel: '07:20',
    activityType: 'water',
    recordMethod: 'voice',
    summaryText: 'Tưới bổ sung giữ ẩm tầng rễ',
    transcriptLines: [
      '“Tưới bổ sung 2 giờ sáng nay do nắng gắt kéo dài 3 ngày liên tiếp tại khu A2.”',
    ],
    specs: [
      { label: 'Phương pháp tưới', value: 'Tưới nhỏ giọt' },
      { label: 'Thời gian vận hành', value: '2 giờ' },
      { label: 'Lưu lượng ước tính', value: '28 m³ / ha' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 7, {
    code: 'NK-2026-0831',
    dateLabel: '12/10/2026',
    timeLabel: '08:10',
    activityType: 'harvest',
    recordMethod: 'manual',
    summaryText: 'Thu 5,16 tấn cà phê nhân (đợt 2)',
    transcriptLines: [
      'Thu hoạch tập trung khu trung tâm lô A2, quả chín đồng đều, phân loại tạp chất ngay tại rẫy.',
    ],
    specs: [
      { label: 'Sản lượng nhân', value: '5,16 tấn' },
      { label: 'Tỷ lệ quả chín', value: '91%' },
      { label: 'Phương thức thu', value: 'Hái chọn' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 8, {
    code: 'NK-2026-0827',
    dateLabel: '09/10/2026',
    timeLabel: '14:15',
    activityType: 'fertilize',
    recordMethod: 'voice',
    summaryText: 'Bón phân hữu cơ vi sinh 500 kg / ha',
    transcriptLines: [
      '“Bổ sung phân hữu cơ vi sinh giúp cải tạo đất và tăng sức đề kháng rễ cho lô A2.”',
    ],
    specs: [
      { label: 'Loại phân bón', value: 'Hữu cơ vi sinh' },
      { label: 'Liều lượng', value: '500 kg / ha' },
      { label: 'Tổng khối lượng', value: '1.800 kg' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 9, {
    code: 'NK-2026-0822',
    dateLabel: '05/10/2026',
    timeLabel: '06:30',
    activityType: 'water',
    recordMethod: 'voice',
    summaryText: 'Tưới nhỏ giọt định kỳ buổi sáng',
    transcriptLines: [
      '“Mở van tưới nhỏ giọt định kỳ toàn lô A2 trong 2 giờ 30 phút.”',
    ],
    specs: [
      { label: 'Phương pháp tưới', value: 'Tưới nhỏ giọt' },
      { label: 'Thời gian vận hành', value: '2,5 giờ' },
      { label: 'Lưu lượng ước tính', value: '35 m³ / ha' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 10, {
    code: 'NK-2026-0818',
    dateLabel: '02/10/2026',
    timeLabel: '09:20',
    activityType: 'harvest',
    recordMethod: 'manual',
    summaryText: 'Thu 5,4 tấn cà phê nhân (đợt sớm)',
    transcriptLines: [
      'Thu hoạch các cây chín sớm phía tây bắc lô A2, chuyển thẳng về sân phơi HTX.',
    ],
    specs: [
      { label: 'Sản lượng nhân', value: '5,4 tấn' },
      { label: 'Tỷ lệ quả chín', value: '87%' },
      { label: 'Phương thức thu', value: 'Hái chọn' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  // Page 3 items + September items for filterability
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 11, {
    code: 'NK-2026-0810',
    periodKey: 'sep-2026',
    dateLabel: '24/09/2026',
    timeLabel: '07:45',
    activityType: 'fertilize',
    recordMethod: 'voice',
    summaryText: 'Bón Kali Sunfat nuôi hạt cuối vụ',
    transcriptLines: [
      '“Bón bổ sung Kali Sunfat 220 kg/ha giúp chắc nhân, tăng trọng lượng hạt trước thu hoạch.”',
    ],
    specs: [
      { label: 'Loại phân bón', value: 'Kali Sunfat (K₂SO₄)' },
      { label: 'Liều lượng', value: '220 kg / ha' },
      { label: 'Tổng khối lượng', value: '792 kg' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
  makeDiary('LO-A2', 'Khu A · Lô A2', 'Nguyễn Văn Hùng', 'TV-0001', 'TV-0001', 3.6, 12, {
    code: 'NK-2026-0804',
    periodKey: 'sep-2026',
    dateLabel: '18/09/2026',
    timeLabel: '16:00',
    activityType: 'prune',
    recordMethod: 'manual',
    summaryText: 'Làm sạch cỏ gốc và tỉa chồi vượt',
    transcriptLines: [
      'Phát quang cỏ quanh gốc kết hợp tỉa chồi vượt trên toàn bộ 3,6 ha lô A2.',
    ],
    specs: [
      { label: 'Hạng mục tỉa', value: 'Chồi vượt & cỏ gốc' },
      { label: 'Phương pháp', value: 'Thủ công & máy cắt cỏ' },
      { label: 'Nhân công', value: '4 người / 1 ngày' },
      { label: 'Diện tích áp dụng', value: '3,6 ha' },
    ],
  }),
];

function createStandardPlotDiaries(params: {
  zoneId: string;
  zoneName: string;
  ownerName: string;
  memberCode: string;
  memberId?: string;
  areaHa: number;
  variety: CoffeeVariety;
  status: ZoneHealthStatus;
}): ZoneDiaryEntry[] {
  const { zoneId, zoneName, ownerName, memberCode, memberId, areaHa, variety, status } = params;
  const baseNum = zoneId.replace(/\D/g, '') || '1';
  const prefix = `NK-${baseNum}0`;

  if (status === 'uncultivated') {
    return [
      makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 1, {
        code: `${prefix}-01`,
        dateLabel: '19/10/2026',
        timeLabel: '09:00',
        activityType: 'prune',
        recordMethod: 'manual',
        summaryText: 'Dọn thực bì, chuẩn bị làm đất tái canh',
        transcriptLines: [
          `Kiểm tra mặt bằng ${zoneName}, phát dọn thực bì chuẩn bị hố trồng mới niên vụ tới.`,
        ],
        specs: [
          { label: 'Hạng mục', value: 'Dọn thực bì & cày xới' },
          { label: 'Độ ẩm đất', value: '58%' },
          { label: 'Tiến độ', value: '60% diện tích' },
          { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
        ],
      }),
      makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 2, {
        code: `${prefix}-02`,
        dateLabel: '12/10/2026',
        timeLabel: '15:10',
        activityType: 'fertilize',
        recordMethod: 'voice',
        summaryText: 'Rải vôi bột xử lý pH đất trước trồng',
        transcriptLines: [
          `“Rải vôi bột nông nghiệp 600 kg/ha để khử chua và diệt mầm nấm đất tại ${zoneName}.”`,
        ],
        specs: [
          { label: 'Vật tư', value: 'Vôi bột nông nghiệp' },
          { label: 'Liều lượng', value: '600 kg / ha' },
          { label: 'Tổng khối lượng', value: `${Math.round(600 * areaHa)} kg` },
          { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
        ],
      }),
      makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 3, {
        code: `${prefix}-03`,
        periodKey: 'sep-2026',
        dateLabel: '28/09/2026',
        timeLabel: '08:15',
        activityType: 'water',
        recordMethod: 'manual',
        summaryText: 'Kiểm tra tuyến ống tưới chờ lắp đặt',
        transcriptLines: [
          `Thử áp lực đường ống chính dẫn vào ${zoneName} trước khi đào hố trồng mới.`,
        ],
        specs: [
          { label: 'Hệ thống', value: 'Đường ống chính HDPE' },
          { label: 'Áp lực thử', value: '2,4 bar' },
          { label: 'Kết quả', value: 'Đạt yêu cầu' },
          { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
        ],
      }),
    ];
  }

  return [
    makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 1, {
      code: `${prefix}-01`,
      dateLabel: '20/10/2026',
      timeLabel: '08:15',
      activityType: status === 'diseased' || status === 'warning' ? 'spray' : 'fertilize',
      recordMethod: 'voice',
      summaryText:
        status === 'diseased'
          ? 'Phun chế phẩm sinh học trị gỉ sắt lá'
          : status === 'warning'
            ? 'Phun phòng nấm lá kết hợp kiểm tra tán'
            : `Bón phân NPK cân đối cho ${variety}`,
      transcriptLines: [
        status === 'diseased'
          ? `“Phun phòng trừ gỉ sắt lá bằng chế phẩm sinh học gốc đồng tại các hàng cây nhiễm nhẹ của ${zoneName}.”`
          : status === 'warning'
            ? `“Kiểm tra mặt dưới lá nghi ngờ đốm vàng và phun phòng sinh học toàn bộ ${zoneName}.”`
            : `“Bón bổ sung NPK chuyên dùng cà phê ${variety} với liều 300 kg/ha cho toàn bộ ${zoneName}.”`,
      ],
      specs:
        status === 'diseased' || status === 'warning'
          ? [
              { label: 'Chế phẩm sử dụng', value: 'Gốc đồng sinh học Nano Cu' },
              { label: 'Nồng độ pha', value: '25 ml / bình 20L' },
              { label: 'Phạm vi xử lý', value: status === 'diseased' ? 'Toàn lô + vùng đệm' : 'Các hàng cảnh báo' },
              { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
            ]
          : [
              { label: 'Loại phân bón', value: 'NPK 16-16-8' },
              { label: 'Liều lượng', value: '300 kg / ha' },
              { label: 'Tổng khối lượng', value: `${Math.round(300 * areaHa)} kg` },
              { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
            ],
    }),
    makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 2, {
      code: `${prefix}-02`,
      dateLabel: '18/10/2026',
      timeLabel: '06:50',
      activityType: 'water',
      recordMethod: 'manual',
      summaryText: 'Tưới giữ ẩm 2,5 giờ vào sáng sớm',
      transcriptLines: [
        `Tưới đều toàn bộ ${zoneName}, đảm bảo độ ẩm tầng rễ ổn định trong giai đoạn nuôi quả.`,
      ],
      specs: [
        { label: 'Phương pháp tưới', value: 'Tưới phun mưa gốc' },
        { label: 'Thời gian vận hành', value: '2,5 giờ' },
        { label: 'Lưu lượng ước tính', value: '36 m³ / ha' },
        { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
      ],
    }),
    makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 3, {
      code: `${prefix}-03`,
      dateLabel: '14/10/2026',
      timeLabel: '15:20',
      activityType: 'prune',
      recordMethod: 'voice',
      isShared: status !== 'warning',
      summaryText: 'Tỉa chồi vượt và thông thoáng tán',
      transcriptLines: [
        `“Tỉa bỏ chồi vượt và cành sâu bệnh ở tầng dưới giúp vườn ${zoneName} thông thoáng hơn.”`,
      ],
      specs: [
        { label: 'Hạng mục tỉa', value: 'Chồi vượt & cành tăm' },
        { label: 'Dụng cụ', value: 'Kéo cắt cành khử khuẩn' },
        { label: 'Xử lý cành bệnh', value: 'Thu gom đốt ngoài rẫy' },
        { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
      ],
    }),
    makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 4, {
      code: `${prefix}-04`,
      dateLabel: '10/10/2026',
      timeLabel: '09:30',
      activityType: 'harvest',
      recordMethod: 'manual',
      summaryText: `Thu bói ${(areaHa * 1.4).toFixed(1).replace('.', ',')} tấn cà phê nhân`,
      transcriptLines: [
        `Thu hái chọn quả chín đỏ đợt đầu tại ${zoneName}, kiểm tra chất lượng hạt đạt chuẩn HTX.`,
      ],
      specs: [
        { label: 'Sản lượng nhân', value: `${(areaHa * 1.4).toFixed(1).replace('.', ',')} tấn` },
        { label: 'Tỷ lệ quả chín', value: '86%' },
        { label: 'Phương thức thu', value: 'Hái chọn' },
        { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
      ],
    }),
    makeDiary(zoneId, zoneName, ownerName, memberCode, memberId, areaHa, 5, {
      code: `${prefix}-05`,
      periodKey: 'sep-2026',
      dateLabel: '25/09/2026',
      timeLabel: '07:40',
      activityType: 'fertilize',
      recordMethod: 'voice',
      summaryText: 'Bón phân hữu cơ kết hợp vi lượng',
      transcriptLines: [
        `“Bón phân hữu cơ hoai mục 400 kg/ha cho toàn bộ ${zoneName} trước cao điểm mùa thu hoạch.”`,
      ],
      specs: [
        { label: 'Loại phân bón', value: 'Hữu cơ vi sinh + Bo/Zn' },
        { label: 'Liều lượng', value: '400 kg / ha' },
        { label: 'Tổng khối lượng', value: `${Math.round(400 * areaHa)} kg` },
        { label: 'Diện tích áp dụng', value: `${areaHa.toString().replace('.', ',')} ha` },
      ],
    }),
  ];
}

export const DEFAULT_ZONES: ZonePlotRecord[] = [
  {
    id: 'LO-A1',
    code: 'LO-A1',
    shortBadge: 'A1',
    shortLabel: 'Lô A1',
    areaLabel: 'Khu A',
    fullName: 'Khu A · Lô A1',
    ownerName: 'Chưa cập nhật tên',
    memberCode: 'TV-0009',
    variety: 'Robusta',
    areaHa: 4.2,
    stage: 'Nuôi quả',
    status: 'healthy',
    statusLabel: 'Ổn định',
    location: 'Cư M’gar, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: true,
    mapPlacement: {
      leftPct: (69 / 690) * 100,
      topPct: ((189 - 111) / 728) * 100,
      widthPct: (270 / 690) * 100,
      heightPct: (202 / 728) * 100,
      labelLeftPct: (171 / 690) * 100,
      labelTopPct: ((277 - 111) / 728) * 100,
      popoverLeftPct: (95 / 690) * 100,
      popoverTopPct: ((312 - 111) / 728) * 100,
      svgAsset: '/assets/zones/plot-a1-healthy.svg',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 28,
        breakdown: { fertilize: 7, water: 14, prune: 4, spray: 3 },
        harvestTons: 14.1,
        avgCareIntervalDays: 5,
        voicePercent: 64,
        voiceCount: 18,
      },
      'sep-2026': {
        totalLogs: 24,
        breakdown: { fertilize: 6, water: 12, prune: 4, spray: 2 },
        harvestTons: 2.8,
        avgCareIntervalDays: 5,
        voicePercent: 62,
        voiceCount: 15,
      },
      'season-2026': {
        totalLogs: 148,
        breakdown: { fertilize: 36, water: 72, prune: 24, spray: 16 },
        harvestTons: 18.9,
        avgCareIntervalDays: 5,
        voicePercent: 65,
        voiceCount: 96,
      },
    },
    comparisonMetrics: { fertilizeFreq: 4.0, waterFreq: 7.5, yieldPerHa: 3.4 },
    diaries: createStandardPlotDiaries({
      zoneId: 'LO-A1',
      zoneName: 'Khu A · Lô A1',
      ownerName: 'Chưa cập nhật tên',
      memberCode: 'TV-0009',
      areaHa: 4.2,
      variety: 'Robusta',
      status: 'healthy',
    }),
  },
  {
    id: 'LO-A2',
    code: 'LO-A2',
    shortBadge: 'A2',
    shortLabel: 'Lô A2',
    areaLabel: 'Khu A',
    fullName: 'Khu A · Lô A2',
    ownerName: 'Nguyễn Văn Hùng',
    memberId: 'TV-0001',
    memberCode: 'TV-0001',
    variety: 'Robusta',
    areaHa: 3.6,
    stage: 'Thu hoạch',
    status: 'healthy',
    statusLabel: 'Ổn định',
    location: 'Cư M’gar, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: true,
    mapPlacement: {
      leftPct: (34 / 690) * 100,
      topPct: ((124 - 111) / 728) * 100,
      widthPct: (189 / 690) * 100,
      heightPct: (84 / 728) * 100,
      labelLeftPct: (101 / 690) * 100,
      labelTopPct: ((154 - 111) / 728) * 100,
      popoverLeftPct: (39 / 690) * 100,
      popoverTopPct: ((227 - 111) / 728) * 100,
      svgAsset: '/assets/zones/plot-a2-healthy.svg',
      selectedSvgAsset: '/assets/zones/plot-a2-selected.svg',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 32,
        breakdown: { fertilize: 8, water: 16, prune: 5, spray: 3 },
        harvestTons: 12.96,
        avgCareIntervalDays: 4,
        voicePercent: 69,
        voiceCount: 22,
      },
      'sep-2026': {
        totalLogs: 27,
        breakdown: { fertilize: 7, water: 13, prune: 4, spray: 3 },
        harvestTons: 3.1,
        avgCareIntervalDays: 5,
        voicePercent: 67,
        voiceCount: 18,
      },
      'season-2026': {
        totalLogs: 176,
        breakdown: { fertilize: 42, water: 86, prune: 28, spray: 20 },
        harvestTons: 16.06,
        avgCareIntervalDays: 4,
        voicePercent: 70,
        voiceCount: 123,
      },
    },
    comparisonMetrics: { fertilizeFreq: 4, waterFreq: 8, yieldPerHa: 3.6 },
    diaries: LO_A2_DIARIES,
  },
  {
    id: 'LO-B1',
    code: 'LO-B1',
    shortBadge: 'B1',
    shortLabel: 'Lô B1',
    areaLabel: 'Khu B',
    fullName: 'Khu B · Lô B1',
    ownerName: 'Trần Thị Mai',
    memberCode: 'TV-0010',
    variety: 'Robusta',
    areaHa: 2.8,
    stage: 'Nuôi quả',
    status: 'warning',
    statusLabel: 'Cảnh báo',
    location: 'Cư M’gar, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: true,
    mapPlacement: {
      leftPct: (376 / 690) * 100,
      topPct: ((224 - 111) / 728) * 100,
      widthPct: (248 / 690) * 100,
      heightPct: (232 / 728) * 100,
      labelLeftPct: (476 / 690) * 100,
      labelTopPct: ((320 - 111) / 728) * 100,
      popoverLeftPct: (355 / 690) * 100,
      popoverTopPct: ((356 - 111) / 728) * 100,
      svgAsset: '/assets/zones/plot-b1-warning.svg',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 25,
        breakdown: { fertilize: 6, water: 12, prune: 3, spray: 4 },
        harvestTons: 8.4,
        avgCareIntervalDays: 6,
        voicePercent: 60,
        voiceCount: 15,
      },
      'sep-2026': {
        totalLogs: 21,
        breakdown: { fertilize: 5, water: 11, prune: 3, spray: 2 },
        harvestTons: 1.9,
        avgCareIntervalDays: 6,
        voicePercent: 57,
        voiceCount: 12,
      },
      'season-2026': {
        totalLogs: 132,
        breakdown: { fertilize: 30, water: 64, prune: 20, spray: 18 },
        harvestTons: 10.3,
        avgCareIntervalDays: 6,
        voicePercent: 61,
        voiceCount: 81,
      },
    },
    comparisonMetrics: { fertilizeFreq: 3, waterFreq: 6, yieldPerHa: 3.0 },
    diaries: createStandardPlotDiaries({
      zoneId: 'LO-B1',
      zoneName: 'Khu B · Lô B1',
      ownerName: 'Trần Thị Mai',
      memberCode: 'TV-0010',
      areaHa: 2.8,
      variety: 'Robusta',
      status: 'warning',
    }),
  },
  {
    id: 'LO-C1',
    code: 'LO-C1',
    shortBadge: 'C1',
    shortLabel: 'Lô C1',
    areaLabel: 'Khu C',
    fullName: 'Khu C · Lô C1',
    ownerName: 'Lê Văn Thành',
    memberCode: 'TV-0011',
    variety: 'Robusta',
    areaHa: 1.5,
    stage: 'Điều trị bệnh',
    status: 'diseased',
    statusLabel: 'Nhiễm bệnh',
    location: 'Cư M’gar, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: true,
    mapPlacement: {
      leftPct: (199 / 690) * 100,
      topPct: ((481 - 111) / 728) * 100,
      widthPct: (231 / 690) * 100,
      heightPct: (178 / 728) * 100,
      labelLeftPct: (292 / 690) * 100,
      labelTopPct: ((557 - 111) / 728) * 100,
      popoverLeftPct: (210 / 690) * 100,
      popoverTopPct: ((446 - 111) / 728) * 100,
      svgAsset: '/assets/zones/plot-c1-diseased.svg',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 22,
        breakdown: { fertilize: 4, water: 10, prune: 3, spray: 5 },
        harvestTons: 3.9,
        avgCareIntervalDays: 3,
        voicePercent: 73,
        voiceCount: 16,
      },
      'sep-2026': {
        totalLogs: 19,
        breakdown: { fertilize: 4, water: 9, prune: 3, spray: 3 },
        harvestTons: 1.1,
        avgCareIntervalDays: 4,
        voicePercent: 68,
        voiceCount: 13,
      },
      'season-2026': {
        totalLogs: 118,
        breakdown: { fertilize: 24, water: 52, prune: 18, spray: 24 },
        harvestTons: 5.0,
        avgCareIntervalDays: 4,
        voicePercent: 71,
        voiceCount: 84,
      },
    },
    comparisonMetrics: { fertilizeFreq: 2.5, waterFreq: 5.5, yieldPerHa: 2.6 },
    diaries: createStandardPlotDiaries({
      zoneId: 'LO-C1',
      zoneName: 'Khu C · Lô C1',
      ownerName: 'Lê Văn Thành',
      memberCode: 'TV-0011',
      areaHa: 1.5,
      variety: 'Robusta',
      status: 'diseased',
    }),
  },
  {
    id: 'LO-B2',
    code: 'LO-B2',
    shortBadge: 'B2',
    shortLabel: 'Lô B2',
    areaLabel: 'Khu B',
    fullName: 'Khu B · Lô B2',
    ownerName: 'Phạm Thị Hoa',
    memberCode: 'TV-0012',
    variety: 'Arabica',
    areaHa: 3.2,
    stage: 'Thu hoạch',
    status: 'healthy',
    statusLabel: 'Ổn định',
    location: 'Cư M’gar, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: true,
    mapPlacement: {
      leftPct: (317 / 690) * 100,
      topPct: ((140 - 111) / 728) * 100,
      widthPct: (186 / 690) * 100,
      heightPct: (83 / 728) * 100,
      labelLeftPct: (384 / 690) * 100,
      labelTopPct: ((166 - 111) / 728) * 100,
      popoverLeftPct: (317 / 690) * 100,
      popoverTopPct: ((205 - 111) / 728) * 100,
      svgAsset: '/assets/zones/plot-b2-healthy.svg',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 29,
        breakdown: { fertilize: 7, water: 15, prune: 4, spray: 3 },
        harvestTons: 10.24,
        avgCareIntervalDays: 4,
        voicePercent: 72,
        voiceCount: 21,
      },
      'sep-2026': {
        totalLogs: 25,
        breakdown: { fertilize: 6, water: 13, prune: 4, spray: 2 },
        harvestTons: 2.4,
        avgCareIntervalDays: 5,
        voicePercent: 68,
        voiceCount: 17,
      },
      'season-2026': {
        totalLogs: 154,
        breakdown: { fertilize: 38, water: 76, prune: 24, spray: 16 },
        harvestTons: 12.64,
        avgCareIntervalDays: 4,
        voicePercent: 71,
        voiceCount: 109,
      },
    },
    comparisonMetrics: { fertilizeFreq: 3.5, waterFreq: 7.0, yieldPerHa: 3.2 },
    diaries: createStandardPlotDiaries({
      zoneId: 'LO-B2',
      zoneName: 'Khu B · Lô B2',
      ownerName: 'Phạm Thị Hoa',
      memberCode: 'TV-0012',
      areaHa: 3.2,
      variety: 'Arabica',
      status: 'healthy',
    }),
  },
  {
    id: 'LO-D1',
    code: 'LO-D1',
    shortBadge: 'D1',
    shortLabel: 'Lô D1',
    areaLabel: 'Khu D',
    fullName: 'Khu D · Lô D1',
    ownerName: 'Hoàng Văn Đức',
    memberId: 'TV-0005',
    memberCode: 'TV-0005',
    variety: 'Robusta',
    areaHa: 2.4,
    stage: 'Chờ tái canh',
    status: 'uncultivated',
    statusLabel: 'Chưa trồng',
    location: 'Cư M’gar, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: true,
    mapPlacement: {
      leftPct: (472 / 690) * 100,
      topPct: ((509 - 111) / 728) * 100,
      widthPct: (175 / 690) * 100,
      heightPct: (177 / 728) * 100,
      labelLeftPct: (550 / 690) * 100,
      labelTopPct: ((588 - 111) / 728) * 100,
      popoverLeftPct: (375 / 690) * 100,
      popoverTopPct: ((448 - 111) / 728) * 100,
      svgAsset: '/assets/zones/plot-d1-uncultivated.svg',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 6,
        breakdown: { fertilize: 2, water: 1, prune: 3, spray: 0 },
        harvestTons: 0,
        avgCareIntervalDays: 12,
        voicePercent: 50,
        voiceCount: 3,
      },
      'sep-2026': {
        totalLogs: 4,
        breakdown: { fertilize: 1, water: 1, prune: 2, spray: 0 },
        harvestTons: 0,
        avgCareIntervalDays: 14,
        voicePercent: 50,
        voiceCount: 2,
      },
      'season-2026': {
        totalLogs: 18,
        breakdown: { fertilize: 6, water: 4, prune: 8, spray: 0 },
        harvestTons: 0,
        avgCareIntervalDays: 13,
        voicePercent: 50,
        voiceCount: 9,
      },
    },
    comparisonMetrics: { fertilizeFreq: 1.0, waterFreq: 1.5, yieldPerHa: 0 },
    diaries: createStandardPlotDiaries({
      zoneId: 'LO-D1',
      zoneName: 'Khu D · Lô D1',
      ownerName: 'Hoàng Văn Đức',
      memberCode: 'TV-0005',
      memberId: 'TV-0005',
      areaHa: 2.4,
      variety: 'Robusta',
      status: 'uncultivated',
    }),
  },
  // Member TV-0001 zones matching src/data/membersData.ts
  {
    id: 'KT-0001',
    code: 'KT-0001',
    shortBadge: 'KT1',
    shortLabel: 'Khu Đồi 1',
    areaLabel: 'Khu Đồi',
    fullName: 'Khu Đồi 1 · KT-0001',
    ownerName: 'Nguyễn Văn Hùng',
    memberId: 'TV-0001',
    memberCode: 'TV-0001',
    variety: 'Robusta',
    areaHa: 3.5,
    stage: 'Nuôi quả',
    status: 'healthy',
    statusLabel: 'Ổn định',
    location: 'Thôn 6, xã Cư Suê, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: false,
    mapPlacement: {
      leftPct: 6,
      topPct: 45,
      widthPct: 24,
      heightPct: 20,
      labelLeftPct: 14,
      labelTopPct: 53,
      popoverLeftPct: 8,
      popoverTopPct: 30,
      fallbackPolygon: '10,20 85,5 96,65 55,95 6,72',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 26,
        breakdown: { fertilize: 6, water: 14, prune: 4, spray: 2 },
        harvestTons: 11.2,
        avgCareIntervalDays: 5,
        voicePercent: 69,
        voiceCount: 18,
      },
      'sep-2026': {
        totalLogs: 22,
        breakdown: { fertilize: 5, water: 11, prune: 4, spray: 2 },
        harvestTons: 2.5,
        avgCareIntervalDays: 5,
        voicePercent: 64,
        voiceCount: 14,
      },
      'season-2026': {
        totalLogs: 142,
        breakdown: { fertilize: 34, water: 72, prune: 22, spray: 14 },
        harvestTons: 13.7,
        avgCareIntervalDays: 5,
        voicePercent: 68,
        voiceCount: 97,
      },
    },
    comparisonMetrics: { fertilizeFreq: 3.8, waterFreq: 7.4, yieldPerHa: 3.2 },
    diaries: createStandardPlotDiaries({
      zoneId: 'KT-0001',
      zoneName: 'Khu Đồi 1 · KT-0001',
      ownerName: 'Nguyễn Văn Hùng',
      memberCode: 'TV-0001',
      memberId: 'TV-0001',
      areaHa: 3.5,
      variety: 'Robusta',
      status: 'healthy',
    }),
  },
  {
    id: 'KT-0002',
    code: 'KT-0002',
    shortBadge: 'KT2',
    shortLabel: 'Khu Suối 2',
    areaLabel: 'Khu Suối',
    fullName: 'Khu Suối 2 · KT-0002',
    ownerName: 'Nguyễn Văn Hùng',
    memberId: 'TV-0001',
    memberCode: 'TV-0001',
    variety: 'Robusta',
    areaHa: 4.0,
    stage: 'Thu hoạch',
    status: 'healthy',
    statusLabel: 'Ổn định',
    location: 'Thôn 6, xã Cư Suê, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: false,
    mapPlacement: {
      leftPct: 72,
      topPct: 6,
      widthPct: 22,
      heightPct: 18,
      labelLeftPct: 80,
      labelTopPct: 13,
      popoverLeftPct: 54,
      popoverTopPct: 24,
      fallbackPolygon: '8,15 88,8 95,70 42,92 5,65',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 30,
        breakdown: { fertilize: 7, water: 15, prune: 5, spray: 3 },
        harvestTons: 14.0,
        avgCareIntervalDays: 4,
        voicePercent: 70,
        voiceCount: 21,
      },
      'sep-2026': {
        totalLogs: 25,
        breakdown: { fertilize: 6, water: 13, prune: 4, spray: 2 },
        harvestTons: 3.0,
        avgCareIntervalDays: 5,
        voicePercent: 68,
        voiceCount: 17,
      },
      'season-2026': {
        totalLogs: 164,
        breakdown: { fertilize: 38, water: 82, prune: 26, spray: 18 },
        harvestTons: 17.0,
        avgCareIntervalDays: 4,
        voicePercent: 70,
        voiceCount: 115,
      },
    },
    comparisonMetrics: { fertilizeFreq: 4.0, waterFreq: 7.8, yieldPerHa: 3.5 },
    diaries: createStandardPlotDiaries({
      zoneId: 'KT-0002',
      zoneName: 'Khu Suối 2 · KT-0002',
      ownerName: 'Nguyễn Văn Hùng',
      memberCode: 'TV-0001',
      memberId: 'TV-0001',
      areaHa: 4.0,
      variety: 'Robusta',
      status: 'healthy',
    }),
  },
  {
    id: 'KT-0003',
    code: 'KT-0003',
    shortBadge: 'KT3',
    shortLabel: 'Khu Sườn Đồi 3',
    areaLabel: 'Sườn Đồi',
    fullName: 'Khu Sườn Đồi 3 · KT-0003',
    ownerName: 'Nguyễn Văn Hùng',
    memberId: 'TV-0001',
    memberCode: 'TV-0001',
    variety: 'Robusta',
    areaHa: 2.75,
    stage: 'Nuôi quả',
    status: 'warning',
    statusLabel: 'Cảnh báo',
    location: 'Thôn 6, xã Cư Suê, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: false,
    mapPlacement: {
      leftPct: 68,
      topPct: 48,
      widthPct: 24,
      heightPct: 20,
      labelLeftPct: 77,
      labelTopPct: 56,
      popoverLeftPct: 45,
      popoverTopPct: 33,
      fallbackPolygon: '12,10 86,18 94,76 38,94 6,58',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 24,
        breakdown: { fertilize: 5, water: 11, prune: 3, spray: 5 },
        harvestTons: 7.7,
        avgCareIntervalDays: 5,
        voicePercent: 67,
        voiceCount: 16,
      },
      'sep-2026': {
        totalLogs: 20,
        breakdown: { fertilize: 5, water: 10, prune: 2, spray: 3 },
        harvestTons: 1.8,
        avgCareIntervalDays: 5,
        voicePercent: 65,
        voiceCount: 13,
      },
      'season-2026': {
        totalLogs: 126,
        breakdown: { fertilize: 28, water: 58, prune: 18, spray: 22 },
        harvestTons: 9.5,
        avgCareIntervalDays: 5,
        voicePercent: 66,
        voiceCount: 83,
      },
    },
    comparisonMetrics: { fertilizeFreq: 3.1, waterFreq: 6.2, yieldPerHa: 2.8 },
    diaries: createStandardPlotDiaries({
      zoneId: 'KT-0003',
      zoneName: 'Khu Sườn Đồi 3 · KT-0003',
      ownerName: 'Nguyễn Văn Hùng',
      memberCode: 'TV-0001',
      memberId: 'TV-0001',
      areaHa: 2.75,
      variety: 'Robusta',
      status: 'warning',
    }),
  },
  {
    id: 'KT-0004',
    code: 'KT-0004',
    shortBadge: 'KT4',
    shortLabel: 'Khu Cao Nguyên 4',
    areaLabel: 'Cao Nguyên',
    fullName: 'Khu Cao Nguyên 4 · KT-0004',
    ownerName: 'Nguyễn Văn Hùng',
    memberId: 'TV-0001',
    memberCode: 'TV-0001',
    variety: 'Arabica',
    areaHa: 2.25,
    stage: 'Kiến thiết',
    status: 'healthy',
    statusLabel: 'Ổn định',
    location: 'Thôn 6, xã Cư Suê, Đắk Lắk',
    seasonLabel: 'Niên vụ 2026–2027',
    isPrimaryMapPlot: false,
    mapPlacement: {
      leftPct: 7,
      topPct: 68,
      widthPct: 22,
      heightPct: 18,
      labelLeftPct: 15,
      labelTopPct: 75,
      popoverLeftPct: 10,
      popoverTopPct: 50,
      fallbackPolygon: '8,18 82,6 94,68 48,94 6,72',
    },
    statsByPeriod: {
      'oct-2026': {
        totalLogs: 19,
        breakdown: { fertilize: 5, water: 9, prune: 3, spray: 2 },
        harvestTons: 6.75,
        avgCareIntervalDays: 6,
        voicePercent: 63,
        voiceCount: 12,
      },
      'sep-2026': {
        totalLogs: 17,
        breakdown: { fertilize: 4, water: 9, prune: 2, spray: 2 },
        harvestTons: 1.5,
        avgCareIntervalDays: 6,
        voicePercent: 59,
        voiceCount: 10,
      },
      'season-2026': {
        totalLogs: 104,
        breakdown: { fertilize: 26, water: 50, prune: 16, spray: 12 },
        harvestTons: 8.25,
        avgCareIntervalDays: 6,
        voicePercent: 63,
        voiceCount: 65,
      },
    },
    comparisonMetrics: { fertilizeFreq: 3.4, waterFreq: 6.8, yieldPerHa: 3.0 },
    diaries: createStandardPlotDiaries({
      zoneId: 'KT-0004',
      zoneName: 'Khu Cao Nguyên 4 · KT-0004',
      ownerName: 'Nguyễn Văn Hùng',
      memberCode: 'TV-0001',
      memberId: 'TV-0001',
      areaHa: 2.25,
      variety: 'Arabica',
      status: 'healthy',
    }),
  },
];

export function formatAreaVi(area: number): string {
  return area.toLocaleString('vi-VN', {
    minimumFractionDigits: area % 1 === 0 ? 1 : 2,
    maximumFractionDigits: 2,
  });
}

export function formatNumberVi(value: number, maxDecimals = 2): string {
  return value.toLocaleString('vi-VN', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
    maximumFractionDigits: maxDecimals,
  });
}

export function loadZonesStore(): ZonesStoreState {
  const parsed = readStorage<ZonesStoreState | null>(STORAGE_KEY, null);
  if (parsed && Array.isArray(parsed.plots) && parsed.plots.length > 0) {
    return parsed;
  }
  const initial: ZonesStoreState = {
    lastSyncedLabel: '09:42 · 20/10/2026',
    plots: DEFAULT_ZONES,
  };
  saveZonesStore(initial);
  return initial;
}

export function saveZonesStore(store: ZonesStoreState): void {
  writeStorage(STORAGE_KEY, store);
}

export function getZoneById(zoneId: string | undefined): ZonePlotRecord | undefined {
  if (!zoneId) return undefined;
  const decoded = decodeURIComponent(zoneId).trim().toLowerCase();
  const store = loadZonesStore();
  return store.plots.find(
    (z) =>
      z.id.toLowerCase() === decoded ||
      z.code.toLowerCase() === decoded ||
      z.shortBadge.toLowerCase() === decoded
  );
}

export function getDiaryById(
  zoneId: string | undefined,
  diaryId: string | undefined
): { zone: ZonePlotRecord; diary: ZoneDiaryEntry } | undefined {
  const zone = getZoneById(zoneId);
  if (!zone || !diaryId) return undefined;
  const decoded = decodeURIComponent(diaryId).trim().toLowerCase();
  const diary = zone.diaries.find(
    (d) => d.id.toLowerCase() === decoded || d.code.toLowerCase() === decoded
  );
  if (!diary) return undefined;
  return { zone, diary };
}

export function syncZonesTimestamp(): ZonesStoreState {
  const store = loadZonesStore();
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const updated: ZonesStoreState = {
    ...store,
    lastSyncedLabel: `${hh}:${mm} · ${dd}/${mo}/${yyyy}`,
  };
  saveZonesStore(updated);
  return updated;
}

export function getComparisonOptions(mode: 'zone' | 'member', plots: ZonePlotRecord[]): ZoneComparisonProfile[] {
  if (mode === 'zone') {
    const areaProfiles: ZoneComparisonProfile[] = [
      {
        id: 'Khu A',
        label: 'Khu A',
        groupLabel: 'Khu A',
        ownerLabel: 'Khu A (Lô A1–A2)',
        fertilizeFreq: 4,
        waterFreq: 8,
        yieldPerHa: 3.6,
      },
      {
        id: 'Khu B',
        label: 'Khu B',
        groupLabel: 'Khu B',
        ownerLabel: 'Khu B (Lô B1–B2)',
        fertilizeFreq: 3,
        waterFreq: 6,
        yieldPerHa: 3.0,
      },
      {
        id: 'Khu C',
        label: 'Khu C',
        groupLabel: 'Khu C',
        ownerLabel: 'Khu C (Lô C1)',
        fertilizeFreq: 2.5,
        waterFreq: 5.5,
        yieldPerHa: 2.6,
      },
      {
        id: 'Khu Đồi 1',
        label: 'Khu Đồi 1',
        groupLabel: 'Khu Đồi 1',
        ownerLabel: 'Khu Đồi 1 (KT-0001)',
        fertilizeFreq: 3.8,
        waterFreq: 7.4,
        yieldPerHa: 3.2,
      },
      ...plots
        .filter((p) => p.status !== 'uncultivated')
        .map((p) => ({
          id: p.id,
          label: p.shortLabel,
          groupLabel: p.shortLabel,
          ownerLabel: p.ownerName,
          fertilizeFreq: p.comparisonMetrics.fertilizeFreq,
          waterFreq: p.comparisonMetrics.waterFreq,
          yieldPerHa: p.comparisonMetrics.yieldPerHa,
        })),
      HTX_AVERAGE_COMPARISON,
    ];
    return areaProfiles;
  }

  return [
    {
      id: 'Nguyễn Văn Hùng',
      label: 'Nguyễn Văn Hùng',
      groupLabel: 'Nguyễn Văn Hùng',
      ownerLabel: 'Nguyễn Văn Hùng',
      fertilizeFreq: 4,
      waterFreq: 8,
      yieldPerHa: 3.6,
    },
    {
      id: 'Phạm Thị Hoa',
      label: 'Phạm Thị Hoa',
      groupLabel: 'Phạm Thị Hoa',
      ownerLabel: 'Phạm Thị Hoa',
      fertilizeFreq: 3.5,
      waterFreq: 7,
      yieldPerHa: 3.2,
    },
    {
      id: 'Trần Thị Mai',
      label: 'Trần Thị Mai',
      groupLabel: 'Trần Thị Mai',
      ownerLabel: 'Trần Thị Mai',
      fertilizeFreq: 3,
      waterFreq: 6,
      yieldPerHa: 3.0,
    },
    {
      id: 'Lê Văn Thành',
      label: 'Lê Văn Thành',
      groupLabel: 'Lê Văn Thành',
      ownerLabel: 'Lê Văn Thành',
      fertilizeFreq: 2.5,
      waterFreq: 5.5,
      yieldPerHa: 2.6,
    },
    HTX_AVERAGE_COMPARISON,
  ];
}
