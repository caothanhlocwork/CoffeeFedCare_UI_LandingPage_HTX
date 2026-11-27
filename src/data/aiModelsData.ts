import { readStorage, writeStorage } from '../services/storage';

export type TrainingRoundStatus =
  | 'ready_to_submit'
  | 'training'
  | 'submitted'
  | 'completed'
  | 'paused';

export type ModelVersionStatus = 'deployed' | 'candidate' | 'archived';

export interface RoundEpochMetric {
  epoch: number;
  trainAccuracy: number;
  valAccuracy: number;
  loss: number;
  durationSec: number;
}

export interface RoundNodeContribution {
  memberId: string;
  memberName: string;
  zoneLabel: string;
  samplesCount: number;
  localEpochs: number;
  localAccuracy: number;
  uploadStatus: 'submitted' | 'pending' | 'excluded';
  weightSharePct: number;
  updatedAt: string;
}

export interface RoundAuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
  tone: 'emerald' | 'amber' | 'slate';
}

export interface TrainingRoundRecord {
  id: string;
  roundNumber: number;
  code: string;
  title: string;
  objective: string;
  status: TrainingRoundStatus;
  deadline: string;
  startedAt: string;
  completedAt?: string;
  localImagesCount: number;
  totalCoopImages: number;
  localEpochsDone: number;
  localEpochsTotal: number;
  readinessPct: number;
  participatingNodesCount: number;
  targetNodesCount: number;
  aggregatedAccuracy: number;
  aggregatedLoss: number;
  privacyEpsilonUsed: number;
  baseModelVersionId: string;
  outputModelVersionId?: string;
  gradientHash?: string;
  epochMetrics: RoundEpochMetric[];
  nodeContributions: RoundNodeContribution[];
  auditLog: RoundAuditLogItem[];
}

export interface DiseaseClassMetric {
  diseaseKey: 'rust' | 'eyespot' | 'mealybug' | 'pink_disease' | 'healthy';
  diseaseName: string;
  precision: number;
  recall: number;
  f1Score: number;
  previousF1: number;
  supportSamples: number;
}

export interface ModelVersionRecord {
  id: string;
  displayName: string;
  status: ModelVersionStatus;
  accuracy: number;
  macroF1: number;
  inferenceLatencyMs: number;
  modelSizeMb: number;
  accuracyDeltaLabel?: string;
  updatedAt: string;
  sourceRoundId: string;
  sourceRoundLabel: string;
  summary: string;
  highlightNote: string;
  releaseNotes: string[];
  diseaseMetrics: DiseaseClassMetric[];
}

export interface FarmNodeRecord {
  memberId: string;
  memberName: string;
  phone: string;
  address: string;
  plotsCount: number;
  datasetImages: number;
  localAccuracy: number;
  eligible: boolean;
  deviceLabel: string;
  lastSyncAt: string;
  privacyVerified: boolean;
}

export interface FlPrivacySettings {
  aggregationStrategy: 'FedAvg' | 'FedProx' | 'SecureAgg-FedAvg';
  epsilonBudget: number;
  deltaParam: string;
  minNodesRequired: number;
  localEpochs: number;
  learningRate: number;
  batchSize: number;
  secureAggregationEnabled: boolean;
  keepRawImagesOnFarm: boolean;
  autoEvaluateCandidate: boolean;
}

export interface AiModelsStoreState {
  federationPaused: boolean;
  activeRoundId: string;
  rounds: TrainingRoundRecord[];
  models: ModelVersionRecord[];
  nodes: FarmNodeRecord[];
  settings: FlPrivacySettings;
}

const STORAGE_KEY = 'coffeefed_ai_models_v1';

/**
 * Format decimal numbers with Vietnamese comma separator (e.g. 94.2 -> "94,2%").
 */
export function formatPctVi(value: number, decimals = 1): string {
  return `${value.toFixed(decimals).replace('.', ',')}%`;
}

/**
 * Format integer counts with Vietnamese thousand separator (e.g. 3420 -> "3.420").
 */
export function formatIntVi(value: number): string {
  return value.toLocaleString('vi-VN');
}

function buildEpochCurve(
  epochs: number,
  startAcc: number,
  endAcc: number,
  startLoss: number,
  endLoss: number,
): RoundEpochMetric[] {
  return Array.from({ length: epochs }, (_, idx) => {
    const t = epochs <= 1 ? 1 : idx / (epochs - 1);
    const eased = 1 - Math.pow(1 - t, 1.85);
    const trainAccuracy = Number((startAcc + (endAcc - startAcc) * eased + 0.7).toFixed(1));
    const valAccuracy = Number((startAcc - 1.2 + (endAcc - startAcc + 1.0) * eased).toFixed(1));
    const loss = Number((startLoss - (startLoss - endLoss) * eased).toFixed(3));
    return {
      epoch: idx + 1,
      trainAccuracy: Math.min(99.4, trainAccuracy),
      valAccuracy: Math.min(98.2, valAccuracy),
      loss: Math.max(0.08, loss),
      durationSec: 18 + (idx % 3) * 2,
    };
  });
}

