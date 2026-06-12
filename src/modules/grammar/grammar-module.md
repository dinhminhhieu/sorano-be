# Grammar Module API Contract (Sorano Backend)

> Tài liệu này mô tả contract hiện tại từ controller, DTO, service và Prisma schema.
> Mục tiêu là để FE có thể triển khai form, list và detail mà không phải đọc source code.

## 1. Tổng quan

- **Base path:** `${API_PREFIX}`. Ví dụ khi `API_PREFIX=api/v1`: `/api/v1/...`.
- **Authentication:** Tất cả endpoint cần header `Authorization: Bearer <access_token>`.
- **Admin authorization:** Endpoint có prefix `/admin` yêu cầu role `ADMIN`.
- **Content-Type khi có body:** `application/json`.
- **Loại module:** Case 2, gồm client controller và admin controller dùng chung service.
- **Bảng chính:** `GrammarCategory`, `GrammarLesson`.
- **Soft delete:** Record đã xoá có `isDeleted=true`, `deletedAt` được gán và `status=false`.

## 2. Response chung

### 2.1. Success envelope

Mọi response thành công được bọc bởi `ResponseInterceptor`:

```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "timestamp": "2026-06-06T10:00:00.000Z"
}
```

`PATCH` có thêm `message: "Cập nhật dữ liệu thành công"` và `DELETE` có thêm
`message: "Xoá dữ liệu thành công"`.

### 2.2. Paginated data

Các API list admin trả `data` theo shape:

```json
{
  "items": [],
  "meta": {
    "pageIndex": 1,
    "pageLimit": 20,
    "totalResults": 0,
    "totalPage": 0,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### 2.3. Error envelope

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Bad Request",
  "errors": ["slug phải ở dạng kebab-case"],
  "path": "/api/v1/admin/grammar-categories",
  "timestamp": "2026-06-06T10:00:00.000Z"
}
```

Lỗi thường gặp:

| Status | Trường hợp |
|---|---|
| `400` | UUID/body không hợp lệ, field thừa, hoặc `categoryId` không tồn tại |
| `401` | Thiếu hoặc sai access token |
| `403` | User không có role `ADMIN` khi gọi API admin |
| `404` | Category/lesson không tồn tại hoặc đã soft-delete |
| `409` | Trùng `name`/`slug` category hoặc trùng `slug` lesson |

## 3. Data Models

### 3.1. GrammarCategory

| Field | Type | Nullable | Ghi chú |
|---|---|---:|---|
| `id` | UUID string | Không | ID category |
| `name` | string | Không | Tên category, unique |
| `slug` | string | Không | Kebab-case, unique |
| `description` | string | Có | Mô tả |
| `iconUrl` | URL string | Có | URL icon |
| `order` | integer | Không | Thứ tự, mặc định `0` |
| `status` | boolean | Không | Mặc định `true` |
| `isDeleted` | boolean | Không | Trạng thái soft-delete |
| `deletedAt` | ISO datetime | Có | Có giá trị sau khi soft-delete; runtime có trả field này |
| `createdBy` | UUID string | Có | ID admin tạo record; runtime có trả field này |
| `createdAt` | ISO datetime | Không | Thời điểm tạo |
| `updatedAt` | ISO datetime | Không | Thời điểm cập nhật |

Ví dụ:

```json
{
  "id": "9bc66512-47f2-4aa7-8a54-293977afeb31",
  "name": "Verb Tenses",
  "slug": "verb-tenses",
  "description": "Các thì trong tiếng Anh",
  "iconUrl": "https://res.cloudinary.com/demo/verb-tenses.png",
  "order": 0,
  "status": true,
  "isDeleted": false,
  "deletedAt": null,
  "createdBy": "e695dbe2-d42d-4483-a1f4-32c7f9f547d7",
  "createdAt": "2026-06-06T10:00:00.000Z",
  "updatedAt": "2026-06-06T10:00:00.000Z"
}
```

### 3.2. GrammarLesson

