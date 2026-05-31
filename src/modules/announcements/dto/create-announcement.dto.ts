import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

const ANNOUNCEMENT_TYPES = ['info', 'warning', 'success', 'danger'] as const;
const AUDIENCES = ['all', 'premium', 'free'] as const;

export class CreateAnnouncementDto {
  @ApiProperty({ example: 'Bảo trì hệ thống chủ nhật' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({ example: 'Hệ thống sẽ bảo trì từ 2h-4h sáng...' })
  @IsString()
  content: string;

  @ApiPropertyOptional({
    enum: ANNOUNCEMENT_TYPES,
    example: 'info',
  })
  @IsOptional()
  @IsIn([...ANNOUNCEMENT_TYPES])
  type?: string;

  @ApiPropertyOptional({ enum: AUDIENCES, example: 'all' })
  @IsOptional()
  @IsIn([...AUDIENCES])
  audience?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  endAt?: string;
}
