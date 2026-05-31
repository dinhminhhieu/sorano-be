# Announcements Module Specification (Sorano Backend)

> **Trạng thái:** STUB — admin CRUD. Client read (filter audience + active period) chưa làm.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin CRUD (Case 2 structure).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `Announcement`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `Announcement`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5):**
- `GET /api/v1/admin/announcements` — list paginated, filter `search`/`type`/`audience`/`isActive`. Sort isPinned desc.
- `GET /api/v1/admin/announcements/:id` — chi tiết.
- `POST /api/v1/admin/announcements` — tạo mới.
- `PATCH /api/v1/admin/announcements/:id` — update.
- `DELETE /api/v1/admin/announcements/:id` — hard delete.

## 4. Bảo mật & Authorization
- Tất cả endpoint: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateAnnouncementDto`: title, content, type? ('info'|'warning'|'success'|'danger'), audience? ('all'|'premium'|'free'), isPinned?, isActive?, startAt?/endAt? (ISO date).
- Update DTO: `PartialType`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Schema không có `isDeleted` → dùng hard delete. Client API sẽ thêm sau (filter audience + thời gian + đã đọc/chưa).
