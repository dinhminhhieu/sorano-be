# Questions Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module scaffold admin CRUD. Chưa có client controller (client làm bài). Chạy `/spec-feature questions` sau khi hoàn thiện business logic.

## 1. Tổng quan Kiến trúc
- **Loại module:** Admin-focused CRUD.
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `Question` + `QuestionOption` (nested).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — models `Question` và `QuestionOption` trong section EXERCISE & QUESTION.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5):**
- `GET /api/v1/admin/questions` — list paginated, filter `search`/`type`/`exerciseId`/`testSectionId`/`difficulty` (kèm options).
- `GET /api/v1/admin/questions/:id` — chi tiết (kèm options).
- `POST /api/v1/admin/questions` — tạo mới, options đính kèm trong payload.
- `PATCH /api/v1/admin/questions/:id` — update. Nếu gửi `options[]` → REPLACE toàn bộ options.
- `DELETE /api/v1/admin/questions/:id` — soft delete.

**Quy tắc parent (Question gắn ở đâu):**
- Phải chỉ định **1** trong `exerciseId` hoặc `testSectionId` (không cả 2, không cả 0).

**Validation options theo type:**
- `MULTIPLE_CHOICE`: ≥2 options, đúng 1 isCorrect=true.
- `MULTIPLE_SELECT`: ≥2 options, ≥1 isCorrect=true.
- `TRUE_FALSE`: đúng 2 options.
- `IMAGE_CHOICE` / `LISTENING_CHOICE` / `ORDERING` / `WORD_ARRANGEMENT`: ≥2 options.
- Còn lại (FILL_BLANK / SHORT_ANSWER / ESSAY / MATCHING / DRAG_DROP / SPEAKING_* / PRONUNCIATION / LISTENING_FILL): options không bắt buộc, dùng `correctAnswer` hoặc `metadata`.

**Convention `metadata` theo type:**
| Type | metadata format |
|---|---|
| MATCHING | `{ pairs: [{left, right}, ...] }` |
| DRAG_DROP | `{ zones: [{id, label, acceptOptionIds}] }` |
| FILL_BLANK (multi) | `{ blanks: [{position, answer}, ...] }` |
| SHORT_ANSWER (nhiều đáp án) | `{ acceptedAnswers: ["yes", "yeah"] }` |
| SPEAKING_* / PRONUNCIATION | (chấm xong) `{ pronunciationScore, fluencyScore... }` — lưu ở UserAnswer.metadata |

## 4. Bảo mật & Authorization
- Tất cả endpoint: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateQuestionDto`: exerciseId?/testSectionId? (xor), type (enum), content, translation?, explanation?, imageUrl?, audioUrl?, videoUrl?, hint?, points?, difficulty? (1-5), order?, correctAnswer?, metadata?, options? (mảng).
- `CreateQuestionOptionDto`: content, imageUrl?, audioUrl?, isCorrect?, order?, explanation?.
- Update DTO: `PartialType`. Replace-all options nếu truyền `options[]`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold admin CRUD. Chấm điểm + user trả lời (UserAnswer) sẽ thuộc module sau (exercise-attempts hoặc gộp vào exercises).