export const DEFAULT_FARM_NODES: FarmNodeRecord[] = [
  {
    memberId: 'TV-0001',
    memberName: 'Nguyễn Văn Hùng',
    phone: '0912 345 678',
    address: 'Thôn 6, xã Cư Suê, Đắk Lắk',
    plotsCount: 4,
    datasetImages: 450,
    localAccuracy: 94.6,
    eligible: true,
    deviceLabel: 'EdgeBox-Agri v2 · Cư Suê',
    lastSyncAt: '16/11/2026 · 14:20',
    privacyVerified: true,
  },
  {
    memberId: 'TV-0002',
    memberName: 'Trần Thị Lan',
    phone: '0987 654 321',
    address: 'Thôn 3, xã Ea Kpam, Đắk Lắk',
    plotsCount: 3,
    datasetImages: 390,
    localAccuracy: 93.8,
    eligible: true,
    deviceLabel: 'Android FarmTab · Ea Kpam',
    lastSyncAt: '16/11/2026 · 13:55',
    privacyVerified: true,
  },
  {
    memberId: 'TV-0003',
    memberName: 'Lê Văn Minh',
    phone: '0903 112 233',
    address: 'Thôn 2, xã Cư Suê, Đắk Lắk',
    plotsCount: 5,
    datasetImages: 540,
    localAccuracy: 95.1,
    eligible: true,
    deviceLabel: 'EdgeBox-Agri v2 · Thôn 2',
    lastSyncAt: '16/11/2026 · 14:05',
    privacyVerified: true,
  },
  {
    memberId: 'TV-0004',
    memberName: 'Phạm Thị Hương',
    phone: '0935 678 901',
    address: 'Thôn Trường Thọ, xã Trạm Hành, Lâm Đồng',
    plotsCount: 2,
    datasetImages: 310,
    localAccuracy: 92.4,
    eligible: true,
    deviceLabel: 'Android FarmTab · Trạm Hành',
    lastSyncAt: '16/11/2026 · 12:40',
    privacyVerified: true,
  },
  {
    memberId: 'TV-0005',
    memberName: 'Hoàng Văn Đức',
    phone: '0978 234 567',
    address: 'Thôn 4, xã Hòa An, Đắk Lắk',
    plotsCount: 6,
    datasetImages: 280,
    localAccuracy: 88.9,
    eligible: false,
    deviceLabel: 'EdgeBox-Agri v1 · Hòa An',
    lastSyncAt: '11/11/2026 · 09:15',
    privacyVerified: true,
  },
  {
    memberId: 'TV-0006',
    memberName: 'Đặng Thị Mai',
    phone: '0918 456 789',
    address: 'Thôn 1, xã Tân Hà, Lâm Đồng',
    plotsCount: 3,
    datasetImages: 420,
    localAccuracy: 94.1,
    eligible: true,
    deviceLabel: 'EdgeBox-Agri v2 · Tân Hà',
    lastSyncAt: '16/11/2026 · 14:12',
    privacyVerified: true,
  },
  {
    memberId: 'TV-0007',
    memberName: 'Bùi Văn Thành',
    phone: '0962 789 012',
    address: 'Thôn 5, xã Ea Yông, Đắk Lắk',
    plotsCount: 4,
    datasetImages: 485,
    localAccuracy: 93.5,
    eligible: true,
    deviceLabel: 'Android FarmTab · Ea Yông',
    lastSyncAt: '16/11/2026 · 13:30',
    privacyVerified: true,
  },
  {
    memberId: 'TV-0008',
    memberName: 'Võ Thị Thu',
    phone: '0945 123 890',
    address: 'Thôn 7, xã Cư Êbur, Đắk Lắk',
    plotsCount: 2,
    datasetImages: 365,
    localAccuracy: 92.9,
    eligible: true,
    deviceLabel: 'Android FarmTab · Cư Êbur',
    lastSyncAt: '16/11/2026 · 11:50',
    privacyVerified: true,
  },
];

function buildNodeContributions(
  nodes: FarmNodeRecord[],
  roundNumber: number,
  activeSubmittedCount: number,
): RoundNodeContribution[] {
  const totalSamples = nodes.reduce((sum, n) => sum + (n.eligible ? n.datasetImages : 0), 0) || 1;
  return nodes.map((node, index) => {
    const isExcluded = !node.eligible;
    const isSubmitted = !isExcluded && index < activeSubmittedCount;
    const status: RoundNodeContribution['uploadStatus'] = isExcluded
      ? 'excluded'
      : isSubmitted
        ? 'submitted'
        : 'pending';
    const delta = (roundNumber - 14) * 0.4;
    return {
      memberId: node.memberId,
      memberName: node.memberName,
      zoneLabel: `${node.plotsCount} khu canh tác`,
      samplesCount: node.datasetImages,
      localEpochs: status === 'excluded' ? 0 : 10,
      localAccuracy: Number((node.localAccuracy + delta).toFixed(1)),
      uploadStatus: status,
      weightSharePct: isExcluded ? 0 : Number(((node.datasetImages / totalSamples) * 100).toFixed(1)),
      updatedAt: node.lastSyncAt,
    };
  });
}

