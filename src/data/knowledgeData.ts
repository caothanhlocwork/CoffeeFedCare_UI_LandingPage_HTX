import { readStorage, writeStorage } from '../services/storage';

export type KnowledgeCategoryId =
  | 'sau-benh-hai'
  | 'dinh-duong-dat'
  | 'canh-tac-ben-vung'
  | 'thu-hoach'
  | 'tieu-chuan-xuat-khau';

export type KnowledgeSubTopicId =
  | 'gi-sat'
  | 'nam-hong'
  | 'dom-mat-cua'
  | 'rep-sap-hai-re'
  | 'sau-duc-than-canh'
  | 'bon-phan-can-doi'
  | 'cai-tao-dat'
  | 'tia-canh-tao-tan'
  | 'tuoi-tieu-mua-kho'
  | 'thu-hai-qua-chin'
  | 'so-che-u-len-men'
  | 'truy-xuat-nguon-goc';

export type KnowledgeQuickTopic =
  | 'all'
  | 'benh-tren-la'
  | 'dat-phan-bon'
  | 'thu-hoach'
  | 'video'
  | 'da-luu';

export type KnowledgeFormat = 'article' | 'video';

export interface KnowledgeChecklistItem {
  id: string;
  label: string;
  detail?: string;
}

export interface KnowledgeDosageSafety {
  title: string;
  dosageNote: string;
  safetyPrecautions: string[];
  preHarvestInterval?: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  summary: string;
  categoryId: KnowledgeCategoryId;
  categoryLabel: string;
  subTopicId: KnowledgeSubTopicId;
  badgeLabel: string;
  quickTopics: Exclude<KnowledgeQuickTopic, 'all' | 'da-luu'>[];
  format: KnowledgeFormat;
  durationLabel: string;
  readMinutesLabel: string;
  updatedAt: string;
  expertVerified: boolean;
  expertAuthor: string;
  image: string;
  imageCaption: string;
  videoPreviewSummary?: string;
  videoChapters?: { time: string; title: string }[];
  step1: {
    tocLabel1: string;
    tocLabel2: string;
    section1Title: string;
    section1Intro: string;
    observationBullets: string[];
    section2Title: string;
    section2Description: string;
    fieldChecklist: KnowledgeChecklistItem[];
  };
  step2: {
    tocLabel: string;
    sectionTitle: string;
    sectionDescription: string;
    actionChecklist: KnowledgeChecklistItem[];
    dosageSafety: KnowledgeDosageSafety;
    whenToEscalate: string;
  };
  bookmarked: boolean;
  completedSteps: (1 | 2)[];
  checkedItems: Record<string, boolean>;
  sharedCount: number;
  lastSharedAt?: string;
}

export interface CategoryTreeNode {
  id: KnowledgeCategoryId;
  label: string;
  children: {
    subTopicId: KnowledgeSubTopicId;
    label: string;
    linkedArticleId?: string;
  }[];
}

export const KNOWLEDGE_CATEGORY_TREE: CategoryTreeNode[] = [
  {
    id: 'sau-benh-hai',
    label: 'Sâu bệnh hại',
    children: [
      { subTopicId: 'gi-sat', label: 'Bệnh gỉ sắt', linkedArticleId: 'gi-sat-la-ca-phe' },
      { subTopicId: 'nam-hong', label: 'Bệnh nấm hồng', linkedArticleId: 'phat-hien-som-benh-nam-hong' },
      { subTopicId: 'dom-mat-cua', label: 'Bệnh đốm mắt cua', linkedArticleId: 'dom-mat-cua' },
      { subTopicId: 'rep-sap-hai-re', label: 'Rệp sáp hại rễ', linkedArticleId: 'rep-sap-hai-re' },
      { subTopicId: 'sau-duc-than-canh', label: 'Sâu đục thân cành', linkedArticleId: 'sau-duc-than-canh-ca-phe' },
    ],
  },
  {
    id: 'dinh-duong-dat',
    label: 'Dinh dưỡng đất',
    children: [
      { subTopicId: 'bon-phan-can-doi', label: 'Bón phân theo giai đoạn', linkedArticleId: 'bon-phan-can-doi-theo-giai-doan' },
      { subTopicId: 'cai-tao-dat', label: 'Cải tạo đất & cân bằng pH', linkedArticleId: 'cai-tao-dat-va-can-bang-ph' },
    ],
  },
  {
    id: 'canh-tac-ben-vung',
    label: 'Canh tác bền vững',
    children: [
      { subTopicId: 'tia-canh-tao-tan', label: 'Tỉa cành, tạo tán', linkedArticleId: 'tia-canh-tao-tan-ben-vung' },
      { subTopicId: 'tuoi-tieu-mua-kho', label: 'Tưới tiết kiệm mùa khô', linkedArticleId: 'tuoi-tieu-tiet-kiem-mua-kho' },
    ],
  },
  {
    id: 'thu-hoach',
    label: 'Thu hoạch',
    children: [
      { subTopicId: 'thu-hai-qua-chin', label: 'Thu hái quả chín', linkedArticleId: 'thu-hai-qua-chin-nang-chat-luong' },
      { subTopicId: 'so-che-u-len-men', label: 'Sơ chế & bảo quản hạt', linkedArticleId: 'che-bien-uot-va-bao-quan-sau-thu-hoach' },
    ],
  },
  {
    id: 'tieu-chuan-xuat-khau',
    label: 'Tiêu chuẩn xuất khẩu',
    children: [
      { subTopicId: 'truy-xuat-nguon-goc', label: 'Truy xuất nguồn gốc & EUDR', linkedArticleId: 'tieu-chuan-xuat-khau-htx' },
    ],
  },
];

const STORAGE_KEY = 'coffeefed_knowledge_v1';