| Field | Type | Nullable | Ghi chú |
|---|---|---:|---|
| `id` | UUID string | Không | ID lesson |
| `categoryId` | UUID string | Không | ID `GrammarCategory` |
| `title` | string | Không | Tên bài học |
| `slug` | string | Không | Kebab-case, unique toàn bộ lesson |
| `summary` | string | Có | Tóm tắt |
| `content` | string | Không | Nội dung Markdown |
| `imageUrl` | URL string | Có | URL hình ảnh |
| `videoUrl` | URL string | Có | URL video |
| `order` | integer | Không | Thứ tự, mặc định `0` |
| `xpReward` | integer | Không | XP thưởng, mặc định `20` |
| `levelId` | UUID string | Có | ID level |
| `status` | boolean | Không | Mặc định `true` |
| `isDeleted` | boolean | Không | Trạng thái soft-delete |
| `deletedAt` | ISO datetime | Có | Có giá trị sau khi soft-delete; runtime có trả field này |
| `createdBy` | UUID string | Có | ID admin tạo record; runtime có trả field này |
| `createdAt` | ISO datetime | Không | Thời điểm tạo |
| `updatedAt` | ISO datetime | Không | Thời điểm cập nhật |

Ví dụ:

```json
{
  "id": "8730cb6b-f428-4d3a-9af6-e0574c6e63f3",
  "categoryId": "9bc66512-47f2-4aa7-8a54-293977afeb31",
  "title": "Present Simple",
  "slug": "present-simple",
  "summary": "Cách dùng thì hiện tại đơn",
  "content": "## Định nghĩa\nThì hiện tại đơn...",
  "imageUrl": null,
  "videoUrl": null,
  "order": 0,
  "xpReward": 20,
  "levelId": null,
  "status": true,
  "isDeleted": false,
  "deletedAt": null,
  "createdBy": "e695dbe2-d42d-4483-a1f4-32c7f9f547d7",
  "createdAt": "2026-06-06T10:00:00.000Z",
  "updatedAt": "2026-06-06T10:00:00.000Z"
}
```

## 4. Category APIs

### 4.1. Client - List active categories

`GET /grammar-categories`

- **Path params:** Không.
- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là `GrammarCategory[]`.
- **Filter server:** Chỉ lấy `status=true` và `isDeleted=false`.
- **Sort:** `order ASC`, sau đó `name ASC`.

Ví dụ:

```http
GET /api/v1/grammar-categories
Authorization: Bearer <access_token>
```

### 4.2. Client - Category detail by slug

`GET /grammar-categories/slug/:slug`

| Path param | Type | Bắt buộc | Ví dụ |
|---|---|---:|---|
| `slug` | string | Có | `verb-tenses` |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là một `GrammarCategory`.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.
- **Lưu ý:** Code hiện tại không kiểm tra `status`, nên category inactive vẫn có thể lấy bằng slug.

### 4.3. Client - Category detail by ID

`GET /grammar-categories/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là một `GrammarCategory`.
- **Response `400`:** `id` không đúng UUID.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.
- **Lưu ý:** Code hiện tại không kiểm tra `status`.

### 4.4. Admin - List categories

`GET /admin/grammar-categories`

| Query param | Type | Bắt buộc | Default | Ghi chú |
|---|---|---:|---:|---|
| `page` | integer | Không | `1` | Trang hiện tại, 1-based |
| `limit` | integer | Không | `20` | Số item mỗi trang |
| `search` | string | Không | - | Tìm `contains`, không phân biệt hoa thường trên `name`, `slug` |

- **Path params:** Không.
- **Body:** Không.
- **Response `200`:** `data.items` là `GrammarCategory[]`, `data.meta` là pagination.
- **Filter server:** Chỉ loại record `isDeleted=true`; gồm cả category active và inactive.
- **Sort:** `order ASC`, sau đó `createdAt DESC`.

Ví dụ:

```http
GET /api/v1/admin/grammar-categories?page=1&limit=20&search=tense
Authorization: Bearer <admin_access_token>
```

### 4.5. Admin - Category detail

`GET /admin/grammar-categories/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là một `GrammarCategory`.
- **Response `400`:** `id` không đúng UUID.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.

