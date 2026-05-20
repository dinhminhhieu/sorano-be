---
name: spec-feature
description: Đọc code thực tế của một module/feature đã hoàn thành rồi sinh file tài liệu tóm tắt `<name>-module.md` ngay TRONG thư mục của module đó (không còn dùng thư mục spec/). Dùng SAU KHI đã code xong feature, để các phiên AI sau chỉ cần đọc file md cạnh code là hiểu logic, không cần scan code → tiết kiệm token. Cú pháp: /spec-feature <module-name>.
---

# Skill: spec-feature

Sinh file `<name>-module.md` đặt cạnh code của module (trong `src/modules/<name>/`), để các phiên Claude sau đọc tóm tắt thay vì scan code.

> **Đổi convention (May 2026):** trước đây file md đặt ở `spec/<name>-module.md`. Hiện nay file md đặt ngay trong thư mục module — `src/modules/<name>/<name>-module.md`. Thư mục `spec/` đã bị xoá.

## Input
- `<name>` = tên module trong `src/modules/<name>/` (vd `lessons`, `quizzes`).
- Nếu user truyền dạng `admin-<feature>` → đây là Case 1, đọc `src/modules/admin/<feature>.controller.ts` thay vì cả module. File output: `src/modules/admin/<feature>-module.md`.

## Output path (BẮT BUỘC)
- **Case 2 (module riêng):** `src/modules/<name>/<name>-module.md`. Ví dụ `lessons` → `src/modules/lessons/lessons-module.md`.
- **Case 1 (admin-only):** `src/modules/admin/<feature>-module.md`. Ví dụ `admin-dashboard` → `src/modules/admin/dashboard-module.md`.
- KHÔNG ghi vào `spec/` (thư mục này đã xoá).

## Quy trình bắt buộc

### Bước 1 — Đọc tất cả nguồn liên quan
Phải đọc đầy đủ trước khi viết spec:
- **Module Case 2** (`src/modules/<name>/`): tất cả file `.ts` trong thư mục (controller, admin.controller, service, module, các DTO).
- **Module Case 1** (`src/modules/admin/<feature>.controller.ts`): controller + service nếu có.
- **Prisma schema** (`prisma/schema.prisma`): trích các model có liên quan tới module (dò theo tên hoặc theo các `prisma.<model>.*` trong service). Có thể đọc `prisma/modules.md` trước để định vị nhanh nhóm model liên quan.
- **Env vars**: nếu service đọc `process.env.X` hoặc `ConfigService.get('x')`, ghi nhận.
- **Guards / decorators đặc biệt**: `@Public()`, `@Roles(...)`, custom guard ngoài global.
- **Module file**: kiểm tra `imports`, `providers`, `exports` để biết module phụ thuộc gì.

### Bước 2 — Sinh file `<name>-module.md` theo format chuẩn (đặt cạnh code)

Dùng đúng cấu trúc 6 mục dưới đây (giống `src/modules/auth/auth-module.md` đã có sẵn):

