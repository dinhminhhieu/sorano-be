# Banners Module Specification (Sorano Backend)

> **Trạng thái:** DONE — admin CRUD + client read (banner active theo position + thời gian) + tracking view/click.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin CRUD (Case 2 structure, sẵn sàng thêm client controller).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `Banner`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `Banner`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5):**
- `GET /api/v1/admin/banners` — list paginated, filter `search`/`position`/`isActive`.
- `GET /api/v1/admin/banners/:id` — chi tiết.
- `POST /api/v1/admin/banners` — tạo mới.
- `PATCH /api/v1/admin/banners/:id` — update.
- `DELETE /api/v1/admin/banners/:id` — soft delete (set `isActive=false`).

**Endpoints client (3) — tất cả `@Public()`:**
- `GET /api/v1/banners?position=home_top` — banner đang hiển thị: `isActive` + chưa xoá + trong cửa sổ `startAt`/`endAt` (null = mở). Sort `order` asc. Trả mảng (không phân trang). Cache 60s (`CLIENT_CACHE_TTL`).
- `POST /api/v1/banners/:id/view` — +1 `viewCount`, trả `{ viewCount, clickCount }`.
- `POST /api/v1/banners/:id/click` — +1 `clickCount`, trả `{ viewCount, clickCount }`.

## 4. Bảo mật & Authorization
- Admin endpoint: `@Roles(Role.ADMIN)`.
- Client endpoint: `@Public()` (banner hiển thị cả trước khi login).

## 5. DTOs và Validation
- `CreateBannerDto`: title, imageUrl, mobileImageUrl?, description?, link?, position?, order?, startAt?/endAt? (ISO date), isActive?.
- Update DTO: `PartialType`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Counter view/click tăng atomic (`increment`) và KHÔNG invalidate cache (analytics, chấp nhận trễ theo TTL) để tránh thrash cache khi lưu lượng lớn.