### 4.6. Admin - Create category

`POST /admin/grammar-categories`

| Body field | Type | Bắt buộc | Validation / Default |
|---|---|---:|---|
| `name` | string | Có | Trim, tối đa 120 ký tự, unique |
| `slug` | string | Có | Trim + lowercase, tối đa 150, kebab-case, unique |
| `description` | string | Không | - |
| `iconUrl` | URL string | Không | Phải là URL hợp lệ |
| `order` | integer | Không | `>= 0`, mặc định DB là `0` |

Ví dụ body:

```json
{
  "name": "Verb Tenses",
  "slug": "verb-tenses",
  "description": "Các thì trong tiếng Anh",
  "iconUrl": "https://res.cloudinary.com/demo/verb-tenses.png",
  "order": 0
}
```

- **Response `201`:** `data` là category vừa tạo.
- **Response `400`:** Body sai validation hoặc có field không được khai báo.
- **Response `409`:** Trùng `name` hoặc `slug`.
- `status`, `isDeleted`, `createdBy`, timestamps do backend quản lý, FE không gửi.

### 4.7. Admin - Update category

`PATCH /admin/grammar-categories/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

Body dùng cùng field và validation với create, nhưng **tất cả đều optional**:

| Body field | Type | Bắt buộc |
|---|---|---:|
| `name` | string | Không |
| `slug` | string | Không |
| `description` | string | Không |
| `iconUrl` | URL string | Không |
| `order` | integer | Không |

Ví dụ body:

```json
{
  "description": "Ngữ pháp về các thì tiếng Anh",
  "order": 1
}
```

- **Response `200`:** `data` là category sau cập nhật.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.
- **Response `409`:** `name` hoặc `slug` mới bị trùng.
- Hiện chưa thể cập nhật `status` qua DTO này.

### 4.8. Admin - Soft-delete category

`DELETE /admin/grammar-categories/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là category với `isDeleted=true`, `status=false`.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.

### 4.9. Admin - Import categories từ Excel

`POST /admin/grammar-categories/import`

- **Content-Type:** `multipart/form-data`.
- **Body:** field `file` — Excel `.xlsx` (tối đa 5MB). Mỗi row = 1 category, dòng 1 là header.

| Cột Excel | Bắt buộc | Validation |
|---|---:|---|
| `name` | Có | Không rỗng |
| `slug` | Có | Lowercase, kebab-case `^[a-z0-9]+(-[a-z0-9]+)*$` |
| `description` | Không | - |
| `order` | Không | Số nguyên `>= 0` |

- **Response `201`:** `data` là `ImportGrammarCategoryResultDto`:

```json
{
  "totalRows": 50,
  "created": 45,
  "skipped": 5,
  "errors": [
    { "row": 7, "message": "slug \"Verb Tenses\" không hợp lệ (phải kebab-case)" }
  ]
}
```

- `errors[].row` đánh số từ 2 (vì dòng 1 là header).
- **Trùng `name`/`slug`:** row đó bị skip kèm message, **không** ghi đè record cũ.
- **Response `400`:** Thiếu file, sai định dạng (không phải `.xlsx/.xls`), file > 5MB, hoặc không đọc được Excel.

## 5. Lesson APIs

### 5.1. Client - List active lessons

`GET /grammar-lessons`

| Query param | Type | Bắt buộc | Ghi chú |
|---|---|---:|---|
| `categoryId` | UUID string | Không | Lọc theo category |
| `levelId` | UUID string | Không | Lọc theo level |

- **Path params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là `GrammarLesson[]`, không phân trang.
- **Filter server:** `status=true`, `isDeleted=false`, cộng filter được truyền.
- **Sort:** `order ASC`, sau đó `title ASC`.
- Query hiện không dùng `ParseUUIDPipe`; UUID sai format thường chỉ trả mảng rỗng.

