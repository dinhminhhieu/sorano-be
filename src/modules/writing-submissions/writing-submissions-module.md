# Writing Submissions Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client + admin. Đối xứng với module `audio-submissions`.

## 1. Tổng quan Kiến trúc
- **Loại module:** Client (user nộp bài) + Admin (xem mọi submission). 1 service, 2 controller.
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `WritingSubmission` (polymorphic dual-FK: đúng 1 trong `promptId`/`questionId`).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `WritingSubmission`. Điểm số KHÔNG nằm ở đây — chấm qua `GradingSession` (module `grading-sessions`).

## 3. Quy trình các luồng nghiệp vụ
**Client:**
- `POST /api/v1/writing-submissions` — nộp bài. Body `{ promptId? | questionId?, testAttemptId?, content, wordCount?, timeSpent?, isDraft? }`. Validate **đúng 1** trong (promptId, questionId); `wordCount` tự đếm nếu bỏ trống.
- `GET /api/v1/writing-submissions/me` — submission của chính user (paginated).
- `GET /api/v1/writing-submissions/:id` — chi tiết (user xem của mình, admin xem mọi) + `gradingSessions`.

**Admin:**
- `GET /api/v1/admin/writing-submissions` — list tất cả (filter `userId`/`promptId`/`questionId`).
- `GET /api/v1/admin/writing-submissions/:id` — chi tiết bất kỳ.

> Khi nộp bài ESSAY trong test, **không gọi endpoint này trực tiếp** — `test-attempts` tự tạo `WritingSubmission` lúc submit (xem [test-attempts](../test-attempts/test-attempts-module.md)). Endpoint này dùng cho writing prompt standalone.

## 4. Bảo mật & Authorization
- Client: `userId` từ `@CurrentUser()`. `findById` chặn nếu không phải chủ sở hữu (trừ admin).
- Admin controller: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateWritingSubmissionDto`, `WritingSubmissionDto` (response).

## 6. Môi trường (.env)
Không có biến .env riêng.