```markdown
# <Name> Module Specification (Sorano Backend)

Tài liệu mô tả kiến trúc và luồng xử lý của Module <Name>. Các AI Assistant đọc file này thay vì scan code để tiết kiệm token.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 1 (Admin-only) HOẶC Case 2 (Client + Admin chung Service).
- **Phụ thuộc:** Liệt kê các module/service được inject (PrismaService, UsersService, MailService, JwtService, ...).
- **Bảng DB chính:** Liệt kê các Prisma model module này đọc/ghi.
- **External services:** Nodemailer / Redis / ... nếu có.

## 2. Database Schema
Trích nguyên đoạn Prisma model liên quan từ `prisma/schema.prisma`. KHÔNG paraphrase — copy nguyên văn để chính xác.

```prisma
model <ModelName> {
  // ...
}
```

Chú thích các trường nghiệp vụ đặc biệt (vd `otpAttempts` để rate limit, `isActive` để soft delete).

## 3. Quy trình các luồng nghiệp vụ
Với MỖI endpoint, ghi:

### 3.x. <Tên flow> — `<METHOD> /api/v1/<path>`
- **Loại:** Client / Admin / Public.
- **Auth:** JwtAuthGuard (mặc định) / @Public() / @Roles(Role.ADMIN).
- **Input:** Tên DTO + các field chính (KHÔNG copy hết, chỉ field quan trọng).
- **Bước 1:** ...
- **Bước 2:** ...
- **Output:** Mô tả ngắn shape response.

Liệt kê HẾT các endpoint trong cả `<name>.controller.ts` và `<name>.admin.controller.ts`. Đánh số 3.1, 3.2...

## 4. Bảo mật & Authorization
- Guard nào áp dụng (global JwtAuthGuard, RolesGuard).
- Endpoint nào `@Public()` (nếu có).
- Endpoint nào `@Roles(Role.ADMIN)`.
- Các check business-level đặc biệt trong service (vd kiểm tra ownership, kiểm tra trạng thái).

## 5. DTOs và Validation
Liệt kê tất cả DTO trong `dto/`. Với mỗi DTO ghi:
- Tên class, dùng cho endpoint nào.
- Các field + rule validate chính (`@IsEmail`, `@MinLength(6)`, `@MaxLength(50)`...).

## 6. Môi trường (.env)
Liệt kê biến môi trường module này dùng (nếu có). Nếu không có → ghi "Không có biến .env riêng, dùng config chung".

---
*Ghi chú cho AI hỗ trợ sau này:* <1-2 câu cảnh báo các điểm dễ làm sai. Ví dụ: "Khi sửa endpoint Admin, nhớ update cả Audit Log filter" hoặc "Soft delete bằng isActive=false, không dùng prisma.delete".
```

### Bước 3 — Quy tắc viết
- **Tiếng Việt** (giống `auth-module.md`).
- **Concrete > Generic**: thay vì "validate input", ghi "validate `email` phải là email + `password` ≥ 6 ký tự".
- **Trích dẫn URL đầy đủ**: luôn ghi `POST /api/v1/auth/register` chứ không phải chỉ `register`.
- **Ngắn gọn**: mục tiêu là token-efficient. Mỗi endpoint flow gói trong 5-10 dòng. KHÔNG copy code dài, chỉ tóm tắt logic.
- **Trích Prisma model nguyên văn** (mục 2) — đây là exception duy nhất cho rule "không copy code".
- **Đừng bịa**: nếu service có `// TODO: implement`, ghi rõ "Chưa implement" trong flow tương ứng thay vì bịa logic.

### Bước 4 — Xác minh
Sau khi viết, đọc lại file vừa tạo và check:
- [ ] File nằm đúng vị trí: `src/modules/<name>/<name>-module.md` (Case 2) hoặc `src/modules/admin/<feature>-module.md` (Case 1).
- [ ] Đủ 6 mục.
- [ ] Mọi endpoint trong cả 2 controller đều xuất hiện ở mục 3.
- [ ] Mỗi endpoint có đầy đủ: METHOD, URL, Auth, Input, Steps, Output.
- [ ] Mục 2 có Prisma model nguyên văn (không paraphrase).
- [ ] Có ghi chú cuối file cảnh báo điểm dễ sai.

### Bước 5 — Báo cáo
- Đã tạo `src/modules/<name>/<name>-module.md`, X dòng.
- Gợi ý: nếu spec này lớn (>200 dòng), chia mục 3 ra thành sub-flows ngắn hơn để dễ tra.

## Quy tắc tuyệt đối
- KHÔNG sửa code trong `src/*.ts`. Skill này CHỈ đọc code và viết file `<name>-module.md`.
- KHÔNG ghi file vào `spec/` (đã xoá). Output luôn là `src/modules/<name>/<name>-module.md` hoặc `src/modules/admin/<feature>-module.md`.
- KHÔNG tạo spec cho module rỗng (chỉ có skeleton + TODO). Hỏi user "Module chưa có business logic, tiếp tục sinh spec stub không?" trước.
- KHÔNG bịa endpoint không có trong code.
- Nếu file đã tồn tại → đọc bản cũ, hỏi user "Overwrite hay merge các thay đổi mới?".
