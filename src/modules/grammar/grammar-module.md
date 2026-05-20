# Grammar Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module vừa được scaffold. Chạy `/spec-feature grammar` sau khi code/finish business logic để điền đầy đủ 6 mục theo format chuẩn.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client + Admin chung Service).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `GrammarCategory`, `GrammarLesson` (xem `prisma/schema.prisma`).
- **External services:** Không.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — section `GRAMMAR`.

## 3. Quy trình các luồng nghiệp vụ
Endpoints đã scaffold xong với CRUD cơ bản (chưa có business logic phức tạp).

**Grammar Categories:**
- `GET /api/v1/grammar-categories` — Client list active.
- `GET /api/v1/grammar-categories/slug/:slug` — Client detail by slug.
- `GET /api/v1/grammar-categories/:id` — Client detail by id.
- `GET /api/v1/admin/grammar-categories` — Admin list (paginated, search).
- `POST /api/v1/admin/grammar-categories` — Admin create.
- `PATCH /api/v1/admin/grammar-categories/:id` — Admin update.
- `DELETE /api/v1/admin/grammar-categories/:id` — Admin soft delete.

**Grammar Lessons:**
- `GET /api/v1/grammar-lessons?categoryId=&levelId=` — Client list active.
- `GET /api/v1/grammar-lessons/slug/:slug` — Client detail by slug.
- `GET /api/v1/grammar-lessons/:id` — Client detail by id.
- `GET /api/v1/admin/grammar-lessons` — Admin list (paginated, filter).
- `POST /api/v1/admin/grammar-lessons` — Admin create.
- `PATCH /api/v1/admin/grammar-lessons/:id` — Admin update.
- `DELETE /api/v1/admin/grammar-lessons/:id` — Admin soft delete.

## 4. Bảo mật & Authorization
- Endpoint client: JwtAuthGuard mặc định toàn cục.
- Endpoint admin: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateGrammarCategoryDto`: name, slug (kebab-case), description?, iconUrl?, order?.
- `CreateGrammarLessonDto`: categoryId (uuid), title, slug, summary?, content, formula?, examples? (json), imageUrl?, videoUrl?, order?, xpReward?, levelId?, topicId?.
- Update DTO dùng `PartialType` từ `@nestjs/swagger`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold theo Case 2. Chạy `/spec-feature grammar` để cập nhật file này khi business logic hoàn thiện.
