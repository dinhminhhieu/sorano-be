---
name: new-admin-feature
description: Scaffold một tính năng CHỈ DÀNH CHO ADMIN theo Case 1 trong architecture-guide.md (vd Dashboard, Settings, Reports). Dùng khi user yêu cầu "tạo trang admin X", "thêm endpoint admin cho X", "feature X chỉ admin xem". Tạo controller trong src/modules/admin/ thay vì module riêng và document API contract đầy đủ cho FE.
---

# Skill: new-admin-feature

Scaffold endpoint Case 1 — tính năng chỉ phục vụ Admin (không có giao diện client). KHÔNG tạo module riêng.

## Input
User cung cấp `<feature>` ở dạng kebab-case mô tả nhóm endpoint (vd: `dashboard`, `revenue-reports`, `system-settings`).

## Quy trình bắt buộc

### Bước 1 — Xác minh
- Kiểm tra `src/modules/admin/<feature>.controller.ts` chưa tồn tại. Nếu có → STOP, hỏi user.
- Hỏi user controller này sẽ inject service nào (vd `UsersService`, `AuditLogsService`, hay service mới?). Nếu service mới → tạo `src/modules/admin/<feature>.service.ts` đi kèm.

### Bước 2 — Tạo controller
File `src/modules/admin/<feature>.controller.ts`:

```typescript
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';

@ApiTags('admin-<feature>')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/<feature>')
export class <Feature>AdminController {
  constructor(/* inject service ở đây */) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] <Mô tả endpoint>' })
  index() {
    // TODO: implement
    throw new Error('Not implemented');
  }
}
```

(Thay `<feature>` = kebab-case, `<Feature>` = PascalCase. Vd `revenue-reports` → `RevenueReports`.)

### Bước 3 — Đăng ký controller vào `src/modules/admin/admin.module.ts`
- Thêm `import { <Feature>AdminController } from './<feature>.controller';`
- Thêm vào mảng `controllers`.
- Nếu controller cần service từ module khác (vd `UsersService` từ `UsersModule`), thêm module đó vào `imports` của `AdminModule` (UsersModule và AuditLogsModule đã có sẵn).

### Bước 4 — Tạo tài liệu `src/modules/admin/<feature>-module.md`
Đặt NGAY khi scaffold để giữ thói quen "code đến đâu, tài liệu đến đó".

Tài liệu API phải ưu tiên nhu cầu tích hợp của FE. Với mỗi endpoint, bắt buộc ghi:
- Method và full path (bao gồm `/api/v1` hoặc ghi rõ base `${API_PREFIX}`).
- Yêu cầu authentication/role.
- Path params, query params và body fields dưới dạng bảng.
- Mỗi field phải có type, required/optional, default, validation/enum và ví dụ nếu có.
- Response status và kiểu của `data`; ghi rõ response đơn, array hay paginated.
- Ví dụ request body cho `POST`, `PUT`, `PATCH`.
- Lỗi nghiệp vụ quan trọng (`400`, `404`, `409`, ...).
- Filter, sort và soft-delete behavior nếu endpoint list/detail có áp dụng.

Phải đọc controller, create/update DTO, response DTO, service và Prisma model để tài
liệu phản ánh code thực tế. Không suy đoán field từ tên feature. Nếu Swagger
description khác validation/runtime behavior, ghi rõ khác biệt đó.

Nội dung tối thiểu khi controller mới chỉ là stub:

```markdown
# <Feature> Admin Module Specification (Sorano Backend)

> **Trạng thái:** STUB — controller vừa được scaffold, chưa có business logic. Chạy `/spec-feature admin-<feature>` sau khi code xong để hoàn thiện tài liệu.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 1 (Admin-only, nằm trong `src/modules/admin/`).
- **Phụ thuộc:** TODO — service nào được inject.
- **Bảng DB chính:** TODO.
- **External services:** TODO hoặc Không.

## 2. Database Schema
TODO — trích Prisma model liên quan sau khi xác định bảng.

## 3. Quy trình các luồng nghiệp vụ
TODO — tất cả handler hiện đang throw `Not implemented`.

Skeleton endpoint:
- `GET /api/v1/admin/<feature>` — TODO.

## 4. API Contract cho FE

### Quy ước response
- Success: `{ success, statusCode, message?, data, timestamp }`.
- Error: `{ success: false, statusCode, message, errors, path, timestamp }`.
- Paginated data: `{ items, meta: { pageIndex, pageLimit, totalResults, totalPage, hasNextPage, hasPreviousPage } }`.

### `GET /api/v1/admin/<feature>`
- **Auth:** Bearer token, role `ADMIN`.
- **Path params:** Không.
- **Query params:** TODO — bảng field/type/required/default/validation.
- **Body:** Không.
- **Response `200`:** TODO — ghi chính xác type/shape của `data`.
- **Errors:** TODO.

Khi thêm endpoint mới, tạo một subsection tương tự và thêm ví dụ body nếu endpoint có body.

## 5. Bảo mật & Authorization
- Toàn bộ controller `@Roles(Role.ADMIN)` + `@ApiBearerAuth()`.

## 6. DTOs và Validation
TODO — bảng đầy đủ field, type, required/optional, default, validation và response-only fields.

## 7. Môi trường (.env)
Không có biến .env riêng, dùng config chung.

---
*Ghi chú cho AI hỗ trợ sau này:* Đây là Case 1 (admin-only), không có controller client. Chạy `/spec-feature admin-<feature>` sau khi code xong.
```

### Bước 5 — Xác minh
- `npm run build` (hoặc bảo user chạy) — TypeScript phải compile sạch.
- Mở Swagger UI (`/api/docs` hoặc tương đương) check tag `admin-<feature>` xuất hiện.
- Đối chiếu tài liệu với controller, DTO, service và Prisma schema.
- Kiểm tra mọi endpoint có params/query/body/response và required/optional rõ ràng.
- Kiểm tra file `src/modules/admin/<feature>-module.md` đã được tạo.

### Bước 6 — Báo cáo và gợi ý bước tiếp
- Đã tạo controller + (nếu có) service + stub `<feature>-module.md` đặt cạnh code.
- Đã đăng ký vào `AdminModule`.
- TODOs trong handler.
- **Sau khi code xong logic, chạy `/spec-feature admin-<feature>` để điền đầy đủ `src/modules/admin/<feature>-module.md`** (truyền tên có prefix `admin-` để spec biết đây là Case 1). KHÔNG ghi vào `spec/` — thư mục đó đã xoá.

## Quy tắc tuyệt đối
- BẮT BUỘC `@Roles(Role.ADMIN)` — không có ngoại lệ.
- BẮT BUỘC prefix URL `admin/<feature>` (không phải `<feature>` hay `<feature>/admin`).
- BẮT BUỘC `@ApiBearerAuth()` + `@ApiOperation({ summary: '[ADMIN] ...' })` — prefix `[ADMIN]` trong summary để Swagger UI dễ phân biệt.
- Tài liệu BẮT BUỘC có API contract đủ cho FE: params, query, body, response, required/optional, validation/default và ví dụ.
- Không document field chỉ dựa trên Prisma; request phải theo DTO, response phải theo response DTO và runtime interceptor.
- KHÔNG tạo `<feature>.module.ts` — Case 1 dùng chung `AdminModule`.
- KHÔNG đặt controller này trong thư mục riêng `src/modules/<feature>/` — phải trong `src/modules/admin/`.
- File tài liệu BẮT BUỘC đặt tại `src/modules/admin/<feature>-module.md` (cạnh controller), không phải `spec/`.
