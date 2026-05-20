# Media Module Specification (Sorano Backend)

Tài liệu mô tả Module `Media` — upload file lên Cloudinary và quản lý record trong bảng `Media`. AI Assistant đọc file này thay vì scan code.

## 1. Tổng quan Kiến trúc

- **Loại module:** Case 2 (mọi user đăng nhập đều có thể upload; xoá thì owner/admin).
- **Phụ thuộc:** `PrismaService`, `ConfigService`, `CLOUDINARY` provider (Cloudinary v2 SDK).
- **Bảng DB chính:** `Media`.
- **External services:** Cloudinary (image/video/audio/raw storage).
- **Limit:** 25MB/file (constant `MAX_FILE_SIZE` trong service).

## 2. Database Schema

```prisma
model Media {
  id           String    @id @default(uuid())
  url          String    // secure_url của Cloudinary
  thumbnailUrl String?   // derived transform 300x300 cho image
  type         MediaType // IMAGE/AUDIO/VIDEO/DOCUMENT/SUBTITLE
  filename     String?   // tên file gốc client gửi lên
  mimeType     String?
  size         Int?      // bytes
  width        Int?      // cho image/video
  height       Int?
  duration     Int?      // giây (audio/video)
  storage      String?   // luôn là "cloudinary" ở module này
  bucket       String?   // = CLOUDINARY_FOLDER
  path         String?   // public_id của Cloudinary, dùng để destroy
  metadata     Json?     // { format, resourceType }
  uploadedById String?
  uploadedBy   User?     @relation(...)
  createdAt    DateTime  @default(now())
  isDeleted    Boolean   @default(false)
  deletedAt    DateTime?
}
```

Lưu ý:
- `path` (Cloudinary public_id) BẮT BUỘC giữ để có thể xoá đúng file trên Cloudinary sau này.
- Soft delete chỉ ở DB; Cloudinary file đã xoá hard trong `remove()`.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. Upload — `POST /api/v1/media/upload`

- **Loại:** Authenticated (mọi role).
- **Auth:** `JwtAuthGuard` (global).
- **Content-Type:** `multipart/form-data`.
- **Input (`UploadMediaDto`):**
  - `file` (binary, required) — file upload.
  - `type?` (`MediaType` enum) — optional override. Mặc định suy luận từ `mimetype`.
  - `folder?` (string) — subfolder, ghép thành `<CLOUDINARY_FOLDER>/<folder>`.
- **Bước 1:** `FileInterceptor('file')` + `ParseFilePipeBuilder` đảm bảo file tồn tại + ≤ 25MB.
- **Bước 2:** Suy luận `MediaType` từ MIME (`image/* → IMAGE`, `audio/* → AUDIO`, ...).
- **Bước 3:** `cloudinary.uploader.upload_stream` với `resource_type` tương ứng (`image | video | raw`). Audio dùng `video` resource type (Cloudinary convention).
- **Bước 4:** Tạo thumbnail URL (chỉ cho IMAGE) bằng transform `/upload/w_300,h_300,c_fill,q_auto,f_auto/`.
- **Bước 5:** `prisma.media.create` với url, thumbnailUrl, type, filename, mimeType, size, width, height, duration, storage='cloudinary', bucket, path (public_id), metadata, uploadedById.
- **Output:** `MediaDto` đầy đủ.

## 4. Bảo mật & Authorization

- Endpoint cần đăng nhập (`@ApiBearerAuth()` + `JwtAuthGuard` global).
- Upload: bất kỳ user nào (USER role cũng được).
- Cloudinary credentials chỉ tồn tại trong process (Joi validate ở startup) — KHÔNG expose ra client.

## 5. DTOs và Validation

| DTO | Endpoint | Field & rule |
| --- | --- | --- |
| `UploadMediaDto` | 3.1 | `file` binary required; `type?` enum `MediaType`; `folder?` string max 100 |
| `MediaDto` | 3.1 (response) | Khớp Prisma `Media`; `type` enum `MediaType` |

## 6. Môi trường (.env)

| Var | Mục đích | Default |
| --- | --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Cloud name của account Cloudinary | — (bắt buộc) |
| `CLOUDINARY_API_KEY` | API Key | — (bắt buộc) |
| `CLOUDINARY_API_SECRET` | API Secret (KHÔNG commit) | — (bắt buộc) |
| `CLOUDINARY_FOLDER` | Root folder cho mọi upload | `sorano` |

---
*Ghi chú cho AI hỗ trợ sau này:*
- Khi muốn dùng `Media` ở module khác (vd lưu avatar User), gọi `MediaService.upload()` qua DI rồi gán `Media.id` hoặc `Media.url` vào field tương ứng. KHÔNG tự gọi Cloudinary SDK ở chỗ khác.
- Nếu thêm 1 module mới cần upload với rule riêng (vd avatars: chỉ image, ≤ 2MB), thêm wrapper method ở `MediaService` (vd `uploadAvatar`) thay vì duplicate logic.
- Cloudinary free tier: 25GB storage + 25GB bandwidth/tháng. Track bằng dashboard Cloudinary, không có audit ở app.
