# CoffeeFed Care — Landing Page & Cổng Quản lý Hợp tác xã (HTX)

Giao diện web **CoffeeFed Care** bao gồm **Landing Page giới thiệu nền tảng**, **Luồng Xác thực dùng chung (Auth)**, **Cổng Quản lý HTX (HTX Manager Portal)** và **Tài liệu thiết kế API OpenAPI 3.0.3 (Swagger)** chuẩn bị sẵn cho giai đoạn nối Backend.

---

## 1. Kiến trúc Authentication & Authorization dùng chung (HTX Manager & Chuyên gia)

Vì hệ thống có **nhiều vai trò sử dụng chung cổng đăng nhập** — cụ thể là **Quản lý Hợp tác xã (`HTX_MANAGER`)** (phân hệ trong repo này) và **Chuyên gia Nông nghiệp (`EXPERT`)** (do thành viên khác trong nhóm phát triển) — toàn bộ phân hệ Auth được thiết kế để làm **Shared Authentication Gateway** dùng chung cho cả hai bên.

### Hiện trạng UI & Route xác thực hiện có
- `/` — [LandingPage](src/pages/LandingPage.tsx): Trang giới thiệu công khai, điều hướng người dùng tới `/login` và `/register`.
- `/login` — [LoginPage](src/pages/LoginPage.tsx): Cổng đăng nhập chung (`Email / Tên đăng nhập + Mật khẩu` hoặc `Đăng nhập bằng tài khoản Gmail`). Hiện đang ở chế độ UI prototype (submit điều hướng thẳng vào `/dashboard`).
- `/register` — [RegisterPage](src/pages/RegisterPage.tsx): Đăng ký cấp tài khoản HTX mới (kèm giấy phép ĐKKD) và tra cứu trạng thái hồ sơ.
- `/forgot-password` — [ForgotPasswordPage](src/pages/ForgotPasswordPage.tsx): Khôi phục mật khẩu dùng chung.

### Hướng dẫn tích hợp Auth & phân quyền (RBAC) khi nối Backend

Khi thành viên làm phân hệ **Chuyên gia** ghép vào dự án và kết nối với Backend thật, thống nhất dùng chung một luồng xác thực thay vì tách 2 trang đăng nhập riêng:

1. **Tầng lưu phiên & Auth Service dùng chung (`src/services/authService.ts` / `AuthContext`):**
   - Dùng chung [src/services/storage.ts](src/services/storage.ts) để lưu `accessToken`, `refreshToken`, và thông tin `currentUser` (`role`, `permissions`).
   - Đính kèm `Authorization: Bearer <accessToken>` trong HTTP Client dùng chung cho tất cả API của cả `HTX_MANAGER` và `EXPERT`.
   - Khi nhận mã lỗi `401 Unauthorized`, tự động gọi `POST /auth/refresh` (theo spec [docs/api/openapi.yaml](docs/api/openapi.yaml)); nếu refresh thất bại thì xóa phiên và đẩy về `/login`.

2. **Chuẩn hóa Payload trả về từ Backend (`POST /auth/login`, `POST /auth/google`):**
   - Trong [docs/api/openapi.yaml](docs/api/openapi.yaml), schema `AuthTokensResponse` hiện trả `accessToken`, `refreshToken`, `expiresIn`, `manager`, `coop` cho cổng HTX.
   - Khi mở rộng đa vai trò cho cả **Chuyên gia**, Backend nên bổ sung trường `role` (và cho phép `coop` là `nullable` nếu Chuyên gia phụ trách liên hợp tác xã):
     ```json
     {
       "accessToken": "<jwt>",
       "refreshToken": "<refresh-token>",
       "expiresIn": 3600,
       "user": {
         "id": "USR-001",
         "fullName": "Nguyễn Văn Hùng",
         "email": "hung@htxhoaphu.vn",
         "role": "HTX_MANAGER", // "HTX_MANAGER" | "EXPERT" | "ADMIN"
         "avatarUrl": "/assets/portal/avatar-manager.png"
       },
       "coop": {
         "id": "HTX-001",
         "name": "HTX Cà phê Hòa Phú"
       }
     }
     ```

3. **Điều hướng sau khi đăng nhập & Bảo vệ Route (`ProtectedRoute`):**
   - **Sau khi `LoginPage` xác thực thành công**, đọc `user.role` để chuyển hướng đúng không gian làm việc:
     - `role === 'HTX_MANAGER'` → `/dashboard` (Cổng Quản lý HTX).
     - `role === 'EXPERT'` → `/expert/dashboard` (hoặc route gốc của phân hệ Chuyên gia).
   - **Khuyến nghị bọc Route bằng `ProtectedRoute`:**
     - Chưa đăng nhập → redirect về `/login` (lưu `state.from` để quay lại sau khi login).
     - Sai vai trò (ví dụ tài khoản `HTX_MANAGER` truy cập route của `EXPERT` hoặc ngược lại) → hiển thị trang `403 Không có quyền` hoặc chuyển về đúng dashboard theo `role`.

