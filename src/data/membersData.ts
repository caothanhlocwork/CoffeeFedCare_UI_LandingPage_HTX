import { readStorage, writeStorage } from '../services/storage';

export type MemberStatus = 'active' | 'suspended';

export interface MemberZone {
  id: string;
  name: string;
  code: string;
  variety: string;
  areaHa: number;
  stage: string;
  healthStatus: 'healthy' | 'suspected';
  healthLabel: string;
  updatedNote: string;
}

export interface MemberActivityItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  tone: 'ok' | 'warn';
  icon: string;
  privateNote?: string;
}

export interface MemberSharingScopeItem {
  key: string;
  title: string;
  desc: string;
  shared: boolean;
}

export interface MemberFieldCheckAlert {
  zoneCode: string;
  zoneName: string;
  issueLabel: string;
  recordedDate: string;
  noteLine1: string;
  noteLine2: string;
  relatedCheckId?: string;
  relatedAlertId?: string;
}

export interface MemberHealthSummary {
  periodLabel: string;
  aiScanCount: number;
  suspectedCount: number;
  fieldCheckAlert?: MemberFieldCheckAlert;
}

export interface MemberRecord {
  id: string;
  code: string;
  name: string;
  roleLabel?: string;
  avatar: string;
  phone: string;
  joinDate: string;
  joinYear: number;
  plotsCount: number;
  areaHa: number;
  lastActivity: string;
  status: MemberStatus;
  hasDiseaseAlert: boolean;
  address: string;
  householdSize: number;
  suspendReason?: string;
  privateFields?: string[];
  sharingScope?: MemberSharingScopeItem[];
  healthSummary?: MemberHealthSummary;
  activities?: MemberActivityItem[];
}

const STORAGE_KEY = 'coffeefed_members_v1';

const DEFAULT_PRIVATE_FIELDS = [
  'Chi tiết chi phí phân bón',
  'Thông tin tài chính cá nhân',
  'Ghi chú cá nhân riêng tư',
];

