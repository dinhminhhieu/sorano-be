# Hướng dẫn Kiến trúc và Cấu trúc thư mục (Architecture & Folder Structure Guide)

Tài liệu này định nghĩa các quy tắc cốt lõi về kiến trúc của Backend Sorano. **Yêu cầu các AI Assistant đọc kỹ tài liệu này TRƯỚC KHI tạo mới bất kỳ file, module hay API endpoint nào.**

---

## 1. Triết lý chung (Core Philosophy)

Hệ thống Backend này phục vụ đồng thời 3 nền tảng:
1. **Web Admin** (CMS Quản trị)
2. **Web Client** (Dành cho người dùng cuối)
3. **App Mobile** (Dành cho người dùng cuối)

**Quy tắc số 1:** Không tạo API riêng biệt giữa `Web Client` và `App Mobile` nếu logic giống nhau. Hai nền tảng này sẽ dùng chung toàn bộ API (ví dụ: `/api/v1/users`).
**Quy tắc số 2:** Phân tách hoàn toàn URL và quyền truy cập (Role) giữa `Admin` và `Client/App`.

---

## 2. Cấu trúc thư mục tiêu chuẩn (Standard Folder Structure)

Dự án áp dụng mô hình **Feature-based Modules** (Mỗi tính năng là một module).

```text
src/
 ├── common/             # Các thành phần dùng chung (decorators, guards, filters, types...)
 ├── config/             # Cấu hình biến môi trường và Joi validation
 ├── logger/             # Module ghi log (Winston)
 ├── mail/               # Module gửi email (Nodemailer)
 ├── prisma/             # Module kết nối Database
 ├── modules/            # Nơi chứa TOÀN BỘ logic nghiệp vụ
 │    ├── auth/          # Quản lý xác thực
 │    ├── admin/         # Chứa các API ĐẶC THÙ chỉ dành cho Admin (vd: Dashboard, Settings)
 │    ├── audit-logs/    # Ghi nhận lịch sử thao tác
 │    └── [feature-name]/# Thư mục cho module tính năng mới (Ví dụ: lessons, quizzes...)
 ├── app.module.ts       # Module gốc
 └── main.ts             # File khởi chạy ứng dụng
```

---

## 3. Quy tắc Định tuyến (Routing Conventions)

Tất cả các API đều tự động có prefix là `/api/v1` (Đã được cấu hình ở `main.ts`).

### A. Dành cho Client (Web & Mobile)
- **Prefix:** `/api/v1/[module-name]` (Không thêm chữ client hay app).
- **Phân quyền:** Dùng chung cho người dùng đã đăng nhập hoặc API công khai (sử dụng decorator `@Public()`).

### B. Dành cho Admin (CMS)
- **Prefix:** `/api/v1/admin/[module-name]`
- **Phân quyền:** Bắt buộc phải được bảo vệ bởi guard `@Roles(Role.ADMIN)`.

---

## 4. Cách tạo Module mới (Quy trình chuẩn cho AI)

Khi User yêu cầu tạo một tính năng (Module) mới, AI **phải** xác định xem tính năng đó thuộc trường hợp nào dưới đây để tạo cấu trúc file cho đúng.

### Trường hợp 1: Tính năng CHỈ DÀNH CHO ADMIN
(Ví dụ: Quản lý cấu hình hệ thống, Báo cáo doanh thu toàn hệ thống)
- **KHÔNG** cần tạo Module mới.
- Khởi tạo controller trực tiếp trong thư mục `src/modules/admin/`.
- File: `src/modules/admin/[feature].controller.ts`.
- Route config: `@Controller('admin/[feature]')`.

### Trường hợp 2: Tính năng CẢ ADMIN và CLIENT đều sử dụng (PHỔ BIẾN NHẤT)
(Ví dụ: Module `Lessons` - Client để học, Admin để thêm/sửa/xoá bài học)
- **BẮT BUỘC** tạo 1 Module mới (`LessonsModule`).
- Thiết kế **2 Controllers riêng biệt** nhưng dùng chung **1 Service**.

**Cấu trúc thư mục mẫu cho `LessonsModule`:**
```text
src/modules/lessons/
 ├── dto/
 │    ├── create-lesson.dto.ts
 │    └── update-lesson.dto.ts
 ├── lessons.service.ts          <-- (1) Xử lý toàn bộ logic gọi Database
 ├── lessons.controller.ts       <-- (2) API cho Client (Read-only hoặc logic của user)
 ├── lessons.admin.controller.ts <-- (3) API cho Admin (CRUD)
 └── lessons.module.ts           <-- (4) Đăng ký cả 2 controllers trên
```

**Mẫu Code cho Client Controller (`lessons.controller.ts`):**
```typescript
@ApiTags('lessons')
@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  @ApiOperation({ summary: 'Client lấy danh sách bài học đang public' })
  findAll() {
    // Chỉ lấy bài học trạng thái public
    return this.lessonsService.findPublished(); 
  }
}
```

**Mẫu Code cho Admin Controller (`lessons.admin.controller.ts`):**
```typescript
@ApiTags('admin-lessons')
@Controller('admin/lessons') // Lưu ý URL có 'admin/'
@Roles(Role.ADMIN)           // Bắt buộc khoá lại bằng Role ADMIN
export class LessonsAdminController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ danh sách bài học' })
  findAll() {
    // Lấy tất cả kể cả bài bị ẩn
    return this.lessonsService.findAll(); 
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo bài học mới' })
  create(@Body() dto: CreateLessonDto) {
    return this.lessonsService.create(dto);
  }
}
```

---

## 5. Quy tắc chung khi viết Code (Coding Standards)

1. **Service là Source of Truth:** Controller **tuyệt đối không** chứa logic xử lý dữ liệu phức tạp. Controller chỉ nhận Request, gọi Service, và trả về Response.
2. **DTO cho mọi Input:** Tất cả body parameters (`@Body()`) phải dùng class DTO trong `dto/` với `class-validator` + `@nestjs/swagger`. Không dùng inline type hoặc `@Body('field')`.
3. **Update DTO dùng PartialType từ `@nestjs/swagger`** (KHÔNG phải `@nestjs/mapped-types`) — mapped-types không copy metadata `@ApiProperty` nên Swagger không hiển thị schema PATCH.
4. **Enum** phải được khai báo qua `@ApiProperty({ enum: MyEnum, enumName: 'MyEnum' })`. `enumName` bắt buộc để Swagger emit ra `components.schemas` (thay vì inline mỗi nơi) — FE generate type dùng được ngay.
5. **Response envelope đồng bộ toàn hệ thống:**
   - Success: `{ success: true, statusCode, data, timestamp }` — tự động qua `ResponseInterceptor`.
   - Error: `{ success: false, statusCode, message, errors, path, timestamp }` — tự động qua `HttpExceptionFilter` (runtime). **KHÔNG document trên Swagger** — FE chỉ cần biết shape success + enum.
   - **Mỗi endpoint** dùng decorator `@ApiSuccessResponse(Dto)` / `@ApiPaginatedResponse(Dto)` để Swagger biết shape `data` cụ thể.
   - Paginated list TRẢ VỀ `{ items, total, page, limit }` (KHÔNG dùng key `data` ở tầng service để tránh `data.data` lồng nhau).
6. **Swagger Docs:** Phải thêm `@ApiOperation({ summary: '...' })` cho tất cả endpoint. Admin endpoint có tiền tố `[ADMIN]` trong summary.
7. **Soft Delete vs Hard Delete:** Luôn ưu tiên `isDeleted=true / deletedAt=now()` thay vì `prisma.x.delete()`, trừ khi user yêu cầu cứng.
