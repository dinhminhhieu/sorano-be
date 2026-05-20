# Authentication Module Specification (Sorano Backend)

Tài liệu mô tả Module Authentication. AI Assistant đọc file này thay vì scan code.

## 1. Tổng quan Kiến trúc

- **Framework:** NestJS.
- **Authentication:** Native — bcrypt password hash + JWT (HS256) tự sign.
- **Database ORM:** Prisma (PostgreSQL local).
- **Trạng thái lưu trữ:** Tất cả (user, OTP, refresh token) đều trong Postgres.
- **Email Service:** Nodemailer (gửi OTP).
- **JWT pair:**
  - Access token — HS256, secret `JWT_ACCESS_SECRET`, TTL `JWT_ACCESS_EXPIRES_IN` (default `15m`). Stateless: `JwtAuthGuard` verify chữ ký rồi load user theo `sub` từ DB.
  - Refresh token — HS256, secret `JWT_REFRESH_SECRET`, TTL `JWT_REFRESH_EXPIRES_IN` (default `30d`). Mỗi token được sha256-hash và lưu trong bảng `RefreshToken` để hỗ trợ revoke và rotation.

> Supabase đã được loại bỏ hoàn toàn (May 2026). Trước đây Supabase Auth lo signup/login/JWT — giờ tự handle bằng bcrypt + `@nestjs/jwt`.

## 2. Database Schema (Prisma)

### `User` (các field liên quan auth)
```prisma
model User {
  id              String       @id @default(uuid())
  email           String       @unique
  passwordHash    String?      // bcrypt, null khi user chưa set password (OAuth tương lai)
  displayName     String?
  role            Role         @default(USER)
  provider        AuthProvider @default(EMAIL)
  isEmailVerified Boolean      @default(false)
  isActive        Boolean      @default(true)
  lastLoginAt     DateTime?

  // OTP
  otpCode      String?
  otpExpiresAt DateTime?
  otpAttempts  Int       @default(0)
  otpSentAt    DateTime?

  refreshTokens RefreshToken[]
  // ... (các relation khác xem schema)
}
```