4. **Phân quyền ở tầng giao diện & API:**
   - **HTX Manager (`/dashboard`, `/members`, `/zones`, `/member-requests`, `/health-checks`, `/alerts`, `/knowledge`, `/ai-models`, `/settings`):** Chỉ thao tác trên dữ liệu thuộc HTX của mình.
   - **Chuyên gia (`EXPERT`):** Có thể xem/thẩm định chẩn đoán bệnh, phản hồi tư vấn kỹ thuật, quản lý tri thức chuyên môn hoặc điều phối Federated Learning tùy theo `permissions` do Backend cấp.

---

## 2. Các Skill & Phương pháp thiết kế đã áp dụng

Dự án được xây dựng, tái cấu trúc và kiểm chứng chất lượng theo các skill chuyên sâu sau:

| Skill | Vai trò & Ứng dụng cụ thể trong dự án |
| --- | --- |
| **`/smart-model-router`** | Điều phối công việc theo tầng model/sub-agent tối ưu quota: dùng `flash_lite` cho quét codebase, đọc OpenAPI schema và trích xuất cây Figma lớn; dùng `flash` cho dữ liệu/boilerplate; dùng `Neon` (`pro`) cho kiến trúc giao diện, tái cấu trúc và chấm ảnh trực quan. |
| **`/taste-skill`** (`design-taste-frontend`) | Thiết kế Landing Page theo chuẩn sản phẩm thực tế, tránh bố cục AI rập khuôn: 1 section rõ mục tiêu trên mỗi khung nhìn (Hero vừa trọn màn hình đầu tiên `100svh - 72px`), căn lề đồng nhất (`max-w-[1280px]`), sử dụng ảnh vườn cà phê và bản đồ vệ tinh GIS thực trong dự án thay cho ảnh giữ chỗ rỗng. |
| **`/impeccable`** | Chuẩn hóa bảng màu **Highland Emerald & Roast Amber** (`--color-brand-forest-dark: #043e2e`, `--color-primary-solid: #047857`, `--color-surface-tinted: #f3f7f5`, `--color-surface-mint: #ecfdf5`, `--color-ink-body: #3f544a`, `--color-accent-roast: #b45309`), thang chữ phân cấp rõ ràng (`text-balance`, `tabular-nums`) và tương phản đạt chuẩn **WCAG 2.1 AA** (`>= 4.5:1`). |
| **`/emilkowalski`** (`emil-design-eng`) | Tối ưu micro-interactions mượt mà và không gây cản trở: đường cong `--ease-out-expo`, phản hồi nhấn nút `active:scale-[0.97]`, gạch chân nav link vẽ từ trái, chỉ transition các thuộc tính cụ thể (loại bỏ `transition-all`), khóa hover sau `@media (hover: hover) and (pointer: fine)` cho thiết bị cảm ứng và tôn trọng `prefers-reduced-motion`. |
| **`/unslop` & Playwright Audit** | Kiểm chứng tự động bằng Playwright trên Desktop (`1440×900`), Mobile (`390×844`) và toàn bộ 32 tổ hợp route × viewport của HTX Portal: đảm bảo `0` lỗi console, `0` lỗi tương phản màu, `0` ảnh vỡ, vùng chạm mobile `>= 44px` và **không tràn khung hình (Zero Viewport Overflow / Fixed-Height Portal Layout)**. |
| **`figma-design-to-code`** | Đọc trực tiếp thiết kế từ Figma (`Mobile-App-CoffeeFed-Care`), ánh xạ sang component React + Tailwind CSS v4 tokens dùng tài nguyên cục bộ tại `public/assets/`. |

---

## 3. Công nghệ sử dụng

