import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DevicePlatform } from '@prisma/client';

/** Response shape của DeviceToken. Khớp Prisma model `DeviceToken`. */
export class DeviceTokenDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ description: 'Push token (FCM / APNs)' })
  token: string;

  @ApiProperty({ enum: DevicePlatform, enumName: 'DevicePlatform' })
  platform: DevicePlatform;

  @ApiPropertyOptional({ nullable: true })
  deviceId: string | null;

  @ApiPropertyOptional({ nullable: true })
  deviceName: string | null;

  @ApiPropertyOptional({ nullable: true })
  appVersion: string | null;

  @ApiPropertyOptional({ nullable: true })
  osVersion: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ format: 'date-time' })
  lastUsedAt: Date;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
