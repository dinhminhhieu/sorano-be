# Onboarding Module Specification (Sorano Backend)

> **Trạng thái:** DONE — admin CRUD + client read (slide onboarding active theo thứ tự) cho màn intro app mobile.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin CRUD + Client read (Case 2 — admin & client dùng chung 1 Service).
- **Phụ thuộc:** PrismaService, CacheService (Redis).
- **Bảng DB chính:** `OnboardingSlide`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `OnboardingSlide`.
- Field: `title`, `description?`, `imageUrl`, `order` (default 0), `isActive` (default true).
- Soft-delete: `isDeleted`/`deletedAt`. Audit: `createdBy`, `createdAt`, `updatedAt`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5) — `@Roles(Role.ADMIN)`:**
- `GET /api/v1/admin/onboarding` — list paginated, filter `search`/`isActive`.
- `GET /api/v1/admin/onboarding/:id` — chi tiết.
- `POST /api/v1/admin/onboarding` — tạo mới.
- `PATCH /api/v1/admin/onboarding/:id` — update.
- `DELETE /api/v1/admin/onboarding/:id` — soft delete (set `isActive=false`).

**Endpoint client (1) — `@Public()`:**
- `GET /api/v1/onboarding` — slide đang hiển thị: `isActive` + chưa xoá. Sort `order` asc. Trả mảng (không phân trang). Cache 300s (`CLIENT_CACHE_TTL`). Đây là API app mobile gọi để render màn onboarding.

## 4. Bảo mật & Authorization
- Admin endpoint: `@Roles(Role.ADMIN)`.
- Client endpoint: `@Public()` (onboarding hiển thị trước khi login).

## 5. DTOs và Validation
- `CreateOnboardingSlideDto`: title (required, ≤255), description?, imageUrl (required, ≤500), order?, isActive?.
- `UpdateOnboardingSlideDto`: `PartialType`.
- `OnboardingSlideDto`: response shape khớp Prisma model.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Cache namespace `cache:onboarding:*`, invalidate toàn bộ sau mỗi create/update/delete. List client cache ngắn (300s) để admin bật/tắt slide cập nhật trên app trễ tối đa ~5 phút.
