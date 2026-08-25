# SystemSettings Module Specification (Sorano Backend)

> **Trạng thái:** DONE — admin CRUD + client read (chỉ `isPublic=true`).

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin CRUD + Client read (Case 2 — admin & client dùng chung 1 Service).
- **Phụ thuộc:** PrismaService, CacheService (Redis).
- **Bảng DB chính:** `SystemSetting`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `SystemSetting`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (6):**
- `GET /api/v1/admin/system-settings` — list paginated, filter `category`/`search`.
- `GET /api/v1/admin/system-settings/key/:key` — lookup theo key.
- `GET /api/v1/admin/system-settings/:id` — chi tiết.
- `POST /api/v1/admin/system-settings` — tạo mới (`updatedBy` = current admin).
- `PATCH /api/v1/admin/system-settings/:id` — update (không đổi được `key`).
- `DELETE /api/v1/admin/system-settings/:id` — hard delete.

**Endpoint client (1) — `@Public()`:**
- `GET /api/v1/system-settings/public` — trả mảng các setting `isPublic=true`, shape gọn `{ key, value, description, category }` (không expose id/updatedBy/timestamps). Sort `category`→`key`. Cache theo `CACHE_NS` (invalidate chung khi admin sửa setting). Đây là API app/web gọi để đọc config động (app_name, primary_color, ...).

## 4. Bảo mật & Authorization
- Admin endpoint: `@Roles(Role.ADMIN)`.
- Client endpoint: `@Public()` — chỉ trả các setting đã đánh dấu `isPublic=true`. Setting bí mật (api key, secret...) phải để `isPublic=false` (mặc định) → KHÔNG bao giờ lọt ra endpoint này.

## 5. DTOs và Validation
- `CreateSystemSettingDto`: key (snake_case, max 120), value (JSON), `dataType?` (enum `SettingDataType`, default STRING), description?, category?, isPublic?.
- `UpdateSystemSettingDto`: PartialType (omit `key`).
- `PublicSystemSettingDto`: shape client rút gọn (key/value/**dataType**/description/category).
- `dataType` (STRING/NUMBER/BOOLEAN/COLOR/IMAGE/JSON): chỉ là **gợi ý widget** cho admin form (color picker, image upload, switch...). `value` vẫn lưu JSON; BE KHÔNG ép `value` khớp `dataType` (FE chịu trách nhiệm gửi đúng kiểu).

## 6. Môi trường (.env)
Không có biến .env riêng. Bản thân module này quản lý config động.

---
*Ghi chú:* Setting cấu hình toàn hệ thống. Khi cần expose cho client (qua `isPublic=true`) sẽ thêm `system-settings.controller.ts`.