export const DEFAULT_MEMBERS: MemberRecord[] = [
  {
    id: 'TV-0001',
    code: 'TV-0001',
    name: 'Nguyễn Văn Hùng',
    roleLabel: 'Thành viên chính thức của HTX',
    avatar: '/assets/members/avatar-tv0001.png',
    phone: '0912 345 678',
    joinDate: '15/03/2023',
    joinYear: 2023,
    plotsCount: 4,
    areaHa: 12.5,
    lastActivity: '2 giờ trước',
    status: 'active',
    hasDiseaseAlert: false,
    address: 'Thôn 6, xã Cư Suê, Đắk Lắk',
    householdSize: 5,
    privateFields: DEFAULT_PRIVATE_FIELDS,
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '4 khu trồng được chia sẻ', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Nhật ký được phép chia sẻ', shared: true },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI và ca nghi ngờ', shared: true },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 2,
      suspectedCount: 1,
      fieldCheckAlert: {
        zoneCode: 'KT-0003',
        zoneName: 'Khu Sườn Đồi 3',
        issueLabel: 'Nghi ngờ gỉ sắt',
        recordedDate: 'Ghi nhận từ lần quét AI ngày 13/11/2026.',
        noteLine1: 'Kết quả AI chỉ mang tính gợi ý, chưa phải',
        noteLine2: 'kết luận bệnh. Cần kiểm tra tại khu trồng.',
        relatedCheckId: 'KT-0128',
        relatedAlertId: 'CB-014',
      },
    },
  },
  {
    id: 'TV-0002',
    code: 'TV-0002',
    name: 'Trần Thị Lan',
    roleLabel: 'Thành viên chính thức của HTX',
    avatar: '/assets/members/avatar-tv0002.png',
    phone: '0987 654 321',
    joinDate: '22/04/2023',
    joinYear: 2023,
    plotsCount: 3,
    areaHa: 8.2,
    lastActivity: 'Hôm nay, 08:45',
    status: 'active',
    hasDiseaseAlert: false,
    address: 'Thôn 3, xã Ea Kpam, Đắk Lắk',
    householdSize: 4,
    privateFields: DEFAULT_PRIVATE_FIELDS,
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '3 khu trồng được chia sẻ', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Nhật ký được phép chia sẻ', shared: true },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI định kỳ', shared: true },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 3,
      suspectedCount: 0,
    },
  },
  {
    id: 'TV-0003',
    code: 'TV-0003',
    name: 'Lê Văn Minh',
    roleLabel: 'Thành viên chính thức của HTX',
    avatar: '/assets/members/avatar-tv0003.png',
    phone: '0903 112 233',
    joinDate: '08/06/2023',
    joinYear: 2023,
    plotsCount: 5,
    areaHa: 15.8,
    lastActivity: 'Hôm qua, 16:20',
    status: 'active',
    hasDiseaseAlert: true,
    address: 'Thôn 2, xã Cư Suê, Đắk Lắk',
    householdSize: 6,
    privateFields: DEFAULT_PRIVATE_FIELDS,
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '5 khu trồng được chia sẻ', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Chỉ chia sẻ hoạt động phòng trừ', shared: true },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI và ca nghi ngờ', shared: true },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 4,
      suspectedCount: 1,
      fieldCheckAlert: {
        zoneCode: 'KT-0301',
        zoneName: 'Lô Đông 1',
        issueLabel: 'Nghi ngờ gỉ sắt',
        recordedDate: 'Ghi nhận từ lần quét AI ngày 12/11/2026.',
        noteLine1: 'Độ tin cậy AI 65%, cần cán bộ kỹ thuật',
        noteLine2: 'kiểm tra thực địa tại tán giữa.',
        relatedCheckId: 'KT-0126',
        relatedAlertId: 'CB-013',
      },
    },
  },
  {
    id: 'TV-0004',
    code: 'TV-0004',
    name: 'Phạm Thị Hương',
    roleLabel: 'Thành viên chính thức của HTX',
    avatar: '/assets/members/avatar-tv0004.png',
    phone: '0935 678 901',
    joinDate: '12/09/2023',
    joinYear: 2023,
    plotsCount: 2,
    areaHa: 5.4,
    lastActivity: 'Hôm nay, 07:30',
    status: 'active',
    hasDiseaseAlert: false,
    address: 'Thôn Trường Thọ, xã Trạm Hành, Lâm Đồng',
    householdSize: 3,
    privateFields: [
      'Chi tiết chi phí phân bón',
      'Thông tin tài chính cá nhân',
      'Ghi chú cá nhân riêng tư',
      'Nhật ký doanh thu bán nhân tươi',
    ],
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '2 khu trồng được chia sẻ', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Thành viên chưa mở chia sẻ nhật ký chi tiết', shared: false },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI định kỳ', shared: true },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 2,
      suspectedCount: 0,
    },
  },
  {
    id: 'TV-0005',
    code: 'TV-0005',
    name: 'Hoàng Văn Đức',
    roleLabel: 'Thành viên chính thức của HTX',
    avatar: '/assets/members/avatar-tv0005.png',
    phone: '0978 234 567',
    joinDate: '03/11/2023',
    joinYear: 2023,
    plotsCount: 6,
    areaHa: 18.6,
    lastActivity: '3 ngày trước',
    status: 'suspended',
    hasDiseaseAlert: false,
    address: 'Thôn 4, xã Hòa An, Đắk Lắk',
    householdSize: 5,
    suspendReason: 'Tạm ngưng theo đề nghị rà soát hồ sơ vùng trồng.',
    privateFields: DEFAULT_PRIVATE_FIELDS,
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '6 khu trồng đã đăng ký', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Tạm dừng cập nhật trong thời gian rà soát', shared: false },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI trước khi tạm ngưng', shared: true },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 2,
      suspectedCount: 1,
      fieldCheckAlert: {
        zoneCode: 'KT-0501',
        zoneName: 'Lô B4 · Hòa An',
        issueLabel: 'Nghi ngờ nấm hồng',
        recordedDate: 'Ghi nhận từ lần quét AI ngày 10/11/2026.',
        noteLine1: 'Phát hiện mảng phấn hồng trên chạc cành,',
        noteLine2: 'chờ kiểm tra bổ sung cùng hồ sơ lô.',
        relatedCheckId: 'KT-0124',
        relatedAlertId: 'CB-008',
      },
    },
  },
  {
    id: 'TV-0006',
    code: 'TV-0006',
    name: 'Đặng Thị Mai',
    roleLabel: 'Thành viên chính thức của HTX',
    avatar: '/assets/members/avatar-tv0006.png',
    phone: '0918 456 789',
    joinDate: '19/01/2024',
    joinYear: 2024,
    plotsCount: 3,
    areaHa: 9.75,
    lastActivity: 'Hôm qua, 14:10',
    status: 'active',
    hasDiseaseAlert: false,
    address: 'Thôn 1, xã Tân Hà, Lâm Đồng',
    householdSize: 4,
    privateFields: ['Thông tin tài chính cá nhân', 'Ghi chú cá nhân riêng tư'],
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '3 khu trồng được chia sẻ', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Nhật ký được phép chia sẻ', shared: true },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI định kỳ', shared: true },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 3,
      suspectedCount: 0,
    },
  },
  {
    id: 'TV-0007',
    code: 'TV-0007',
    name: 'Bùi Văn Thành',
    roleLabel: 'Thành viên chính thức của HTX',
    avatar: '/assets/members/avatar-tv0007.png',
    phone: '0962 789 012',
    joinDate: '06/05/2024',
    joinYear: 2024,
    plotsCount: 4,
    areaHa: 11.3,
    lastActivity: 'Hôm nay, 09:15',
    status: 'active',
    hasDiseaseAlert: false,
    address: 'Thôn 5, xã Ea Yông, Đắk Lắk',
    householdSize: 4,
    privateFields: DEFAULT_PRIVATE_FIELDS,
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '4 khu trồng được chia sẻ', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Nhật ký được phép chia sẻ', shared: true },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI định kỳ', shared: true },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 4,
      suspectedCount: 0,
    },
  },
  {
    id: 'TV-0008',
    code: 'TV-0008',
    name: 'Võ Thị Thu',
    roleLabel: 'Thành viên liên kết của HTX',
    avatar: '/assets/members/avatar-tv0008.png',
    phone: '0945 123 890',
    joinDate: '24/08/2024',
    joinYear: 2024,
    plotsCount: 2,
    areaHa: 6.8,
    lastActivity: '2 ngày trước',
    status: 'active',
    hasDiseaseAlert: false,
    address: 'Thôn 7, xã Cư Êbur, Đắk Lắk',
    householdSize: 3,
    privateFields: DEFAULT_PRIVATE_FIELDS,
    sharingScope: [
      { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
      { key: 'zones', title: 'Khu trồng và vị trí', desc: '2 khu trồng được chia sẻ', shared: true },
      { key: 'activity', title: 'Hoạt động canh tác', desc: 'Nhật ký được phép chia sẻ', shared: true },
      { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Thành viên chưa chia sẻ lịch sử quét AI', shared: false },
    ],
    healthSummary: {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: 1,
      suspectedCount: 0,
    },
  },
];

export const DEFAULT_ZONES_BY_MEMBER: Record<string, MemberZone[]> = {
  'TV-0001': [
    {
      id: 'KT-0001',
      name: 'Khu Đồi 1',
      code: 'KT-0001',
      variety: 'Robusta',
      areaHa: 3.5,
      stage: 'Nuôi quả',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 14/11/2026',
    },
    {
      id: 'KT-0002',
      name: 'Khu Suối 2',
      code: 'KT-0002',
      variety: 'Robusta',
      areaHa: 4.0,
      stage: 'Thu hoạch',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 12/11/2026',
    },
    {
      id: 'KT-0003',
      name: 'Khu Sườn Đồi 3',
      code: 'KT-0003',
      variety: 'Robusta',
      areaHa: 2.75,
      stage: 'Nuôi quả',
      healthStatus: 'suspected',
      healthLabel: 'Nghi ngờ gỉ sắt',
      updatedNote: 'Quét AI · 13/11/2026',
    },
    {
      id: 'KT-0004',
      name: 'Khu Cao Nguyên 4',
      code: 'KT-0004',
      variety: 'Arabica',
      areaHa: 2.25,
      stage: 'Kiến thiết',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 10/11/2026',
    },
  ],
  'TV-0002': [
    {
      id: 'KT-0201',
      name: 'Khu Ea Kpam 1',
      code: 'KT-0201',
      variety: 'Robusta',
      areaHa: 3.2,
      stage: 'Thu hoạch',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 14/11/2026',
    },
    {
      id: 'KT-0202',
      name: 'Khu Bờ Suối 2',
      code: 'KT-0202',
      variety: 'Robusta',
      areaHa: 2.8,
      stage: 'Nuôi quả',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 12/11/2026',
    },
    {
      id: 'KT-0203',
      name: 'Khu Vườn Giống 3',
      code: 'KT-0203',
      variety: 'Arabica',
      areaHa: 2.2,
      stage: 'Chăm sóc định kỳ',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 09/11/2026',
    },
  ],
  'TV-0003': [
    {
      id: 'KT-0301',
      name: 'Lô Đông 1',
      code: 'KT-0301',
      variety: 'Robusta',
      areaHa: 3.8,
      stage: 'Nuôi quả',
      healthStatus: 'suspected',
      healthLabel: 'Nghi ngờ gỉ sắt',
      updatedNote: 'Quét AI · 12/11/2026',
    },
    {
      id: 'KT-0302',
      name: 'Lô Đông 2',
      code: 'KT-0302',
      variety: 'Robusta',
      areaHa: 3.4,
      stage: 'Thu hoạch',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 11/11/2026',
    },
    {
      id: 'KT-0303',
      name: 'Khu Thung Lũng 3',
      code: 'KT-0303',
      variety: 'Robusta',
      areaHa: 3.1,
      stage: 'Nuôi quả',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 10/11/2026',
    },
    {
      id: 'KT-0304',
      name: 'Khu Đồi Cao 4',
      code: 'KT-0304',
      variety: 'Arabica',
      areaHa: 2.9,
      stage: 'Kiến thiết',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 08/11/2026',
    },
    {
      id: 'KT-0305',
      name: 'Khu Ranh Rừng 5',
      code: 'KT-0305',
      variety: 'Robusta',
      areaHa: 2.6,
      stage: 'Chăm sóc định kỳ',
      healthStatus: 'healthy',
      healthLabel: 'Ổn định',
      updatedNote: 'Cập nhật 06/11/2026',
    },
  ],
};

export const DEFAULT_MEMBER_ACTIVITIES: MemberActivityItem[] = [
  {
    id: 'act-1',
    title: 'Bón phân hữu cơ',
    subtitle: 'Khu Đồi 1 · Đã hoàn thành',
    timestamp: '14/11/2026 · 08:30',
    tone: 'ok',
    icon: '/assets/members/icon-tl-leaf.svg',
    privateNote: 'Chi phí: Chưa chia sẻ',
  },
  {
    id: 'act-2',
    title: 'Quét AI: nghi ngờ gỉ sắt',
    subtitle: 'Khu Sườn Đồi 3 · Chưa xác nhận',
    timestamp: '13/11/2026 · 15:20',
    tone: 'warn',
    icon: '/assets/members/icon-tl-scan-warn.svg',
  },
  {
    id: 'act-3',
    title: 'Tưới nước',
    subtitle: 'Khu Suối 2 · Đã hoàn thành',
    timestamp: '12/11/2026 · 06:45',
    tone: 'ok',
    icon: '/assets/members/icon-tl-water.svg',
  },
  {
    id: 'act-4',
    title: 'Tỉa cành',
    subtitle: 'Khu Cao Nguyên 4 · Đã hoàn thành',
    timestamp: '10/11/2026 · 09:10',
    tone: 'ok',
    icon: '/assets/members/icon-tl-prune.svg',
  },
  {
    id: 'act-5',
    title: 'Quét AI: chưa phát hiện bất thường',
    subtitle: 'Khu Suối 2 · Tiếp tục theo dõi định kỳ',
    timestamp: '08/11/2026 · 16:00',
    tone: 'ok',
    icon: '/assets/members/icon-tl-scan-ok.svg',
  },
];

export const DEFAULT_ACTIVITIES_BY_MEMBER: Record<string, MemberActivityItem[]> = {
  'TV-0001': DEFAULT_MEMBER_ACTIVITIES,
  'TV-0002': [
    {
      id: 'tv2-act-1',
      title: 'Thu hái bói đợt 1',
      subtitle: 'Khu Ea Kpam 1 · Đạt tỷ lệ chín 92%',
      timestamp: '14/11/2026 · 07:45',
      tone: 'ok',
      icon: '/assets/members/icon-tl-leaf.svg',
      privateNote: 'Sản lượng thu: Chưa chia sẻ',
    },
    {
      id: 'tv2-act-2',
      title: 'Quét AI: tán lá ổn định',
      subtitle: 'Khu Bờ Suối 2 · Không phát hiện bào tử gỉ sắt',
      timestamp: '12/11/2026 · 15:20',
      tone: 'ok',
      icon: '/assets/members/icon-tl-scan-ok.svg',
    },
    {
      id: 'tv2-act-3',
      title: 'Tỉa chồi vượt sau mưa',
      subtitle: 'Khu Vườn Giống 3 · Đã hoàn thành',
      timestamp: '09/11/2026 · 08:15',
      tone: 'ok',
      icon: '/assets/members/icon-tl-prune.svg',
    },
    {
      id: 'tv2-act-4',
      title: 'Tưới bổ sung giữ ẩm gốc',
      subtitle: 'Khu Ea Kpam 1 · Đã hoàn thành',
      timestamp: '06/11/2026 · 06:30',
      tone: 'ok',
      icon: '/assets/members/icon-tl-water.svg',
    },
  ],
  'TV-0003': [
    {
      id: 'tv3-act-1',
      title: 'Phun chế phẩm sinh học phòng gỉ sắt',
      subtitle: 'Lô Đông 1 · Đã hoàn thành theo khuyến nghị',
      timestamp: '13/11/2026 · 16:20',
      tone: 'ok',
      icon: '/assets/members/icon-tl-leaf.svg',
      privateNote: 'Chi phí vật tư: Chưa chia sẻ',
    },
    {
      id: 'tv3-act-2',
      title: 'Quét AI: nghi ngờ gỉ sắt mức độ nhẹ',
      subtitle: 'Lô Đông 1 · Chờ cán bộ kỹ thuật xác nhận',
      timestamp: '12/11/2026 · 10:12',
      tone: 'warn',
      icon: '/assets/members/icon-tl-scan-warn.svg',
    },
    {
      id: 'tv3-act-3',
      title: 'Tỉa cành thông thoáng tán giữa',
      subtitle: 'Khu Thung Lũng 3 · Đã hoàn thành',
      timestamp: '10/11/2026 · 09:05',
      tone: 'ok',
      icon: '/assets/members/icon-tl-prune.svg',
    },
    {
      id: 'tv3-act-4',
      title: 'Quét AI: chưa phát hiện bất thường',
      subtitle: 'Lô Đông 2 · Tán lá phát triển tốt',
      timestamp: '07/11/2026 · 15:40',
      tone: 'ok',
      icon: '/assets/members/icon-tl-scan-ok.svg',
    },
  ],
};

/**
 * Format area in Vietnamese comma decimal notation (e.g. 12.5 -> "12,50").
 */
export function formatAreaVi(area: number): string {
  return area.toFixed(2).replace('.', ',');
}

/**
 * Load persisted members list with safe hydration from defaults.
 */
export function loadMembers(): MemberRecord[] {
  const parsed = readStorage<MemberRecord[] | null>(STORAGE_KEY, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_MEMBERS;

  const defaultsById = new Map(DEFAULT_MEMBERS.map((item) => [item.id, item]));
  return parsed.map((m) => {
    const fallback = defaultsById.get(m.id);
    return {
      ...(fallback ?? {}),
      ...m,
      status: m.status === 'suspended' ? 'suspended' : 'active',
      roleLabel: m.roleLabel ?? fallback?.roleLabel ?? 'Thành viên chính thức của HTX',
      privateFields: m.privateFields ?? fallback?.privateFields ?? DEFAULT_PRIVATE_FIELDS,
      sharingScope: m.sharingScope ?? fallback?.sharingScope,
      healthSummary: m.healthSummary ?? fallback?.healthSummary,
      activities: m.activities ?? fallback?.activities,
    };
  });
}

/**
 * Lookup a single member strictly by ID or code (returns undefined when absent).
 */
export function getMemberById(memberId: string | undefined): MemberRecord | undefined {
  if (!memberId) return undefined;
  const decoded = decodeURIComponent(memberId).trim().toLowerCase();
  return loadMembers().find(
    (m) => m.id.toLowerCase() === decoded || m.code.toLowerCase() === decoded,
  );
}

/**
 * Compute live aggregate member counts directly from the members array.
 */
export function getMemberCounts(members: MemberRecord[]): {
  total: number;
  active: number;
  suspended: number;
} {
  const active = members.filter((m) => m.status === 'active').length;
  const suspended = members.filter((m) => m.status === 'suspended').length;
  return {
    total: members.length,
    active,
    suspended,
  };
}

/**
 * Persist members list to localStorage.
 */
export function saveMembers(members: MemberRecord[]): void {
  writeStorage(STORAGE_KEY, members);
}

/**
 * Update a single member's status and persist the change.
 */
export function updateMemberStatusInStore(
  memberId: string,
  nextStatus: MemberStatus,
  reason?: string,
): MemberRecord[] {
  const current = loadMembers();
  const updated = current.map((m) =>
    m.id === memberId
      ? {
          ...m,
          status: nextStatus,
          suspendReason: nextStatus === 'suspended' ? reason?.trim() : undefined,
        }
      : m,
  );
  saveMembers(updated);
  return updated;
}

/**
 * Get private field list for any member.
 */
export function getPrivateFieldsForMember(member: MemberRecord): string[] {
  return member.privateFields ?? DEFAULT_PRIVATE_FIELDS;
}

/**
 * Get sharing scope items for any member.
 */
export function getSharingScopeForMember(member: MemberRecord): MemberSharingScopeItem[] {
  if (member.sharingScope && member.sharingScope.length > 0) {
    return member.sharingScope;
  }
  return [
    { key: 'profile', title: 'Hồ sơ cơ bản', desc: 'Địa chỉ, nhân khẩu, diện tích', shared: true },
    {
      key: 'zones',
      title: 'Khu trồng và vị trí',
      desc: `${member.plotsCount} khu trồng được chia sẻ`,
      shared: true,
    },
    { key: 'activity', title: 'Hoạt động canh tác', desc: 'Nhật ký được phép chia sẻ', shared: true },
    { key: 'health', title: 'Sức khỏe cây trồng', desc: 'Lịch sử quét AI và ca nghi ngờ', shared: true },
  ];
}

/**
 * Get zones list for any member (named seed map or deterministic fallback per member).
 */
export function getZonesForMember(member: MemberRecord): MemberZone[] {
  if (DEFAULT_ZONES_BY_MEMBER[member.id]) {
    return DEFAULT_ZONES_BY_MEMBER[member.id];
  }
  const count = Math.max(0, member.plotsCount);
  if (count === 0) return [];
  const perZone = Number((member.areaHa / count).toFixed(2));
  return Array.from({ length: count }, (_, idx) => {
    const code = `KT-${member.code.slice(-2)}0${idx + 1}`;
    const isSuspected = member.hasDiseaseAlert && idx === 0;
    return {
      id: code,
      name: `Khu trồng ${idx + 1}`,
      code,
      variety: idx % 2 === 0 ? 'Robusta' : 'Arabica',
      areaHa: perZone,
      stage: idx === 0 ? 'Nuôi quả' : 'Chăm sóc định kỳ',
      healthStatus: isSuspected ? 'suspected' : 'healthy',
      healthLabel: isSuspected ? 'Nghi ngờ gỉ sắt' : 'Ổn định',
      updatedNote: 'Cập nhật 14/11/2026',
    };
  });
}

/**
 * Get activity timeline for any member (per-member records or synthesized fallback).
 */
export function getActivitiesForMember(member: MemberRecord): MemberActivityItem[] {
  if (member.activities && member.activities.length > 0) {
    return member.activities;
  }
  if (DEFAULT_ACTIVITIES_BY_MEMBER[member.id]) {
    return DEFAULT_ACTIVITIES_BY_MEMBER[member.id];
  }
  const zones = getZonesForMember(member);
  const firstZoneName = zones[0]?.name ?? 'Khu trồng 1';
  const secondZoneName = zones[1]?.name ?? firstZoneName;
  const suspectedZone = zones.find((z) => z.healthStatus === 'suspected');

  const items: MemberActivityItem[] = [
    {
      id: `${member.id}-act-1`,
      title: 'Bón phân chăm sóc định kỳ',
      subtitle: `${firstZoneName} · Đã hoàn thành`,
      timestamp: '14/11/2026 · 08:20',
      tone: 'ok',
      icon: '/assets/members/icon-tl-leaf.svg',
      privateNote: 'Chi phí: Chưa chia sẻ',
    },
    suspectedZone
      ? {
          id: `${member.id}-act-2`,
          title: `Quét AI: ${suspectedZone.healthLabel.toLowerCase()}`,
          subtitle: `${suspectedZone.name} · Chưa xác nhận`,
          timestamp: '12/11/2026 · 14:40',
          tone: 'warn',
          icon: '/assets/members/icon-tl-scan-warn.svg',
        }
      : {
          id: `${member.id}-act-2`,
          title: 'Quét AI: chưa phát hiện bất thường',
          subtitle: `${firstZoneName} · Tán lá phát triển ổn định`,
          timestamp: '12/11/2026 · 14:40',
          tone: 'ok',
          icon: '/assets/members/icon-tl-scan-ok.svg',
        },
    {
      id: `${member.id}-act-3`,
      title: 'Tưới nước giữ ẩm',
      subtitle: `${secondZoneName} · Đã hoàn thành`,
      timestamp: '09/11/2026 · 06:50',
      tone: 'ok',
      icon: '/assets/members/icon-tl-water.svg',
    },
    {
      id: `${member.id}-act-4`,
      title: 'Tỉa cành tạo tán',
      subtitle: `${firstZoneName} · Đã hoàn thành`,
      timestamp: '06/11/2026 · 09:15',
      tone: 'ok',
      icon: '/assets/members/icon-tl-prune.svg',
    },
  ];
  return items;
}

/**
 * Get health summary card data for any member.
 */
export function getHealthSummaryForMember(member: MemberRecord): MemberHealthSummary {
  if (member.healthSummary) {
    return member.healthSummary;
  }
  const zones = getZonesForMember(member);
  const suspectedZone = zones.find((z) => z.healthStatus === 'suspected');
  if (suspectedZone) {
    return {
      periodLabel: '30 ngày gần nhất',
      aiScanCount: Math.max(2, zones.length),
      suspectedCount: 1,
      fieldCheckAlert: {
        zoneCode: suspectedZone.code,
        zoneName: suspectedZone.name,
        issueLabel: suspectedZone.healthLabel,
        recordedDate: 'Ghi nhận từ lần quét AI gần nhất.',
        noteLine1: 'Kết quả AI chỉ mang tính gợi ý, chưa phải',
        noteLine2: 'kết luận bệnh. Cần kiểm tra tại khu trồng.',
      },
    };
  }
  return {
    periodLabel: '30 ngày gần nhất',
    aiScanCount: Math.max(1, zones.length),
    suspectedCount: 0,
  };
}
