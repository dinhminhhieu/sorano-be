# Courses Module Specification (Sorano Backend)

Module quản lý khoá học — top của hierarchy `Course → Unit → Lesson`.

## 1. Tổng quan Kiến trúc

- **Loại module:** Case 2 (Client read + Admin CRUD).
- **Phụ thuộc:** `PrismaService`.
- **Bảng DB chính:** `Course` (FK `Level` optional, M-N `Topic` qua `CourseTopic`).
- **Counter denormalize:** `totalUnits`, `totalLessons`, `durationMinutes` — UnitsService và LessonsService TỰ increment/decrement trong transaction khi CRUD nested.

## 2. Database Schema

```prisma
model Course {
  id            String     @id @default(uuid())
  title         String
  slug          String     @unique
  subtitle      String?
  description   String?
  thumbnailUrl  String?
  coverImageUrl String?
  previewVideo  String?
  skill         SkillType  @default(MIXED)
  durationMinutes Int      @default(0)           // sync auto từ Lesson.duration
  totalUnits      Int      @default(0)           // sync auto
  totalLessons    Int      @default(0)           // sync auto
  difficulty      Int      @default(1)           // 1-5
  order           Int      @default(0)
  rating          Float    @default(0)
  reviewCount     Int      @default(0)
  enrollmentCount Int      @default(0)
  isPublished Boolean   @default(false)
  publishedAt DateTime?
  isFeatured  Boolean   @default(false)
  levelId String?
  status    Boolean   @default(true)
  isDeleted Boolean   @default(false)
  ...
}
```

## 3. Quy trình các luồng nghiệp vụ

### 3.1. List (client) — `GET /api/v1/courses`

- Query: `page`, `limit`, `search`, `levelId`, `skill` (SkillType), `isFeatured`.
- Filter: `isPublished=true && status=true && isDeleted=false`.
- Sort: `[isFeatured desc, order asc, createdAt desc]`.

### 3.2. Detail by slug (client) — `GET /api/v1/courses/slug/:slug`

- Include `units` (active) → `lessons` (active, select preview fields). Lesson detail content KHÔNG kèm — phải gọi `GET /lessons/:id`.
- 404 nếu course `isDeleted` hoặc chưa `isPublished`.

### 3.3. Detail by ID (client) — `GET /api/v1/courses/:id`

Same as findById, không include nested.

### 3.4. List (admin) — `GET /api/v1/admin/courses`

Filter KHÔNG có `isPublished` (admin thấy hết draft).

### 3.5. Get / Create / Update / Delete (admin)

- `POST /admin/courses` — `CreateCourseDto`. Nếu `isPublished=true` → set `publishedAt=now`.
- `PATCH /admin/courses/:id` — `UpdateCourseDto`. Flip `isPublished true→false` clear `publishedAt`.
- `DELETE /admin/courses/:id` — soft delete + `isPublished=false`.

## 4. Bảo mật & Authorization

- `JwtAuthGuard` global, `CoursesAdminController` thêm `@Roles(Role.ADMIN)`.

## 5. DTOs

| DTO | Field & rule |
| --- | --- |
| `CreateCourseDto` | `title` ≤ 200; `slug` kebab-case ≤ 220 unique; `skill` enum SkillType; `difficulty` 1-5; `levelId` UUID? |
| `UpdateCourseDto` | `PartialType(CreateCourseDto)` |
| `CourseDto` | Khớp Prisma |

## 6. Môi trường (.env)

Không có biến .env riêng.

---
*Lưu ý:* Counter `totalUnits/totalLessons/durationMinutes` được duy trì bởi Units/Lessons service trong transaction. Đừng sửa tay trực tiếp ở Course service — sẽ lệch. Khi có drift (vd sau migration manual), nên có cron `reconcile-counters` chạy đếm lại.
