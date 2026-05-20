---
name: new-module
description: Scaffold một feature module mới theo Case 2 trong architecture-guide.md (Client + Admin dùng chung 1 Service). Dùng khi user yêu cầu "tạo module X", "thêm tính năng X cho cả admin và client", "scaffold feature X". Tự động tạo đầy đủ service/controller/admin.controller/module/dto và đăng ký vào AppModule.
---

# Skill: new-module

Scaffold module Case 2 (Client + Admin chung 1 Service) đúng convention dự án Sorano BE.

## Input
User cung cấp `<name>` ở dạng số nhiều, kebab-case (vd: `lessons`, `quizzes`, `course-categories`).

## Quy trình bắt buộc

### Bước 1 — Xác minh tên không trùng
- Kiểm tra `src/modules/<name>/` đã tồn tại chưa. Nếu có → STOP, hỏi user xác nhận overwrite.
- Tên class dùng PascalCase từ kebab-case: `course-categories` → `CourseCategories`.

### Bước 2 — Tạo các file theo template dưới đây
Tất cả file đặt trong `src/modules/<name>/`. Thay `<Name>` = PascalCase (vd `Lessons`), `<name>` = kebab-case nguyên gốc (vd `lessons`), `<NameSingular>` = dạng số ít PascalCase (vd `Lesson`).

#### `src/modules/<name>/<name>.service.ts`
```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Create<NameSingular>Dto } from './dto/create-<name-singular>.dto';
import { Update<NameSingular>Dto } from './dto/update-<name-singular>.dto';

@Injectable()
export class <Name>Service {
  constructor(private readonly prisma: PrismaService) {}

  // ADMIN: Lấy tất cả (kể cả ẩn)
  async findAll(page = 1, limit = 20) {
    // TODO: implement với prisma.<nameSingular>.findMany
    throw new Error('Not implemented');
  }

  // CLIENT: Chỉ lấy bản ghi đang public/active
  async findPublished(page = 1, limit = 20) {
    // TODO: filter theo isActive: true / status: PUBLISHED
    throw new Error('Not implemented');
  }

  async findById(id: string) {
    // TODO: throw NotFoundException nếu không có
    throw new Error('Not implemented');
  }

  async create(dto: Create<NameSingular>Dto) {
    throw new Error('Not implemented');
  }

  async update(id: string, dto: Update<NameSingular>Dto) {
    throw new Error('Not implemented');
  }

  // Soft delete: set isActive = false thay vì xoá cứng (architecture-guide §5.4)
  async remove(id: string) {
    throw new Error('Not implemented');
  }
}
```

#### `src/modules/<name>/<name>.controller.ts` (Client)
```typescript
import { Controller, Get, Param, Query, ParseUUIDPipe, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { <Name>Service } from './<name>.service';

@ApiTags('<name>')
@ApiBearerAuth()
@Controller('<name>')
export class <Name>Controller {
  constructor(private readonly <nameCamel>Service: <Name>Service) {}

  @Get()
  @ApiOperation({ summary: 'Client: lấy danh sách <name> đang public' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.<nameCamel>Service.findPublished(page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Client: lấy chi tiết <name> theo ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.<nameCamel>Service.findById(id);
  }
}
```

#### `src/modules/<name>/<name>.admin.controller.ts` (Admin)
```typescript
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, ParseUUIDPipe, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { <Name>Service } from './<name>.service';
import { Create<NameSingular>Dto } from './dto/create-<name-singular>.dto';
import { Update<NameSingular>Dto } from './dto/update-<name-singular>.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/constants/roles.constant';

@ApiTags('admin-<name>')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/<name>')
export class <Name>AdminController {
  constructor(private readonly <nameCamel>Service: <Name>Service) {}

  @Get()
  @ApiOperation({ summary: '[ADMIN] Lấy toàn bộ danh sách <name>' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.<nameCamel>Service.findAll(page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: '[ADMIN] Lấy <name> theo ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.<nameCamel>Service.findById(id);
  }

  @Post()
  @ApiOperation({ summary: '[ADMIN] Tạo <name> mới' })
  create(@Body() dto: Create<NameSingular>Dto) {
    return this.<nameCamel>Service.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[ADMIN] Cập nhật <name>' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: Update<NameSingular>Dto) {
    return this.<nameCamel>Service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[ADMIN] Vô hiệu hóa <name> (soft delete)' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.<nameCamel>Service.remove(id);
  }
}
```

#### `src/modules/<name>/<name>.module.ts`
```typescript
import { Module } from '@nestjs/common';
import { <Name>Controller } from './<name>.controller';
import { <Name>AdminController } from './<name>.admin.controller';
import { <Name>Service } from './<name>.service';

@Module({
  controllers: [<Name>Controller, <Name>AdminController],
  providers: [<Name>Service],
  exports: [<Name>Service],
})
export class <Name>Module {}
```

#### `src/modules/<name>/dto/create-<name-singular>.dto.ts`
```typescript
import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class Create<NameSingular>Dto {
  @ApiProperty({ example: 'Tên ví dụ' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional({ example: 'Mô tả' })
  @IsOptional()
  @IsString()
  description?: string;
}
```

