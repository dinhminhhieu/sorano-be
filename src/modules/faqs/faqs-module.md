# FAQs Module Specification (Sorano Backend)

> **Trạng thái:** DONE — admin CRUD + client read + tăng viewCount.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin CRUD (Case 2 structure).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `FAQ`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `FAQ`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5):**
- `GET /api/v1/admin/faqs` — list paginated, filter `search`/`category`/`isActive`.
- `GET /api/v1/admin/faqs/:id` — chi tiết.
- `POST /api/v1/admin/faqs` — tạo mới.
- `PATCH /api/v1/admin/faqs/:id` — update.
- `DELETE /api/v1/admin/faqs/:id` — soft delete.

**Endpoints client (2) — tất cả `@Public()`:**
- `GET /api/v1/faqs?category=&search=` — FAQ đang active (chưa xoá), sort `category` rồi `order`. Trả mảng (không phân trang). Cache 300s.
- `POST /api/v1/faqs/:id/view` — +1 `viewCount`, trả `{ viewCount }`.

## 4. Bảo mật & Authorization
- Admin endpoint: `@Roles(Role.ADMIN)`.
- Client endpoint: `@Public()` (trang Hỏi-Đáp xem được không cần login).

## 5. DTOs và Validation
- `CreateFaqDto`: question, answer, category?, order?, isActive?.
- Update DTO: `PartialType`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* `viewCount` tăng atomic (`increment`) và KHÔNG invalidate cache (analytics, chấp nhận trễ theo TTL).
