import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { TestType } from '@prisma/client';

export class CreateTestDto {
  @ApiProperty({ example: 'TOEIC Practice Test 1' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({ example: 'toeic-practice-test-1' })
  @IsString()
  @MaxLength(255)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug phải ở dạng kebab-case',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug: string;

  @ApiPropertyOptional({ example: 'Bài thi luyện TOEIC 2 kỹ năng' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../toeic.png' })
  @IsOptional()
  @IsUrl()
  thumbnailUrl?: string;

  @ApiProperty({ enum: TestType, enumName: 'TestType', example: TestType.TOEIC })
  @IsEnum(TestType)
  type: TestType;

  @ApiPropertyOptional({ example: 120, default: 60 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @ApiPropertyOptional({ example: 200, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  totalQuestions?: number;

  @ApiPropertyOptional({ example: 990, default: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalScore?: number;

  @ApiPropertyOptional({ example: 600, default: 60 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  passingScore?: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isFree?: boolean;

  @ApiPropertyOptional({
    example: 50,
    description: 'Số coin để mở; bỏ qua nếu isFree=true hoặc null',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  unlockCost?: number;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({
    example: 3,
    description: 'null = không giới hạn lần thi',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  attemptLimit?: number;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  shuffleQuestions?: boolean;

  @ApiPropertyOptional({
    description:
      'Rule chấm điểm chuẩn. TOEIC: { raw_to_scaled: { listening: [[raw,scaled],...], reading: [...] } }. IELTS: { band_table: { ... } }. PLACEMENT: { thresholds: [{minRaw, levelCefr}, ...] }',
    example: {
      thresholds: [
        { minRaw: 0, levelCefr: 'A1' },
        { minRaw: 10, levelCefr: 'A2' },
      ],
    },
  })
  @IsOptional()
  @IsObject({ each: false })
  scoringConfig?: unknown;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  levelId?: string;
}
