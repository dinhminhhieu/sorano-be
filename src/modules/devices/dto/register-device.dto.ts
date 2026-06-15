import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { DevicePlatform } from '@prisma/client';

export class RegisterDeviceDto {
  @ApiProperty({
    description: 'Push token (FCM / APNs) lấy được sau khi user cấp quyền',
    example: 'fcm_dGhpcyBpcyBhIHRva2Vu...',
  })
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) => value?.trim())
  token: string;

  @ApiProperty({ enum: DevicePlatform, enumName: 'DevicePlatform' })
  @IsEnum(DevicePlatform)
  platform: DevicePlatform;

  @ApiPropertyOptional({
    description: 'ID thiết bị (vendor id / installation id)',
    example: 'A1B2C3D4-E5F6',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  deviceId?: string;

  @ApiPropertyOptional({ example: 'iPhone 15 Pro' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  deviceName?: string;

  @ApiPropertyOptional({ example: '1.2.3' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  appVersion?: string;

  @ApiPropertyOptional({ example: 'iOS 17.5' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  osVersion?: string;
}
