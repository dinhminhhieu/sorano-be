# Emails Admin Module Specification (Sorano Backend)

Tài liệu mô tả khu vực **Email** trong Admin: gửi email hàng loạt, xem lịch sử, và quản lý mẫu email (Email Templates). Đọc file này thay vì scan code để tiết kiệm token.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 1 (Admin-only) — nằm trong `src/modules/admin/`, không tạo module riêng. Đăng ký trong `AdminModule`.
- **Controllers / Services:**
  - `BulkEmailAdminController` + `BulkEmailService` — gửi email + lịch sử (`admin/emails/*`).
  - `EmailTemplatesAdminController` + `EmailTemplatesService` — CRUD mẫu email (`admin/email-templates/*`).
- **Phụ thuộc:** `PrismaService`, `MailService` (Nodemailer, đã `exports` ở `MailModule` — `AdminModule` import sẵn).
- **Bảng DB chính:** `EmailLog`, `EmailTemplate`, đọc `User` (resolve recipients).
- **External services:** SMTP qua Nodemailer (`MailService.sendCustomEmail`).
- **Giới hạn đã biết:** gửi chạy **đồng bộ trong vòng lặp** (không có queue/BullMQ). Segment lớn (ALL_USERS) có thể chậm / rủi ro timeout — chấp nhận theo "Simplicity First". Nếu cần async, thêm BullMQ sau.

## 2. Database Schema

```prisma
model EmailLog {
  id              String      @id @default(uuid())
  batchId         String // group emails từ cùng 1 lần gửi
  recipientUserId String? // null khi gửi tới email nhập tay (không gắn user nào)
  recipientEmail  String // snapshot tại thời điểm gửi
  subject         String
  body            String      @db.Text
  status          EmailStatus // SENT | FAILED
  errorMessage    String?
  sentByAdminId   String
  createdAt       DateTime    @default(now())

  recipient   User? @relation("EmailRecipient", fields: [recipientUserId], references: [id], onDelete: Cascade)
  sentByAdmin User  @relation("EmailSender", fields: [sentByAdminId], references: [id], onDelete: Restrict)

  @@index([batchId])
  @@index([recipientUserId])
  @@index([sentByAdminId])
  @@index([status])
  @@index([createdAt])
}

model EmailTemplate {
  id          String    @id @default(uuid())
  name        String
  subject     String
  body        String    @db.Text // HTML từ rich text editor
  description String?
  isActive    Boolean   @default(true)
  createdBy   String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?
  isDeleted   Boolean   @default(false)

  @@index([isActive, isDeleted])
  @@index([createdAt])
}

enum EmailStatus {
  SENT
  FAILED
}
```

Ghi chú: `recipientUserId` **nullable** để log được email nhập tay (target=EMAILS). 1 lần POST `send` = 1 `batchId`; query lại logs theo `batchId` để xem kết quả của lần gửi đó.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. Gửi email hàng loạt — `POST /api/v1/admin/emails/send`
- **Loại:** Admin. **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `SendBulkEmailDto` — `target`, recipients tuỳ target, `subject`, `htmlBody`.
- **Bước 1:** `resolveRecipients(dto)` theo `target`:
  - `EMAILS` → dùng `dto.emails` (dedupe + lowercase), `recipientUserId = null`.
  - `USER_IDS` → `dto.userIds`, lọc user `isActive && !isDeleted`.
  - `ROLE` → mọi user active có `role = dto.role`.
  - `LEVEL` → mọi user active có `levelId = dto.levelId`.
  - `ALL_USERS` → mọi user active.
- **Bước 2:** rỗng → `400 Không có recipient nào để gửi`.
- **Bước 3:** sinh `batchId`, loop từng recipient: `MailService.sendCustomEmail` → tạo `EmailLog` (SENT/FAILED + errorMessage nếu lỗi).
- **Output:** `{ batchId, total, sent, failed }` (`SendBulkEmailResultDto`).

