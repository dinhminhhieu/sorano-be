import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { GraderType } from '@prisma/client';

class CriterionScoreInput {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  rubricCriterionId: string;

  @ApiProperty({ example: 7.5 })
  score: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comment?: string;
}

/**
 * Tạo grading session. Polymorphic: exactly 1 trong (writingSubmissionId, audioSubmissionId).
 * Service tự tính overallScore từ criterionScores theo aggregationMethod của rubric version.
 */
export class CreateGradingSessionDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  writingSubmissionId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  audioSubmissionId?: string;

  @ApiProperty({
    format: 'uuid',
    description: 'Snapshot version rubric đang dùng để chấm',
  })
  @IsUUID()
  rubricVersionId: string;

  @ApiProperty({
    enum: GraderType,
    enumName: 'GraderType',
    example: GraderType.HUMAN,
  })
  @IsEnum(GraderType)
  graderType: GraderType;

  @ApiPropertyOptional({ description: 'Tên model AI nếu graderType = AI' })
  @IsOptional()
  @IsString()
  aiModel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiPropertyOptional({
    description: '[{ original, suggestion, reason, position }]',
  })
  @IsOptional()
  @IsObject({ each: false })
  corrections?: unknown;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  suggestions?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  testAttemptId?: string;

  @ApiProperty({
    type: [CriterionScoreInput],
    description: 'Điểm chi tiết theo từng criterion của rubric version',
  })
  @ValidateNested({ each: true })
  @Type(() => CriterionScoreInput)
  criterionScores: CriterionScoreInput[];
}

export { CriterionScoreInput };