#### `src/modules/<name>/dto/update-<name-singular>.dto.ts`
```typescript
// QUAN TRỌNG: import từ @nestjs/swagger (KHÔNG phải @nestjs/mapped-types)
// để PartialType copy metadata @ApiProperty — nếu không, Swagger sẽ không
// hiển thị schema cho PATCH endpoint.
import { PartialType } from '@nestjs/swagger';
import { Create<NameSingular>Dto } from './create-<name-singular>.dto';

export class Update<NameSingular>Dto extends PartialType(Create<NameSingular>Dto) {}
```

#### `src/modules/<name>/<name>-module.md` (stub tài liệu, sẽ được điền sau)
Tạo NGAY khi scaffold để giữ thói quen "code đến đâu, tài liệu đến đó". Sau khi user code xong business logic, chạy `/spec-feature <name>` để skill tự điền theo format chuẩn 6 mục.

```markdown
# <Name> Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module vừa được scaffold, chưa có business logic. Chạy `/spec-feature <name>` sau khi code xong để điền đầy đủ 6 mục theo format chuẩn.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client + Admin chung Service).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** TODO — bổ sung sau khi thêm Prisma model.
- **External services:** Không.

## 2. Database Schema
TODO — sau khi thêm model vào `prisma/schema.prisma`, trích nguyên văn đoạn model vào đây.

## 3. Quy trình các luồng nghiệp vụ
TODO — tất cả handler hiện đang throw `Not implemented`.

Skeleton endpoint:
- `GET /api/v1/<name>` — Client list (chỉ published).
- `GET /api/v1/<name>/:id` — Client detail.
- `GET /api/v1/admin/<name>` — Admin list (toàn bộ).
- `GET /api/v1/admin/<name>/:id` — Admin detail.
- `POST /api/v1/admin/<name>` — Admin create.
- `PATCH /api/v1/admin/<name>/:id` — Admin update.
- `DELETE /api/v1/admin/<name>/:id` — Admin soft delete.

## 4. Bảo mật & Authorization
- Endpoint client (`/<name>`): JwtAuthGuard mặc định.
- Endpoint admin (`/admin/<name>`): `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `Create<NameSingular>Dto`: `name` (string, max 255), `description?` (string).
- `Update<NameSingular>Dto`: `PartialType` của Create.

## 6. Môi trường (.env)
Không có biến .env riêng, dùng config chung.

---
*Ghi chú cho AI hỗ trợ sau này:* Module chưa implement — handler đang throw. Chạy `/spec-feature <name>` sau khi code xong để cập nhật file này.
```

### Bước 3 — Đăng ký vào `src/app.module.ts`
- Thêm `import { <Name>Module } from './modules/<name>/<name>.module';` vào nhóm "Feature modules".
- Thêm `<Name>Module` vào mảng `imports` trong `@Module` (sau các module hiện có như `AdminModule`).

### Bước 4 — Xác minh
- Chạy `npm run build` (hoặc bảo user chạy) để chắc chắn TypeScript compile sạch.
- Kiểm tra file `src/modules/<name>/<name>-module.md` đã được tạo với header "STUB".

### Bước 5 — Báo cáo và gợi ý bước tiếp
Sau khi xong, báo cáo:
- Đã tạo X file (bao gồm `<name>-module.md` stub đặt cạnh code).
- TODOs còn lại trong service (`Not implemented`).
- Nhắc user: thêm Prisma model trong `prisma/schema.prisma` rồi chạy `npx prisma migrate dev`. Sau đó cập nhật `prisma/modules.md` nếu thêm model mới.
- **Sau khi code xong business logic, chạy `/spec-feature <name>` để điền đầy đủ file `src/modules/<name>/<name>-module.md`** (KHÔNG ghi vào `spec/` — thư mục đó đã xoá).

## Quy tắc tuyệt đối
- KHÔNG sửa file ngoài phạm vi (`src/modules/<name>/*` và `src/app.module.ts`).
- KHÔNG tự thêm Prisma model — đó là việc của user (tránh phá schema).
- KHÔNG bỏ qua `@ApiBearerAuth()`, `@Roles(Role.ADMIN)`, `@ApiOperation`. Đây là yêu cầu cứng từ architecture-guide.md.
- KHÔNG dùng `@Body('field')` — luôn dùng class DTO (architecture-guide.md §5.2).
- File tài liệu module BẮT BUỘC đặt tại `src/modules/<name>/<name>-module.md` (cạnh code), không phải `spec/`.
- **Update DTO**: import `PartialType` từ `@nestjs/swagger` (không phải `@nestjs/mapped-types`).
- **Enum trên DTO**: luôn khai `@ApiProperty({ enum: MyEnum, enumName: 'MyEnum' })`.
- **Response envelope**: paginated service trả `{ items, total, page, limit }` (không phải `data`). Controller dùng `@ApiSuccessResponse(<Name>Dto)` / `@ApiPaginatedResponse(<Name>Dto)`. **KHÔNG document response lỗi** trên Swagger — `HttpExceptionFilter` đã trả về envelope lỗi đồng bộ runtime, FE chỉ cần biết shape success + enum.
- **Response DTO**: tạo `<name>/dto/<name-singular>.dto.ts` để Swagger biết shape của `data`. Khớp với Prisma model.
