# Devices Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client đăng ký/quản lý push token (FCM/APNs) cho mobile.

## 1. Tổng quan Kiến trúc
- **Loại module:** Client-only (user quản lý thiết bị của chính mình).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `DeviceToken` (đã có sẵn trong schema, module này thêm API).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `DeviceToken`. `token` unique toàn hệ thống.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints client (3) — yêu cầu đăng nhập:**
- `POST /api/v1/devices` — đăng ký / cập nhật push token. **Upsert theo `token`**: nếu token đã tồn tại (cài lại app / đổi chủ máy) thì gán lại cho user hiện tại + `isActive=true` + `lastUsedAt=now`.
- `GET /api/v1/devices` — danh sách thiết bị đang active của user (sort `lastUsedAt` desc).
- `DELETE /api/v1/devices/:id` — xoá 1 thiết bị của chính user (vd khi logout). Kiểm tra ownership → 404 nếu không phải của user.

## 4. Bảo mật & Authorization
- Tất cả endpoint yêu cầu đăng nhập (global `JwtAuthGuard`, không `@Public()`).
- Mọi thao tác gắn với `@CurrentUser().id`.

## 5. DTOs và Validation
- `RegisterDeviceDto`: token (required, maxLength 500), platform (IOS/ANDROID/WEB), deviceId?, deviceName?, appVersion?, osVersion?.
- `DeviceTokenDto`: response shape khớp model `DeviceToken`.

## 6. Môi trường (.env)
Không có biến .env riêng. (Việc GỬI push notification — Firebase/APNs key — sẽ là module riêng sau.)

---
*Ghi chú:* Module này chỉ LƯU token. Gửi push thực tế (gọi FCM/APNs) chưa làm — sẽ đọc `DeviceToken` đang active của user để gửi.