export const DEFAULT_ROUNDS: TrainingRoundRecord[] = [
  {
    id: 'FL-R24',
    roundNumber: 14,
    code: 'FR-MD05-12',
    title: 'Đợt huấn luyện AI chung #14',
    objective: 'Tăng cường nhận diện sớm bệnh gỉ sắt lá cà phê & đốm mắt cua mùa mưa',
    status: 'ready_to_submit',
    deadline: '16/11/2026 · 18:00',
    startedAt: '14/11/2026 · 08:00',
    localImagesCount: 450,
    totalCoopImages: 2960,
    localEpochsDone: 10,
    localEpochsTotal: 10,
    readinessPct: 100,
    participatingNodesCount: 7,
    targetNodesCount: 7,
    aggregatedAccuracy: 94.9,
    aggregatedLoss: 0.168,
    privacyEpsilonUsed: 1.2,
    baseModelVersionId: 'v2.4.1',
    outputModelVersionId: 'v2.4.1',
    gradientHash: 'sha256:9f84c2e1...7b31a8d4',
    epochMetrics: buildEpochCurve(10, 86.2, 94.9, 0.512, 0.168),
    nodeContributions: buildNodeContributions(DEFAULT_FARM_NODES, 14, 6),
    auditLog: [
      {
        id: 'log-r24-1',
        timestamp: '16/11/2026 · 14:20',
        actor: 'Nút nông trại TV-0001',
        action: 'Hoàn tất huấn luyện cục bộ 10/10 lượt',
        detail: '450 ảnh lá cà phê đã xử lý tại thiết bị, sẵn sàng gửi trọng số mã hóa.',
        tone: 'emerald',
      },
      {
        id: 'log-r24-2',
        timestamp: '16/11/2026 · 13:55',
        actor: 'Bộ tổng hợp SecureAgg HTX',
        action: 'Đã tiếp nhận 6/7 nút nông trại',
        detail: 'Áp dụng nhiễu vi phân ε = 1,2 · δ = 1e-5 trước khi tổng hợp FedAvg.',
        tone: 'slate',
      },
      {
        id: 'log-r24-3',
        timestamp: '14/11/2026 · 08:00',
        actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
        action: 'Khởi tạo Đợt huấn luyện AI chung #14',
        detail: 'Phân phối trọng số nền CoffeeFed-V2.2 xuống 7 nút nông trại đủ điều kiện.',
        tone: 'amber',
      },
    ],
  },
  {
    id: 'FL-R23',
    roundNumber: 13,
    code: 'FR-MD05-11',
    title: 'Đợt huấn luyện AI chung #13',
    objective: 'Cải thiện độ nhạy phát hiện bào tử gỉ sắt giai đoạn đầu và phân tách đốm mắt cua',
    status: 'completed',
    deadline: '10/11/2026 · 18:00',
    startedAt: '07/11/2026 · 08:30',
    completedAt: '10/11/2026 · 17:42',
    localImagesCount: 430,
    totalCoopImages: 2840,
    localEpochsDone: 10,
    localEpochsTotal: 10,
    readinessPct: 100,
    participatingNodesCount: 7,
    targetNodesCount: 7,
    aggregatedAccuracy: 94.2,
    aggregatedLoss: 0.184,
    privacyEpsilonUsed: 1.2,
    baseModelVersionId: 'v2.3.0',
    outputModelVersionId: 'v2.4.1',
    gradientHash: 'sha256:4a17d9b0...31e2c5f9',
    epochMetrics: buildEpochCurve(10, 84.8, 94.2, 0.548, 0.184),
    nodeContributions: buildNodeContributions(DEFAULT_FARM_NODES, 13, 7),
    auditLog: [
      {
        id: 'log-r23-1',
        timestamp: '10/11/2026 · 17:42',
        actor: 'Bộ tổng hợp SecureAgg HTX',
        action: 'Xuất bản mô hình ứng viên CoffeeFed-V2.2 (v2.4.1)',
        detail: 'Độ chính xác tăng +2,4% (từ 91,8% lên 94,2%), đạt ngưỡng kiểm thử HTX.',
        tone: 'emerald',
      },
      {
        id: 'log-r23-2',
        timestamp: '10/11/2026 · 16:15',
        actor: 'Hệ thống kiểm định HTX',
        action: 'Kiểm thử chéo trên tập chuẩn Cư Suê & Trạm Hành',
        detail: 'F1-score bệnh gỉ sắt đạt 94,8%, độ trễ thiết bị di động 38ms.',
        tone: 'slate',
      },
    ],
  },
  {
    id: 'FL-R22',
    roundNumber: 12,
    code: 'FR-MD05-10',
    title: 'Đợt huấn luyện AI chung #12',
    objective: 'Chuẩn hóa nhận diện rệp sáp hại cành & lá thiếu ánh sáng dưới tán che',
    status: 'completed',
    deadline: '02/11/2026 · 18:00',
    startedAt: '30/10/2026 · 08:00',
    completedAt: '02/11/2026 · 09:30',
    localImagesCount: 410,
    totalCoopImages: 2620,
    localEpochsDone: 10,
    localEpochsTotal: 10,
    readinessPct: 100,
    participatingNodesCount: 7,
    targetNodesCount: 7,
    aggregatedAccuracy: 91.8,
    aggregatedLoss: 0.236,
    privacyEpsilonUsed: 1.4,
    baseModelVersionId: 'v2.2.4',
    outputModelVersionId: 'v2.3.0',
    gradientHash: 'sha256:88c21f40...a914b7e2',
    epochMetrics: buildEpochCurve(10, 82.1, 91.8, 0.612, 0.236),
    nodeContributions: buildNodeContributions(DEFAULT_FARM_NODES, 12, 7),
    auditLog: [
      {
        id: 'log-r22-1',
        timestamp: '02/11/2026 · 09:30',
        actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
        action: 'Triển khai CoffeeFed-V2.1 (v2.3.0) toàn HTX',
        detail: 'Đạt 91,8% độ chính xác trên tập đánh giá độc lập.',
        tone: 'emerald',
      },
    ],
  },
  {
    id: 'FL-R21',
    roundNumber: 11,
    code: 'FR-MD05-09',
    title: 'Đợt huấn luyện AI chung #11',
    objective: 'Bổ sung dữ liệu bệnh nấm hồng trên cành cà phê Robusta Tây Nguyên',
    status: 'completed',
    deadline: '22/10/2026 · 18:00',
    startedAt: '19/10/2026 · 08:00',
    completedAt: '22/10/2026 · 17:10',
    localImagesCount: 380,
    totalCoopImages: 2410,
    localEpochsDone: 8,
    localEpochsTotal: 8,
    readinessPct: 100,
    participatingNodesCount: 6,
    targetNodesCount: 7,
    aggregatedAccuracy: 89.6,
    aggregatedLoss: 0.289,
    privacyEpsilonUsed: 1.4,
    baseModelVersionId: 'v2.1.0',
    outputModelVersionId: 'v2.2.4',
    gradientHash: 'sha256:20f5d891...4c67a011',
    epochMetrics: buildEpochCurve(8, 79.5, 89.6, 0.675, 0.289),
    nodeContributions: buildNodeContributions(DEFAULT_FARM_NODES, 11, 6),
    auditLog: [
      {
        id: 'log-r21-1',
        timestamp: '22/10/2026 · 17:10',
        actor: 'Bộ tổng hợp SecureAgg HTX',
        action: 'Hoàn tất tổng hợp CoffeeFed-V2.0 (v2.2.4)',
        detail: '6/7 nút tham gia, loại 1 nút có độ nhiễu camera cao.',
        tone: 'slate',
      },
    ],
  },
  {
    id: 'FL-R20',
    roundNumber: 10,
    code: 'FR-MD05-08',
    title: 'Đợt huấn luyện AI chung #10',
    objective: 'Tinh chỉnh ngưỡng phân biệt lá khỏe mạnh và đốm mắt cua giai đoạn sớm',
    status: 'completed',
    deadline: '10/10/2026 · 18:00',
    startedAt: '07/10/2026 · 08:00',
    completedAt: '10/10/2026 · 16:40',
    localImagesCount: 340,
    totalCoopImages: 2150,
    localEpochsDone: 8,
    localEpochsTotal: 8,
    readinessPct: 100,
    participatingNodesCount: 6,
    targetNodesCount: 6,
    aggregatedAccuracy: 87.4,
    aggregatedLoss: 0.342,
    privacyEpsilonUsed: 1.5,
    baseModelVersionId: 'v2.0.5',
    outputModelVersionId: 'v2.1.0',
    gradientHash: 'sha256:73a0b2c4...5e19d883',
    epochMetrics: buildEpochCurve(8, 76.2, 87.4, 0.74, 0.342),
    nodeContributions: buildNodeContributions(DEFAULT_FARM_NODES, 10, 6),
    auditLog: [
      {
        id: 'log-r20-1',
        timestamp: '10/10/2026 · 16:40',
        actor: 'Bộ tổng hợp SecureAgg HTX',
        action: 'Xuất bản phiên bản v2.1.0',
        detail: 'Giảm 18% cảnh báo giả trên lá già tự nhiên.',
        tone: 'emerald',
      },
    ],
  },
  {
    id: 'FL-R19',
    roundNumber: 9,
    code: 'FR-MD05-07',
    title: 'Đợt huấn luyện AI chung #9',
    objective: 'Khởi tạo mô hình nền đa vùng trồng Đắk Lắk – Lâm Đồng',
    status: 'completed',
    deadline: '28/09/2026 · 18:00',
    startedAt: '25/09/2026 · 08:00',
    completedAt: '28/09/2026 · 15:20',
    localImagesCount: 295,
    totalCoopImages: 1840,
    localEpochsDone: 8,
    localEpochsTotal: 8,
    readinessPct: 100,
    participatingNodesCount: 5,
    targetNodesCount: 6,
    aggregatedAccuracy: 85.1,
    aggregatedLoss: 0.398,
    privacyEpsilonUsed: 1.6,
    baseModelVersionId: 'v1.9.8',
    outputModelVersionId: 'v2.0.5',
    gradientHash: 'sha256:61d9e0f2...99b4a102',
    epochMetrics: buildEpochCurve(8, 73.0, 85.1, 0.81, 0.398),
    nodeContributions: buildNodeContributions(DEFAULT_FARM_NODES, 9, 5),
    auditLog: [
      {
        id: 'log-r19-1',
        timestamp: '28/09/2026 · 15:20',
        actor: 'Bộ tổng hợp SecureAgg HTX',
        action: 'Hoàn tất đợt nền tảng #9',
        detail: '5 nút hoàn tất đồng bộ an toàn.',
        tone: 'slate',
      },
    ],
  },
];

