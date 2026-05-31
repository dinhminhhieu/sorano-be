import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.constant';

export class AuthUserDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ nullable: true, example: 'Nguyen Van A' })
  displayName: string | null;

  @ApiProperty({ enum: Role, enumName: 'Role', example: Role.USER })
  role: Role;

  @ApiProperty({ nullable: true, example: 'https://cdn.../avatar.png' })
  avatarUrl: string | null;
}

export class AuthTokensDto {
  @ApiProperty({
    description: 'JWT access token, TTL theo JWT_ACCESS_EXPIRES_IN',
  })
  accessToken: string;

  @ApiProperty({ description: 'JWT refresh token, dùng cho /auth/refresh' })
  refreshToken: string;

  @ApiPropertyOptional({
    description: 'Số giây access token còn hiệu lực',
    example: 900,
  })
  expiresIn?: number;

  @ApiProperty({ type: AuthUserDto })
  user: AuthUserDto;
}

export class MessageDto {
  @ApiProperty({ example: 'Mã OTP đã được gửi đến email của bạn' })
  message: string;
}

export class VerifyOtpResultDto {
  @ApiProperty({ example: 'Xác thực email thành công. Vui lòng đăng nhập.' })
  message: string;

  @ApiProperty({ example: true })
  emailVerified: boolean;
}
