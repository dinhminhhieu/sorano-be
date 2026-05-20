# ListeningTracks Module Specification (Sorano Backend)

> **Trạng thái:** STUB — module vừa được scaffold. Chạy `/spec-feature listening-tracks` sau khi code/finish business logic.

## 1. Tổng quan Kiến trúc
- **Loại module:** Case 2 (Client + Admin chung Service).
- **Phụ thuộc:** PrismaService.
- **Bảng DB chính:** `ListeningTrack`.

## 2. Database Schema
Xem [prisma/schema.prisma](../../../prisma/schema.prisma) — model `ListeningTrack` trong section `4 SKILLS`.

## 3. Quy trình các luồng nghiệp vụ
- `GET /api/v1/listening-tracks?levelId=&topicId=&accent=` — Client list active.
- `GET /api/v1/listening-tracks/:id` — Client detail.
- `GET /api/v1/admin/listening-tracks` — Admin list (paginated, filter).
- `POST /api/v1/admin/listening-tracks` — Admin create.
- `PATCH /api/v1/admin/listening-tracks/:id` — Admin update.
- `DELETE /api/v1/admin/listening-tracks/:id` — Admin soft delete.

## 4. Bảo mật & Authorization
- Client: JwtAuthGuard mặc định.
- Admin: `@Roles(Role.ADMIN)`.

## 5. DTOs và Validation
- `CreateListeningTrackDto`: title, audioUrl, transcript?, translation?, subtitleUrl?, imageUrl?, duration?, accent?, speakerCount?, levelId?, topicId?.
- Update DTO: `PartialType` từ `@nestjs/swagger`.

## 6. Môi trường (.env)
Không có biến .env riêng.

---
*Ghi chú:* Module mới scaffold. Chạy `/spec-feature listening-tracks` sau khi code xong business logic.