export const DEFAULT_MODELS: ModelVersionRecord[] = [
  {
    id: 'v2.4.1',
    displayName: 'CoffeeFed-V2.2',
    status: 'candidate',
    accuracy: 94.2,
    macroF1: 93.7,
    inferenceLatencyMs: 38,
    modelSizeMb: 14.6,
    accuracyDeltaLabel: 'Tăng 2,4% độ chính xác',
    updatedAt: '10/11/2026 · 17:42',
    sourceRoundId: 'FL-R23',
    sourceRoundLabel: 'đợt #13',
    summary: 'Độ chính xác 94,2% · Nhận diện bệnh gỉ sắt tốt hơn',
    highlightNote: 'Tổng hợp từ đợt #13 · Đã kiểm tra, sẵn sàng sử dụng',
    releaseNotes: [
      'Cải thiện +3,1% F1-score cho bệnh gỉ sắt lá cà phê giai đoạn mới chớm.',
      'Giảm 24% nhầm lẫn giữa đốm mắt cua và vết cháy nắng trên giống Robusta.',
      'Lượng tử hóa INT8 giúp chạy ngoại tuyến mượt mà trên thiết bị nông dân (38ms/ảnh).',
      'Đã vượt qua kiểm định chéo 2.840 mẫu ảnh tại 7 nông trại thành viên.',
    ],
    diseaseMetrics: [
      {
        diseaseKey: 'rust',
        diseaseName: 'Gỉ sắt lá cà phê',
        precision: 95.1,
        recall: 94.5,
        f1Score: 94.8,
        previousF1: 91.7,
        supportSamples: 780,
      },
      {
        diseaseKey: 'eyespot',
        diseaseName: 'Đốm mắt cua',
        precision: 92.8,
        recall: 91.9,
        f1Score: 92.3,
        previousF1: 89.4,
        supportSamples: 540,
      },
      {
        diseaseKey: 'mealybug',
        diseaseName: 'Rệp sáp hại rễ/cành',
        precision: 93.4,
        recall: 92.1,
        f1Score: 92.7,
        previousF1: 90.8,
        supportSamples: 420,
      },
      {
        diseaseKey: 'pink_disease',
        diseaseName: 'Bệnh nấm hồng',
        precision: 91.9,
        recall: 90.6,
        f1Score: 91.2,
        previousF1: 88.9,
        supportSamples: 310,
      },
      {
        diseaseKey: 'healthy',
        diseaseName: 'Lá cà phê khỏe mạnh',
        precision: 97.4,
        recall: 97.8,
        f1Score: 97.6,
        previousF1: 96.2,
        supportSamples: 790,
      },
    ],
  },
  {
    id: 'v2.3.0',
    displayName: 'CoffeeFed-V2.1',
    status: 'deployed',
    accuracy: 91.8,
    macroF1: 91.4,
    inferenceLatencyMs: 41,
    modelSizeMb: 15.2,
    updatedAt: '02/11/2026 · 09:30',
    sourceRoundId: 'FL-R22',
    sourceRoundLabel: 'đợt #12',
    summary: 'Độ chính xác 91,8% · Nhận diện bệnh gỉ sắt cà phê',
    highlightNote: 'Hoạt động ổn định tại các nông trại',
    releaseNotes: [
      'Phiên bản ổn định đang phục vụ quét bệnh trực tiếp trên ứng dụng nông dân.',
      'Bổ sung nhận diện rệp sáp trong điều kiện ánh sáng tán che thấp.',
      'Đã xác minh an toàn ngân sách riêng tư ε = 1,4.',
    ],
    diseaseMetrics: [
      {
        diseaseKey: 'rust',
        diseaseName: 'Gỉ sắt lá cà phê',
        precision: 92.1,
        recall: 91.3,
        f1Score: 91.7,
        previousF1: 89.2,
        supportSamples: 720,
      },
      {
        diseaseKey: 'eyespot',
        diseaseName: 'Đốm mắt cua',
        precision: 89.8,
        recall: 89.0,
        f1Score: 89.4,
        previousF1: 87.5,
        supportSamples: 490,
      },
      {
        diseaseKey: 'mealybug',
        diseaseName: 'Rệp sáp hại rễ/cành',
        precision: 91.2,
        recall: 90.4,
        f1Score: 90.8,
        previousF1: 87.9,
        supportSamples: 390,
      },
      {
        diseaseKey: 'pink_disease',
        diseaseName: 'Bệnh nấm hồng',
        precision: 89.4,
        recall: 88.4,
        f1Score: 88.9,
        previousF1: 86.4,
        supportSamples: 280,
      },
      {
        diseaseKey: 'healthy',
        diseaseName: 'Lá cà phê khỏe mạnh',
        precision: 96.0,
        recall: 96.4,
        f1Score: 96.2,
        previousF1: 94.8,
        supportSamples: 740,
      },
    ],
  },
  {
    id: 'v2.2.4',
    displayName: 'CoffeeFed-V2.0',
    status: 'archived',
    accuracy: 89.6,
    macroF1: 89.2,
    inferenceLatencyMs: 44,
    modelSizeMb: 15.8,
    updatedAt: '22/10/2026 · 17:10',
    sourceRoundId: 'FL-R21',
    sourceRoundLabel: 'đợt #11',
    summary: 'Độ chính xác 89,6% · Bổ sung nhận diện bệnh nấm hồng',
    highlightNote: 'Lưu trữ · Có thể khôi phục làm bản dự phòng',
    releaseNotes: [
      'Mở rộng lớp phân loại bệnh nấm hồng trên cành mang quả.',
      'Đã chạy ổn định 11 ngày trước khi nâng cấp lên CoffeeFed-V2.1.',
    ],
    diseaseMetrics: [
      {
        diseaseKey: 'rust',
        diseaseName: 'Gỉ sắt lá cà phê',
        precision: 89.5,
        recall: 88.9,
        f1Score: 89.2,
        previousF1: 87.1,
        supportSamples: 650,
      },
      {
        diseaseKey: 'eyespot',
        diseaseName: 'Đốm mắt cua',
        precision: 87.9,
        recall: 87.1,
        f1Score: 87.5,
        previousF1: 85.4,
        supportSamples: 450,
      },
      {
        diseaseKey: 'mealybug',
        diseaseName: 'Rệp sáp hại rễ/cành',
        precision: 88.3,
        recall: 87.5,
        f1Score: 87.9,
        previousF1: 85.0,
        supportSamples: 350,
      },
      {
        diseaseKey: 'pink_disease',
        diseaseName: 'Bệnh nấm hồng',
        precision: 87.0,
        recall: 85.8,
        f1Score: 86.4,
        previousF1: 82.1,
        supportSamples: 260,
      },
      {
        diseaseKey: 'healthy',
        diseaseName: 'Lá cà phê khỏe mạnh',
        precision: 94.5,
        recall: 95.1,
        f1Score: 94.8,
        previousF1: 93.4,
        supportSamples: 700,
      },
    ],
  },
  {
    id: 'v2.1.0',
    displayName: 'CoffeeFed-V1.9',
    status: 'archived',
    accuracy: 87.4,
    macroF1: 86.7,
    inferenceLatencyMs: 47,
    modelSizeMb: 16.1,
    updatedAt: '10/10/2026 · 16:40',
    sourceRoundId: 'FL-R20',
    sourceRoundLabel: 'đợt #10',
    summary: 'Độ chính xác 87,4% · Tối ưu cân bằng lá khỏe / đốm mắt cua',
    highlightNote: 'Lưu trữ · Phiên bản dự phòng ổn định',
    releaseNotes: [
      'Cân bằng hàm mất mát giúp giảm cảnh báo giả trên lá già tự nhiên.',
    ],
    diseaseMetrics: [
      {
        diseaseKey: 'rust',
        diseaseName: 'Gỉ sắt lá cà phê',
        precision: 87.6,
        recall: 86.6,
        f1Score: 87.1,
        previousF1: 85.0,
        supportSamples: 590,
      },
      {
        diseaseKey: 'eyespot',
        diseaseName: 'Đốm mắt cua',
        precision: 85.9,
        recall: 84.9,
        f1Score: 85.4,
        previousF1: 83.2,
        supportSamples: 410,
      },
      {
        diseaseKey: 'mealybug',
        diseaseName: 'Rệp sáp hại rễ/cành',
        precision: 85.4,
        recall: 84.6,
        f1Score: 85.0,
        previousF1: 82.7,
        supportSamples: 320,
      },
      {
        diseaseKey: 'pink_disease',
        diseaseName: 'Bệnh nấm hồng',
        precision: 82.9,
        recall: 81.3,
        f1Score: 82.1,
        previousF1: 79.8,
        supportSamples: 220,
      },
      {
        diseaseKey: 'healthy',
        diseaseName: 'Lá cà phê khỏe mạnh',
        precision: 93.1,
        recall: 93.7,
        f1Score: 93.4,
        previousF1: 91.8,
        supportSamples: 610,
      },
    ],
  },
  {
    id: 'v2.0.5',
    displayName: 'CoffeeFed-V1.8',
    status: 'archived',
    accuracy: 85.1,
    macroF1: 84.4,
    inferenceLatencyMs: 52,
    modelSizeMb: 17.4,
    updatedAt: '28/09/2026 · 15:20',
    sourceRoundId: 'FL-R19',
    sourceRoundLabel: 'đợt #9',
    summary: 'Độ chính xác 85,1% · Mô hình nền đa vùng trồng Đắk Lắk – Lâm Đồng',
    highlightNote: 'Lưu trữ · Phiên bản nền tảng',
    releaseNotes: [
      'Tổng hợp lần đầu giữa cụm vườn Robusta Cư Suê và Arabica Trạm Hành.',
    ],
    diseaseMetrics: [
      {
        diseaseKey: 'rust',
        diseaseName: 'Gỉ sắt lá cà phê',
        precision: 85.5,
        recall: 84.5,
        f1Score: 85.0,
        previousF1: 82.6,
        supportSamples: 510,
      },
      {
        diseaseKey: 'eyespot',
        diseaseName: 'Đốm mắt cua',
        precision: 83.8,
        recall: 82.6,
        f1Score: 83.2,
        previousF1: 80.5,
        supportSamples: 360,
      },
      {
        diseaseKey: 'mealybug',
        diseaseName: 'Rệp sáp hại rễ/cành',
        precision: 83.1,
        recall: 82.3,
        f1Score: 82.7,
        previousF1: 80.1,
        supportSamples: 280,
      },
      {
        diseaseKey: 'pink_disease',
        diseaseName: 'Bệnh nấm hồng',
        precision: 80.4,
        recall: 79.2,
        f1Score: 79.8,
        previousF1: 77.0,
        supportSamples: 190,
      },
      {
        diseaseKey: 'healthy',
        diseaseName: 'Lá cà phê khỏe mạnh',
        precision: 91.5,
        recall: 92.1,
        f1Score: 91.8,
        previousF1: 90.0,
        supportSamples: 500,
      },
    ],
  },
  {
    id: 'v1.9.8',
    displayName: 'CoffeeFed-V1.7',
    status: 'archived',
    accuracy: 82.9,
    macroF1: 82.1,
    inferenceLatencyMs: 56,
    modelSizeMb: 18.2,
    updatedAt: '15/09/2026 · 10:15',
    sourceRoundId: 'FL-R19',
    sourceRoundLabel: 'đợt #8',
    summary: 'Độ chính xác 82,9% · Bản khởi tạo ban đầu của hợp tác xã',
    highlightNote: 'Lưu trữ · Phiên bản khởi thủy',
    releaseNotes: [
      'Phiên bản thử nghiệm đầu tiên chạy hoàn toàn trên thiết bị nông hộ.',
    ],
    diseaseMetrics: [
      {
        diseaseKey: 'rust',
        diseaseName: 'Gỉ sắt lá cà phê',
        precision: 83.1,
        recall: 82.1,
        f1Score: 82.6,
        previousF1: 80.0,
        supportSamples: 430,
      },
      {
        diseaseKey: 'eyespot',
        diseaseName: 'Đốm mắt cua',
        precision: 81.2,
        recall: 79.8,
        f1Score: 80.5,
        previousF1: 78.2,
        supportSamples: 300,
      },
      {
        diseaseKey: 'mealybug',
        diseaseName: 'Rệp sáp hại rễ/cành',
        precision: 80.8,
        recall: 79.4,
        f1Score: 80.1,
        previousF1: 77.9,
        supportSamples: 240,
      },
      {
        diseaseKey: 'pink_disease',
        diseaseName: 'Bệnh nấm hồng',
        precision: 77.6,
        recall: 76.4,
        f1Score: 77.0,
        previousF1: 74.5,
        supportSamples: 160,
      },
      {
        diseaseKey: 'healthy',
        diseaseName: 'Lá cà phê khỏe mạnh',
        precision: 89.7,
        recall: 90.3,
        f1Score: 90.0,
        previousF1: 88.5,
        supportSamples: 420,
      },
    ],
  },
];

