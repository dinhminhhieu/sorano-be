import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { DevicePlatform } from '@prisma/client';

const SEMVER = /^\d+\.\d+\.\d+$/;

export class CreateAppVersionDto {
  @ApiProperty({ enum: DevicePlatform, enumName: 'DevicePlatform' })
  @IsEnum(DevicePlatform)
  platform: DevicePlatform;

  @ApiProperty({ example: '1.2.3', description: 'Semver format' })
  @IsString()
  @MaxLength(20)
  @Matches(SEMVER, { message: 'version phải dạng semver "x.y.z"' })
  @Transform(({ value }) => value?.trim())
  version: string;

  @ApiProperty({ example: 123 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  buildNumber: number;

  @ApiPropertyOptional({
    example: '1.0.0',
    description: 'Phiên bản tối thiểu — app cũ hơn sẽ buộc update',
  })
  @IsOptional()
  @IsString()
  @Matches(SEMVER, { message: 'minVersion phải dạng semver' })
  minVersion?: string;

  @ApiPropertyOptional({ example: '- Sửa lỗi đăng nhập\n- Cập nhật UI' })
  @IsOptional()
  @IsString()
  releaseNotes?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  forceUpdate?: boolean;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    format: 'date-time',
    description: 'Mặc định = thời điểm tạo',
  })
  @IsOptional()
  @IsDateString()
  releasedAt?: string;
}
