import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DevicePlatform } from '@prisma/client';

/**
 * Kết quả check phiên bản cho client (mobile). Tính sẵn `hasUpdate` /
 * `mustUpdate` để app không phải tự so sánh semver.
 */
export class AppVersionCheckDto {
  @ApiProperty({ enum: DevicePlatform, enumName: 'DevicePlatform' })
  platform: DevicePlatform;

  @ApiPropertyOptional({
    nullable: true,
    example: '1.2.0',
    description: 'Version client gửi lên (echo lại)',
  })
  currentVersion: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: '1.3.0',
    description: 'Version mới nhất đang active của platform',
  })
  latestVersion: string | null;

  @ApiPropertyOptional({ nullable: true, example: 130 })
  latestBuildNumber: number | null;

  @ApiPropertyOptional({
    nullable: true,
    example: '1.1.0',
    description: 'Version tối thiểu — thấp hơn sẽ buộc update',
  })
  minVersion: string | null;

  @ApiPropertyOptional({ nullable: true })
  releaseNotes: string | null;

  @ApiProperty({
    example: true,
    description: 'Có bản mới hơn currentVersion hay không',
  })
  hasUpdate: boolean;

  @ApiProperty({
    example: false,
    description:
      'Bắt buộc update mới dùng tiếp được (force update / dưới minVersion)',
  })
  mustUpdate: boolean;
}