export const DEFAULT_FL_SETTINGS: FlPrivacySettings = {
  aggregationStrategy: 'SecureAgg-FedAvg',
  epsilonBudget: 1.2,
  deltaParam: '1e-5',
  minNodesRequired: 5,
  localEpochs: 10,
  learningRate: 0.0015,
  batchSize: 32,
  secureAggregationEnabled: true,
  keepRawImagesOnFarm: true,
  autoEvaluateCandidate: true,
};

export const DEFAULT_AI_MODELS_STATE: AiModelsStoreState = {
  federationPaused: false,
  activeRoundId: 'FL-R24',
  rounds: DEFAULT_ROUNDS,
  models: DEFAULT_MODELS,
  nodes: DEFAULT_FARM_NODES,
  settings: DEFAULT_FL_SETTINGS,
};

/**
 * Load persisted AI & Federated Learning state from localStorage with safe fallback.
 */
export function loadAiModelsState(): AiModelsStoreState {
  const parsed = readStorage<Partial<AiModelsStoreState> | null>(STORAGE_KEY, null);
  if (!parsed || !Array.isArray(parsed.rounds) || !Array.isArray(parsed.models)) {
    return DEFAULT_AI_MODELS_STATE;
  }
  return {
    federationPaused: Boolean(parsed.federationPaused),
    activeRoundId: parsed.activeRoundId || DEFAULT_AI_MODELS_STATE.activeRoundId,
    rounds: parsed.rounds.length > 0 ? parsed.rounds : DEFAULT_ROUNDS,
    models: parsed.models.length > 0 ? parsed.models : DEFAULT_MODELS,
    nodes:
      Array.isArray(parsed.nodes) && parsed.nodes.length > 0
        ? parsed.nodes
        : DEFAULT_FARM_NODES,
    settings: {
      ...DEFAULT_FL_SETTINGS,
      ...(parsed.settings ?? {}),
      keepRawImagesOnFarm: true,
    },
  };
}

