import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { LessonType, SkillType } from '@prisma/client';

export class CreateLessonDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  unitId: string;

  @ApiProperty({ example: 'Lesson 1 — Saying hello' })
  @IsString()
  @MaxLength(200)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({
    example: 'saying-hello',
    description: 'kebab-case, unique trong cùng unit',
  })
  @IsString()
  @MaxLength(220)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug phải kebab-case',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: LessonType, enumName: 'LessonType' })
  @IsEnum(LessonType)
  type: LessonType;

  @ApiPropertyOptional({
    enum: SkillType,
    enumName: 'SkillType',
    default: SkillType.MIXED,
  })
  @IsOptional()
  @IsEnum(SkillType)
  skill?: SkillType;

  @ApiPropertyOptional() @IsOptional() @IsUrl() thumbnailUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsUrl() videoUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsUrl() audioUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsUrl() subtitleUrl?: string;

  @ApiPropertyOptional({ description: 'Markdown / rich text' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ example: 300, description: 'Duration (giây)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  duration?: number;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  xpReward?: number;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  coinReward?: number;

  @ApiProperty({
    example: 0,
    description: 'Thứ tự trong unit, unique theo unitId',
  })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order: number;

  @ApiPropertyOptional({
    default: false,
    description: 'Đánh dấu lesson preview/teaser (cho landing page).',
  })
  @IsOptional()
  @IsBoolean()
  isPreview?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isLocked?: boolean;

  @ApiPropertyOptional({
    example: 70,
    default: 70,
    description: 'Điểm tối thiểu để pass lesson (0-100)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  passingScore?: number;
}
