# Test Attempts Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client-only module (user thi + chấm điểm + quy đổi + aggregate). Phần phức tạp nhất của luồng học.

## 1. Tổng quan Kiến trúc
- **Loại module:** Client-only.
- **Phụ thuộc:** PrismaService; shared grader `src/common/grading/question-grading.ts`; đọc Writing/Audio submission + GradingSession để finalize.
- **Bảng DB chính:** `TestAttempt`, `TestSectionResult`, `UserAnswer`. Tạo `WritingSubmission`/`AudioSubmission` cho câu tự luận.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — `TestAttempt`, `TestSection`, `TestSectionResult`, `SectionConversionTable`/`Rule`, `OverallAggregationRule`, `RubricVersion`. `UserAnswer` ở đây luôn set `testAttemptId`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints client (4)** — đều yêu cầu đăng nhập:
- `POST /api/v1/test-attempts/start` — body `{ testId }`. Tạo (hoặc tái dùng) attempt `IN_PROGRESS`, set `expiresAt = now + durationMinutes`, check `attemptLimit`. Trả `{ attempt, test, sections[] }` với câu hỏi **đã khử đáp án**.
- `POST /api/v1/test-attempts/:id/submit` — body `{ timeSpent?, answers: [{ questionId, selectedOptionIds?, answerText?, audioUrl?, transcript?, duration?, metadata?, timeSpent? }] }`. Xem **Scoring** bên dưới.
- `GET /api/v1/test-attempts` — list lượt thi (filter `testId?`, `status?`).
- `GET /api/v1/test-attempts/:id` — chi tiết + `sectionResults`. **Lazy finalize**: nếu đang `SUBMITTED` và mọi bài tự luận đã chấm → tự chuyển `GRADED`.

### Scoring (2 cơ chế theo `TestSection.scoringMode`)
**AUTO_CONVERSION** (trắc nghiệm L/R) — chấm & quy đổi NGAY tại submit:
- Chấm khách quan từng câu (dùng shared `gradeQuestion`), lưu `UserAnswer`, tính `correctCount` / điểm thô.
- Quy đổi qua `conversionTable`: tìm rule `rawMin ≤ correctCount ≤ rawMax` → `resultValue`.
  - `resultType = NUMBER|BAND` → `TestSectionResult.score = parseFloat(resultValue)`, `maxScore` = giá trị numeric lớn nhất trong bảng.
  - `resultType = CEFR_LEVEL` hoặc không có bảng → giữ **điểm thô** (score = tổng points, maxScore = tổng points auto-graded).

**RUBRIC_BASED** (tự luận S/W) — KHÔNG chấm ngay:
- Câu `ESSAY` → tạo `WritingSubmission`; câu `SPEAKING_REPEAT/SPEAKING_FREE/PRONUNCIATION` (có `audioUrl`) → tạo `AudioSubmission`. Cả 2 link `testAttemptId` + tạo `UserAnswer` link submission. Chưa tạo `TestSectionResult`.

**State machine:**
- Có ít nhất 1 submission tự luận chờ chấm → `status = SUBMITTED`.
- Không có câu tự luận → finalize ngay → `GRADED` + aggregate.
- `SUBMITTED → GRADED` (lazy, trong `GET :id`): khi **mọi** submission của attempt có 1 `GradingSession` **primary** (`isPrimary=true`, `overallScore != null`). Khi đó: mỗi rubric section → `TestSectionResult.score = avg(overallScore các câu)`, `maxScore = max lý thuyết của rubric version`; rồi aggregate tổng.

### Overall aggregation (`OverallAggregationRule.method`, gộp `TestSectionResult.score`)
- `SUM` (TOEIC) → `scaledScore = Σ section.score`.
- `AVG` → trung bình; `AVG_ROUND_IELTS` → trung bình rồi làm tròn 0.5.
- `MAX` → section cao nhất.
- `CEFR_FROM_RAW` (placement) → `levelResult` từ `config.thresholds: [{ minRaw, level }]` (chọn level có `minRaw` lớn nhất ≤ tổng correctCount). `scaledScore = null`.
- Không có rule → mặc định `scaledScore = Σ section.score`.
- `attempt.score` = % điểm thô (Σ điểm đạt / Σ điểm thô auto-graded); `isPassed = score ≥ test.passingScore`.

## 4. Bảo mật & Authorization
- `userId` từ `@CurrentUser()`; mọi thao tác check `attempt.userId`. Đáp án đúng không lộ ở `start`.

## 5. DTOs và Validation
- `StartTestAttemptDto`, `SubmitTestAttemptDto` + `SubmitTestAnswerDto`.
- Response: `TestPlayDto` (start), `TestAttemptResultDto` + `TestSectionResultDto` (submit/detail), `TestAttemptDto` (list).

## 6. Môi trường (.env)
Không có biến .env riêng.

---
## Hạn chế & giả định đã biết (cần validate với dữ liệu thật)
- **`CUSTOM` aggregation** chưa hỗ trợ (không có engine formula) → `scaledScore = null`.
- **`CEFR_FROM_RAW`** giả định `config = { thresholds: [{ minRaw: number, level: string }] }` — chuẩn hoá format này khi seed.
- **Rubric section score = trung bình** overallScore các câu trong section (chưa áp trọng số kiểu IELTS Task 1/Task 2).
- **`metadata` bị ẩn toàn bộ** khi `start` (tránh lộ đáp án) → MATCHING/DRAG_DROP có thể thiếu data render.
- **Finalize là lazy on-read** (`GET :id`) — KHÔNG hook vào module `grading-sessions`. Nếu cần cập nhật tức thì khi teacher chấm xong, có thể gọi `TestAttemptsService.findById` hoặc thêm hook sau.
- Chưa trừ coin/`TestUnlock` khi `unlockCost`/`isFree=false`; chưa cộng XP. Để dành Economy/Gamification.
- Chưa enforce `expiresAt` (hết giờ tự nộp) — mới lưu mốc, chưa có job auto-submit.
