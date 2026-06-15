# AppVersions Module Specification (Sorano Backend)

> **Trạng thái:** DONE — admin CRUD + client check version (force update).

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

**Endpoints client (1):**
- `GET /api/v1/app-versions/check?platform=IOS&currentVersion=1.2.3` — `@Public()`. Trả bản active mới nhất của platform + cờ `hasUpdate` (có bản mới hơn) và `mustUpdate` (buộc update: `forceUpdate` của bản mới nhất, hoặc `currentVersion < minVersion`). `currentVersion` optional (bỏ trống = chỉ lấy bản mới nhất). Service `checkVersion()` cache bản mới nhất theo platform (TTL 3600s).

## 4. Bảo mật & Authorization
- Admin endpoint: `@Roles(Role.ADMIN)`.
- `GET /app-versions/check`: `@Public()` — app phải check được khi chưa login / token hết hạn.

## 5. DTOs và Validation
- `CreateAppVersionDto`: platform (IOS/ANDROID/WEB), version (semver), buildNumber, minVersion? (semver), releaseNotes?, forceUpdate?, isActive?, releasedAt?.
- `UpdateAppVersionDto`: PartialType (omit platform/version).

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* So sánh semver bằng helper `compareSemver()` trong service (parse `x.y.z` → so từng phần). `currentVersion` sai định dạng semver → `400 BadRequest`.
