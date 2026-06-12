# Grammar Progress Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client-only module (luồng học của user).

## 1. Tổng quan Kiến trúc
- **Loại module:** Client-only.
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `UserGrammarProgress` (unique `[userId, lessonId]`, lessonId trỏ `GrammarLesson`).

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `UserGrammarProgress`. **GrammarLesson là standalone** (thuộc `GrammarCategory`, KHÔNG nằm trong Course/Unit) → tiến độ này **không** ảnh hưởng `CourseEnrollment.progress`. Model không có `timeSpent`/`lastPosition`/`startedAt` (gọn hơn `LessonProgress`).

## 3. Quy trình các luồng nghiệp vụ
**Endpoints client (4)** — đều yêu cầu đăng nhập:
- `GET /api/v1/grammar-progress` — list tiến độ ngữ pháp (filter `status?`).
- `GET /api/v1/grammar-progress/:lessonId` — tiến độ 1 bài (`404` nếu chưa có).
- `POST /api/v1/grammar-progress/:lessonId/start` — bắt đầu (tạo `IN_PROGRESS`, hoặc nâng từ `NOT_STARTED`).
- `POST /api/v1/grammar-progress/:lessonId/complete` — hoàn thành. Body `{ score? }`. Set `COMPLETED` + `completedAt`, `attempts++`, `bestScore = max(cũ, score)`.

## 4. Bảo mật & Authorization
- `userId` lấy từ `@CurrentUser()`.

## 5. DTOs và Validation
- `CompleteGrammarProgressDto`: `score?` (0-100).
- `GrammarProgressDto` (response) — khớp model.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Lưu ý:* chưa cộng XP/coin (GrammarLesson có `xpReward`) — để dành module Gamification.
