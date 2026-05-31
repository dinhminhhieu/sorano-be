# SystemSettings Module Specification (Sorano Backend)

> **Trạng thái:** STUB — admin CRUD. Client read (chỉ `isPublic=true`) chưa làm.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin-focused CRUD (Case 2 structure, sẵn sàng thêm client controller sau).
- **Phụ thuộc:** PrismaService.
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

## 4. Bảo mật & Authorization
- Tất cả endpoint: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateSystemSettingDto`: key (snake_case, max 120), value (JSON), description?, category?, isPublic?.
- `UpdateSystemSettingDto`: PartialType (omit `key`).

## 6. Môi trường (.env)
Không có biến .env riêng. Bản thân module này quản lý config động.

---
*Ghi chú:* Setting cấu hình toàn hệ thống. Khi cần expose cho client (qua `isPublic=true`) sẽ thêm `system-settings.controller.ts`.
