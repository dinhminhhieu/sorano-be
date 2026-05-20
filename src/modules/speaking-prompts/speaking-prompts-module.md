# SpeakingPrompts Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module vừa được scaffold (chỉ phần PROMPT). Phần `SpeakingAttempt` (user submission) sẽ làm ở Đợt 4 (Gamification/User Activity). Chạy `/spec-feature speaking-prompts` sau khi code/finish business logic.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client + Admin chung Service).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `SpeakingPrompt`. (`SpeakingAttempt` chưa thuộc module này.)

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `SpeakingPrompt` trong section `4 SKILLS`.

## 3. Quy trình các luồng nghiệp vụ
- `GET /api/v1/speaking-prompts?difficulty=` — Client list active.
- `GET /api/v1/speaking-prompts/:id` — Client detail.
- `GET /api/v1/admin/speaking-prompts` — Admin list (paginated, filter).
- `POST /api/v1/admin/speaking-prompts` — Admin create.
- `PATCH /api/v1/admin/speaking-prompts/:id` — Admin update.
- `DELETE /api/v1/admin/speaking-prompts/:id` — Admin soft delete.

## 4. Bảo mật & Authorization
- Client: JwtAuthGuard mặc định.
- Admin: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateSpeakingPromptDto`: title, promptText, translation?, sampleAudioUrl?, imageUrl?, context?, difficulty? (1-5), maxDuration? (sec), minDuration? (sec).
- Update DTO: `PartialType` từ `@nestjs/swagger`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold. Chạy `/spec-feature speaking-prompts` sau khi code xong business logic.
