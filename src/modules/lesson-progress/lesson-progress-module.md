# Lesson Progress Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client-only module (luồng học của user).

## 1. Tổng quan Kiến trúc
- **Loại module:** Client-only.
- **Phụ thuộc:** PrismaService. Đọc/ghi cả `CourseEnrollment` (để tính lại % course).
- **Bảng DB chính:** `LessonProgress` (unique `[userId, lessonId]`).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `LessonProgress`. Đây là tiến độ cho **Lesson trong Course** (Lesson → Unit → Course). Khác với `UserGrammarProgress` (xem [grammar-progress](../grammar-progress/grammar-progress-module.md)).

## 3. Quy trình các luồng nghiệp vụ
**Endpoints client (5)** — đều yêu cầu đăng nhập:
- `GET /api/v1/lesson-progress` — list tiến độ của user (filter `courseId?`, `status?`).
- `GET /api/v1/lesson-progress/:lessonId` — tiến độ 1 lesson (`404` nếu chưa có).
- `POST /api/v1/lesson-progress/:lessonId/start` — bắt đầu học (idempotent: tạo `IN_PROGRESS` + `startedAt`, hoặc nâng từ `NOT_STARTED`; nếu đã học thì trả về nguyên trạng).
- `PATCH /api/v1/lesson-progress/:lessonId` — cập nhật giữa chừng. Body `{ timeSpent?, lastPosition? }`. `timeSpent` **cộng dồn**, `lastPosition` ghi đè (vị trí video). Upsert.
- `POST /api/v1/lesson-progress/:lessonId/complete` — hoàn thành. Body `{ score?, timeSpent? }`. Set `COMPLETED` + `completedAt`, `attempts++`, cập nhật `bestScore = max(cũ, score)`, rồi **tính lại % của `CourseEnrollment`**.

**Recompute % course** (`recomputeEnrollmentProgress`):
- Chạy sau mỗi lần `complete`. Tìm `courseId` qua `lesson.unit.courseId`.
- **Không auto-enroll:** nếu user chưa có `CourseEnrollment` cho course đó → bỏ qua (vẫn lưu lesson progress, vd lesson preview).
- `progress = round(completed / total * 100)` với `total` = số lesson `status=true, isDeleted=false` của course, `completed` = số LessonProgress của user có status ∈ `{COMPLETED, PASSED}`.
- Nếu `completed >= total` → enrollment `status=COMPLETED` + `completedAt`; ngược lại `IN_PROGRESS`. Luôn cập nhật `lastAccessedAt`, set `startedAt` nếu null.

## 4. Bảo mật & Authorization
- `userId` lấy từ `@CurrentUser()`. User chỉ thao tác trên tiến độ của chính mình.

## 5. DTOs và Validation
- `UpdateLessonProgressDto`: `timeSpent?` (≥0, cộng dồn), `lastPosition?` (≥0).
- `CompleteLessonDto`: `score?` (0-100), `timeSpent?` (≥0).
- `LessonProgressDto` (response) — khớp model.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Lưu ý:* lesson completion hiện chỉ set `COMPLETED` (không phân biệt `PASSED/FAILED` theo `passingScore` — dành cho luồng exercise/test sau). Chưa cộng XP/coin/streak (để dành Gamification).