- **Framework:** React 19 (`^19.1.0`), TypeScript (`^5.8.3`)
- **Build tool:** Vite 6 (`^6.3.5`)
- **Routing:** React Router DOM (`^7.6.0`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite ^4.1.4`) với custom `@theme` tokens trong [src/styles/tokens.css](src/styles/tokens.css) và height breakpoints (`short`, `mid`, `tall`) trong [src/index.css](src/index.css)
- **API Contract:** OpenAPI 3.0.3 ([docs/api/openapi.yaml](docs/api/openapi.yaml)) + Swagger UI tương tác ([public/swagger.html](public/swagger.html))
- **E2E / Visual Verification:** Playwright (`^1.65.1`)

---

## 4. Cấu trúc thư mục chính

```text
fe_htx_chuyengia/
├── docs/api/
│   ├── openapi.yaml          # Đặc tả API OpenAPI 3.0.3 (10 nhóm nghiệp vụ, 66 paths)
│   └── README.md             # Quy ước kết nối Backend & sinh TypeScript types
├── public/
│   ├── assets/               # Hình ảnh & icon SVG cục bộ (Logo, bản đồ GIS, portal icons)
│   ├── openapi.yaml          # Bản đồng bộ phục vụ Swagger UI
│   └── swagger.html          # Giao diện Swagger UI chạy tại /swagger.html
├── src/
│   ├── components/
│   │   ├── landing/          # LandingNavbar, LandingHero, LandingStatsAndFeatures,
│   │   │                     # LandingProcessAndBenefits, LandingSocialProofAndFaq, LandingFooter
│   │   ├── layout/           # PortalLayout (h-dvh overflow-hidden), PortalSidebar, PortalTopbar...
│   │   ├── ui/               # Button, Card, TextField, SelectField, StatusBadge, PaginationBar...
│   │   └── ...               # Sub-components cho members, zones, requests, health, alerts, knowledge, ai-models
│   ├── data/                 # Dữ liệu Landing & các store mock đọc/ghi qua storage service
│   ├── hooks/                # usePagination, useToast, useFitPageSize
│   ├── pages/                # LandingPage, LoginPage, RegisterPage, ForgotPasswordPage & các trang Portal
│   ├── services/             # storage.ts & barrel export (điểm thay bằng HTTP API client khi nối BE)
│   └── styles/tokens.css     # Hệ thống Design Tokens (@theme)
└── index.html
```

---

## 5. Danh sách Route chính

| Route | Màn hình | Quyền truy cập dự kiến |
| --- | --- | --- |
| `/` | Landing Page giới thiệu CoffeeFed Care | Công khai |
| `/login` | Đăng nhập hệ thống (HTX Manager & Chuyên gia) | Công khai |
| `/register` | Đăng ký cấp tài khoản HTX & Tra cứu hồ sơ | Công khai |
| `/forgot-password` | Khôi phục mật khẩu | Công khai |
| `/dashboard` | Tổng quan HTX (`HTX Manager`) | `HTX_MANAGER` |
| `/members`, `/members/:id/...` | Quản lý thành viên, vùng canh tác & lịch sử thành viên | `HTX_MANAGER` |
| `/zones`, `/zones/:zoneId/...` | Bản đồ GIS vùng trồng & Nhật ký canh tác | `HTX_MANAGER` |
| `/member-requests`, `/member-requests/:requestId` | Yêu cầu tham gia HTX | `HTX_MANAGER` |
| `/health-checks`, `/health-checks/:checkId` | Kiểm tra sức khỏe cây trồng | `HTX_MANAGER` |
| `/alerts`, `/alerts/:alertId` | Cảnh báo dịch bệnh | `HTX_MANAGER` |
| `/knowledge`, `/knowledge/:articleId` | Thư viện tri thức nông nghiệp | `HTX_MANAGER` / `EXPERT` |
| `/ai-models`, `/ai-models/...` | AI & Federated Learning (vòng huấn luyện, phiên bản mô hình, node nông trại) | `HTX_MANAGER` / `EXPERT` |
| `/settings`, `/settings/edit`, `/settings/account` | Thông tin HTX & Bảo mật tài khoản | `HTX_MANAGER` |
| `/swagger.html` | Tài liệu API tương tác (Swagger UI) | Công khai (Dev) |

---

## 6. Hướng dẫn cài đặt và chạy dự án

### Yêu cầu môi trường
- **Node.js** `>= 20` (khuyến nghị `22+`)
- **npm** `>= 10`

### Chạy môi trường phát triển (Development)
```bash
npm install
npm run dev
```
Sau khi chạy, mở trình duyệt tại `http://localhost:5173/` (hoặc `http://127.0.0.1:5173/swagger.html` để xem tài liệu Swagger API).

### Kiểm tra kiểu TypeScript & Build Production
```bash
npm run build
```

---

## 7. Tài liệu API (Swagger / OpenAPI)

Xem chi tiết tại [docs/api/README.md](docs/api/README.md) và [docs/api/openapi.yaml](docs/api/openapi.yaml). Khi cập nhật `docs/api/openapi.yaml`, nhớ đồng bộ sang `public/openapi.yaml` để giao diện `/swagger.html` hiển thị bản mới nhất.
