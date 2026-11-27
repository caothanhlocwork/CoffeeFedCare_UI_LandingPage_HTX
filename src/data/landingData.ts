export interface NavDropdownItem {
  label: string;
  href: string;
  description: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  context: string;
}

export interface FeatureItem {
  id: 'members' | 'gis' | 'health' | 'alerts';
  title: string;
  description: string;
  metricTag: string;
}

export interface ProcessStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel?: string;
  ctaTo?: string;
}

export interface BenefitItem {
  id: 'time' | 'health' | 'yield' | 'data';
  tag: string;
  title: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  initials: string;
  role: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ComparisonRow {
  id: string;
  feature: string;
  coffeeFed: { type: 'text'; value: string } | { type: 'check'; label: string };
  traditional:
    | { type: 'text'; value: string }
    | { type: 'check'; label: string }
    | { type: 'cross'; label: string };
}

export const NAV_PRIMARY_LINKS = [
  { label: 'Số liệu', href: '#so-lieu' },
  { label: 'Tính năng', href: '#tinh-nang' },
  { label: 'Quy trình', href: '#quy-trinh' },
] as const;

export const NAV_BENEFITS_DROPDOWN: NavDropdownItem[] = [
  {
    label: 'Lợi ích khi dùng CoffeeFed Care',
    href: '#loi-ich',
    description: 'Tiết kiệm thời gian, phát hiện bệnh sớm và tăng năng suất.',
  },
  {
    label: 'Đánh giá từ quản lý HTX',
    href: '#danh-gia',
    description: 'Chia sẻ thực tế từ Đắk Lắk, Gia Lai và Lâm Đồng.',
  },
  {
    label: 'So sánh giải pháp',
    href: '#so-sanh',
    description: 'Đối chiếu CoffeeFed Care với cách quản lý truyền thống.',
  },
  {
    label: 'Câu hỏi thường gặp',
    href: '#hoi-dap',
    description: 'Giải đáp nhanh về chi phí, bảo mật và hỗ trợ kỹ thuật.',
  },
];

export const HERO_CONTENT = {
  heading: 'Quản lý hợp tác xã cà phê thông minh',
  subtitle:
    'CoffeeFed Care giúp HTX Manager giám sát 128 thành viên, 342,5 ha vùng trồng và sức khỏe cây trồng qua bản đồ GIS và cảnh báo bệnh theo thời gian thực.',
  primaryCta: { label: 'Đăng ký tài khoản HTX', to: '/register' },
  secondaryCta: { label: 'Đăng nhập', to: '/login' },
  proofPoints: [
    'Bảo mật Federated Learning',
    '18 vùng trồng GIS vệ tinh',
    'Hỗ trợ 3 tỉnh Tây Nguyên',
  ],
  previewCard: {
    title: 'Trạng thái Liên nông trại · Tây Nguyên',
    badge: 'Đang giám sát',
    mapImage: '/assets/zones/satellite-map.png',
    mapAlt: 'Bản đồ vệ tinh GIS giám sát 18 vùng trồng cà phê của hợp tác xã',
    stats: [
      { label: 'Khỏe mạnh', value: '84%', tone: 'emerald' as const },
      { label: 'Cần theo dõi', value: '11%', tone: 'amber' as const },
      { label: 'Cảnh báo bệnh', value: '5%', tone: 'red' as const },
    ],
    footerMetricLeft: '128 thành viên · 342,5 ha',
    footerMetricRight: '92% xử lý kịp thời',
  },
} as const;

export const STATS_SECTION = {
  tagline: 'Số liệu',
  heading: 'Những con số biết nói từ đồng đất',
  subtitle:
    'HTX Manager theo dõi 128 thành viên và 342,5 ha mỗi ngày. Mỗi tháng, 1.420 lượt kiểm tra sức khỏe cây trồng được ghi nhận, và 92% cảnh báo bệnh được xử lý kịp thời.',
  items: [
    {
      id: 'members',
      value: '128',
      label: 'Thành viên đang hoạt động',
      context: 'Quản lý hồ sơ tập trung trên một cổng HTX',
    },
    {
      id: 'area',
      value: '342,5 ha',
      label: 'Diện tích được giám sát',
      context: 'Phân ranh giới 18 vùng trồng trên bản đồ GIS',
    },
    {
      id: 'checks',
      value: '1.420',
      label: 'Lượt kiểm tra mỗi tháng',
      context: 'Sàng lọc AI ngay tại thiết bị nhà nông',
    },
    {
      id: 'alerts',
      value: '92%',
      label: 'Cảnh báo xử lý kịp thời',
      context: 'Phản hồi sớm ngay khi thửa đất chuyển cảnh báo',
    },
  ] satisfies StatItem[],
};

export const FEATURES_SECTION = {
  tagline: 'Tính năng',
  heading: 'Bốn công cụ cho một hợp tác xã vững mạnh',
  subtitle: 'Từng thành viên, từng thửa đất, từng lần kiểm tra đều được ghi lại rõ ràng.',
  items: [
    {
      id: 'members',
      title: 'Quản lý thành viên',
      description:
        'Duyệt yêu cầu tham gia, theo dõi 128 thành viên đang hoạt động và lưu hồ sơ giấy chứng nhận quyền sử dụng đất ngay trên một màn hình.',
      metricTag: '128 thành viên',
    },
    {
      id: 'gis',
      title: 'Bản đồ GIS vùng trồng',
      description:
        '18 vùng trồng hiện rõ trên nền vệ tinh. Mỗi thửa đất được tô màu theo sức khỏe cây, từ xanh đến đỏ, giúp bạn nhận ra vấn đề trước khi lan rộng.',
      metricTag: '18 vùng trồng',
    },
    {
      id: 'health',
      title: 'Kiểm tra sức khỏe cây trồng',
      description:
        'Mỗi tháng ghi nhận 1.420 lượt kiểm tra. Dữ liệu được tổng hợp thành biểu đồ so sánh giữa cây khỏe, cây cảnh báo và cây bệnh.',
      metricTag: '1.420 lượt/tháng',
    },
    {
      id: 'alerts',
      title: 'Cảnh báo dịch bệnh',
      description:
        'Khi một thửa đất chuyển sang màu đỏ, hệ thống gửi cảnh báo ngay lập tức. 92% cảnh báo được xử lý kịp thời nhờ phản hồi nhanh từ thành viên.',
      metricTag: '92% kịp thời',
    },
  ] satisfies FeatureItem[],
};

export const PROCESS_SECTION = {
  tagline: 'Quy trình',
  heading: 'Ba bước để bắt đầu',
  subtitle: 'Một lần thiết lập. Theo dõi mỗi ngày.',
  steps: [
    {
      id: 'step-1',
      stepNumber: '01',
      title: 'Bước 1: Đăng ký tài khoản hợp tác xã',
      description: 'Tạo tài khoản cho HTX và nhận quyền quản lý.',
      image: '/assets/coffee-farm-bg.png',
      imageAlt: 'Vườn cà phê hợp tác xã tại Tây Nguyên sẵn sàng kết nối hệ thống',
      ctaLabel: 'Đăng ký ngay',
      ctaTo: '/register',
    },
    {
      id: 'step-2',
      stepNumber: '02',
      title: 'Bước 2: Thiết lập vùng trồng',
      description: 'Tạo vùng trồng trên bản đồ và thêm thành viên HTX.',
      image: '/assets/zones/satellite-map.png',
      imageAlt: 'Thiết lập ranh giới 18 vùng trồng trên bản đồ vệ tinh GIS',
    },
    {
      id: 'step-3',
      stepNumber: '03',
      title: 'Bước 3: Theo dõi và quản lý',
      description: 'Mỗi ngày, xem dashboard để nắm sức khỏe cây trồng.',
      image: '/assets/alerts/satellite-hoa-phu.png',
      imageAlt: 'Giám sát sức khỏe thửa đất và cảnh báo dịch bệnh theo ngày',
    },
  ] satisfies ProcessStepItem[],
};

export const BENEFITS_SECTION = {
  tagline: 'Lợi ích',
  heading: 'Lợi ích khi dùng CoffeeFed Care',
  subtitle:
    'Giúp HTX Manager tiết kiệm thời gian, phát hiện bệnh sớm và ra quyết định dựa trên dữ liệu.',
  items: [
    {
      id: 'time',
      tag: 'Thời gian',
      title: 'Tiết kiệm thời gian quản lý',
      description: 'Một màn hình cho 128 thành viên và 18 vùng trồng, không cần sổ sách.',
    },
    {
      id: 'health',
      tag: 'Sức khỏe',
      title: 'Phát hiện dịch bệnh sớm',
      description: 'Cảnh báo đỏ đến ngay khi thửa đất chuyển bệnh, xử lý kịp thời 92%.',
    },
    {
      id: 'yield',
      tag: 'Năng suất',
      title: 'Tăng năng suất cà phê',
      description: 'Dữ liệu kiểm tra hàng tháng giúp can thiệp đúng lúc, giữ vườn khỏe.',
    },
    {
      id: 'data',
      tag: 'Dữ liệu',
      title: 'Ra quyết định dựa trên dữ liệu',
      description: 'Biểu đồ và bản đồ GIS cho cái nhìn rõ ràng, không phỏng đoán.',
    },
  ] satisfies BenefitItem[],
};

export const TESTIMONIALS_SECTION = {
  heading: 'Đánh giá',
  subtitle: 'Những người quản lý HTX nói gì về CoffeeFed Care',
  items: [
    {
      id: 'an',
      quote:
        '“Trước đây tôi mất cả buổi sáng để tổng hợp kiểm tra sức khỏe cây trồng. Giờ chỉ cần mở dashboard, mọi thứ rõ ràng trong vài phút.”',
      name: 'Nguyễn Văn An',
      initials: 'NA',
      role: 'Quản lý HTX, Đắk Lắk',
    },
    {
      id: 'binh',
      quote:
        '“Cảnh báo bệnh đến sớm giúp chúng tôi xử lý kịp thời. Vụ vừa rồi, 92% cảnh báo được xử lý trong ngày.”',
      name: 'Trần Thị Bình',
      initials: 'TB',
      role: 'Quản lý HTX, Gia Lai',
    },
    {
      id: 'cuong',
      quote:
        '“Bản đồ GIS cho tôi thấy từng thửa đất đang xanh hay đỏ. Tôi không còn phải đi thăm vườn mà vẫn nắm tình hình.”',
      name: 'Lê Văn Cường',
      initials: 'LC',
      role: 'Quản lý HTX, Lâm Đồng',
    },
  ] satisfies TestimonialItem[],
};

export const CTA_SECTION = {
  heading: 'Bắt đầu quản lý HTX của bạn',
  subtitle:
    'Dùng thử miễn phí 30 ngày. Không cần thẻ tín dụng. Đội ngũ hỗ trợ tại Đắk Lắk, Gia Lai, Lâm Đồng sẵn sàng tư vấn.',
  primaryCta: { label: 'Đăng ký tài khoản HTX', to: '/register' },
  secondaryCta: { label: 'Đăng nhập', to: '/login' },
} as const;

export const FAQ_SECTION = {
  heading: 'Câu hỏi thường gặp',
  subtitle: 'Những điều HTX Manager thường hỏi về CoffeeFed Care.',
  items: [
    {
      id: 'how-it-works',
      question: 'CoffeeFed Care hoạt động thế nào?',
      answer:
        'Nền tảng ghi lại từng thành viên, từng thửa đất và từng lần kiểm tra sức khỏe cây trồng. Bạn xem dashboard mỗi ngày để nắm tình hình.',
    },
    {
      id: 'pricing',
      question: 'Chi phí sử dụng ra sao?',
      answer:
        'HTX trả phí theo số thành viên và diện tích. Gói cơ bản cho HTX dưới 50 thành viên. Liên hệ để nhận báo giá cụ thể.',
    },
    {
      id: 'security',
      question: 'Dữ liệu của HTX có an toàn không?',
      answer:
        'Dữ liệu được mã hóa và lưu trên máy chủ tại Việt Nam. Chỉ HTX Manager mới có quyền truy cập thông tin thành viên và vùng trồng.',
    },
    {
      id: 'support',
      question: 'Có hỗ trợ kỹ thuật không?',
      answer:
        'Đội ngũ hỗ trợ qua điện thoại và email từ 8h đến 18h mỗi ngày. Thời gian phản hồi trung bình dưới 2 giờ.',
    },
    {
      id: 'get-started',
      question: 'Làm sao để bắt đầu?',
      answer:
        'Đăng ký tài khoản HTX, thiết lập vùng trồng và thêm thành viên. Sau đó theo dõi dashboard mỗi ngày.',
    },
  ] satisfies FaqItem[],
};

export const COMPARISON_SECTION = {
  heading: 'CoffeeFed Care',
  subtitle: 'Giải pháp quản lý hợp tác xã cà phê toàn diện.',
  coffeeFedLabel: 'CoffeeFed Care',
  traditionalLabel: 'Phương pháp truyền thống',
  rows: [
    {
      id: 'members',
      feature: 'Thành viên',
      coffeeFed: { type: 'text', value: 'Không giới hạn' },
      traditional: { type: 'text', value: '10' },
    },
    {
      id: 'gis',
      feature: 'Bản đồ GIS',
      coffeeFed: { type: 'check', label: 'Có' },
      traditional: { type: 'check', label: 'Có' },
    },
    {
      id: 'early-alert',
      feature: 'Cảnh báo sớm',
      coffeeFed: { type: 'check', label: 'Có' },
      traditional: { type: 'check', label: 'Có' },
    },
    {
      id: 'auto-report',
      feature: 'Báo cáo tự động',
      coffeeFed: { type: 'check', label: 'Có' },
      traditional: { type: 'cross', label: 'Không' },
    },
    {
      id: 'tech-support',
      feature: 'Hỗ trợ kỹ thuật',
      coffeeFed: { type: 'check', label: 'Có' },
      traditional: { type: 'cross', label: 'Không' },
    },
  ] satisfies ComparisonRow[],
  loginCta: { label: 'Đăng nhập', to: '/login' },
  registerCta: { label: 'Đăng ký HTX', to: '/register' },
};

export const FOOTER_CONTENT = {
  quickLinks: [
    { label: 'Số liệu', href: '#so-lieu' },
    { label: 'Tính năng', href: '#tinh-nang' },
    { label: 'Quy trình', href: '#quy-trinh' },
    { label: 'Lợi ích', href: '#loi-ich' },
    { label: 'Hỏi đáp', href: '#hoi-dap' },
  ],
  legalLinks: [
    { label: 'Chính sách', href: '#hoi-dap' },
    { label: 'Điều khoản', href: '#so-sanh' },
    { label: 'Cookie', href: '#top' },
  ],
  copyright: '© 2026 CoffeeFed Care',
} as const;
