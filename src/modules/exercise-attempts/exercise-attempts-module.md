# Exercise Attempts Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client-only module (user làm bài tập + chấm tự động).

## 1. Tổng quan Kiến trúc
- **Loại module:** Client-only.
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `ExerciseAttempt` + `UserAnswer`. Đọc `Exercise` / `Question` / `QuestionOption`.
- **Self-contained:** `start` trả về luôn nội dung exercise (đã khử đáp án) nên KHÔNG cần client controller cho `exercises`/`questions`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — `ExerciseAttempt`, `UserAnswer`, `Question`, `QuestionOption`. `UserAnswer` ở đây luôn set `exerciseAttemptId` (không phải `testAttemptId`).

## 3. Quy trình các luồng nghiệp vụ
**Endpoints client (4)** — đều yêu cầu đăng nhập:
- `POST /api/v1/exercise-attempts/start` — body `{ exerciseId }`. Tạo attempt `IN_PROGRESS` (hoặc **tái sử dụng** attempt IN_PROGRESS đang có), trả `{ attempt, exercise, questions[] }`. **Questions đã khử đáp án** (ẩn `correctAnswer`, `explanation`, `metadata`, `option.isCorrect`).
- `POST /api/v1/exercise-attempts/:id/submit` — body `{ timeSpent?, answers: [{ questionId, selectedOptionIds?, answerText?, metadata?, timeSpent? }] }`. Chấm tự động, lưu `UserAnswer`, set attempt `GRADED`, trả `{ attempt, answers[] }` (mở khoá đáp án đúng + explanation). `400` nếu attempt đã nộp; `404` nếu không phải của user.
- `GET /api/v1/exercise-attempts` — list lượt làm của user (filter `exerciseId?`, `status?`).
- `GET /api/v1/exercise-attempts/:id` — chi tiết kết quả (mở khoá đáp án đúng).

### Logic chấm điểm (`gradeQuestion`)
- **Tự chấm (auto-graded):**
  - *Option-based* (MULTIPLE_CHOICE, MULTIPLE_SELECT, TRUE_FALSE, IMAGE_CHOICE, LISTENING_CHOICE): so khớp **tập** `selectedOptionIds` với tập option `isCorrect=true` (phải bằng nhau hoàn toàn).
  - *Text-based* (FILL_BLANK, SHORT_ANSWER, LISTENING_FILL, WORD_ARRANGEMENT): normalize (trim + lowercase + gộp khoảng trắng) rồi so với `correctAnswer` **và** `metadata.acceptedAnswers[]`.
  - TRUE_FALSE fallback: có option đúng → chấm option; không thì chấm text theo `correctAnswer`.
- **KHÔNG tự chấm** (`autoGraded=false`, 0 điểm, **không** tính vào `maxScore`): MATCHING, ORDERING, DRAG_DROP, ESSAY, SPEAKING_REPEAT, SPEAKING_FREE, PRONUNCIATION. Câu thiếu đáp án-key cũng coi như không chấm được.
- **Điểm:** `maxScore` = tổng `points` các câu auto-graded; `score%` = round(điểm đạt / maxScore × 100); `isPassed` = `score >= exercise.passingScore`. `totalCount` = tổng số câu; `correctCount` = số câu đúng.
- Câu bỏ trống nhưng gradable → tính vào `maxScore` (0 điểm). Chỉ tạo `UserAnswer` cho câu user có trả lời.

## 4. Bảo mật & Authorization
- `userId` từ `@CurrentUser()`. Mọi thao tác kiểm tra `attempt.userId === user.id`.
- Đáp án đúng chỉ lộ ra ở `submit`/`GET :id` (sau khi nộp), không lộ ở `start`.

## 5. DTOs và Validation
- `StartExerciseAttemptDto`, `SubmitExerciseAttemptDto` + `SubmitAnswerDto`.
- Response: `ExercisePlayDto` (start), `ExerciseAttemptResultDto` + `GradedAnswerDto` (submit/detail), `ExerciseAttemptDto` (list).

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Hạn chế đã biết (để dành phase sau):*
- `metadata` bị **ẩn toàn bộ** khi `start` để tránh lộ đáp án → câu MATCHING/DRAG_DROP có thể thiếu data render. Cần sanitize theo type nếu muốn hỗ trợ đầy đủ.
- Câu tự luận (ESSAY/SPEAKING) chưa tạo `WritingSubmission`/`AudioSubmission` + chấm rubric — sẽ làm ở luồng Test/Grading.
- Chưa cộng XP/coin khi pass (Exercise có `xpReward`) — để dành Gamification.
- Unlimited attempts (Exercise không có `attemptLimit`).
