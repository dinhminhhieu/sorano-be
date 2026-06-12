import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * Tạo bài nộp speaking. Polymorphic: gửi 1 trong (speakingPromptId, questionId).
 * Service sẽ validate đúng 1 NOT NULL.
 */
export class CreateAudioSubmissionDto {
  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Set khi user làm prompt standalone',
  })
  @IsOptional()
  @IsUUID()
  speakingPromptId?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Set khi user trả lời câu SPEAKING_* trong test',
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

  @ApiProperty({ example: 'https://res.cloudinary.com/.../speaking.mp3' })
  audioUrl: string;

  @ApiPropertyOptional({ description: 'STT output' })
  @IsOptional()
  @IsString()
  transcript?: string;

  @ApiPropertyOptional({ example: 45, description: 'Thời lượng (giây)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  duration?: number;
}
