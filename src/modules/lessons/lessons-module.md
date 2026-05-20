# Lessons Module Specification (Sorano Backend)

Module quản lý Lesson — đơn vị học cuối cùng trong hierarchy Course → Unit → Lesson.

## 1. Tổng quan Kiến trúc

- **Loại module:** Case 2.
- **Phụ thuộc:** `PrismaService`.
- **Bảng DB chính:** `Lesson` (FK `Unit`), `LessonResource` (con — chưa có endpoint riêng).
- **Counter sync:** tạo/xoá lesson → cập nhật `Course.totalLessons` và `Course.durationMinutes` (đi qua `unit.courseId`).

## 2. Database Schema

```prisma
model Lesson {
  id           String     @id @default(uuid())
  unitId       String
  title        String
  slug         String
  description  String?
  type         LessonType                 // VIDEO/AUDIO/READING/.../FLASHCARD
  skill        SkillType  @default(MIXED)
  thumbnailUrl String?
  videoUrl     String?
  audioUrl     String?
  subtitleUrl  String?
  content      String?    @db.Text
  duration     Int        @default(0)     // seconds
  xpReward     Int        @default(10)
  coinReward   Int        @default(0)
  order        Int        @default(0)
  isPreview    Boolean    @default(false) // lesson preview/teaser (cho landing)
  isLocked     Boolean    @default(false)
  passingScore Int        @default(70)
  status    Boolean   @default(true)
  isDeleted Boolean   @default(false)
  ...
  @@unique([unitId, order])
  @@unique([unitId, slug])
}
```

Hai unique compound: `(unitId, order)` và `(unitId, slug)`. Service map P2002 → 409 với message phân biệt.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. List (client) — `GET /api/v1/lessons`

- Query: `unitId?`, `type?` (LessonType), `skill?` (SkillType), `page`, `limit`.
- Filter: `status=true && isDeleted=false`. Sort `[unitId asc, order asc]`.

### 3.2. Detail (client) — `GET /api/v1/lessons/:id`

- Include `lessonResources` sort theo `order`.
- TODO: chưa check enrollment — sau khi có module enrollments sẽ add guard ở đây để chặn truy cập lesson khi user chưa enroll course.

### 3.3. List (admin) — `GET /api/v1/admin/lessons`

KHÔNG filter `status` (admin xem hết).

### 3.4. Create — `POST /api/v1/admin/lessons`

- **Auth:** ADMIN.
- **Input:** `CreateLessonDto` — `unitId, title, slug, type, order` bắt buộc.
- **Transaction:**
  1. Validate `unitId` tồn tại + chưa soft-delete.
  2. `prisma.lesson.create`.
  3. `prisma.course.update` increment `totalLessons` (+1) và `durationMinutes` (+`ceil(duration/60)` nếu duration > 0).
- Bắt P2002 → 409.

### 3.5. Update — `PATCH /api/v1/admin/lessons/:id`

`PartialType(OmitType(CreateLessonDto, ['unitId']))` — không cho đổi unit. P2002 cho slug/order.

> **Lưu ý:** nếu đổi `duration` của lesson đã tồn tại, counter `Course.durationMinutes` KHÔNG được sync lại. Cần cron reconcile hoặc xử lý trong PATCH (chưa làm — TODO).

### 3.6. Soft delete — `DELETE /api/v1/admin/lessons/:id`

Transaction: set `isDeleted/deletedAt/status=false` + decrement `Course.totalLessons` và `durationMinutes`.

## 4. Bảo mật & Authorization

- `JwtAuthGuard` global. `LessonsAdminController` `@Roles(Role.ADMIN)`.

## 5. DTOs

| DTO | Field & rule |
| --- | --- |
| `CreateLessonDto` | `unitId` UUID; `title` ≤ 200; `slug` kebab-case ≤ 220; `type` enum LessonType; `order` int ≥ 0 |
| `UpdateLessonDto` | `PartialType(OmitType(CreateLessonDto, ['unitId']))` |
| `LessonDto` | Khớp Prisma |

## 6. Môi trường (.env)

Không có biến .env riêng.

---
*Ghi chú cho AI hỗ trợ sau này:*
- Khi PATCH `duration`, counter `Course.durationMinutes` lệch. Cần sửa: trong `update()` so sánh duration cũ vs mới rồi adjust delta. Hoặc thêm cron `reconcile-course-counters`.
- Khi cần endpoint riêng cho `LessonResource` (upload file đính kèm), tạo `lessons/lesson-resources.controller.ts` thay vì module mới.
- Lesson detail hiện chưa check enrollment. Sẽ thêm guard sau khi có CoursesEnrollment service. (Khi nào dự án thu phí thì revisit luôn `isPreview` để quyết định lesson nào public dù chưa enroll.)
