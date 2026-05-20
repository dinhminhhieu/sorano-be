# Topics Module Specification (Sorano Backend)

Tài liệu mô tả Module `Topics` — quản lý chủ đề nội dung (du lịch, công sở, IT...) dùng chung cho Vocabulary, GrammarLesson, ReadingPassage, ListeningTrack, Course. AI Assistant đọc file này thay vì scan code.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client read + Admin CRUD, chung 1 Service).
- **Phụ thuộc:** `PrismaService`.
- **Bảng DB chính:** `Topic` (xem `prisma/schema.prisma`).
- **External services:** Không.

## 2. Database Schema

```prisma
model Topic {
  id          String    @id @default(uuid())
  name        String    @unique
  imageUrl    String    @default("")
  slug        String    @unique
  description String?
  order       Int       @default(0)
  status      Boolean   @default(true)
  deletedAt   DateTime?
  isDeleted   Boolean   @default(false)
  createdBy   String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  vocabularies    Vocabulary[]
  courses         CourseTopic[]
  grammarLessons  GrammarLesson[]
  readingPassages ReadingPassage[]
  listeningTracks ListeningTrack[]
}
```

Trường nghiệp vụ:
- `name` **unique** và `slug` **unique** — service map P2002 → 409 Conflict.
- `slug` được validate kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`), tự lowercase khi nhận input.
- `status: false` = ẩn khỏi client.
- `isDeleted: true` = soft-deleted.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. List topics (client) — `GET /api/v1/topics`
- **Loại:** Client.
- **Auth:** JwtAuthGuard.
- **Input:** Không.
- **Bước 1:** `findMany` filter `status=true && isDeleted=false`, sort `[order asc, name asc]`.
- **Output:** Mảng Topic.

### 3.2. Get topic by slug (client) — `GET /api/v1/topics/slug/:slug`
- **Loại:** Client.
- **Auth:** JwtAuthGuard.
- **Input:** `slug` (path).
- **Bước 1:** `findUnique({ where: { slug } })`. Null hoặc `isDeleted` → 404.
- **Output:** Topic.

### 3.3. Get topic by ID (client) — `GET /api/v1/topics/:id`
- **Loại:** Client.
- **Auth:** JwtAuthGuard.
- **Input:** `id` UUID (path, `ParseUUIDPipe`).
- **Bước 1:** `findUnique({ where: { id } })`. Null hoặc `isDeleted` → 404.
- **Output:** Topic.

### 3.4. List topics (admin) — `GET /api/v1/admin/topics`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** Query `page` (default 1), `limit` (default 20), `search?` (insensitive contains trên `name`/`slug`).
- **Bước 1:** `findMany` + `count` parallel với filter search nếu có.
- **Output:** `{ data, total, page, limit }`.

### 3.5. Get topic (admin) — `GET /api/v1/admin/topics/:id`
- Chung handler `findById` với 3.3.

### 3.6. Create topic — `POST /api/v1/admin/topics`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `CreateTopicDto`.
- **Bước 1:** `prisma.topic.create` với `createdBy = currentUser.id`.
- **Bước 2:** Bắt P2002 → `ConflictException` (trùng `name` hoặc `slug`).
- **Output:** Topic vừa tạo.

### 3.7. Update topic — `PATCH /api/v1/admin/topics/:id`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `id` (path) + `UpdateTopicDto`.
- **Bước 1:** `findById` để xác minh tồn tại.
- **Bước 2:** `prisma.topic.update`. Bắt P2002 nếu user đổi `name`/`slug` trùng.
- **Output:** Topic đã cập nhật.

### 3.8. Soft delete — `DELETE /api/v1/admin/topics/:id`
- **Loại:** Admin.
- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `id` (path).
- **Bước 1:** Set `isDeleted=true, deletedAt=now(), status=false`.
- **Output:** Topic đã đánh dấu xoá.
- **Lưu ý:** Hard delete sẽ cascade xoá toàn bộ `Vocabulary` (FK `Restrict`/`Cascade` tuỳ relation) và làm null FK trên Grammar/Reading/Listening. Luôn dùng soft delete.

## 4. Bảo mật & Authorization
- Toàn bộ controller `@ApiBearerAuth()` → cần đăng nhập.
- `TopicsAdminController` thêm `@Roles(Role.ADMIN)`.
- Không endpoint `@Public()`.

## 5. DTOs và Validation
- **`CreateTopicDto`** (cho 3.6):
  - `name`: string, max 100, trim.
  - `slug`: string, max 120, regex kebab-case, auto-lowercase.
  - `imageUrl?`: URL hợp lệ (thường là URL Cloudinary trả về từ `POST /media/upload`).
  - `description?`: string.
  - `order?`: int ≥ 0 (default 0 từ schema).
- **`UpdateTopicDto`** (cho 3.7): `PartialType(CreateTopicDto)`.

## 6. Môi trường (.env)
Không có biến .env riêng, dùng config chung.

---
*Ghi chú cho AI hỗ trợ sau này:* `slug` được dùng làm public URL key — đừng đổi slug của topic đã publish trừ khi user yêu cầu, vì sẽ vỡ link cũ. Khi đổi, cân nhắc thêm redirect ở layer khác.
