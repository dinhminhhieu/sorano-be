# Exercises Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module mới scaffold admin CRUD. Chưa có client controller (user làm bài). Chạy `/spec-feature exercises` sau khi code/finish business logic để điền đầy đủ 6 mục theo format chuẩn.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin-focused CRUD (chưa có client controller — sẽ thêm khi làm phần user attempt).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `Exercise` (xem `prisma/schema.prisma` — section EXERCISE & QUESTION).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `Exercise`. Quan hệ polymorphic-style: Exercise có thể gắn vào 1 trong `Lesson` / `GrammarLesson` / `ReadingPassage` / `ListeningTrack` qua các FK nullable.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5):**
- `GET /api/v1/admin/exercises` — list paginated, filter theo `skill`/`lessonId`/`grammarLessonId`/`readingPassageId`/`listeningTrackId`.
- `GET /api/v1/admin/exercises/:id` — chi tiết (kèm `_count.questions`).
- `POST /api/v1/admin/exercises` — tạo mới.
- `PATCH /api/v1/admin/exercises/:id` — update.
- `DELETE /api/v1/admin/exercises/:id` — soft delete.

**Chưa làm:**
- Client endpoint (user làm bài).
- `ExerciseAttempt` + chấm điểm (sẽ ở module riêng hoặc bổ sung sau).

## 4. Bảo mật & Authorization
- Tất cả endpoint hiện tại: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateExerciseDto`: title, description?, instructions?, skill?, timeLimit? (sec), passingScore? (0-100), xpReward?, shuffleQuestions?, order?, lessonId?/grammarLessonId?/readingPassageId?/listeningTrackId?.
- Update DTO: `PartialType` từ `@nestjs/swagger`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold admin CRUD. Question/QuestionOption nằm ở module `questions` (sắp tạo). User attempt logic sẽ thuộc module sau.
