# Tests Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module scaffold admin CRUD cho Test + TestSection. Chưa có client controller (user làm bài) + chấm điểm. Chạy `/spec-feature tests` sau khi hoàn thiện business logic.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin-focused CRUD.
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `Test` + `TestSection`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — models `Test`, `TestSection`, `TestAttempt`, `TestSectionResult` trong section TEST / EXAM.

**Lưu ý các field đặc biệt:**
- `Test.type`: PLACEMENT / TOEIC / IELTS / TOEFL / CAMBRIDGE / CUSTOM / PRACTICE / MOCK.
- `Test.scoringConfig Json?`: rule convert raw → scaled score / band / CEFR level.
- `Test.shuffleQuestions` và `TestSection.shuffleQuestions`: random thứ tự câu hỏi.
- `TestSection.@@unique([testId, order])`: order trong cùng test phải unique.

## 3. Quy trình các luồng nghiệp vụ

**Endpoints `/admin/tests` (5):**
- `GET /api/v1/admin/tests` — list paginated, filter `search`/`type`/`levelId`/`isPublished`.
- `GET /api/v1/admin/tests/:id` — chi tiết (kèm sections + counts).
- `POST /api/v1/admin/tests` — tạo mới. `publishedAt` tự set khi `isPublished=true`.
- `PATCH /api/v1/admin/tests/:id` — update. `publishedAt` tự set khi chuyển `isPublished` false→true lần đầu.
- `DELETE /api/v1/admin/tests/:id` — soft delete.

**Endpoints `/admin/test-sections` (5):**
- `GET /api/v1/admin/test-sections?testId=` — list section của 1 test.
- `GET /api/v1/admin/test-sections/:id` — chi tiết (kèm questionsCount).
- `POST /api/v1/admin/test-sections` — tạo mới.
- `PATCH /api/v1/admin/test-sections/:id` — update.
- `DELETE /api/v1/admin/test-sections/:id` — **hard delete** (questions/results cascade).

**Chưa làm:**
- Client endpoint (user list test public, làm bài).
- `TestAttempt` start/submit/grading flow.
- Logic đọc `scoringConfig` để compute `scaledScore` / `levelResult`.

## 4. Bảo mật & Authorization
- Tất cả endpoint: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateTestDto`: title, slug (kebab-case), description?, thumbnailUrl?, type (enum), durationMinutes?, totalQuestions?, totalScore?, passingScore?, isFree?, isPublished?, attemptLimit?, shuffleQuestions?, scoringConfig? (Json), levelId?.
- `CreateTestSectionDto`: testId, name, description?, skill (enum), durationMinutes?, totalQuestions?, totalScore?, order?, instructions?, shuffleQuestions?.
- Update DTOs: `PartialType`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold admin CRUD. Logic chấm điểm chuẩn TOEIC/IELTS sẽ implement trong module `test-attempts` (chưa scaffold).
