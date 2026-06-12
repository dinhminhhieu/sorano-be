# Enrollments Module Specification (Sorano Backend)

> **Trạng thái:** DONE — client-only module (luồng học của user). Không có admin controller.

## 1. Tổng quan Kiến trúc
- **Loại module:** Client-only (Case 2 nhưng không có admin controller — đăng ký khoá học là hành vi của user).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `CourseEnrollment` (unique `[userId, courseId]`). **Lưu ý: model này KHÔNG có soft delete** → huỷ đăng ký là hard delete.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `CourseEnrollment`. Counter `Course.enrollmentCount` được tăng/giảm trong cùng transaction khi enroll/unenroll.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints client (4)** — đều yêu cầu đăng nhập (`@ApiBearerAuth()`, không `@Roles`):
- `POST /api/v1/enrollments` — đăng ký 1 course. Body `{ courseId }`. Chỉ cho course đang published; `409 Conflict` nếu đã đăng ký. Tăng `enrollmentCount` (transaction).
- `GET /api/v1/enrollments` — danh sách enrollment của user (paginated, filter `status?`), kèm tóm tắt course.
- `GET /api/v1/enrollments/course/:courseId` — trạng thái đăng ký của user cho 1 course (`404` nếu chưa đăng ký).
- `DELETE /api/v1/enrollments/course/:courseId` — huỷ đăng ký (hard delete + giảm `enrollmentCount`).

**Tương tác chéo:** `CourseEnrollment.progress` (%) KHÔNG tự tính ở module này — được cập nhật bởi `lesson-progress` khi user complete lesson (xem [lesson-progress](../lesson-progress/lesson-progress-module.md)).

## 4. Bảo mật & Authorization
- Tất cả endpoint lấy `userId` từ `@CurrentUser()` — user chỉ thao tác trên enrollment của chính mình.

## 5. DTOs và Validation
- `CreateEnrollmentDto`: `courseId` (uuid).
- `EnrollmentDto` (response) + `EnrollmentCourseSummaryDto` (course tóm tắt: id, title, slug, thumbnailUrl, skill, totalLessons).

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Chưa làm:* phần thưởng (XP/coin) khi hoàn thành course — để dành module Gamification. Cấp certificate (`certificateUrl`) chưa có flow.
