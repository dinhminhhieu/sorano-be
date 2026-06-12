import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { ScoringMode, SkillType } from '@prisma/client';

export class CreateTestSectionDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  testId: string;

  @ApiProperty({ example: 'Part 1 - Listening' })
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional({ example: 'Photographs: Look at the picture and...' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    enum: SkillType,
    enumName: 'SkillType',
    example: SkillType.LISTENING,
  })
  @IsEnum(SkillType)
  skill: SkillType;

  @ApiPropertyOptional({ example: 45, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  durationMinutes?: number;

  @ApiPropertyOptional({ example: 100, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  totalQuestions?: number;

  @ApiPropertyOptional({ example: 495, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  totalScore?: number;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ example: 'Hãy nghe kỹ và chọn đáp án đúng' })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  shuffleQuestions?: boolean;

  @ApiProperty({
    enum: ScoringMode,
    enumName: 'ScoringMode',
    description:
      'Chế độ chấm điểm (homogeneous per section). AUTO_CONVERSION → set conversionTableId. RUBRIC_BASED → set rubricVersionId.',
    example: ScoringMode.AUTO_CONVERSION,
  })
  @IsEnum(ScoringMode)
  scoringMode: ScoringMode;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'FK tới SectionConversionTable — chỉ set khi scoringMode = AUTO_CONVERSION.',
  })
  @IsOptional()
  @IsUUID()
  conversionTableId?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'FK tới RubricVersion (snapshot) — chỉ set khi scoringMode = RUBRIC_BASED.',
  })
  @IsOptional()
  @IsUUID()
  rubricVersionId?: string;
}