### 3.2. Lịch sử email — `GET /api/v1/admin/emails/logs`
- **Loại:** Admin. **Auth:** `@Roles(Role.ADMIN)`.
- **Query:** `page`, `limit` (default 50), `batchId?`, `recipientUserId?`, `status?` (SENT|FAILED).
- **Output:** paginated `{ items: EmailLogDto[], meta }`, sort `createdAt desc`.

### 3.3. Danh sách mẫu email — `GET /api/v1/admin/email-templates`
- **Auth:** `@Roles(Role.ADMIN)`. **Query:** `page`, `limit` (default 20), `search?` (name/subject), `isActive?`.
- Lọc `isDeleted=false`. **Output:** paginated `{ items: EmailTemplateDto[], meta }`.

### 3.4. Chi tiết mẫu — `GET /api/v1/admin/email-templates/:id`
- 404 `Mẫu email không tồn tại` nếu không có / đã soft delete. **Output:** `EmailTemplateDto`.

### 3.5. Tạo mẫu — `POST /api/v1/admin/email-templates`
- **Input:** `CreateEmailTemplateDto` (`name`, `subject`, `body` HTML, `description?`, `isActive?`). `createdBy = admin.id`. **Output:** `EmailTemplateDto` (201).

### 3.6. Cập nhật mẫu — `PATCH /api/v1/admin/email-templates/:id`
- **Input:** `UpdateEmailTemplateDto` (PartialType). **Output:** `EmailTemplateDto`.

### 3.7. Xoá mẫu (soft delete) — `DELETE /api/v1/admin/email-templates/:id`
- Set `isDeleted=true, deletedAt=now(), isActive=false`. **Output:** `EmailTemplateDto`.

### 3.8. Liên quan — chọn người nhận (combobox)
- Dùng `GET /api/v1/admin/users?page&limit&search` (đã bổ sung `search` lọc theo `email`/`displayName`) để FE load danh sách user phân trang cho `target=USER_IDS`.

## 4. Bảo mật & Authorization
- Toàn bộ controller: `@ApiBearerAuth()` + `@Roles(Role.ADMIN)`.
- Audit log tự động ghi qua `AuditLogInterceptor` global cho mọi request admin thành công.

## 5. DTOs và Validation
- **`SendBulkEmailDto`** (`dto/bulk-email/send-bulk-email.dto.ts`):
  - `target: EmailTargetType` (`EMAILS|USER_IDS|ROLE|LEVEL|ALL_USERS`).
  - `emails?: string[]` — `@IsEmail each`, bắt buộc khi target=EMAILS.
  - `userIds?: string[]` — `@IsUUID('4') each`, bắt buộc khi target=USER_IDS.
  - `role?: Role` — `@IsEnum(Role)` (enum đầy đủ từ `@prisma/client`: USER/ADMIN/CONTENT_EDITOR/MODERATOR), bắt buộc khi target=ROLE.
  - `levelId?: string` — `@IsUUID('4')`, bắt buộc khi target=LEVEL.
  - `subject: string` (1–255), `htmlBody: string` (≥1).
- **`EmailLogDto`** — `recipientUserId` nullable. **`SendBulkEmailResultDto`** — `{ batchId, total, sent, failed }`.
- **`CreateEmailTemplateDto`** — `name` (1–150), `subject` (1–255), `body` (≥1), `description?` (≤500), `isActive?`. **`UpdateEmailTemplateDto`** = `PartialType` (từ `@nestjs/swagger`).

## 6. Môi trường (.env)
Dùng SMTP chung của `MailService`: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. Không có biến .env riêng.

---
*Ghi chú cho AI hỗ trợ sau này:* Gửi chạy đồng bộ — đừng giả định có queue. Khi thêm target mới, cập nhật cả `EmailTargetType` + `resolveRecipients` + tài liệu này. `recipientUserId` nullable: mọi code đọc EmailLog phải handle null (email nhập tay). Soft delete template bằng `isDeleted`, không `prisma.delete`.