/**
 * Persist AI & Federated Learning state to localStorage.
 */
export function saveAiModelsState(state: AiModelsStoreState): void {
  writeStorage(STORAGE_KEY, state);
}

/**
 * Find a training round by its canonical ID (e.g. FL-R24).
 */
export function getTrainingRoundById(roundId: string): TrainingRoundRecord | undefined {
  return loadAiModelsState().rounds.find((r) => r.id === roundId);
}

/**
 * Find a model version by its canonical ID (e.g. v2.4.1).
 */
export function getModelVersionById(versionId: string): ModelVersionRecord | undefined {
  return loadAiModelsState().models.find((m) => m.id === versionId);
}

function nowTimestampVi(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} · ${hh}:${min}`;
}

/**
 * Submit encrypted local model gradients for a training round and persist.
 */
export function submitActiveRoundUpdate(roundId: string, note?: string): AiModelsStoreState {
  const current = loadAiModelsState();
  const ts = nowTimestampVi();
  const updatedRounds = current.rounds.map((round) => {
    if (round.id !== roundId) return round;
    const updatedNodes = round.nodeContributions.map((nc) =>
      nc.uploadStatus === 'pending'
        ? { ...nc, uploadStatus: 'submitted' as const, updatedAt: ts }
        : nc,
    );
    const submittedCount = updatedNodes.filter((n) => n.uploadStatus === 'submitted').length;
    const nextLog: RoundAuditLogItem = {
      id: `log-submit-${Date.now()}`,
      timestamp: ts,
      actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
      action: 'Đã xác nhận gửi kết quả AI mã hóa (SecureAgg)',
      detail: note?.trim()
        ? `${submittedCount}/${round.targetNodesCount} nút hoàn tất · Ghi chú: ${note.trim()}`
        : `Đã gửi trọng số ${round.localImagesCount} ảnh (ε = ${current.settings.epsilonBudget}). Ảnh gốc giữ tại nông trại.`,
      tone: 'emerald',
    };
    return {
      ...round,
      status: 'submitted' as const,
      participatingNodesCount: submittedCount,
      completedAt: ts,
      nodeContributions: updatedNodes,
      auditLog: [nextLog, ...round.auditLog],
    };
  });

  const nextState: AiModelsStoreState = { ...current, rounds: updatedRounds };
  saveAiModelsState(nextState);
  return nextState;
}

/**
 * Create and activate a new Federated Learning training round.
 */
export function createTrainingRound(input: {
  title: string;
  objective: string;
  deadline: string;
  targetNodesCount: number;
  localEpochsTotal: number;
}): { state: AiModelsStoreState; createdRound: TrainingRoundRecord } {
  const current = loadAiModelsState();
  const maxRoundNum = current.rounds.reduce((max, r) => Math.max(max, r.roundNumber), 14);
  const nextRoundNum = maxRoundNum + 1;
  const maxFlNum = current.rounds.reduce((max, r) => {
    const match = /FL-R(\d+)/.exec(r.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 24);
  const nextId = `FL-R${maxFlNum + 1}`;
  const ts = nowTimestampVi();
  const eligibleNodes = current.nodes.filter((n) => n.eligible);
  const totalCoopImages = eligibleNodes.reduce((s, n) => s + n.datasetImages, 0);
  const deployedModel =
    current.models.find((m) => m.status === 'deployed') ?? current.models[0];

  const createdRound: TrainingRoundRecord = {
    id: nextId,
    roundNumber: nextRoundNum,
    code: `FR-MD05-${nextRoundNum - 1}`,
    title: input.title.trim() || `Đợt huấn luyện AI chung #${nextRoundNum}`,
    objective: input.objective.trim(),
    status: current.federationPaused ? 'paused' : 'training',
    deadline: input.deadline.trim() || '24/11/2026 · 18:00',
    startedAt: ts,
    localImagesCount: eligibleNodes[0]?.datasetImages ?? 450,
    totalCoopImages,
    localEpochsDone: 2,
    localEpochsTotal: input.localEpochsTotal,
    readinessPct: 100,
    participatingNodesCount: Math.min(2, eligibleNodes.length),
    targetNodesCount: Math.min(input.targetNodesCount, Math.max(1, eligibleNodes.length)),
    aggregatedAccuracy: Number((deployedModel.accuracy + 0.6).toFixed(1)),
    aggregatedLoss: 0.245,
    privacyEpsilonUsed: current.settings.epsilonBudget,
    baseModelVersionId: deployedModel.id,
    gradientHash: `sha256:${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 10)}`,
    epochMetrics: buildEpochCurve(
      input.localEpochsTotal,
      85.4,
      Number((deployedModel.accuracy + 1.4).toFixed(1)),
      0.54,
      0.19,
    ),
    nodeContributions: buildNodeContributions(current.nodes, nextRoundNum, 2),
    auditLog: [
      {
        id: `log-create-${Date.now()}`,
        timestamp: ts,
        actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
        action: `Khởi tạo ${input.title.trim() || `Đợt huấn luyện AI chung #${nextRoundNum}`}`,
        detail: `Chiến lược ${current.settings.aggregationStrategy} · ε = ${current.settings.epsilonBudget} · ${input.localEpochsTotal} lượt học cục bộ.`,
        tone: 'amber',
      },
    ],
  };

  const nextState: AiModelsStoreState = {
    ...current,
    activeRoundId: createdRound.id,
    rounds: [createdRound, ...current.rounds],
  };
  saveAiModelsState(nextState);
  return { state: nextState, createdRound };
}

