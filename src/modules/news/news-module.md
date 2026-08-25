# News Module Specification (Sorano Backend)

> **Trạng thái:** DONE — admin CRUD + client read (tin active, đã publish). Nội dung `content` là HTML (admin soạn Tiptap). Mục "Tin tức" ở Home app mobile.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 — Client + Admin dùng chung 1 `NewsService`.
- **Phụ thuộc:** PrismaService, CacheService (Redis).
- **Bảng DB chính:** `News`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `News`
(title, summary, content @db.Text HTML, imageUrl, category, author, isActive,
publishedAt, viewCount, + isDeleted/deletedAt/createdBy). Index: `(isActive,isDeleted)`, `category`, `publishedAt`.

## 3. Quy trình các luồng nghiệp vụ
**Endpoints admin (5) — `@Roles(Role.ADMIN)`:**
- `GET /api/v1/admin/news` — list paginated, filter `search` (title/summary) / `category` / `isActive`.
- `GET /api/v1/admin/news/:id` — chi tiết.
- `POST /api/v1/admin/news` — tạo mới.
- `PATCH /api/v1/admin/news/:id` — update.
- `DELETE /api/v1/admin/news/:id` — soft delete (`isDeleted=true`, `isActive=false`).

**Endpoints client (2) — tất cả `@Public()`:**
- `GET /api/v1/news?category=...` — tin đang hiển thị: `isActive` + chưa xoá + `publishedAt <= now`. Sort `publishedAt` desc. Trả **mảng** (không phân trang), tối đa `CLIENT_LIMIT=50`. Cache 60s.
- `GET /api/v1/news/:id` — chi tiết 1 tin (chỉ khi đang hiển thị). Mỗi lượt gọi **+1 `viewCount`**.

## 4. Bảo mật & Authorization
- Admin endpoint: `@Roles(Role.ADMIN)`.
- Client endpoint: `@Public()` (tin hiển thị cả trước khi login).

## 5. DTOs và Validation
- `CreateNewsDto`: title, summary, content (HTML), imageUrl, category, author (đều required); publishedAt? (ISO, mặc định now), isActive?.
- `UpdateNewsDto`: `PartialType(CreateNewsDto)`.

## 6. Môi trường (.env)
Không có biến .env riêng.

## 7. Client (app mobile)
`soranoApp` tiêu thụ `GET /news` + `GET /news/:id`; type `TNews` khớp `NewsDto`
(client chỉ dùng id/title/summary/content/imageUrl/category/author/publishedAt).
Seed 6 bài mẫu trong `prisma/seed.ts` (`seedNews`, id UUID cố định).

---
*Ghi chú:* `findActiveById` tăng `viewCount` mỗi lượt xem (không cache detail).
Danh sách client cache ngắn 60s vì phụ thuộc `publishedAt <= now` (lên lịch).
