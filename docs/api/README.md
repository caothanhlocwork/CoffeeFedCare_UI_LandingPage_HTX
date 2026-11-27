# CoffeeFed Care HTX Portal — API Design (OpenAPI 3.0.3 / Swagger)

Tài liệu thiết kế API chuẩn **OpenAPI 3.0.3** để đội Backend và Frontend kết nối trực tiếp vào cổng quản lý Hợp tác xã `fe_htx_chuyengia`.

## 1. Xem tài liệu Swagger UI tương tác
1. Khởi chạy Frontend Vite:
   ```powershell
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
2. Mở trình duyệt tới:
   - Swagger UI: `http://127.0.0.1:5173/swagger.html`
   - File YAML thô: `http://127.0.0.1:5173/openapi.yaml`
3. Hoặc import trực tiếp [openapi.yaml](./openapi.yaml) vào **Swagger Editor**, **Postman**, hoặc **Insomnia**.

*(Lưu ý đồng bộ: giữ [public/openapi.yaml](../../public/openapi.yaml) trùng khớp với bản gốc [docs/api/openapi.yaml](./openapi.yaml) khi cập nhật spec.)*

---

## 2. Quy ước chuẩn (Conventions)

| Hạng mục | Quy ước |
| --- | --- |
| Base URL | `http://localhost:8080/api/v1` (Dev) · `https://api-staging.coffeefed.vn/api/v1` (Staging) · `https://api.coffeefed.vn/api/v1` (Prod) |
| Xác thực | `Authorization: Bearer <accessToken>` (JWT). Chỉ các route `/auth/login`, `/auth/google`, `/auth/refresh`, `/auth/register`, `/auth/register/lookup`, `/auth/forgot-password`, `/auth/reset-password` mở `security: []`. |
| Phân trang | Query `page` (từ `1`), `pageSize` (mặc định `10`, tối đa `100`). Payload: `{ data, meta: { page, pageSize, totalItems, totalPages } }`. |
| Tìm kiếm & lọc | Query `q` cho tìm kiếm tự do; tham số domain (`status`, `disease`, `severity`, `variety`, `confidence`, `period`, ...). |
| Lỗi chuẩn | `ErrorResponse`: `{ code, message, details?, timestamp }`. |
| Tải tệp & ảnh | Upload qua `POST /uploads/media` hoặc `multipart/form-data` tại `/auth/register`; các trường ảnh sau đó truyền dạng URL/path. |
| Bảo mật FL | `keepRawImagesOnFarm: true` luôn được backend ép buộc khi lưu `FlPrivacySettings`; ảnh gốc lá cà phê không rời thiết bị nông trại. |

---

## 3. Ánh xạ Frontend Store → Nhóm API Swagger

| Tầng dữ liệu FE (`src/data/` & pages) | Tag API | Endpoints chính |
| --- | --- | --- |
| `LoginPage`, `RegisterPage`, `ForgotPasswordPage` | **Auth** | `POST /auth/login`, `POST /auth/google`, `POST /auth/register`, `GET /auth/register/lookup`, `POST /auth/forgot-password` |
| `managerProfile.ts`, `coopProfile.ts`, `AccountSecurityPage`, `CoopInfoEditPage` | **Settings** | `GET/PUT /manager/profile`, `PUT /manager/password`, `GET/PUT /coop/profile`, `POST /uploads/media` |
| `dashboardData.ts` (`DashboardPage`) | **Dashboard** | `GET /dashboard/summary`, `GET /dashboard/export` |
| `membersData.ts` (`MembersListPage`, `MemberProfilePage`, ...) | **Members** | `GET /members`, `GET /members/export`, `GET /members/{memberId}`, `PATCH /members/{memberId}/status`, `GET /members/{memberId}/zones`, `GET /members/{memberId}/activities` |
| `memberRequestsData.ts` (`MemberRequestsPage`, `MemberRequestFullDetailPage`) | **Member Requests** | `GET /member-requests`, `GET /member-requests/{requestId}`, `POST .../approve`, `POST .../reject`, `PATCH .../note`, `GET .../documents/{docId}/download` |
| `zonesData.ts` (`ZonesMapPage`, `ZoneDiaryStatsPage`, `ZoneDiaryDetailPage`) | **Zones & Diaries** | `GET /zones`, `POST /zones/sync`, `GET /zones/compare`, `GET /zones/{zoneId}`, `GET /zones/{zoneId}/diaries`, `GET .../diaries/{diaryId}` |
| `healthChecksData.ts` (`HealthChecksListPage`, `HealthCheckDetailPage`) | **Health Checks** | `GET /health-checks`, `GET /health-checks/analytics`, `GET /health-checks/export`, `GET /health-checks/{checkId}`, `PATCH .../review`, `PATCH .../notes` |
| `alertsData.ts` (`DiseaseAlertsListPage`, `DiseaseAlertDetailPage`) | **Disease Alerts** | `GET /alerts`, `POST /alerts/sync`, `GET /alerts/{alertId}`, `PATCH .../status`, `POST .../notes`, `POST .../broadcast`, `PATCH .../farmers/{farmerId}/follow-up` |
| `knowledgeData.ts` (`KnowledgeLibraryPage`, `KnowledgeGuideDetailPage`) | **Knowledge Library** | `GET /knowledge/categories`, `GET /knowledge/articles`, `GET .../articles/{articleId}`, `POST .../bookmark`, `PATCH .../progress`, `POST .../share` |
| `aiModelsData.ts` (`AiModelsPage`, `AiTrainingRoundDetailPage`, `AiModelVersionDetailPage`) | **AI & Federated Learning** | `GET /ai/state`, `POST /ai/federation/pause-toggle`, `GET/PUT /ai/settings`, `GET/POST /ai/rounds`, `POST /ai/rounds/{roundId}/submit-update`, `GET /ai/models`, `POST .../deploy`, `POST .../rollback`, `GET /ai/nodes`, `PATCH .../eligibility` |

---

## 4. Sinh TypeScript Client / Types khi nối Backend

Khi bắt đầu thay mock store trong [src/services/](../../src/services/index.ts) bằng HTTP client thật:
```powershell
npx openapi-typescript docs/api/openapi.yaml -o src/services/api.types.ts
```
Sau đó thay dần từng module adapter trong `src/services/` mà không cần sửa UI components.