/**
 * Pause or resume federation orchestration across the cooperative.
 */
export function toggleFederationPause(paused?: boolean): AiModelsStoreState {
  const current = loadAiModelsState();
  const nextPaused = typeof paused === 'boolean' ? paused : !current.federationPaused;
  const ts = nowTimestampVi();

  const updatedRounds = current.rounds.map((r) => {
    if (r.id !== current.activeRoundId) return r;
    const nextStatus: TrainingRoundStatus = nextPaused
      ? r.status === 'completed' || r.status === 'submitted'
        ? r.status
        : 'paused'
      : r.status === 'paused'
        ? r.localEpochsDone >= r.localEpochsTotal
          ? 'ready_to_submit'
          : 'training'
        : r.status;
    return {
      ...r,
      status: nextStatus,
      auditLog: [
        {
          id: `log-pause-${Date.now()}`,
          timestamp: ts,
          actor: 'Nguyễn Văn Hùng (Quản lý HTX)',
          action: nextPaused
            ? 'Tạm dừng tiến trình huấn luyện liên kết (FL)'
            : 'Tiếp tục tiến trình huấn luyện liên kết (FL)',
          detail: nextPaused
            ? 'Các nút nông trại tạm giữ trọng số cục bộ chờ mở lại.'
            : 'Các nút nông trại tiếp tục đồng bộ theo lịch.',
          tone: (nextPaused ? 'amber' : 'emerald') as 'amber' | 'emerald',
        },
        ...r.auditLog,
      ],
    };
  });

  const nextState: AiModelsStoreState = {
    ...current,
    federationPaused: nextPaused,
    rounds: updatedRounds,
  };
  saveAiModelsState(nextState);
  return nextState;
}

