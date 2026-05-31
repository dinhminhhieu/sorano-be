# Banners Module Specification (Sorano Backend)

> **Trạng thái:** STUB — admin CRUD. Client read (banner active theo position + thời gian + tracking click/view) chưa làm.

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

## 4. Bảo mật & Authorization
- Tất cả endpoint: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateBannerDto`: title, imageUrl, mobileImageUrl?, description?, link?, position?, order?, startAt?/endAt? (ISO date), isActive?.
- Update DTO: `PartialType`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Tracking click/view sẽ thêm client controller sau (POST /banners/:id/view, /banners/:id/click).
