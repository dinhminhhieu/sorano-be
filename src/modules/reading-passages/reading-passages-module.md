# ReadingPassages Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module vừa được scaffold. Chạy `/spec-feature reading-passages` sau khi code/finish business logic để điền đầy đủ 6 mục theo format chuẩn.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client + Admin chung Service).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `ReadingPassage`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `ReadingPassage` trong section `4 SKILLS`.

## 3. Quy trình các luồng nghiệp vụ
- `GET /api/v1/reading-passages?levelId=&topicId=` — Client list active.
- `GET /api/v1/reading-passages/:id` — Client detail.
- `GET /api/v1/admin/reading-passages` — Admin list (paginated, filter).
- `POST /api/v1/admin/reading-passages` — Admin create.
- `PATCH /api/v1/admin/reading-passages/:id` — Admin update.
- `DELETE /api/v1/admin/reading-passages/:id` — Admin soft delete.

## 4. Bảo mật & Authorization
- Client: JwtAuthGuard mặc định.
- Admin: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateReadingPassageDto`: title, content, translation?, audioUrl?, imageUrl?, source?, wordCount?, readingTime?, levelId?, topicId?.
- Update DTO: `PartialType` từ `@nestjs/swagger`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold. Chạy `/spec-feature reading-passages` sau khi code xong business logic.