/**
 * Toggle participating farm node eligibility for Federated Learning rounds.
 */
export function toggleFarmNodeEligibility(memberId: string): AiModelsStoreState {
  const current = loadAiModelsState();
  const updatedNodes = current.nodes.map((node) =>
    node.memberId === memberId ? { ...node, eligible: !node.eligible } : node,
  );
  const toggledNode = updatedNodes.find((n) => n.memberId === memberId);

  const updatedRounds = current.rounds.map((round) => {
    if (round.id !== current.activeRoundId) return round;
    const nextContribs = round.nodeContributions.map((nc) => {
      if (nc.memberId !== memberId) return nc;
      const nextUpload: RoundNodeContribution['uploadStatus'] = toggledNode?.eligible
        ? 'pending'
        : 'excluded';
      return { ...nc, uploadStatus: nextUpload };
    });
    return {
      ...round,
      nodeContributions: nextContribs,
    };
  });

  const nextState: AiModelsStoreState = {
    ...current,
    nodes: updatedNodes,
    rounds: updatedRounds,
  };
  saveAiModelsState(nextState);
  return nextState;
}

/**
 * Update Federated Learning hyperparameters and differential privacy settings.
 */
export function updateFlPrivacySettings(
  patch: Partial<FlPrivacySettings>,
): AiModelsStoreState {
  const current = loadAiModelsState();
  const nextSettings: FlPrivacySettings = {
    ...current.settings,
    ...patch,
    keepRawImagesOnFarm: true,
  };
  const nextState: AiModelsStoreState = {
    ...current,
    settings: nextSettings,
  };
  saveAiModelsState(nextState);
  return nextState;
}

/**
 * Promote a candidate or archived model version to active production deployment.
 */
export function deployModelVersion(versionId: string): AiModelsStoreState {
  const current = loadAiModelsState();
  const target = current.models.find((m) => m.id === versionId);
  if (!target) return current;
  const ts = nowTimestampVi();

  const updatedModels = current.models.map((model) => {
    if (model.id === versionId) {
      return {
        ...model,
        status: 'deployed' as const,
        updatedAt: ts,
        highlightNote: 'Hoạt động ổn định tại các nông trại',
      };
    }
    if (model.status === 'deployed') {
      return {
        ...model,
        status: 'archived' as const,
        highlightNote: 'Lưu trữ · Có thể khôi phục làm bản dự phòng',
      };
    }
    return model;
  });

  const nextState: AiModelsStoreState = {
    ...current,
    models: updatedModels,
  };
  saveAiModelsState(nextState);
  return nextState;
}

/**
 * Roll back active production deployment to a previous stable model version.
 */
export function rollbackToModelVersion(
  versionId: string,
  reason?: string,
): AiModelsStoreState {
  const current = loadAiModelsState();
  const target = current.models.find((m) => m.id === versionId);
  if (!target) return current;
  const ts = nowTimestampVi();

  const updatedModels = current.models.map((model) => {
    if (model.id === versionId) {
      return {
        ...model,
        status: 'deployed' as const,
        updatedAt: ts,
        highlightNote: reason?.trim()
          ? `Đã khôi phục · ${reason.trim()}`
          : 'Đã khôi phục làm bản đang sử dụng',
      };
    }
    if (model.status === 'deployed') {
      return {
        ...model,
        status: 'candidate' as const,
        highlightNote: 'Đã tạm ngưng triển khai · Sẵn sàng kiểm tra lại',
      };
    }
    return model;
  });

  const nextState: AiModelsStoreState = {
    ...current,
    models: updatedModels,
  };
  saveAiModelsState(nextState);
  return nextState;
}