export const DEFAULT_KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'gi-sat-la-ca-phe',
    title: 'Nhận biết bệnh gỉ sắt trên lá cà phê',
    summary: 'Nhận diện dấu hiệu trên lá và chủ động theo dõi vườn trồng.',
    categoryId: 'sau-benh-hai',
    categoryLabel: 'Sâu bệnh hại',
    subTopicId: 'gi-sat',
    badgeLabel: 'Sâu bệnh hại · Bệnh gỉ sắt',
    quickTopics: ['benh-tren-la'],
    format: 'article',
    durationLabel: '6 phút đọc',
    readMinutesLabel: '6 phút đọc',
    updatedAt: '09/11/2026',
    expertVerified: true,
    expertAuthor: 'TS. Nguyễn Hữu Tâm — Viện KHKT Nông Lâm nghiệp Tây Nguyên',
    image: '/assets/knowledge/card-gi-sat.png',
    imageCaption: 'Ảnh minh họa · Quan sát cả hai mặt lá khi kiểm tra dấu hiệu bất thường.',
    step1: {
      tocLabel1: 'Dấu hiệu nhận biết',
      tocLabel2: 'Kiểm tra tại vườn',
      section1Title: 'Dấu hiệu nhận biết',
      section1Intro:
        'Bệnh gỉ sắt có thể xuất hiện trên lá cà phê. Quan sát kỹ cả hai mặt lá để nhận diện những thay đổi bất thường và tránh nhầm lẫn với các nguyên nhân khác.',
      observationBullets: [
        'Mặt dưới lá có các đốm bột màu vàng cam.',
        'Mặt trên lá có thể xuất hiện đốm vàng; lá bị nặng có thể rụng sớm.',
        'Vết bệnh thường xuất hiện trước ở tầng lá giữa và lá già, đặc biệt sau các đợt mưa ẩm kéo dài.',
      ],
      section2Title: 'Kiểm tra tại vườn',
      section2Description:
        'Kiểm tra lá tại nhiều vị trí trong vườn, không chỉ ở một cây. Ghi lại thời điểm xuất hiện, phạm vi triệu chứng và chụp ảnh rõ mặt trên, mặt dưới lá để trao đổi với chuyên gia.',
      fieldChecklist: [
        {
          id: 'gs-1',
          label: 'Kiểm tra tối thiểu 10 cây ngẫu nhiên theo đường chéo lô trồng',
          detail: 'Tập trung các tán cây rậm rạp, khu vực trũng ẩm hoặc ven bờ lô.',
        },
        {
          id: 'gs-2',
          label: 'Lật mặt dưới lá để xác định lớp bào tử bột màu vàng cam',
          detail: 'Phân biệt với cháy lá nắng hoặc thiếu dinh dưỡng (không có lớp bột bào tử).',
        },
        {
          id: 'gs-3',
          label: 'Chụp ảnh cận cảnh cả hai mặt lá và ghi nhận tỷ lệ lá nhiễm trên cây',
          detail: 'Tải ảnh lên mục Kiểm tra sức khỏe cây trồng để chuyên gia HTX đối chiếu.',
        },
      ],
    },
    step2: {
      tocLabel: 'Hướng xử lý ban đầu',
      sectionTitle: 'Hướng xử lý ban đầu',
      sectionDescription:
        'Theo dõi diễn biến, chăm sóc cân đối và duy trì độ thông thoáng cho vườn. Không tự lựa chọn thuốc hoặc pha liều theo kinh nghiệm; hãy trao đổi với chuyên gia để có phương án phù hợp với tình trạng thực tế tại vườn.',
      actionChecklist: [
        {
          id: 'gs-a1',
          label: 'Thu gom lá rụng nhiễm bệnh nặng quanh gốc để hạn chế phát tán bào tử',
          detail: 'Đưa ra khỏi khu vực gốc cây và xử lý tập trung, tránh vùi lấp trực tiếp khi đất ẩm.',
        },
        {
          id: 'gs-a2',
          label: 'Tỉa cành tăm, cành vượt trong tán để tăng lưu thông gió và ánh sáng',
          detail: 'Thực hiện vào ngày nắng ráo để vết cắt nhanh khô.',
        },
        {
          id: 'gs-a3',
          label: 'Liên hệ cán bộ kỹ thuật HTX trước khi áp dụng chế phẩm bảo vệ thực vật',
          detail: 'Tuân thủ danh mục thuốc được phép sử dụng theo tiêu chuẩn xuất khẩu của HTX.',
        },
      ],
      dosageSafety: {
        title: 'Lưu ý liều lượng & an toàn khi xử lý theo khuyến nghị chuyên gia',
        dosageNote:
          'Chỉ sử dụng hoạt chất gốc đồng hoặc nhóm triazole đã được cán bộ kỹ thuật HTX phê duyệt theo ngưỡng nhiễm thực tế; phun phủ đều mặt dưới lá vào sáng sớm hoặc chiều mát.',
        safetyPrecautions: [
          'Trang bị đầy đủ kính, khẩu trang lọc hơi hữu cơ, găng tay và ủng bảo hộ khi pha phun.',
          'Không phun khi trời sắp mưa hoặc gió mạnh để tránh rửa trôi và trôi dạt sang lô lân cận.',
          'Không pha trộn nhiều loại thuốc cùng lúc khi chưa có hướng dẫn kỹ thuật.',
        ],
        preHarvestInterval: 'Đảm bảo thời gian cách ly tối thiểu 14–21 ngày trước thu hoạch theo nhãn chế phẩm.',
      },
      whenToEscalate:
        'Khi triệu chứng lan rộng, lá rụng nhiều hoặc chưa phân biệt được nguyên nhân, hãy gửi ảnh và thông tin vườn để được hướng dẫn.',
    },
    bookmarked: true,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 18,
  },
  {
    id: 'phat-hien-som-benh-nam-hong',
    title: 'Phát hiện sớm bệnh nấm hồng trên cà phê',
    summary: 'Quan sát cành cây và nhận biết những dấu hiệu cần lưu ý.',
    categoryId: 'sau-benh-hai',
    categoryLabel: 'Sâu bệnh hại',
    subTopicId: 'nam-hong',
    badgeLabel: 'Sâu bệnh hại · Bệnh nấm hồng',
    quickTopics: ['benh-tren-la', 'video'],
    format: 'video',
    durationLabel: 'Video · 08:24',
    readMinutesLabel: 'Video · 08:24',
    updatedAt: '08/11/2026',
    expertVerified: true,
    expertAuthor: 'KS. Trần Minh Khôi — Tổ Khuyến nông HTX Cà phê Hòa Phú',
    image: '/assets/knowledge/card-nam-hong.png',
    imageCaption: 'Video thực địa · Kiểm tra vỏ cành cấp 1, cấp 2 vào cao điểm mùa mưa.',
    videoPreviewSummary:
      'Video hướng dẫn nhận diện lớp tơ nấm trắng chuyển hồng phấn dọc mặt dưới cành và cách khoanh vùng cành khô.',
    videoChapters: [
      { time: '00:00', title: 'Điều kiện thời tiết làm bùng phát nấm hồng' },
      { time: '02:35', title: 'Phân biệt tơ nấm trắng – hồng phấn trên cành mang quả' },
      { time: '05:40', title: 'Thao tác cắt tỉa và vệ sinh dụng cụ đúng kỹ thuật' },
    ],
    step1: {
      tocLabel1: 'Dấu hiệu trên vỏ cành',
      tocLabel2: 'Rà soát vườn mùa mưa',
      section1Title: 'Dấu hiệu nhận biết trên vỏ cành',
      section1Intro:
        'Bệnh nấm hồng (Corticium salmonicolor) thường phát sinh mạnh khi độ ẩm không khí cao, tán cây rậm. Bệnh tấn công trực tiếp cành mang quả, gây khô chết cành và rụng quả non hàng loạt.',
      observationBullets: [
        'Xuất hiện lớp phấn màu trắng đục ở mặt dưới cành hoặc chạc ba, sau chuyển sang màu hồng nhạt rồi hồng đậm.',
        'Phần lá phía trên vết bệnh chuyển vàng úa, héo rũ và rụng dần.',
        'Vỏ cành tại vị trí nhiễm bị nứt nẻ, thâm đen và khô cứng từ ngoài vào.',
      ],
      section2Title: 'Kiểm tra tại vườn',
      section2Description:
        'Ưu tiên kiểm tra các cành mang quả ở tầng giữa và tầng thấp sau các đợt mưa dầm từ 3 ngày trở lên, đặc biệt ở những lô trồng mật độ dày.',
      fieldChecklist: [
        {
          id: 'nh-1',
          label: 'Soi kỹ mặt dưới cành cấp 1 và các chạc phân cành trong tán',
          detail: 'Chú ý lớp sợi nấm mịn màu trắng bạc trước khi chuyển hồng.',
        },
        {
          id: 'nh-2',
          label: 'Đánh dấu cây có từ 2 cành mang quả trở lên xuất hiện triệu chứng',
          detail: 'Ghi nhận mã lô và vị trí hàng cây để theo dõi tiến triển sau 7 ngày.',
        },
      ],
    },
    step2: {
      tocLabel: 'Hướng xử lý ban đầu',
      sectionTitle: 'Hướng xử lý ban đầu',
      sectionDescription:
        'Can thiệp sớm ngay khi thấy sợi nấm trắng để giữ cành mang quả. Cắt bỏ dứt điểm cành đã khô chết và giữ vườn thông thoáng suốt mùa mưa.',
      actionChecklist: [
        {
          id: 'nh-a1',
          label: 'Cắt bỏ cành bị khô chết cách vết bệnh 10–15 cm về phía gốc cành khỏe',
          detail: 'Thu gom toàn bộ cành cắt bỏ ra khỏi vườn để tiêu hủy, không để lại dưới tán.',
        },
        {
          id: 'nh-a2',
          label: 'Khử trùng kéo cắt cành bằng cồn 70° hoặc dung dịch sát khuẩn sau mỗi cây bệnh',
          detail: 'Tránh lây lan sợi nấm sang các cây khỏe mạnh khi tỉa.',
        },
      ],
      dosageSafety: {
        title: 'Lưu ý xử lý vùng cành nhiễm & an toàn lao động',
        dosageNote:
          'Quét hoặc phun tập trung vào phần thân cành bị bệnh theo chỉ định của chuyên gia HTX; không phun tràn lan toàn vườn khi bệnh mới xuất hiện cục bộ.',
        safetyPrecautions: [
          'Đeo găng tay dày khi thu gom cành gai, cành khô và mang kính bảo hộ khi tỉa tán cao.',
          'Không tiến hành tỉa cành và phun xử lý trong lúc trời đang mưa.',
        ],
        preHarvestInterval: 'Ngưng sử dụng chế phẩm tối thiểu 21 ngày trước đợt thu hái đầu tiên.',
      },
      whenToEscalate:
        'Nếu nấm hồng lan lên thân chính hoặc xuất hiện trên nhiều cây liền kề trong cùng một hàng, hãy báo ngay chuyên gia HTX để kiểm tra thực địa.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 14,
  },
  {
    id: 'bon-phan-can-doi-theo-giai-doan',
    title: 'Bón phân cân đối theo giai đoạn sinh trưởng',
    summary: 'Hiểu nhu cầu dinh dưỡng và lập kế hoạch chăm sóc phù hợp.',
    categoryId: 'dinh-duong-dat',
    categoryLabel: 'Dinh dưỡng đất',
    subTopicId: 'bon-phan-can-doi',
    badgeLabel: 'Dinh dưỡng đất · Bón phân cân đối',
    quickTopics: ['dat-phan-bon'],
    format: 'article',
    durationLabel: '5 phút đọc',
    readMinutesLabel: '5 phút đọc',
    updatedAt: '06/11/2026',
    expertVerified: true,
    expertAuthor: 'ThS. Lê Thị Thanh Hà — Trung tâm Khuyến nông Đắk Lắk',
    image: '/assets/knowledge/card-bon-phan.png',
    imageCaption: 'Ảnh minh họa · Bón phân theo vùng rễ tơ kết hợp giữ ẩm đất trồng.',
    step1: {
      tocLabel1: 'Nhu cầu dinh dưỡng theo mùa',
      tocLabel2: 'Đánh giá hiện trạng cây',
      section1Title: 'Nhu cầu dinh dưỡng theo giai đoạn sinh trưởng',
      section1Intro:
        'Cây cà phê cần tỷ lệ Đạm – Lân – Kali và trung vi lượng khác nhau qua 4 giai đoạn chính trong năm. Bón thừa đạm vào cuối mùa mưa dễ làm cành vượt phát triển mạnh nhưng quả chậm chín và tăng nguy cơ sâu bệnh.',
      observationBullets: [
        'Mùa khô (sau tưới): cần Đạm và Lân hỗ trợ bật chồi hoa, đậu quả đồng loạt.',
        'Đầu mùa mưa: ưu tiên Đạm kết hợp Lân và Canxi – Magie để nuôi quả non và phát triển cành dự trữ.',
        'Giữa và cuối mùa mưa: tăng Kali để chắc nhân, hạn chế rụng quả sinh lý và tăng đề kháng.',
      ],
      section2Title: 'Kiểm tra biểu hiện dinh dưỡng tại vườn',
      section2Description:
        'Quan sát màu sắc lá non và lá già trước mỗi đợt bón phân để điều chỉnh công thức NPK phù hợp với năng suất thực tế của từng lô.',
      fieldChecklist: [
        {
          id: 'bp-1',
          label: 'Kiểm tra độ ẩm đất tầng mặt 15–20 cm quanh mép tán trước khi rải phân',
          detail: 'Không rải phân hóa học khi đất quá khô hạn hoặc đang ngập úng.',
        },
        {
          id: 'bp-2',
          label: 'Ghi nhận dấu hiệu thiếu vi lượng (lá non bạc màu, gân xanh nổi rõ)',
          detail: 'Bổ sung Kẽm, Bo qua lá hoặc gốc nếu cần theo hướng dẫn kỹ thuật.',
        },
      ],
    },
    step2: {
      tocLabel: 'Lập kế hoạch bón phân',
      sectionTitle: 'Hướng dẫn phân chia đợt bón hợp lý',
      sectionDescription:
        'Chia tổng lượng phân cả năm thành nhiều đợt nhỏ thay vì bón dồn, kết hợp phân hữu cơ hoai mục đầu mùa mưa để cải thiện độ tơi xốp và giữ phân cho đất bazan.',
      actionChecklist: [
        {
          id: 'bp-a1',
          label: 'Làm sạch cỏ quanh mép tán và xới nhẹ mặt đất trước khi bón',
          detail: 'Rải phân theo hình chiếu tán cây nơi tập trung nhiều rễ tơ hấp thu.',
        },
        {
          id: 'bp-a2',
          label: 'Kết hợp 10–15 kg phân hữu cơ vi sinh/gốc vào đầu mùa mưa',
          detail: 'Giúp tăng hệ vi sinh vật có lợi và giảm thất thoát phân khoáng.',
        },
      ],
      dosageSafety: {
        title: 'Nguyên tắc định lượng & lưu ý bảo quản phân bón',
        dosageNote:
          'Tính lượng phân dựa trên sản lượng nhân dự kiến của lô (tham khảo cân đối NPK theo tuổi cây và kết quả phân tích đất định kỳ mỗi 2 năm).',
        safetyPrecautions: [
          'Không bón phân hóa học sát cổ rễ để tránh cháy rễ tơ.',
          'Bảo quản phân nơi khô ráo, kê cao trên pallet và tách biệt khỏi khu vực chứa nông sản sau thu hoạch.',
        ],
        preHarvestInterval: 'Ngưng bón phân đạm gốc ít nhất 45 ngày trước thời điểm thu hoạch rộ.',
      },
      whenToEscalate:
        'Khi vườn có biểu hiện vàng lá đồng loạt dù đã bón đủ lượng tiêu chuẩn, hãy liên hệ chuyên gia để kiểm tra pH đất và tuyến trùng rễ.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 11,
  },
  {
    id: 'dom-mat-cua',
    title: 'Nhận diện & kiểm soát bệnh đốm mắt cua trên lá và quả',
    summary: 'Phân biệt vết bệnh đốm mắt cua với bệnh gỉ sắt và hạn chế rụng quả non.',
    categoryId: 'sau-benh-hai',
    categoryLabel: 'Sâu bệnh hại',
    subTopicId: 'dom-mat-cua',
    badgeLabel: 'Sâu bệnh hại · Đốm mắt cua',
    quickTopics: ['benh-tren-la'],
    format: 'article',
    durationLabel: '6 phút đọc',
    readMinutesLabel: '6 phút đọc',
    updatedAt: '05/11/2026',
    expertVerified: true,
    expertAuthor: 'TS. Nguyễn Hữu Tâm — Viện KHKT Nông Lâm nghiệp Tây Nguyên',
    image: '/assets/knowledge/card-gi-sat.png',
    imageCaption: 'Ảnh minh họa · Vết bệnh tròn đồng tâm đặc trưng trên lá và vỏ quả cà phê.',
    step1: {
      tocLabel1: 'Dấu hiệu nhận biết',
      tocLabel2: 'Kiểm tra lá và quả',
      section1Title: 'Dấu hiệu nhận biết bệnh đốm mắt cua',
      section1Intro:
        'Bệnh đốm mắt cua (Cercospora coffeicola) thường gây hại mạnh ở vườn thiếu che bóng, thiếu dinh dưỡng hoặc thoát nước kém. Khác với bệnh gỉ sắt, vết bệnh hiện rõ cả hai mặt lá và không có lớp bột màu cam.',
      observationBullets: [
        'Trên lá: đốm tròn màu nâu đỏ, giữa vết bệnh chuyển xám trắng giống mắt cua, xung quanh có quầng vàng.',
        'Trên quả: vết bệnh màu nâu đen hơi lõm ở phần vỏ quả hướng nắng, làm quả chín ép và dễ rụng.',
        'Khác biệt với gỉ sắt: không tạo lớp bào tử bột vàng cam ở mặt dưới lá.',
      ],
      section2Title: 'Kiểm tra tại vườn',
      section2Description:
        'Tập trung quan sát các lô cà phê trẻ (1–4 năm tuổi) hoặc khu vực thiếu cây che bóng ở hướng nắng chiều.',
      fieldChecklist: [
        {
          id: 'dmc-1',
          label: 'Kiểm tra đồng thời cả lá non, lá bánh tẻ và mặt ngoài chùm quả',
          detail: 'Chú ý các vết thâm đen lõm trên vỏ quả xanh.',
        },
        {
          id: 'dmc-2',
          label: 'Đánh giá mật độ cây che bóng và chế độ bón phân Kali – Đạm gần nhất',
          detail: 'Vườn thiếu dinh dưỡng cân đối rất dễ phát sinh đốm mắt cua nặng.',
        },
      ],
    },
    step2: {
      tocLabel: 'Hướng xử lý ban đầu',
      sectionTitle: 'Hướng xử lý ban đầu & phục hồi tán lá',
      sectionDescription:
        'Kết hợp cải thiện dinh dưỡng cân đối, điều chỉnh che bóng hợp lý và vệ sinh tàn dư bệnh để giảm nguồn bào tử lây lan.',
      actionChecklist: [
        {
          id: 'dmc-a1',
          label: 'Bổ sung phân hữu cơ và cân đối Kali – trung vi lượng cho các cây suy yếu',
          detail: 'Tăng sức chống chịu của mô lá và vỏ quả trước bức xạ nắng gắt.',
        },
        {
          id: 'dmc-a2',
          label: 'Thu gom quả rụng và lá bệnh nặng ở gốc cây con',
          detail: 'Giảm áp lực tái nhiễm khi có mưa xen kẽ nắng.',
        },
      ],
      dosageSafety: {
        title: 'Lưu ý kỹ thuật & an toàn xử lý',
        dosageNote:
          'Trong trường hợp tỷ lệ bệnh trên chùm quả vượt ngưỡng cho phép, trao đổi với chuyên gia HTX để chọn chế phẩm sinh học hoặc gốc đồng phù hợp giai đoạn phát triển quả.',
        safetyPrecautions: [
          'Không phun thuốc lúc nắng gắt buổi trưa dễ gây cháy vỏ quả non.',
          'Mang đồ bảo hộ chuẩn và ghi chép đầy đủ nhật ký canh tác sau xử lý.',
        ],
        preHarvestInterval: 'Tuân thủ thời gian cách ly tối thiểu 14 ngày trước thu hái.',
      },
      whenToEscalate:
        'Nếu tỷ lệ quả bị thâm đen và rụng vượt 10% số chùm trên cây, hãy chụp ảnh gửi lên cổng kiểm tra sức khỏe để được tư vấn phác đồ kịp thời.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 9,
  },
  {
    id: 'rep-sap-hai-re',
    title: 'Phòng trừ rệp sáp hại rễ và chùm quả cà phê',
    summary: 'Nhận biết sớm ổ rệp sáp dưới cổ rễ, mối cộng sinh và cách xử lý an toàn.',
    categoryId: 'sau-benh-hai',
    categoryLabel: 'Sâu bệnh hại',
    subTopicId: 'rep-sap-hai-re',
    badgeLabel: 'Sâu bệnh hại · Rệp sáp hại rễ',
    quickTopics: ['benh-tren-la', 'dat-phan-bon'],
    format: 'article',
    durationLabel: '7 phút đọc',
    readMinutesLabel: '7 phút đọc',
    updatedAt: '04/11/2026',
    expertVerified: true,
    expertAuthor: 'KS. Trần Minh Khôi — Tổ Khuyến nông HTX Cà phê Hòa Phú',
    image: '/assets/knowledge/card-nam-hong.png',
    imageCaption: 'Ảnh minh họa · Kiểm tra chùm quả và vùng cổ rễ phát hiện lớp sáp trắng của rệp.',
    step1: {
      tocLabel1: 'Dấu hiệu nhận biết',
      tocLabel2: 'Kiểm tra cổ rễ & tán',
      section1Title: 'Dấu hiệu nhận biết rệp sáp hại rễ và chùm quả',
      section1Intro:
        'Rệp sáp gây hại âm thầm ở vùng cổ rễ và rễ cám làm cây vàng lá kéo dài, còi cọc; khi phát triển lên chùm quả và chồi non sẽ kéo theo kiến đen cộng sinh và nấm muội đen.',
      observationBullets: [
        'Trên tán: xuất hiện nhiều kiến đen bò dọc thân lên chùm quả, lá dính mật ngọt và phủ lớp muội đen.',
        'Dưới gốc: đào nhẹ lớp đất 5–10 cm quanh cổ rễ thấy lớp bọc nấm trắng bao quanh rễ tơ (rệp sáp rễ).',
        'Cây có biểu hiện héo rũ nhẹ vào buổi trưa nắng dù đất vẫn đủ ẩm.',
      ],
      section2Title: 'Kiểm tra tại vườn',
      section2Description:
        'Kiểm tra tập trung vào cuối mùa khô và đầu mùa mưa, đặc biệt ở các cây có dấu hiệu vàng lá từ tán dưới lên.',
      fieldChecklist: [
        {
          id: 'rs-1',
          label: 'Quan sát đường đi của kiến đen từ gốc lên các chùm quả',
          detail: 'Kiến là chỉ dấu sớm nhất cho thấy sự xuất hiện của rệp sáp.',
        },
        {
          id: 'rs-2',
          label: 'Bới nhẹ đất quanh cổ rễ sâu 5–10 cm trên 3–5 cây nghi ngờ vàng lá',
          detail: 'Kiểm tra sự hiện diện của bọc sáp trắng bám quanh rễ tơ và cổ rễ.',
        },
      ],
    },
    step2: {
      tocLabel: 'Hướng xử lý ban đầu',
      sectionTitle: 'Hướng xử lý ban đầu vùng rễ và tán cây',
      sectionDescription:
        'Ưu tiên vệ sinh gốc, cắt đứt đường lên của kiến và sử dụng chế phẩm sinh học (nấm ký sinh Metarhizium / Beauveria) để bảo vệ hệ sinh thái đất.',
      actionChecklist: [
        {
          id: 'rs-a1',
          label: 'Dọn sạch cỏ rác sát cổ rễ để thông thoáng và phá vỡ ổ kiến cộng sinh',
          detail: 'Tránh tạo môi trường ẩm tối quanh cổ rễ.',
        },
        {
          id: 'rs-a2',
          label: 'Tỉa bỏ cành tăm, chồi vượt sát gốc để kiến không leo trực tiếp lên tán',
          detail: 'Kết hợp theo dõi bẫy dẫn dụ kiến xung quanh khu vực nhiễm.',
        },
      ],
      dosageSafety: {
        title: 'Khuyến nghị sinh học & an toàn môi trường đất',
        dosageNote:
          'Ưu tiên tưới gốc chế phẩm nấm xanh/nấm trắng khi đất đủ ẩm; đối với ổ nặng, liên hệ chuyên gia HTX để được hướng dẫn xử lý khoanh vùng.',
        safetyPrecautions: [
          'Không đổ hóa chất độc hại trực tiếp xuống gốc làm chết hệ giun đất và vi sinh vật có lợi.',
          'Tránh làm xây xát rễ chính khi đào kiểm tra vùng cổ rễ.',
        ],
        preHarvestInterval: 'Chế phẩm sinh học an toàn, tuy nhiên vẫn ghi nhật ký và cách ly 7 ngày nếu có chất bám dính.',
      },
      whenToEscalate:
        'Khi phát hiện bọc sáp rễ dày đặc kèm hiện tượng thối rễ tơ hoặc cây héo rũ không phục hồi sau tưới, cần báo ngay chuyên gia HTX.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 7,
  },
  {
    id: 'sau-duc-than-canh-ca-phe',
    title: 'Giám sát sâu đục thân, đục cành cà phê mùa nắng',
    summary: 'Phát hiện sớm lỗ đục mùn cưa và ngăn chặn gãy cành mang quả.',
    categoryId: 'sau-benh-hai',
    categoryLabel: 'Sâu bệnh hại',
    subTopicId: 'sau-duc-than-canh',
    badgeLabel: 'Sâu bệnh hại · Sâu đục thân cành',
    quickTopics: ['benh-tren-la'],
    format: 'article',
    durationLabel: '5 phút đọc',
    readMinutesLabel: '5 phút đọc',
    updatedAt: '03/11/2026',
    expertVerified: true,
    expertAuthor: 'KS. Trần Minh Khôi — Tổ Khuyến nông HTX Cà phê Hòa Phú',
    image: '/assets/knowledge/card-tia-canh.png',
    imageCaption: 'Ảnh minh họa · Kiểm tra thân chính và cành mang quả để phát hiện lỗ đục sớm.',
    step1: {
      tocLabel1: 'Dấu hiệu nhận biết',
      tocLabel2: 'Kiểm tra thân & cành',
      section1Title: 'Dấu hiệu nhận biết sâu đục thân, đục cành',
      section1Intro:
        'Xén tóc đục thân (trên chè/cà phê vối và chè lá nhỏ) thường đẻ trứng vào các khe nứt vỏ thân trong mùa nắng. Sâu non đục vòng quanh lớp tượng tầng làm cây héo đột ngột hoặc gãy ngang thân.',
      observationBullets: [
        'Dưới gốc hoặc tại kẽ cành có đụn mùn cưa mịn màu vàng nhạt đẩy ra từ lỗ đục.',
        'Phần thân/cành phía trên lỗ đục có lá vàng héo bất thường, dễ gãy khi có gió lớn.',
        'Lớp vỏ thân xuất hiện các đường gờ sưng nhẹ chạy xoắn quanh thân.',
      ],
      section2Title: 'Kiểm tra tại vườn',
      section2Description:
        'Thực hiện kiểm tra định kỳ 2 tuần/lần từ tháng 1 đến tháng 4 dương lịch, nhất là ở các lô cà phê già cỗi hoặc vườn giáp ranh đất trống nhiều nắng.',
      fieldChecklist: [
        {
          id: 'sdt-1',
          label: 'Soi quanh phần thân cách mặt đất 20–80 cm tìm đụn mùn gỗ mới',
          detail: 'Mùn cưa còn ẩm và sáng màu chứng tỏ sâu non đang hoạt động bên trong.',
        },
        {
          id: 'sdt-2',
          label: 'Kiểm tra cành cấp 1 có đầu ngọn héo rũ đột ngột',
          detail: 'Bẻ kiểm tra rỗng ruột cành nếu thấy lỗ đục nhỏ bằng đầu tăm.',
        },
      ],
    },
    step2: {
      tocLabel: 'Hướng xử lý ban đầu',
      sectionTitle: 'Xử lý cơ học & phòng ngừa đẻ trứng',
      sectionDescription:
        'Duy trì tán che bóng hợp lý và vệ sinh vỏ thân giúp giảm rõ rệt tỷ lệ xén tóc đến đẻ trứng mà không cần lạm dụng hóa chất.',
      actionChecklist: [
        {
          id: 'sdt-a1',
          label: 'Cắt bỏ và tiêu hủy các cành đục rỗng ruột, thu bắt sâu non trong lỗ đục',
          detail: 'Có thể dùng dây thép nhỏ thăm dò lỗ đục trên thân chính.',
        },
        {
          id: 'sdt-a2',
          label: 'Vệ sinh rêu mốc và vỏ bong tróc trên thân chính trước cao điểm mùa nắng',
          detail: 'Hạn chế khe nứt vỏ nơi bọ cánh cứng thường đẻ trứng.',
        },
      ],
      dosageSafety: {
        title: 'An toàn lao động & biện pháp sinh học',
        dosageNote:
          'Áp dụng quét vôi hoặc chế phẩm sinh học theo hướng dẫn tổ kỹ thuật HTX vào đầu mùa khô; không bơm trực tiếp hóa chất nồng độ cao vào vết cắt lớn.',
        safetyPrecautions: [
          'Đeo găng tay và kính bảo hộ khi cạo vỏ thân và xử lý cành sâu.',
          'Thu gom cành cắt bỏ ra khỏi lô và tiêu hủy ngay trong ngày.',
        ],
        preHarvestInterval: 'Không áp dụng hóa chất lưu dẫn trong giai đoạn 30 ngày trước thu hoạch.',
      },
      whenToEscalate:
        'Khi phát hiện trên 5% số cây trong lô có lỗ đục mới trên thân chính, liên hệ chuyên gia để lập điểm bẫy giám sát trưởng thành.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 5,
  },
  {
    id: 'tia-canh-tao-tan-ben-vung',
    title: 'Tỉa cành, tạo tán cho vườn cà phê bền vững',
    summary: 'Các bước chăm sóc giúp vườn thông thoáng, dễ theo dõi hơn.',
    categoryId: 'canh-tac-ben-vung',
    categoryLabel: 'Canh tác bền vững',
    subTopicId: 'tia-canh-tao-tan',
    badgeLabel: 'Canh tác bền vững · Tỉa cành tạo tán',
    quickTopics: ['video'],
    format: 'video',
    durationLabel: 'Video · 12:10',
    readMinutesLabel: 'Video · 12:10',
    updatedAt: '04/11/2026',
    expertVerified: true,
    expertAuthor: 'ThS. Phạm Quốc Bảo — Chuyên gia Canh tác Bền vững',
    image: '/assets/knowledge/card-tia-canh.png',
    imageCaption: 'Video thực hành · Tỉa cành vượt, cành tăm giúp tán cây cân đối và giảm nấm bệnh.',
    videoPreviewSummary:
      'Hướng dẫn chi tiết 2 đợt tỉa cành cơ bản sau thu hoạch và giữa mùa mưa để duy trì tán cây năng suất ổn định.',
    videoChapters: [
      { time: '00:00', title: 'Nguyên tắc giữ khung cành cơ bản và chọn chồi khỏe' },
      { time: '04:15', title: 'Phân biệt cành vô hiệu, cành tăm, cành khô cần loại bỏ' },
      { time: '08:30', title: 'Tỉa chồi vượt mùa mưa giữ thông thoáng tán' },
    ],
    step1: {
      tocLabel1: 'Đánh giá cấu trúc tán',
      tocLabel2: 'Xác định cành cần tỉa',
      section1Title: 'Đánh giá cấu trúc tán trước khi tỉa',
      section1Intro:
        'Tán cây cà phê quá rậm làm ánh sáng không lọt vào bên trong, tạo ẩm độ cao kéo dài khiến bệnh gỉ sắt và nấm hồng bùng phát. Kiểm tra bộ khung tán định kỳ giúp phân bổ dinh dưỡng tập trung vào cành mang quả.',
      observationBullets: [
        'Cành vượt mọc thẳng đứng ở tâm tán tiêu hao nhiều dinh dưỡng nhưng ít cho quả.',
        'Cành tăm, cành sâu bệnh, cành chạm đất cản trở lưu thông gió và dễ truyền bệnh từ đất lên.',
        'Cành cấp 2 mọc quá dày đan chéo nhau làm quả bên trong chín không đều.',
      ],
      section2Title: 'Khảo sát toàn lô trước đợt tỉa',
      section2Description:
        'Đánh giá sức sinh trưởng của từng lô (cây tơ, cây kinh doanh hay cây ghép cải tạo) để xác định mức độ tỉa thưa phù hợp.',
      fieldChecklist: [
        {
          id: 'tc-1',
          label: 'Xác định các cành đã thu hoạch 2–3 vụ liên tiếp bị suy kiệt',
          detail: 'Ưu tiên giữ lại cành thứ cấp khỏe ở tầng trung và tầng trên.',
        },
        {
          id: 'tc-2',
          label: 'Kiểm tra chiều cao tán (khuyến nghị hãm ngọn ở mức 1,6–1,8 m đối với Robusta)',
          detail: 'Giúp thuận tiện thu hái và quan sát dấu hiệu sâu bệnh trên tán.',
        },
      ],
    },
    step2: {
      tocLabel: 'Kỹ thuật tỉa cành an toàn',
      sectionTitle: 'Quy trình tỉa cành sau thu hoạch và giữa mùa mưa',
      sectionDescription:
        'Thực hiện tỉa chính ngay sau khi thu hoạch kết thúc để cây dồn lực ra chồi mới, kết hợp tỉa chồi vượt nhẹ 2–3 lần trong mùa mưa.',
      actionChecklist: [
        {
          id: 'tc-a1',
          label: 'Cắt dứt khoát sát thân/cành mẹ bằng kéo sắc, không để xước vỏ',
          detail: 'Vết cắt phẳng giúp mô sẹo liền nhanh và tránh đọng nước mưa.',
        },
        {
          id: 'tc-a2',
          label: 'Băm nhỏ cành tỉa khỏe không mang bệnh để phủ gốc giữ ẩm',
          detail: 'Riêng cành có dấu hiệu nấm hồng hoặc rệp sáp phải mang ra khỏi lô.',
        },
      ],
      dosageSafety: {
        title: 'An toàn dụng cụ & bảo vệ vết cắt',
        dosageNote:
          'Với vết cắt lớn trên thân chính (>2 cm), có thể bôi keo liền sẹo hoặc dung dịch bảo vệ vết cắt theo khuyến nghị kỹ thuật.',
        safetyPrecautions: [
          'Đeo găng tay bảo hộ và kính chống bụi gỗ khi dùng cưa tay hoặc kéo tỉa cành cao.',
          'Vệ sinh lưỡi kéo thường xuyên giữa các cây có dấu hiệu bệnh nấm.',
        ],
      },
      whenToEscalate:
        'Với vườn cà phê già cỗi cần cưa đốn phục hồi hoặc ghép cải tạo đa thân, hãy trao đổi với chuyên gia HTX để lên phương án theo từng hàng.',
    },
    bookmarked: true,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 22,
  },
  {
    id: 'thu-hai-qua-chin-nang-chat-luong',
    title: 'Thu hái quả chín, nâng chất lượng hạt',
    summary: 'Lựa chọn quả chín và bảo quản đúng cách sau khi thu hái.',
    categoryId: 'thu-hoach',
    categoryLabel: 'Thu hoạch',
    subTopicId: 'thu-hai-qua-chin',
    badgeLabel: 'Thu hoạch · Thu hái quả chín',
    quickTopics: ['thu-hoach'],
    format: 'article',
    durationLabel: '7 phút đọc',
    readMinutesLabel: '7 phút đọc',
    updatedAt: '02/11/2026',
    expertVerified: true,
    expertAuthor: 'ThS. Đặng Thu Trang — Chuyên gia Chất lượng Hạt HTX',
    image: '/assets/knowledge/card-thu-hai.png',
    imageCaption: 'Ảnh minh họa · Chọn hái quả chín đỏ đạt tỷ lệ trên 90% giúp nhân đạt chuẩn loại 1.',
    step1: {
      tocLabel1: 'Tiêu chí nhận biết độ chín',
      tocLabel2: 'Kiểm tra tỷ lệ chín tại lô',
      section1Title: 'Tiêu chí nhận biết quả chín đạt chuẩn thu hái',
      section1Intro:
        'Thu hái lẫn nhiều quả xanh không chỉ làm giảm trọng lượng nhân mà còn gây vị chát, mùi hăng và tăng tỷ lệ hạt đen, hạt vỡ khi chế biến.',
      observationBullets: [
        'Quả chín đạt độ đường tối ưu khi vỏ chuyển đỏ mọng (hoặc vàng tươi đối với giống Bourbon vàng).',
        'Khi bóp nhẹ, thịt quả mềm vừa, có lớp nhớt ngọt bao quanh nhân.',
        'Đảm bảo tỷ lệ quả chín trong rổ hái đạt từ 90% trở lên đối với lô thu đại trà và 98% đối với lô cà phê đặc sản.',
      ],
      section2Title: 'Khảo sát độ chín từng lô trước khi thu',
      section2Description:
        'Đi kiểm tra tỷ lệ quả chín ở các khu vực khác nhau (đầu dốc, chân dốc, vùng râm) để bố trí thu hái nhiều đợt thay vì tuốt một lần.',
      fieldChecklist: [
        {
          id: 'th-1',
          label: 'Kiểm tra mẫu 100 quả ngẫu nhiên ở 5 điểm trong lô để tính tỷ lệ chín',
          detail: 'Chỉ mở đợt thu hái khi tỷ lệ quả chín đạt ngưỡng khuyến nghị của HTX.',
        },
        {
          id: 'th-2',
          label: 'Chuẩn bị bạt trải sạch dưới tán và bao đựng thông thoáng (bao đay/lưới)',
          detail: 'Không dùng bao nilon kín dễ làm quả bị hấp hơi, sinh nhiệt và lên men hỏng.',
        },
      ],
    },
    step2: {
      tocLabel: 'Thao tác thu hái & vận chuyển',
      sectionTitle: 'Hướng dẫn thu hái và xử lý trong ngày',
      sectionDescription:
        'Hái nhẹ tay tránh tuốt cả nụ hoa vụ sau; vận chuyển quả tươi về điểm tập kết sơ chế ngay trong vòng 12 giờ sau khi hái.',
      actionChecklist: [
        {
          id: 'th-a1',
          label: 'Thu hái phân đợt 2–3 lần trong vụ, tách riêng quả khô/quả rơi rụng dưới đất',
          detail: 'Quả rơi rụng dễ nhiễm nấm mốc độc tố OTA, tuyệt đối không trộn chung.',
        },
        {
          id: 'th-a2',
          label: 'Ghi phiếu lô (mã lô, ngày hái, hộ xã viên) ngay tại điểm thu gom',
          detail: 'Phục vụ truy xuất nguồn gốc cho lô hàng xuất khẩu của HTX.',
        },
      ],
      dosageSafety: {
        title: 'An toàn vệ sinh nông sản & bảo quản tạm thời',
        dosageNote:
          'Không chất đống bao quả tươi cao quá 80 cm hoặc để ngoài nắng trực tiếp quá 4 giờ trước khi đưa vào rửa tách tạp chất.',
        safetyPrecautions: [
          'Không để hóa chất, nhiên liệu hoặc phân bón cùng phương tiện chở cà phê quả tươi.',
          'Đảm bảo bạt phơi và sàn chứa khô sạch, cách ly vật nuôi.',
        ],
      },
      whenToEscalate:
        'Nếu thời tiết mưa kéo dài đúng kỳ chín rộ làm quả có nguy cơ nứt vỏ trên cây, hãy liên hệ quản lý HTX để ưu tiên lịch sấy cơ khí tập trung.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 16,
  },
  {
    id: 'tieu-chuan-xuat-khau-htx',
    title: 'Tiêu chuẩn xuất khẩu: Những điều HTX cần biết',
    summary: 'Tổng quan về truy xuất nguồn gốc và hồ sơ vùng trồng.',
    categoryId: 'tieu-chuan-xuat-khau',
    categoryLabel: 'Tiêu chuẩn xuất khẩu',
    subTopicId: 'truy-xuat-nguon-goc',
    badgeLabel: 'Tiêu chuẩn xuất khẩu · Truy xuất nguồn gốc',
    quickTopics: ['thu-hoach'],
    format: 'article',
    durationLabel: '8 phút đọc',
    readMinutesLabel: '8 phút đọc',
    updatedAt: '30/10/2026',
    expertVerified: true,
    expertAuthor: 'Ông Vũ Minh Tuấn — Cố vấn Chuỗi cung ứng & Chứng nhận 4C/EUDR',
    image: '/assets/knowledge/card-xuat-khau.png',
    imageCaption: 'Ảnh minh họa · Kiểm tra mẫu hạt nhân và hồ sơ truy xuất nguồn gốc lô trồng tại HTX.',
    step1: {
      tocLabel1: 'Yêu cầu hồ sơ vùng trồng',
      tocLabel2: 'Kiểm tra tuân thủ tại hộ',
      section1Title: 'Yêu cầu cốt lõi về hồ sơ vùng trồng & EUDR',
      section1Intro:
        'Các thị trường xuất khẩu lớn (EU, Nhật Bản, Hoa Kỳ) yêu cầu minh bạch ranh giới đa giác GIS của từng lô trồng, chứng minh không gây mất rừng và kiểm soát dư lượng thuốc bảo vệ thực vật.',
      observationBullets: [
        'Mỗi lô trồng của xã viên phải có tọa độ GIS rõ ràng, diện tích khớp với sổ bộ HTX.',
        'Nhật ký canh tác ghi đầy đủ ngày bón phân, phun chế phẩm và sản lượng thu hoạch.',
        'Tuyệt đối không sử dụng hoạt chất nằm trong danh mục cấm của EU và tổ chức chứng nhận 4C / Rainforest Alliance.',
      ],
      section2Title: 'Rà soát hồ sơ xã viên định kỳ',
      section2Description:
        'Ban quản lý HTX phối hợp tổ kỹ thuật kiểm tra chéo thông tin lô trồng và nhật ký chăm sóc của hộ trước mỗi vụ thu hoạch.',
      fieldChecklist: [
        {
          id: 'xk-1',
          label: 'Đối chiếu bản đồ đa giác GIS của lô với hiện trạng ranh giới thực tế',
          detail: 'Cập nhật ngay nếu hộ có chia tách lô hoặc chuyển đổi giống tái canh.',
        },
        {
          id: 'xk-2',
          label: 'Kiểm tra nhật ký sử dụng vật tư nông nghiệp trong 12 tháng gần nhất',
          detail: 'Xác minh hóa đơn đầu vào và thời gian cách ly trước thu hái.',
        },
      ],
    },
    step2: {
      tocLabel: 'Chuẩn hóa hồ sơ lô hàng',
      sectionTitle: 'Quy trình chuẩn hóa hồ sơ lô hàng xuất khẩu',
      sectionDescription:
        'Gắn mã định danh lô xuyên suốt từ khâu thu hái tại vườn, sơ chế, phơi sấy đến đóng bao lưu kho để sẵn sàng kiểm tra xuất xứ.',
      actionChecklist: [
        {
          id: 'xk-a1',
          label: 'Lưu mẫu đối chứng 500 g hạt nhân và phiếu kiểm độ ẩm (<12,5%) cho mỗi lô xuất',
          detail: 'Độ ẩm trên 13% tiềm ẩn nguy cơ phát sinh nấm mốc Ochratoxin A.',
        },
        {
          id: 'xk-a2',
          label: 'Tổng hợp báo cáo truy xuất nguồn gốc trên cổng HTX trước khi ký hợp đồng thu mua',
          detail: 'Đảm bảo tất cả lô tham gia đều đạt trạng thái "Đủ điều kiện xuất khẩu".',
        },
      ],
      dosageSafety: {
        title: 'Kiểm soát dư lượng MRL & an toàn kho bảo quản',
        dosageNote:
          'Nước sử dụng trong sơ chế ướt phải sạch, không lẫn dư lượng thuốc BVTV; kho chứa nhân phải kê pallet gỗ cách tường tối thiểu 30 cm.',
        safetyPrecautions: [
          'Không xông hơi khử trùng kho bằng hóa chất chưa được bên thu mua chấp thuận.',
          'Kiểm tra định kỳ độ ẩm không khí và bẫy côn trùng không hóa chất trong kho.',
        ],
      },
      whenToEscalate:
        'Khi phát hiện lô trồng thiếu dữ liệu GIS hoặc có biến động nhật ký vật tư nghi ngờ vượt ngưỡng MRL, phải tách riêng lô ngay và báo chuyên gia kiểm định.',
    },
    bookmarked: true,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 27,
  },
  {
    id: 'cai-tao-dat-va-can-bang-ph',
    title: 'Cải tạo đất chua và cân bằng pH vùng trồng Tây Nguyên',
    summary: 'Nhận biết đất bị chua hóa và phương pháp nâng pH giúp rễ hấp thu phân hiệu quả.',
    categoryId: 'dinh-duong-dat',
    categoryLabel: 'Dinh dưỡng đất',
    subTopicId: 'cai-tao-dat',
    badgeLabel: 'Dinh dưỡng đất · Cải tạo đất',
    quickTopics: ['dat-phan-bon'],
    format: 'article',
    durationLabel: '6 phút đọc',
    readMinutesLabel: '6 phút đọc',
    updatedAt: '28/10/2026',
    expertVerified: true,
    expertAuthor: 'ThS. Lê Thị Thanh Hà — Trung tâm Khuyến nông Đắk Lắk',
    image: '/assets/knowledge/card-bon-phan.png',
    imageCaption: 'Ảnh minh họa · Lấy mẫu đất tầng rễ kiểm tra độ pH trước khi bón vôi cải tạo.',
    step1: {
      tocLabel1: 'Dấu hiệu đất bị chua hóa',
      tocLabel2: 'Đo pH tại vườn',
      section1Title: 'Dấu hiệu đất trồng cà phê bị chua hóa (pH thấp)',
      section1Intro:
        'Bón phân hóa học liên tục nhiều năm khiến đất đỏ bazan dễ giảm pH xuống dưới 4,8. Đất quá chua làm cố định Lân, ngộ độc Nhôm cho rễ tơ và làm phân bón kém hiệu quả.',
      observationBullets: [
        'Cây sinh trưởng chậm, rễ tơ ngắn, đầu rễ bị thui đen dù không có tuyến trùng nặng.',
        'Mặt đất đóng váng cứng sau mưa, ít giun đất, nhiều rêu xanh mọc quanh gốc.',
        'Bón phân NPK nhiều nhưng cây vẫn có biểu hiện thiếu Lân, Canxi và Magie.',
      ],
      section2Title: 'Lấy mẫu & đo pH tại vườn',
      section2Description:
        'Đo pH đất vào cuối mùa mưa hoặc đầu mùa mưa tại 5 điểm đại diện trong lô ở độ sâu 0–25 cm vùng rễ tơ.',
      fieldChecklist: [
        {
          id: 'ph-1',
          label: 'Thu mẫu đất sạch lớp thảm mục bề mặt ở độ sâu 5–25 cm',
          detail: 'Tránh lấy mẫu ngay vị trí vừa mới bón phân trong vòng 30 ngày.',
        },
        {
          id: 'ph-2',
          label: 'Ghi nhận giá trị pH đo được (ngưỡng tối ưu cho cà phê là 5,5 – 6,5)',
          detail: 'Nếu pH < 5,0 cần lên kế hoạch bón vôi nông nghiệp hoặc Dolomite.',
        },
      ],
    },
    step2: {
      tocLabel: 'Quy trình bón vôi & hữu cơ',
      sectionTitle: 'Hướng dẫn cải tạo đất an toàn theo mức pH',
      sectionDescription:
        'Bổ sung vôi nông nghiệp hoặc Dolomite kết hợp phân hữu cơ hoai mục và giữ thảm thực vật che phủ đất để ổn định pH bền vững.',
      actionChecklist: [
        {
          id: 'ph-a1',
          label: 'Bón vôi trước khi bón phân khoáng hoặc phân vi sinh ít nhất 15–20 ngày',
          detail: 'Tránh làm mất đạm dạng amon và tránh làm chết vi sinh vật có ích.',
        },
        {
          id: 'ph-a2',
          label: 'Duy trì lớp cỏ thảm thực vật thấp hoặc tàn dư hữu cơ giữ ẩm mặt đất',
          detail: 'Hạn chế rửa trôi khoáng chất bazơ trong mùa mưa lớn.',
        },
      ],
      dosageSafety: {
        title: 'Liều lượng tham khảo & lưu ý an toàn',
        dosageNote:
          'Với pH 4,5–5,0: tham khảo khoảng 0,5–1,0 kg vôi Dolomite/gốc tùy kết cấu đất; không nâng pH đột ngột quá 1 đơn vị trong một đợt bón.',
        safetyPrecautions: [
          'Đeo khẩu trang chống bụi kiềm và kính bảo hộ khi rải vôi bột trong ngày có gió.',
          'Không trộn chung vôi với phân Ure, SA hoặc phân chuồng ủ men vi sinh.',
        ],
      },
      whenToEscalate:
        'Nếu pH đất dưới 4,2 kèm hiện tượng cây suy kiệt hàng loạt, hãy gửi mẫu đất về phòng phân tích qua đầu mối HTX.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 8,
  },
  {
    id: 'tuoi-tieu-tiet-kiem-mua-kho',
    title: 'Kỹ thuật tưới tiết kiệm nước giai đoạn phân hóa mầm hoa',
    summary: 'Xác định thời điểm tưới đợt 1 chính xác để hoa nở đồng loạt và tiết kiệm nước.',
    categoryId: 'canh-tac-ben-vung',
    categoryLabel: 'Canh tác bền vững',
    subTopicId: 'tuoi-tieu-mua-kho',
    badgeLabel: 'Canh tác bền vững · Tưới tiết kiệm',
    quickTopics: ['video'],
    format: 'video',
    durationLabel: 'Video · 09:45',
    readMinutesLabel: 'Video · 09:45',
    updatedAt: '25/10/2026',
    expertVerified: true,
    expertAuthor: 'ThS. Phạm Quốc Bảo — Chuyên gia Canh tác Bền vững',
    image: '/assets/knowledge/card-tia-canh.png',
    imageCaption: 'Video thực địa · Quan sát mầm hoa mỏ sẻ và vận hành hệ thống tưới nhỏ giọt/phun gốc.',
    videoPreviewSummary:
      'Hướng dẫn nhận biết trạng thái phân hóa mầm hoa đủ độ (hoa mỏ sẻ trắng ngà) để quyết định lượng nước tưới tối ưu.',
    videoChapters: [
      { time: '00:00', title: 'Vai trò của giai đoạn xiết nước tạo mầm hoa' },
      { time: '03:20', title: 'Nhận biết mầm hoa mỏ sẻ sẵn sàng tưới đợt 1' },
      { time: '06:50', title: 'So sánh tưới bồn truyền thống và tưới nhỏ giọt tiết kiệm 40% nước' },
    ],
    step1: {
      tocLabel1: 'Quan sát mầm hoa & độ ẩm',
      tocLabel2: 'Kiểm tra hệ thống tưới',
      section1Title: 'Quan sát trạng thái mầm hoa trước khi tưới đợt 1',
      section1Intro:
        'Tưới quá sớm khi mầm hoa chưa phân hóa hoàn toàn sẽ làm hoa nở lác đác, khó thu hoạch; tưới quá muộn khiến hoa bị khô cháy ngòi.',
      observationBullets: [
        'Mầm hoa chuyển sang màu trắng ngà, hình mỏ sẻ dài khoảng 1–1,5 cm trên đa số cành mang quả.',
        'Lá cà phê hơi rũ nhẹ vào buổi chiều nhưng chưa cháy vàng mép lá.',
        'Hơn 70% số cây trong lô đạt độ mỏ sẻ đồng đều.',
      ],
      section2Title: 'Kiểm tra hệ thống đường ống & béc tưới',
      section2Description:
        'Rà soát rò rỉ đường ống, vệ sinh bộ lọc và kiểm tra áp suất đầu cuối trước ngày mở máy tưới đại trà.',
      fieldChecklist: [
        {
          id: 'tt-1',
          label: 'Kiểm tra tỷ lệ mầm hoa mỏ sẻ trên ít nhất 10 cây rải đều trong lô',
          detail: 'Không vội tưới nếu mới chỉ có vài cây rìa lô nhú hoa.',
        },
        {
          id: 'tt-2',
          label: 'Xả rửa cặn cuối đường ống và thông tắc đầu nhỏ giọt',
          detail: 'Đảm bảo lượng nước phân bổ đồng đều giữa đầu dốc và cuối dốc.',
        },
      ],
    },
    step2: {
      tocLabel: 'Lịch tưới & kết hợp bón phân',
      sectionTitle: 'Lượng nước tưới hợp lý cho từng đợt',
      sectionDescription:
        'Áp dụng lượng nước vừa đủ thấm tầng rễ (30–40 cm), tránh tưới tràn gây lãng phí nguồn nước ngầm và rửa trôi dinh dưỡng.',
      actionChecklist: [
        {
          id: 'tt-a1',
          label: 'Tưới đợt 1 đủ ẩm đều (khoảng 350–450 lít/gốc với tưới bồn hoặc 180–220 lít với nhỏ giọt)',
          detail: 'Sau 7–10 ngày hoa sẽ bung nở đồng loạt trắng vườn.',
        },
        {
          id: 'tt-a2',
          label: 'Tưới đợt 2 sau khi hoa tàn cánh 20–25 ngày để nuôi quả non đậu chắc',
          detail: 'Kết hợp giữ lớp thảm phủ hữu cơ trong bồn cây để kéo dài độ ẩm.',
        },
      ],
      dosageSafety: {
        title: 'Lưu ý vận hành bơm & an toàn điện nước',
        dosageNote:
          'Nếu kết hợp châm phân qua hệ thống tưới nhỏ giọt (fertigation), sử dụng phân hòa tan hoàn toàn và xả nước sạch 15 phút cuối để tránh đóng cặn béc.',
        safetyPrecautions: [
          'Kiểm tra dây dẫn điện máy bơm, cầu dao chống giật trước khi vận hành ngoài lô.',
          'Theo dõi mực nước giếng/hồ chứa để điều phối lịch tưới luân phiên giữa các hộ trong HTX.',
        ],
      },
      whenToEscalate:
        'Nếu gặp tình trạng hoa nở xong bị khô đen cánh do sương muối hoặc gió nóng kéo dài, hãy báo ngay chuyên gia để bổ sung dinh dưỡng giữ quả.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 13,
  },
  {
    id: 'che-bien-uot-va-bao-quan-sau-thu-hoach',
    title: 'Sơ chế ướt, lên men kiểm soát và phơi sấy đạt chuẩn',
    summary: 'Kiểm soát thời gian lên men, độ ẩm hạt thóc và phòng chống nấm mốc sau thu hoạch.',
    categoryId: 'thu-hoach',
    categoryLabel: 'Thu hoạch',
    subTopicId: 'so-che-u-len-men',
    badgeLabel: 'Thu hoạch · Sơ chế & bảo quản',
    quickTopics: ['thu-hoach'],
    format: 'article',
    durationLabel: '8 phút đọc',
    readMinutesLabel: '8 phút đọc',
    updatedAt: '22/10/2026',
    expertVerified: true,
    expertAuthor: 'ThS. Đặng Thu Trang — Chuyên gia Chất lượng Hạt HTX',
    image: '/assets/knowledge/card-thu-hai.png',
    imageCaption: 'Ảnh minh họa · Phơi cà phê thóc trên giàn nâng cao giúp thoáng khí và đều độ ẩm.',
    step1: {
      tocLabel1: 'Phân loại & rửa quả tươi',
      tocLabel2: 'Kiểm tra quá trình lên men',
      section1Title: 'Phân loại và tách quả nổi trước khi xát vỏ',
      section1Intro:
        'Bước rửa nổi giúp loại bỏ quả khô, quả lép, quả bị sâu đục quả và tạp chất sỏi đá, giúp khối hạt đồng đều trước khi đưa vào máy xát ướt.',
      observationBullets: [
        'Quả chín mẩy chìm xuống đáy bể rửa; quả sâu, lép nổi lên trên cần vớt tách riêng.',
        'Điều chỉnh khe trục máy xát phù hợp kích cỡ hạt để không làm dập vỡ nhân thóc.',
        'Theo dõi mùi và độ nhớt trong bể ủ lên men (thường 12–24 giờ tùy nhiệt độ môi trường).',
      ],
      section2Title: 'Kiểm tra độ sạch nhớt và độ ẩm khi phơi',
      section2Description:
        'Thử nắm hạt thóc sau khi rửa sạch nhớt: hạt không còn trơn trượt và vỏ thóc có màu vàng sáng đồng đều.',
      fieldChecklist: [
        {
          id: 'sc-1',
          label: 'Rửa sạch hoàn toàn lớp nhớt sau khi lên men bằng nước sạch',
          detail: 'Không để sót nhớt gây thâm vỏ thóc hoặc mùi chua quá mức khi phơi.',
        },
        {
          id: 'sc-2',
          label: 'Đo độ ẩm hạt thóc định kỳ mỗi chiều trước khi gom đống phủ bạt',
          detail: 'Mục tiêu đưa độ ẩm xuống 11,5% – 12,5% trước khi nhập kho.',
        },
      ],
    },
    step2: {
      tocLabel: 'Kỹ thuật phơi sấy & lưu kho',
      sectionTitle: 'Phơi giàn nâng cao và bảo quản kho thóc',
      sectionDescription:
        'Trải lớp cà phê thóc mỏng 3–4 cm trên giàn phơi cách mặt đất tối thiểu 60 cm, đảo đều 2 giờ/lần trong nắng nhẹ để tránh nứt vỏ thóc.',
      actionChecklist: [
        {
          id: 'sc-a1',
          label: 'Cào đảo đều mỗi 2 giờ và che bạt kín trước 16h30 hàng ngày tránh hồi ẩm sương đêm',
          detail: 'Hồi ẩm ban đêm là nguyên nhân chính khiến hạt dễ phát sinh nấm mốc.',
        },
        {
          id: 'sc-a2',
          label: 'Đóng bao sạch, xếp trên pallet khô thoáng sau khi để nguội hoàn toàn',
          detail: 'Dán nhãn rõ mã lô chế biến và độ ẩm tại thời điểm đóng bao.',
        },
      ],
      dosageSafety: {
        title: 'Tiêu chuẩn an toàn thực phẩm & xử lý nước thải sơ chế',
        dosageNote:
          'Nếu sử dụng máy sấy cơ khí, duy trì nhiệt độ không khí sấy không vượt quá 45–50°C trong giai đoạn đầu để bảo toàn hương vị nhân.',
        safetyPrecautions: [
          'Nước thải từ công đoạn rửa nhớt phải dẫn qua bể lắng và xử lý sinh học, tuyệt đối không xả thẳng ra suối.',
          'Khu vực sân phơi tuyệt đối cấm vật nuôi và không để gần nguồn khói dầu/khói bếp.',
        ],
      },
      whenToEscalate:
        'Nếu khối hạt bị mưa ướt kéo dài trên 48 giờ có dấu hiệu lên mùi mốc hoặc nóng ẩm bên trong đống, hãy chuyển ngay sang tổ sấy của HTX.',
    },
    bookmarked: false,
    completedSteps: [],
    checkedItems: {},
    sharedCount: 10,
  },
];

function cloneDefaultArticles(): KnowledgeArticle[] {
  return DEFAULT_KNOWLEDGE_ARTICLES.map((item) => ({
    ...item,
    quickTopics: [...item.quickTopics],
    videoChapters: item.videoChapters ? item.videoChapters.map((c) => ({ ...c })) : undefined,
    step1: {
      ...item.step1,
      observationBullets: [...item.step1.observationBullets],
      fieldChecklist: item.step1.fieldChecklist.map((c) => ({ ...c })),
    },
    step2: {
      ...item.step2,
      actionChecklist: item.step2.actionChecklist.map((c) => ({ ...c })),
      dosageSafety: {
        ...item.step2.dosageSafety,
        safetyPrecautions: [...item.step2.dosageSafety.safetyPrecautions],
      },
    },
    completedSteps: [...item.completedSteps],
    checkedItems: { ...item.checkedItems },
  }));
}

function saveKnowledgeArticles(articles: KnowledgeArticle[]): void {
  writeStorage(STORAGE_KEY, articles);
}

export function loadKnowledgeArticles(): KnowledgeArticle[] {
  const parsed = readStorage<Partial<KnowledgeArticle>[] | null>(STORAGE_KEY, null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    const defaults = cloneDefaultArticles();
    saveKnowledgeArticles(defaults);
    return defaults;
  }

  // Merge persisted user state (bookmarked, completedSteps, checkedItems, sharedCount)
  // onto canonical seed schema so schema upgrades never drop fields.
  const stateMap = new Map(parsed.map((item) => [item.id, item]));
  return cloneDefaultArticles().map((seed) => {
    const saved = stateMap.get(seed.id);
    if (!saved) return seed;
    return {
      ...seed,
      bookmarked: typeof saved.bookmarked === 'boolean' ? saved.bookmarked : seed.bookmarked,
      completedSteps: Array.isArray(saved.completedSteps)
        ? (saved.completedSteps.filter((s) => s === 1 || s === 2) as (1 | 2)[])
        : seed.completedSteps,
      checkedItems:
        saved.checkedItems && typeof saved.checkedItems === 'object'
          ? { ...saved.checkedItems }
          : seed.checkedItems,
      sharedCount:
        typeof saved.sharedCount === 'number' ? saved.sharedCount : seed.sharedCount,
      lastSharedAt: typeof saved.lastSharedAt === 'string' ? saved.lastSharedAt : seed.lastSharedAt,
    };
  });
}

export function getKnowledgeArticleById(articleId: string): KnowledgeArticle | undefined {
  return loadKnowledgeArticles().find((article) => article.id === articleId);
}

export function toggleBookmarkInStore(articleId: string): KnowledgeArticle[] {
  const updated = loadKnowledgeArticles().map((article) =>
    article.id === articleId ? { ...article, bookmarked: !article.bookmarked } : article,
  );
  saveKnowledgeArticles(updated);
  return updated;
}

export function toggleChecklistItemInStore(articleId: string, itemId: string): KnowledgeArticle[] {
  const updated = loadKnowledgeArticles().map((article) => {
    if (article.id !== articleId) return article;
    const nextChecked = {
      ...article.checkedItems,
      [itemId]: !article.checkedItems[itemId],
    };
    return { ...article, checkedItems: nextChecked };
  });
  saveKnowledgeArticles(updated);
  return updated;
}

export function toggleStepCompletionInStore(
  articleId: string,
  step: 1 | 2,
): KnowledgeArticle[] {
  const updated = loadKnowledgeArticles().map((article) => {
    if (article.id !== articleId) return article;
    const exists = article.completedSteps.includes(step);
    const nextSteps = exists
      ? article.completedSteps.filter((s) => s !== step)
      : [...article.completedSteps, step].sort();
    return { ...article, completedSteps: nextSteps };
  });
  saveKnowledgeArticles(updated);
  return updated;
}

export function recordArticleShareInStore(articleId: string): KnowledgeArticle[] {
  const nowLabel = new Date().toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const updated = loadKnowledgeArticles().map((article) =>
    article.id === articleId
      ? { ...article, sharedCount: article.sharedCount + 1, lastSharedAt: nowLabel }
      : article,
  );
  saveKnowledgeArticles(updated);
  return updated;
}
