import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * Tạo bài nộp writing. Polymorphic: gửi 1 trong (promptId, questionId).
 * Service validate đúng 1 NOT NULL.
 */
export class CreateWritingSubmissionDto {
  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Set khi user làm prompt standalone',
  })
  @IsOptional()
  @IsUUID()
  promptId?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Set khi user trả lời câu ESSAY trong test',
  })
  @IsOptional()
  @IsUUID()
  questionId?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'TestAttempt context (chỉ set khi nộp trong test)',
  })
  @IsOptional()
  @IsUUID()
  testAttemptId?: string;

  @ApiProperty({ example: 'My essay about climate change...' })
  @IsString()
  content: string;

  @ApiPropertyOptional({
    example: 250,
    description: 'Số từ. Nếu bỏ trống, service tự đếm từ content.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  wordCount?: number;

  @ApiPropertyOptional({ example: 1200, description: 'Giây làm bài' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeSpent?: number;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isDraft?: boolean;
}
