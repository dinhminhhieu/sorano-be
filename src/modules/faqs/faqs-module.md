# FAQs Module Specification (Sorano Backend)

> **Trạng thái:** STUB — admin CRUD. Client read + tăng viewCount chưa làm.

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

## 4. Bảo mật & Authorization
- Tất cả endpoint: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateFaqDto`: question, answer, category?, order?, isActive?.
- Update DTO: `PartialType`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Client sẽ có endpoint list FAQ active + tăng viewCount khi xem.
