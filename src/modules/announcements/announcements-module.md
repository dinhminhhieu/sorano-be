# Announcements Module Specification (Sorano Backend)

> **Trạng thái:** DONE — admin CRUD + client read (filter audience + active period) + read tracking (đã đọc/chưa, unread count).

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin CRUD + Client (Case 2 structure).
- **Phụ thuộc:** PrismaService, CacheService.
- **Bảng DB chính:** `Announcement`, `AnnouncementRead` (tracking đã đọc per user).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `Announcement` + `AnnouncementRead` (`@@unique([userId, announcementId])`, migration `20260614074858_add_announcement_read`).

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5):**
- `GET /api/v1/admin/announcements` — list paginated, filter `search`/`type`/`audience`/`isActive`. Sort isPinned desc.
- `GET /api/v1/admin/announcements/:id` — chi tiết.
- `POST /api/v1/admin/announcements` — tạo mới.
- `PATCH /api/v1/admin/announcements/:id` — update.
- `DELETE /api/v1/admin/announcements/:id` — hard delete.

**Endpoints client (4) — yêu cầu đăng nhập:**
- `GET /api/v1/announcements` — thông báo đang hiển thị: `isActive` + trong cửa sổ `startAt`/`endAt` + audience `all`/`free`/null (ẩn `premium`). Pin lên đầu. Paginated. Kèm `isRead` per user. Danh sách (user-agnostic) cache 60s; `isRead` merge riêng theo user (không cache).
- `GET /api/v1/announcements/unread-count` — số thông báo đang hiển thị mà user CHƯA đọc (badge). Dùng filter `reads: { none: { userId } }`.
- `GET /api/v1/announcements/:id` — chi tiết (cùng điều kiện hiển thị, kèm `isRead`), cho deep-link từ push.
- `PATCH /api/v1/announcements/:id/read` — đánh dấu đã đọc (upsert `AnnouncementRead`), trả về `{ unread }` còn lại.

## 4. Bảo mật & Authorization
- Admin endpoint: `@Roles(Role.ADMIN)`.
- Client endpoint: yêu cầu đăng nhập (không `@Public()`).
- **audience:** `AppUser` chưa có field premium → coi mọi user là non-premium, chỉ hiển thị `all`/`free`/null. Khi thêm gói premium sẽ truyền user vào và mở rộng điều kiện (`CLIENT_AUDIENCE`).

## 5. DTOs và Validation
- `CreateAnnouncementDto`: title, content, type? ('info'|'warning'|'success'|'danger'), audience? ('all'|'premium'|'free'), isPinned?, isActive?, startAt?/endAt? (ISO date).
- Update DTO: `PartialType`.
- `AnnouncementClientDto` extends `AnnouncementDto` + `isRead: boolean` (response client).

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Schema `Announcement` không có `isDeleted` → dùng hard delete (xoá announcement sẽ cascade xoá `AnnouncementRead`). Read/unread chưa hỗ trợ "premium audience" vì user chưa có field premium.