### `RefreshToken`
```prisma
model RefreshToken {
  id        String    @id @default(uuid())
  userId    String
  tokenHash String    @unique // sha256 của plain refresh token
  userAgent String?
  ipAddress String?
  expiresAt DateTime
  revokedAt DateTime? // null = còn hiệu lực
  createdAt DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

Nghiệp vụ:
- `otpAttempts` rate-limit (max 3, đọc từ env `OTP_MAX_ATTEMPTS`).
- `otpSentAt` rate-limit resend (default 60s, env `OTP_RATE_LIMIT_SECONDS`).
- `passwordHash` = `bcrypt.hash(pwd, 12)`. Bcrypt giới hạn 72 ký tự → DTO `MaxLength(72)`.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. Register — `POST /api/v1/auth/register`
- **Loại:** Public.
- **Auth:** `@Public()` (skip `JwtAuthGuard`).
- **Input:** `RegisterDto` (`email`, `password`, `displayName`).
- **Bước 1:** Kiểm tra email tồn tại → 409 nếu trùng.
- **Bước 2:** `bcrypt.hash(password, 12)`.
- **Bước 3:** Sinh OTP 6 số ngẫu nhiên, `otpExpiresAt = now + 5min`.
- **Bước 4:** `prisma.user.create` với `passwordHash`, `provider=EMAIL`, `isEmailVerified=false`, kèm OTP.
- **Bước 5:** Gửi OTP email qua `MailService` (best-effort, không throw nếu SMTP fail).
- **Output:** `{ message: "Mã OTP đã được gửi đến email của bạn" }`.

### 3.2. Verify OTP — `POST /api/v1/auth/verify-otp`
- **Loại:** Public.
- **Auth:** `@Public()`.
- **Input:** `VerifyOtpDto` (`email`, `otp` 6 số).
- **Bước 1:** Tìm user; 404 nếu không có; 400 nếu đã verified.
- **Bước 2:** Check `otpExpiresAt`, `otpAttempts < maxAttempts`.
- **Bước 3:** So sánh `otpCode`. Sai → `otpAttempts++`, trả về số lần còn lại.
- **Bước 4:** Đúng → set `isEmailVerified=true`, clear OTP fields.
- **Output:** `{ message: "Xác thực email thành công. Vui lòng đăng nhập.", emailVerified: true }`.

### 3.3. Login — `POST /api/v1/auth/login`
- **Loại:** Public.
- **Auth:** `@Public()`.
- **Input:** `LoginDto` (`email`, `password`).
- **Bước 1:** Tìm user; 401 nếu không có hoặc `passwordHash` null.
- **Bước 2:** Check `isEmailVerified` (403 nếu chưa) và `isActive` (403 nếu bị khoá).
- **Bước 3:** `bcrypt.compare(password, passwordHash)` → 401 nếu sai.
- **Bước 4:** Cập nhật `lastLoginAt`.
- **Bước 5:** `issueTokens(userId, email, role, ctx)`:
  - Sign access JWT với `JWT_ACCESS_SECRET`, payload `{ sub, email, role }`, TTL `JWT_ACCESS_EXPIRES_IN`.
  - Sign refresh JWT với `JWT_REFRESH_SECRET`, payload `{ sub, jti=uuid }`, TTL `JWT_REFRESH_EXPIRES_IN`.
  - Hash refresh token (sha256) và `prisma.refreshToken.create` với `userAgent`, `ipAddress`, `expiresAt` lấy từ JWT `exp`.
- **Output:** `{ accessToken, refreshToken, expiresIn, user: {...} }`.

### 3.4. Refresh — `POST /api/v1/auth/refresh`
- **Loại:** Public.
- **Auth:** `@Public()`.
- **Input:** `RefreshTokenDto` (`refreshToken`).
- **Bước 1:** `jwt.verifyAsync(refreshToken, secret=JWT_REFRESH_SECRET)` → 401 nếu invalid/expired.
- **Bước 2:** Hash sha256, `findUnique({ tokenHash })`. Không thấy → 401.
- **Bước 3:** Nếu `revokedAt != null` → token đã rotate (nghi ngờ leak) → revoke **tất cả** refresh token còn hiệu lực của user → 401 yêu cầu login lại.
- **Bước 4:** Check `expiresAt > now`, user còn `isActive`.
- **Bước 5:** Transaction: mark token cũ `revokedAt=now`, gọi `issueTokens` để cấp pair mới.
- **Output:** Cặp token mới + `user` info.

### 3.5. Logout — `POST /api/v1/auth/logout`
- **Loại:** Authenticated.
- **Auth:** `JwtAuthGuard` (global). Yêu cầu `Authorization: Bearer <access>`.
- **Input:** `RefreshTokenDto` (refresh token của phiên muốn revoke).
- **Bước 1:** Hash refresh token, tìm record. Nếu thuộc về `currentUser.id` và chưa revoke → mark `revokedAt=now`.
- **Output:** `{ message: "Đăng xuất thành công" }`.
- **Lưu ý:** Access token không được blacklist — sẽ tự hết hạn theo TTL. Client xoá local là đủ.

### 3.6. Resend OTP — `POST /api/v1/auth/resend-otp`
- **Loại:** Public.
- **Auth:** `@Public()`.
- **Input:** `ResendOtpDto` (`email`).
- **Bước 1:** Tìm user (404 nếu không có). 400 nếu đã verified.
- **Bước 2:** Rate-limit: nếu `otpSentAt` < 60s trước → 429 với số giây phải đợi.
- **Bước 3:** Sinh OTP mới + ghi `otpAttempts=0`, `otpSentAt=now`, gửi email.
- **Output:** `{ message: "OTP mới đã được gửi" }`.

### 3.7. Get me — `GET /api/v1/auth/me`
- **Loại:** Authenticated.
- **Auth:** `JwtAuthGuard`.
- **Input:** Không (lấy từ token).
- **Bước 1:** `JwtAuthGuard` đã load `request.appUser`. `@CurrentUser()` trả về.
- **Output:** User object (Prisma `User`, không lọc `passwordHash` vì frontend không request — TODO: cân nhắc strip ở response interceptor nếu cần).

## 4. Bảo mật & Authorization

- **Global guards (thứ tự khai báo trong `app.module.ts`):**
  1. `JwtAuthGuard` — verify Bearer access token với `JWT_ACCESS_SECRET`, load user từ DB, attach vào `request.appUser`. Skip nếu handler/class có `@Public()`.
  2. `RolesGuard` — đọc `@Roles(...)` metadata, check `appUser.role`.
- **Decorator `@Public()`** — đặt trên endpoint không cần auth.
- **Decorator `@Roles(Role.ADMIN)`** — chặn role không phù hợp.
- **Refresh token rotation:** mỗi lần refresh ⇒ token cũ bị revoke, token mới được cấp. Reuse token đã revoke = trigger session-wide revoke (chống leak).
- **Password storage:** bcrypt rounds=12. KHÔNG bao giờ log/expose `passwordHash`.

## 5. DTOs và Validation

| DTO | Endpoint | Field & rule chính |
| --- | --- | --- |
| `RegisterDto` | 3.1 | `email` (IsEmail + lowercase), `password` (8-72, ≥1 chữ hoa, ≥1 số), `displayName` (max 50) |
| `VerifyOtpDto` | 3.2 | `email`, `otp` (regex `^\d{6}$`) |
| `LoginDto` | 3.3 | `email`, `password` (string, không validate độ phức tạp ở đây) |
| `RefreshTokenDto` | 3.4, 3.5 | `refreshToken` (string không rỗng) |
| `ResendOtpDto` | 3.6 | `email` |

## 6. Môi trường (.env)

| Var | Mục đích | Default |
| --- | --- | --- |
| `DATABASE_URL` | Postgres connection string | — (bắt buộc) |
| `JWT_ACCESS_SECRET` | HS256 secret cho access token | — (bắt buộc, ≥32 char) |
| `JWT_ACCESS_EXPIRES_IN` | TTL access (định dạng `ms` package: `15m`, `1h`...) | `15m` |
| `JWT_REFRESH_SECRET` | HS256 secret cho refresh token | — (bắt buộc, ≥32 char) |
| `JWT_REFRESH_EXPIRES_IN` | TTL refresh | `30d` |
| `OTP_TTL_SECONDS` | OTP hết hạn sau bao lâu | `300` |
| `OTP_MAX_ATTEMPTS` | Sai bao nhiêu lần → invalidate | `3` |
| `OTP_RATE_LIMIT_SECONDS` | Chờ bao lâu mới được resend | `60` |
| `SMTP_*` | Cấu hình Nodemailer | — |

---
*Ghi chú cho AI hỗ trợ sau này:*
- Đừng add endpoint OAuth (Google/Facebook) cho đến khi user yêu cầu — chưa wire, sẽ cần `passport-google-oauth20` hoặc tương đương.
- Khi đổi `passwordHash` ở chỗ khác (vd reset password) → revoke toàn bộ refresh token của user (`updateMany({where:{userId, revokedAt:null}, data:{revokedAt: now}})`) để force logout mọi thiết bị.
- Field `provider` enum vẫn giữ giá trị `GOOGLE/FACEBOOK/APPLE` để dễ mở rộng — hiện chỉ flow `EMAIL` đang hoạt động.
