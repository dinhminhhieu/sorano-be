# Units Module Specification (Sorano Backend)

Module quản lý Unit — section trong Course chứa các Lesson.

## 1. Tổng quan Kiến trúc

- **Loại module:** Case 2.
- **Phụ thuộc:** `PrismaService`.
- **Bảng DB chính:** `Unit` (FK `Course`).
- **Counter sync:** tạo unit → `Course.totalUnits += 1`; soft-delete → `-= 1`. Trong cùng transaction.

## 2. Database Schema

```prisma
model Unit {
  id          String  @id @default(uuid())
  courseId    String
  title       String
  description String?
  imageUrl    String?
  order       Int     @default(0)
  isLocked    Boolean @default(false)
  status    Boolean   @default(true)
  isDeleted Boolean   @default(false)
  ...
  @@unique([courseId, order])
}
```

Unique `(courseId, order)` — service map P2002 → 409.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. List — `GET /api/v1/units` / `GET /api/v1/admin/units`

- Query: `courseId?`, `page`, `limit`.
- Filter: `isDeleted=false` (cả client và admin — admin không phân biệt soft-delete trong list này vì soft-deleted unit thường không cần xem).
- Sort: `[courseId asc, order asc]`.

### 3.2. Detail — `GET /:id`

404 nếu `isDeleted`.

### 3.3. Create — `POST /api/v1/admin/units`

- **Auth:** ADMIN.
- **Input:** `CreateUnitDto` (`courseId`, `title`, `order` required).
- **Transaction:**
  1. Validate `courseId` tồn tại.
  2. `prisma.unit.create`.
  3. `prisma.course.update` increment `totalUnits`.
- Bắt P2002 (`courseId+order` trùng) → 409.

### 3.4. Update — `PATCH /api/v1/admin/units/:id`

- Body `UpdateUnitDto` — KHÔNG cho đổi `courseId` (omit).
- Đổi `order` → có thể clash P2002.

### 3.5. Soft delete — `DELETE /api/v1/admin/units/:id`

Transaction: set `isDeleted/deletedAt/status=false` + decrement `Course.totalUnits`.

> Lưu ý: lesson con của unit này KHÔNG tự cascade. Best practice: xoá lessons trước, hoặc reconcile sau. Hiện service chưa enforce.

## 4. Bảo mật & Authorization

- `JwtAuthGuard` global. `UnitsAdminController` `@Roles(Role.ADMIN)`.

## 5. DTOs

| DTO | Field & rule |
| --- | --- |
| `CreateUnitDto` | `courseId` UUID; `title` ≤ 200; `order` int ≥ 0 |
| `UpdateUnitDto` | `PartialType(OmitType(CreateUnitDto, ['courseId']))` |
| `UnitDto` | Khớp Prisma |

## 6. Môi trường (.env)

Không có biến .env riêng.
