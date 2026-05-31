# AppVersions Module Specification (Sorano Backend)

> **Trạng thái:** STUB — admin CRUD. Client check version (force update) chưa làm.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin CRUD (Case 2 structure).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `AppVersion`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `AppVersion`. Unique key: `(platform, version)`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5):**
- `GET /api/v1/admin/app-versions` — list paginated, filter `platform`/`isActive`.
- `GET /api/v1/admin/app-versions/:id` — chi tiết.
- `POST /api/v1/admin/app-versions` — tạo bản phát hành mới.
- `PATCH /api/v1/admin/app-versions/:id` — update (không đổi platform/version).
- `DELETE /api/v1/admin/app-versions/:id` — hard delete.

## 4. Bảo mật & Authorization
- Tất cả endpoint: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateAppVersionDto`: platform (IOS/ANDROID/WEB), version (semver), buildNumber, minVersion? (semver), releaseNotes?, forceUpdate?, isActive?, releasedAt?.
- `UpdateAppVersionDto`: PartialType (omit platform/version).

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Client (mobile app) sẽ có endpoint check `GET /app-versions/check?platform=IOS&current=1.2.3` để biết có cần force update hay không.
