import {
  IsBoolean,
  IsDefined,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { SettingDataType } from '@prisma/client';

export class CreateSystemSettingDto {
  @ApiProperty({
    example: 'maintenance_mode',
    description: 'Key snake_case unique toàn hệ thống',
  })
  @IsString()
  @MaxLength(120)
  @Matches(/^[a-z][a-z0-9_]*$/, {
    message: 'key phải snake_case (chữ thường, số, underscore)',
  })
  @Transform(({ value }) => value?.trim())
  key: string;

  @ApiProperty({
    description: 'Giá trị (bất kỳ JSON type)',
    example: { enabled: false, message: 'System under maintenance' },
  })
  @IsDefined({ message: 'value là bắt buộc' })
  value: unknown;

  @ApiPropertyOptional({
    enum: SettingDataType,
    enumName: 'SettingDataType',
    default: SettingDataType.STRING,
    description: 'Kiểu dữ liệu (gợi ý widget admin). Mặc định STRING.',
  })
  @IsOptional()
  @IsEnum(SettingDataType)
  dataType?: SettingDataType;

  @ApiPropertyOptional({ example: 'Bật/tắt chế độ bảo trì toàn hệ thống' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'ui',
    description: 'payment / notification / ui / ai...',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