Ví dụ:

```http
GET /api/v1/grammar-lessons?categoryId=9bc66512-47f2-4aa7-8a54-293977afeb31
Authorization: Bearer <access_token>
```

### 5.2. Client - Lesson detail by slug

`GET /grammar-lessons/slug/:slug`

| Path param | Type | Bắt buộc | Ví dụ |
|---|---|---:|---|
| `slug` | string | Có | `present-simple` |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là một `GrammarLesson`.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.
- **Lưu ý:** Code hiện tại không kiểm tra `status`, nên lesson inactive vẫn có thể lấy bằng slug.

### 5.3. Client - Lesson detail by ID

`GET /grammar-lessons/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là một `GrammarLesson`.
- **Response `400`:** `id` không đúng UUID.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.
- **Lưu ý:** Code hiện tại không kiểm tra `status`.

### 5.4. Admin - List lessons

`GET /admin/grammar-lessons`

| Query param | Type | Bắt buộc | Default | Ghi chú |
|---|---|---:|---:|---|
| `page` | integer | Không | `1` | Trang hiện tại, 1-based |
| `limit` | integer | Không | `20` | Số item mỗi trang |
| `search` | string | Không | - | Tìm trên `title`, `slug`, không phân biệt hoa thường |
| `categoryId` | UUID string | Không | - | Lọc theo category |
| `levelId` | UUID string | Không | - | Lọc theo level |

- **Path params:** Không.
- **Body:** Không.
- **Response `200`:** `data.items` là `GrammarLesson[]`, `data.meta` là pagination.
- **Filter server:** Chỉ loại record `isDeleted=true`; gồm lesson active và inactive.
- **Sort:** `order ASC`, sau đó `createdAt DESC`.

Ví dụ:

```http
GET /api/v1/admin/grammar-lessons?page=1&limit=20&categoryId=9bc66512-47f2-4aa7-8a54-293977afeb31&search=present
Authorization: Bearer <admin_access_token>
```

### 5.5. Admin - Lesson detail

`GET /admin/grammar-lessons/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là một `GrammarLesson`.
- **Response `400`:** `id` không đúng UUID.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.

### 5.6. Admin - Create lesson

`POST /admin/grammar-lessons`

| Body field | Type | Bắt buộc | Validation / Default |
|---|---|---:|---|
| `categoryId` | UUID string | Có | Category phải tồn tại và chưa soft-delete |
| `title` | string | Có | Trim, tối đa 200 ký tự |
| `slug` | string | Có | Trim + lowercase, tối đa 200, kebab-case, unique |
| `summary` | string | Không | - |
| `content` | string | Có | Nội dung Markdown |
| `imageUrl` | URL string | Không | URL hợp lệ |
| `videoUrl` | URL string | Không | URL hợp lệ |
| `order` | integer | Không | `>= 0`, mặc định DB là `0` |
| `xpReward` | integer | Không | `>= 0`, mặc định DB là `20` |
| `levelId` | UUID string | Không | Service hiện không kiểm tra tồn tại trước |

Ví dụ body:

```json
{
  "categoryId": "9bc66512-47f2-4aa7-8a54-293977afeb31",
  "title": "Present Simple",
  "slug": "present-simple",
  "summary": "Cách dùng thì hiện tại đơn",
  "content": "## Định nghĩa\nThì hiện tại đơn...",
  "imageUrl": "https://res.cloudinary.com/demo/present-simple.png",
  "videoUrl": "https://res.cloudinary.com/demo/present-simple.mp4",
  "order": 0,
  "xpReward": 20,
  "levelId": "8d29fcc9-0975-4822-925f-c635437411a3"
}
```

- **Response `201`:** `data` là lesson vừa tạo.
- **Response `400`:** Body sai validation, field thừa, hoặc `categoryId` không hợp lệ.
- **Response `409`:** Trùng `slug`.
- `status`, `isDeleted`, `createdBy`, timestamps do backend quản lý, FE không gửi.

