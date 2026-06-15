# Notifications Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client đọc notification in-app + quản lý cài đặt thông báo.

## 1. Tổng quan Kiến trúc
- **Loại module:** Client-only (user xem thông báo + cài đặt của chính mình).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `Notification`, `NotificationSetting` (đã có sẵn trong schema).
- **2 controller / 2 service:** feed (`NotificationsService`) tách khỏi settings (`NotificationSettingsService`).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `Notification`, `NotificationSetting`, enum `NotificationType`.

## 3. Quy trình các luồng nghiệp vụ
**Notification feed (`/notifications`) — yêu cầu đăng nhập:**
- `GET /api/v1/notifications` — danh sách của user, mới nhất trước, filter `isRead` optional. Paginated.
- `GET /api/v1/notifications/unread-count` — số chưa đọc (badge).
- `PATCH /api/v1/notifications/read-all` — đánh dấu tất cả đã đọc.
- `PATCH /api/v1/notifications/:id/read` — đánh dấu 1 cái đã đọc, trả về `{ unread }` còn lại.

**Notification settings (`/notification-settings`) — yêu cầu đăng nhập:**
- `GET /api/v1/notification-settings` — lấy cài đặt của user (tự tạo bản mặc định nếu chưa có).
- `PATCH /api/v1/notification-settings` — cập nhật (upsert theo `userId`).

## 4. Bảo mật & Authorization
- Tất cả endpoint yêu cầu đăng nhập (global `JwtAuthGuard`, không `@Public()`).
- Mọi thao tác gắn với `@CurrentUser().id`. Route tĩnh (`unread-count`, `read-all`) khai báo trước route `:id`.

## 5. DTOs và Validation
- `NotificationDto`: response Notification (type, title, body, imageUrl, data, isRead, readAt, createdAt).
- `NotificationSettingDto`: response cài đặt.
- `UpdateNotificationSettingDto`: tất cả field optional; `reminderTime`/`quietHours*` validate dạng `HH:MM`.
- `UnreadCountDto` (`src/common/dto`): `{ unread }` — dùng chung với announcements.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module chỉ ĐỌC/ĐÁNH DẤU notification. Việc TẠO notification (khi có sự kiện) + GỬI push sẽ do producer phía server gọi sau (vd khi đạt streak/achievement). Bản ghi `Notification` insert từ logic nghiệp vụ tương ứng, không qua API client.
