# Levels Module Specification (Sorano Backend)

Tài liệu mô tả Module `Levels` — quản lý các bậc trình độ CEFR (A1..C2) và mapping sang TOEIC / IELTS. AI Assistant đọc file này thay vì scan code.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client read + Admin CRUD, chung 1 Service).
- **Phụ thuộc:** `PrismaService`.
- **Bảng DB chính:** `Level` (xem `prisma/schema.prisma`).
- **External services:** Không.

## 2. Database Schema

```prisma
model Level {
  id          String  @id @default(uuid())
  cefrLevel   String  @unique
  name        String
  description String?
  toeicScoreMin Int?
  toeicScoreMax Int?
  ieltsMin      Float?
  ieltsMax      Float?

  order     Int       @unique
  status    Boolean   @default(true)
  isDeleted Boolean   @default(false)
  deletedAt DateTime?
  createdBy String?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  users           User[]
  auditLogs       AuditLog[]
  courses         Course[]
  grammarLessons  GrammarLesson[]
  readingPassages ReadingPassage[]
  listeningTracks ListeningTrack[]
  tests           Test[]
}
```

Trường nghiệp vụ:
- `cefrLevel` **unique** — code CEFR (A1/A2/B1/B2/C1/C2). Service map P2002 → 409 Conflict.
- `order` **unique** — thứ tự hiển thị, cũng map 409 nếu trùng.
- `status: false` = ẩn khỏi client nhưng vẫn còn dữ liệu (publish gate).
- `isDeleted: true` = soft-deleted, không trả về cho client.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. List levels (client) — `GET /api/v1/levels`
- **Loại:** Client.
- **Auth:** JwtAuthGuard (mặc định, cần đăng nhập).
- **Input:** Không.
- **Bước 1:** `prisma.level.findMany` filter `status=true && isDeleted=false`, order `order asc`.
- **Output:** Mảng Level đầy đủ field.

### 3.2. Get level detail (client) — `GET /api/v1/levels/:id`
- **Loại:** Client.
- **Auth:** JwtAuthGuard.
- **Input:** `id` UUID (path).
- **Bước 1:** `prisma.level.findUnique({ where: { id } })`. Nếu null hoặc `isDeleted` → 404.
- **Output:** Level object.

### 3.3. List levels (admin) — `GET /api/v1/admin/levels`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** Query `page` (default 1), `limit` (default 20).
- **Bước 1:** `findMany` không filter (kể cả disabled / soft-deleted) + `count` parallel.
- **Output:** `{ data, total, page, limit }`.

### 3.4. Get level (admin) — `GET /api/v1/admin/levels/:id`
- Giống 3.2 nhưng dùng cho admin (chung handler `findById`).

### 3.5. Create level — `POST /api/v1/admin/levels`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `CreateLevelDto`.
- **Bước 1:** `prisma.level.create` với `createdBy = currentUser.id`.
- **Bước 2:** Bắt `Prisma.PrismaClientKnownRequestError` code `P2002` → throw `ConflictException` với tên field bị trùng.
- **Output:** Level vừa tạo.

### 3.6. Update level — `PATCH /api/v1/admin/levels/:id`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `id` (path) + `UpdateLevelDto` (PartialType).
- **Bước 1:** `findById` để đảm bảo tồn tại + chưa soft-delete.
- **Bước 2:** `prisma.level.update`. Bắt P2002 nếu user đổi `cefrLevel`/`order` trùng.
- **Output:** Level đã cập nhật.

### 3.7. Soft delete — `DELETE /api/v1/admin/levels/:id`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `id` (path).
- **Bước 1:** Set `isDeleted=true, deletedAt=now(), status=false`.
- **Output:** Level đã đánh dấu xoá.
- **Lưu ý:** KHÔNG dùng `prisma.level.delete()` — Level đang được FK từ nhiều bảng (User, Course, GrammarLesson, ReadingPassage, ListeningTrack, Test) với `onDelete: SetNull/Restrict`. Hard delete sẽ vỡ ràng buộc hoặc nullify hàng loạt FK.

## 4. Bảo mật & Authorization
- Toàn bộ controller dùng `@ApiBearerAuth()` → bắt buộc đăng nhập (global `JwtAuthGuard`).
- `LevelsAdminController` thêm `@Roles(Role.ADMIN)` ở class level.
- Không endpoint `@Public()`.

## 5. DTOs và Validation
- **`CreateLevelDto`** (dùng cho 3.5):
  - `cefrLevel`: string, max 10, trim.
  - `name`: string, max 100, trim.
  - `description?`: string.
  - `toeicScoreMin?` / `toeicScoreMax?`: int 0..990.
  - `ieltsMin?` / `ieltsMax?`: number 0..9.
  - `order`: int ≥ 0 (required).
- **`UpdateLevelDto`** (dùng cho 3.6): `PartialType(CreateLevelDto)` — tất cả field optional.

## 6. Môi trường (.env)
Không có biến .env riêng, dùng config chung.

---
*Ghi chú cho AI hỗ trợ sau này:* Khi seed Level, đảm bảo có đủ 6 bậc CEFR (A1..C2) với `order` 1..6 và tránh đụng unique constraint. Nếu hard-delete một Level sẽ phá vỡ FK ở các bảng content (Course/Test/...). Service đã chặn — luôn dùng soft delete.
