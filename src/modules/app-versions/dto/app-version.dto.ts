import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DevicePlatform } from '@prisma/client';

/**
 * Response shape của AppVersion. Khớp với Prisma model `AppVersion`.
 */
export class AppVersionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({
    enum: DevicePlatform,
    enumName: 'DevicePlatform',
    example: DevicePlatform.IOS,
  })
  platform: DevicePlatform;

  @ApiProperty({ example: '1.2.3' })
  version: string;

  @ApiProperty({ example: 123 })
  buildNumber: number;

  @ApiPropertyOptional({
    nullable: true,
    example: '1.0.0',
    description: 'Phiên bản tối thiểu bắt buộc — nhỏ hơn sẽ buộc update',
  })
  minVersion: string | null;

  @ApiPropertyOptional({ nullable: true })
  releaseNotes: string | null;

  @ApiProperty({ example: false })
  forceUpdate: boolean;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ format: 'date-time' })
  releasedAt: Date;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
