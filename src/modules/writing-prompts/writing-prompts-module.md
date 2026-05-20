# WritingPrompts Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module vừa được scaffold (chỉ phần PROMPT). Phần `WritingSubmission` + `WritingFeedback` (user submission + AI/human review) sẽ làm ở đợt khác. Chạy `/spec-feature writing-prompts` sau khi code/finish business logic.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client + Admin chung Service).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `WritingPrompt`. (`WritingSubmission`, `WritingFeedback` chưa thuộc module này.)

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `WritingPrompt` trong section `4 SKILLS`.

## 3. Quy trình các luồng nghiệp vụ
- `GET /api/v1/writing-prompts?type=&difficulty=` — Client list active.
- `GET /api/v1/writing-prompts/:id` — Client detail.
- `GET /api/v1/admin/writing-prompts` — Admin list (paginated, filter).
- `POST /api/v1/admin/writing-prompts` — Admin create.
- `PATCH /api/v1/admin/writing-prompts/:id` — Admin update.
- `DELETE /api/v1/admin/writing-prompts/:id` — Admin soft delete.

## 4. Bảo mật & Authorization
- Client: JwtAuthGuard mặc định.
- Admin: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateWritingPromptDto`: title, promptText, translation?, sampleAnswer?, type? (essay/email/letter/report), minWords?, maxWords?, timeLimit? (phút), difficulty? (1-5).
- Update DTO: `PartialType` từ `@nestjs/swagger`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold. Chạy `/spec-feature writing-prompts` sau khi code xong business logic.