### 5.7. Admin - Update lesson

`PATCH /admin/grammar-lessons/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

Body dùng cùng field và validation với create, nhưng **tất cả đều optional**:

`categoryId`, `title`, `slug`, `summary`, `content`, `imageUrl`, `videoUrl`,
`order`, `xpReward`, `levelId`.

Ví dụ body:

```json
{
  "summary": "Tóm tắt mới",
  "xpReward": 30,
  "order": 1
}
```

- **Response `200`:** `data` là lesson sau cập nhật.
- **Response `400`:** `categoryId` mới không hợp lệ hoặc body sai validation.
- **Response `404`:** Lesson không tồn tại hoặc đã soft-delete.
- **Response `409`:** `slug` mới bị trùng.
- Hiện chưa thể cập nhật `status` qua DTO này.
- Khi không cập nhật field nào, FE nên bỏ field đó khỏi body. Chỉ gửi `null` cho field nullable.

### 5.8. Admin - Soft-delete lesson

`DELETE /admin/grammar-lessons/:id`

| Path param | Type | Bắt buộc |
|---|---|---:|
| `id` | UUID string | Có |

- **Query params:** Không.
- **Body:** Không.
- **Response `200`:** `data` là lesson với `isDeleted=true`, `status=false`.
- **Response `404`:** Không tồn tại hoặc đã soft-delete.

### 5.9. Admin - Import lessons từ Excel

`POST /admin/grammar-lessons/import`

- **Content-Type:** `multipart/form-data`.
- **Body:** field `file` — Excel `.xlsx` (tối đa 5MB). Mỗi row = 1 lesson, dòng 1 là header.

| Cột Excel | Bắt buộc | Validation |
|---|---:|---|
| `categorySlug` | Có | Phải khớp `slug` của một `GrammarCategory` chưa soft-delete |
| `title` | Có | Không rỗng |
| `slug` | Có | Lowercase, kebab-case, unique toàn bộ lesson |
| `content` | Có | Markdown, không rỗng |
| `summary` | Không | - |
| `order` | Không | Số nguyên `>= 0` |
| `xpReward` | Không | Số nguyên `>= 0` |
| `cefrLevel` | Không | `A1..C2`, map sang `levelId` qua `Level.cefrLevel` |

- **Response `201`:** `data` là `ImportGrammarLessonResultDto`:

```json
{
  "totalRows": 100,
  "created": 90,
  "skipped": 10,
  "errors": [
    { "row": 12, "message": "categorySlug \"verb-tenses\" không tồn tại" }
  ]
}
```

- `errors[].row` đánh số từ 2 (vì dòng 1 là header).
- **Dùng `categorySlug`** (không phải UUID) để dễ nhập tay — giống `topicSlug` của vocab import.
- **Trùng `slug`:** row đó bị skip kèm message, **không** ghi đè record cũ.
- **Response `400`:** Thiếu file, sai định dạng (không phải `.xlsx/.xls`), file > 5MB, hoặc không đọc được Excel.

## 6. Ghi chú triển khai FE

- Không gửi field ngoài DTO vì global validation bật `forbidNonWhitelisted`.
- `page` và `limit` phải parse được thành integer.
- `slug` hợp lệ theo regex `^[a-z0-9]+(-[a-z0-9]+)*$`.
- Admin list không có filter `status` ở thời điểm hiện tại.
- Create/update không nhận field `status`; muốn làm UI bật/tắt cần bổ sung API/DTO backend.
- API detail hiện trả record inactive nếu record chưa bị soft-delete.
- Runtime hiện trả thêm `deletedAt` và `createdBy` từ Prisma, nhưng response DTO chưa
  khai báo hai field này nên Swagger có thể không hiển thị.

## 7. Môi trường

Module không có biến môi trường riêng. Dùng cấu hình chung:

- `API_PREFIX`: prefix của toàn bộ API.
- `ALLOWED_ORIGINS`: CORS origins.
